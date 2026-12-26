import { buildExport, mergeDefaults, mergeImport, normalizeSettings, serializeSettings, presentSections, pickSections, SECTION_IDS } from './settings-data.js';
import { disableHypno } from '../hypno/hypno.js';
import { notifyUser, printChat } from './commands.js';
import { CONFIG, ES_KEY, MOD_VER, makeDefaultConfig, setConfig, setExpressionSets } from './config.js';
import { applyDepthLoop } from '../effects/depth.js';
import { ui } from '../expansion/i18n.js';
import { resolveWhitelistNumbers } from '../ui/panel.js';
import { hscServerSend } from './net.js';
import { warnOnce } from '../util/diag.js';
import { waitUntil } from '../util/wait.js';
import { countUntrusted, listUntrusted, trustSounds } from './sound-trust.js';
import { showResultDialog, showSectionDialog } from '../ui/transfer-dialog.js';

    // ════════════════════════════════════════
    //  儲存層
    //  - Player.ExtensionSettings.HSC  ← 設定本體（LZString 壓縮，跟帳號同步）
    //  - Player.OnlineSharedSettings.HSC ← 對外公告（版本 + 是否允許他人編輯）
    //  - IndexedDB "liko-hsc"          ← 本機上傳音效 bytes / 大量文本（無上限）
    // ════════════════════════════════════════

    // 估算設定序列化後的位元組數（壓縮後）
    function estimateESBytes() {
        try {
            const raw = JSON.stringify(serializeConfig());
            const comp = LZString.compressToBase64(raw);
            return comp.length;
        } catch (err) { warnOnce('storage:estimateESBytes', err); return 0; }
    }

    function serializeConfig() { return serializeSettings(CONFIG); }

    // 音效設定改存 localStorage（同瀏覽器跨帳號共用），不跟著帳號走
    const SND_LS_KEY = 'HSC_sounds';
    // ★ 本機備份鍵：每次成功存檔都同步寫一份到 localStorage（比照 BCX 的 backup）。
    //   伺服器端 ExtensionSettings 若被清空 / 登入時尚未載入，讀取端會從這裡還原並補回伺服器。
    // ★ 設定備份「依帳號分開」（設定跟帳號走；音樂庫才是跨帳號共用 → 用 SND_LS_KEY）。
    //   避免 A 帳號的備份在 B 帳號登入時被還原成 A 的設定。
    function _backupKey() {
        const id = (typeof Player !== 'undefined' && Player && (Player.MemberNumber || Player.AccountName)) || 'anon';
        return 'HSC_settings_backup_' + id;
    }
    // ★ 載入完成前禁止存檔：避免「設定還沒讀到就先存出預設值」把帳號上的資料蓋掉（BCX 用 firstTimeInit 擋）。
    let _settingsLoaded = false;
    // ★ 載入到無法安全覆蓋的資料時暫停寫入帳號與備份；匯入或重設（使用者明確操作）才解除。
    let _saveBlocked = false;
    // 解析壓縮字串。「沒有資料」→ value/error 皆為 null；「資料毀損」→ error 有值。
    function _decodeSaved(raw) {
        if (!raw) return { value: null, error: null };
        try {
            const json = LZString.decompressFromBase64(raw);
            if (!json) throw new Error('Decompression returned no data');
            const value = JSON.parse(json);
            if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Settings must be an object');
            return { value, error: null };
        } catch (error) { return { value: null, error }; /* silent-ok: 錯誤交給呼叫端處理 */ }
    }
    // 把無法使用的原始字串另存一份；鍵名含內容雜湊，重複載入不會堆積副本。
    function _quarantine(source, raw, error) {
        console.warn(`🐈‍⬛ [HSC] ⚠️ 設定資料無法使用（${source}）:`, error);
        try {
            const text = typeof raw === 'string' ? raw : JSON.stringify(raw);
            let hash = 0;
            for (let i = 0; i < text.length; i++) hash = (Math.imul(hash, 31) + text.charCodeAt(i)) | 0;
            localStorage.setItem(`${_backupKey().replace('_backup_', '_corrupt_')}_${source}_${(hash >>> 0).toString(36)}`, text);
            return true;
        } catch (err) { warnOnce('storage:_quarantine', err); return false; }
    }
    function _writeBackup(raw) {
        try { localStorage.setItem(_backupKey(), raw); }
        catch (err) {
            warnOnce('storage:_writeBackup', err);
            notifyUser(ui('errBackupWrite'));
        }
    }
    function _applySaved(saved) {
        setConfig(normalizeSettings(makeDefaultConfig(), saved));
        setExpressionSets(CONFIG.expressionSets);
    }
    // 整份設定的互動套用入口：匯入與重設共用副作用順序。
    function applySettings(saved, sounds = CONFIG.sounds) {
        _applySaved(saved);
        CONFIG.sounds = sounds;
        _saveBlocked = false;
        if (!CONFIG.enabled || !CONFIG.hypnoEnabled) disableHypno();
        applyDepthLoop();
        saveSettings(true);
        publishSharedSettings();
    }
    function loadSounds() {
        try {
            const raw = localStorage.getItem(SND_LS_KEY);
            if (raw) {
                const s = JSON.parse(raw);
                CONFIG.sounds = mergeDefaults(makeDefaultConfig().sounds, s);
            }
        } catch (err) { warnOnce('storage:loadSounds', err); }
    }
    function saveSounds() {
        try { localStorage.setItem(SND_LS_KEY, JSON.stringify(CONFIG.sounds)); } catch (err) {
            warnOnce('storage:saveSounds', err);
            notifyUser(ui('errSoundSave'));
        }
    }

    // 等待 ExtensionSettings 由伺服器載入（最多 ~15 秒）
    function waitForExtensionSettings(timeout = 15000) {
        return waitUntil(() => !!Player && Player.ExtensionSettings !== undefined, { timeout, interval: 200 });
    }

    function loadSettings() {
        // 時間戳比對：帳號(ExtensionSettings) vs 本機備份，取「較新」的那份。
        //  正常兩者 ts 相同（同一次存檔同時寫入）。若帳號被清空/落後（ts 較小或為 0）而備份較新 →
        //  代表帳號資料遺失，改用備份並補回帳號。
        const esRaw = Player?.ExtensionSettings?.[ES_KEY];
        let bkRaw = null;
        try { bkRaw = localStorage.getItem(_backupKey()); } catch (err) { warnOnce('storage:readBackup', err); }
        const es = { source: 'account', raw: esRaw, ..._decodeSaved(esRaw) };
        const bk = { source: 'backup', raw: bkRaw, ..._decodeSaved(bkRaw) };
        const esTs = +es.value?.ts || 0;
        const bkTs = +bk.value?.ts || 0;
        // 較新者優先（同時間用帳號）；首選套用失敗時再試另一份。
        const order = es.value && esTs >= bkTs ? [es, bk] : [bk, es];
        let used = null;
        for (const item of order) {
            if (!item.value) continue;
            try { _applySaved(item.value); used = item; break; }
            catch (error) { item.error = error; /* silent-ok: 儲存被禁用時只用帳號資料 */ }
        }
        const failed = [es, bk].filter(item => item.error);
        let preserved = true;
        for (const item of failed) preserved = _quarantine(item.source, item.raw, item.error) && preserved;
        const loaded = !!used;
        const rawUsed = used?.raw;
        const restoreToAccount = used === bk && (!!es.error || esTs < bkTs);
        if (!loaded) setConfig(makeDefaultConfig());   // 全新帳號或資料無法使用：用預設
        // 有壞資料，且沒有可用版本或原檔備份失敗 → 不可自動覆蓋
        _saveBlocked = failed.length > 0 && (!loaded || !preserved);
        _settingsLoaded = true;                        // ← 之後才允許存檔
        if (_saveBlocked) {
            if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = null; }
            notifyUser(ui('errLoadBlocked'));
        } else if (failed.length) {
            notifyUser(ui('errLoadCorrupt'));
        }
        loadSounds();   // 音效改從 localStorage（跨帳號共用）
        setExpressionSets(CONFIG.expressionSets);
        // 讓帳號與備份都同步為「較新的那份」
        if (loaded && !_saveBlocked) {
            _writeBackup(rawUsed);   // 刷新備份
            if (restoreToAccount) {
                try {
                    if (!Player.ExtensionSettings) Player.ExtensionSettings = {};
                    Player.ExtensionSettings[ES_KEY] = rawUsed;
                    if (typeof ServerPlayerExtensionSettingsSync === 'function') ServerPlayerExtensionSettingsSync(ES_KEY);
                    console.log(`🐈‍⬛ [HSC] ⚠️ 帳號資料落後/遺失（帳號 ts=${esTs} < 備份 ts=${bkTs}），已從本機備份還原並補回帳號`);
                } catch (err) { warnOnce('storage:loadSettings#2', err); }
            }
        }
    }

    let _saveTimer = null;
    function saveSettings(immediate = false) {
        // 尚未完成載入前，一律不存 —— 防止用「還沒讀到的預設值」覆蓋帳號上的真實資料（資料遺失主因）
        if (!_settingsLoaded) return;
        const doSave = () => {
            try {
                if (!_settingsLoaded || !Player) return;
                if (_saveBlocked) { saveSounds(); return; }   // 音效獨立存放，仍可保存
                if (!Player.ExtensionSettings) Player.ExtensionSettings = {}; // 從未有設定的帳號需自建
                const cfg = serializeConfig();
                cfg.ts = Date.now();   // 存檔時間戳（帳號與本機備份共用同一個 → 供載入時比對是否遺失）
                const raw = JSON.stringify(cfg);
                const compressed = LZString.compressToBase64(raw);
                // 存前驗證：壓縮→解壓→比對，壞了就不寫（不覆蓋帳號上的好資料）
                const check = _decodeSaved(compressed);
                if (!check.value) { console.warn('🐈‍⬛ [HSC] 存檔資料驗證失敗，略過本次寫入', check.error); return; }
                Player.ExtensionSettings[ES_KEY] = compressed;
                if (typeof ServerPlayerExtensionSettingsSync === 'function') {
                    ServerPlayerExtensionSettingsSync(ES_KEY);
                }
                _writeBackup(compressed);   // 同步本機備份
                saveSounds();   // 音效另存 localStorage（跨帳號共用）
                setExpressionSets(CONFIG.expressionSets);
            } catch (e) {
                console.warn('🐈‍⬛ [HSC] 設定儲存失敗:', e);
            }
        };
        if (immediate) { if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = null; } doSave(); return; }
        if (_saveTimer) clearTimeout(_saveTimer);
        _saveTimer = setTimeout(() => { _saveTimer = null; doSave(); }, 600);
    }

    // 對外公告：他人查看 profile 時用來判斷是否裝了 HSC / 是否允許編輯
    function publishSharedSettings() {
        try {
            if (!Player || !Player.OnlineSharedSettings) return;
            const em = CONFIG.editModes || { catalyst: 'off', status: 'off', trigger: 'off', wake: 'off', response: 'off' };
            const on = m => m === 'any' || m === 'whitelist';
            const cats = ['catalyst', 'status', 'trigger', 'wake', 'response', 'allowed'];
            const anyEditable = cats.some(k => on(em[k]));
            // 有任何「白名單」類別時，公告展開後的白名單成員編號，讓對方能自行判斷是否可編輯（→ 不可編輯時禁用）
            const needWl = cats.some(k => em[k] === 'whitelist');
            // 保留目前的催眠進度公告（本函式會整包覆寫 HSC，別把 hypno 洗掉；由 publishHypnoState 維護）
            const prevHypno = Player.OnlineSharedSettings[ES_KEY]?.hypno;
            // ★ 只公告「分享需要的狀態」：版本、催眠進度、是否允許編輯、各類權限模式、白名單編號。
            //   文本『內容』一律不進 OnlineSharedSettings（公開可讀）——內容只留在 ExtensionSettings，
            //   有人要編輯時才由 HSC_PermQuery → HSC_PermReply 傳「密本」給他（本端驗證權限），
            //   不合權限者拿不到內容（比照 BCX 的做法）。
            Player.OnlineSharedSettings[ES_KEY] = {
                v: MOD_VER,
                enabled: !!CONFIG.enabled,               // 總開關狀態 → 他人 profile 按鈕可提示「對方停用 HSC」
                hypno: prevHypno || { v: 0, f: false, c: '#f500b4', s: 1, r: 0, inf: false, rb: 1 },
                edit: anyEditable,                       // profile 按鈕是否亮起
                editModes: { catalyst: em.catalyst || 'off', status: em.status || 'off', trigger: em.trigger || 'off', wake: em.wake || 'off', response: em.response || 'off', allowed: em.allowed || 'off' },
                wl: needWl ? Array.from(resolveWhitelistNumbers({ publicOnly: true })) : [],
            };
            if (typeof ServerAccountUpdate?.QueueData === 'function') {
                ServerAccountUpdate.QueueData({ OnlineSharedSettings: Player.OnlineSharedSettings }, true);
            }
            // 通知房內正在看我 profile 的人「權限相關設定變了」→ 他們清快取後重查一次（仿 BCX notifyOfChange）。
            //  極小訊息、去重＋節流佇列；不依賴 BC 是否把 OSS re-sync 到房間，涵蓋 $friend 等不觸發角色同步的變更。
            _broadcastPermChanged();
        } catch (e) {
            console.warn('🐈‍⬛ [HSC] OnlineSharedSettings 公告失敗:', e);
        }
    }

    // HSC_Changed 廣播：debounce 200ms 吸收「連續多次公告」（開設定頁/存檔會連呼叫），只在房內送。
    let _permChangedTimer = null;
    function _broadcastPermChanged() {
        if (_permChangedTimer) return;
        _permChangedTimer = setTimeout(() => {
            _permChangedTimer = null;
            try {
                const inRoom = (typeof ServerPlayerIsInChatRoom === 'function') ? ServerPlayerIsInChatRoom() : true;
                if (inRoom) hscServerSend('HSC_Changed', [{ Tag: 'HSC_Changed' }], { dedupeKey: 'changed', dedupeMs: 500 });
            } catch (err) { warnOnce('storage:_broadcastPermChanged', err); }
        }, 200);
    }

    // ════════════════════════════════════════
    //  催眠進度公告（OnlineSharedSettings.HSC.hypno）
    //  讓房內其他裝了 HSC 的人能在你頭上看到催眠進度球／符咒（參考 LSCG 的狀態同步）。
    //  節流：強控開/關 立即公告；一般數值變化每 6 秒最多一次（催眠值變化緩慢，不洗版伺服器）。
    //   payload：{ v: 量化後的催眠值(0~100), f: 是否強控, c: 符咒顏色, s: 符咒樣式 }
    // ════════════════════════════════════════
    let _hypnoPubKey = '';
    let _hypnoPubForced = false;
    let _hypnoPubAt = 0;
    let _hypnoPubTimer = null;
    function _pushHypno(payload, key) {
        try {
            if (!Player || !Player.OnlineSharedSettings) return;
            if (!Player.OnlineSharedSettings[ES_KEY]) Player.OnlineSharedSettings[ES_KEY] = {};
            Player.OnlineSharedSettings[ES_KEY].hypno = payload;
            if (typeof ServerAccountUpdate?.QueueData === 'function') {
                ServerAccountUpdate.QueueData({ OnlineSharedSettings: Player.OnlineSharedSettings }, true);
            }
            _hypnoPubKey = key;
            _hypnoPubForced = payload.f;
            _hypnoPubAt = Date.now();
        } catch (err) { warnOnce('storage:_pushHypno', err); }
    }
    function publishHypnoState(v, forced, color, style, immediate = false, remSec = 0, inf = false, baseSec = 0) {
        try {
            const val = Math.max(0, Math.min(100, Math.round(v || 0)));
            const bucket = Math.round(val / 5) * 5;          // 量化到 5%，減少公告次數
            //  r=剩餘清醒秒數、inf=無自動清醒(∞)、rb=水位基底秒（他人算填滿比例＋本地平滑倒數用）
            const payload = { v: bucket, f: !!forced, c: color || '#f500b4', s: style || 1,
                              r: Math.max(0, Math.round(remSec || 0)), inf: !!inf, rb: Math.max(1, Math.round(baseSec || 1)) };
            const key = `${payload.v}|${payload.f}|${payload.c}|${payload.s}|${payload.r}|${payload.inf}`;
            const forcedChanged = _hypnoPubForced !== payload.f;
            if (key === _hypnoPubKey && !immediate) return;   // 沒有實質變化
            if (_hypnoPubTimer) { clearTimeout(_hypnoPubTimer); _hypnoPubTimer = null; }
            const gap = Date.now() - _hypnoPubAt;
            if (immediate || forcedChanged || gap >= 6000) {
                _pushHypno(payload, key);
            } else {
                // 節流中：排一次尾端公告，確保最終狀態一定送出
                _hypnoPubTimer = setTimeout(() => { _hypnoPubTimer = null; _pushHypno(payload, key); }, 6000 - gap);
            }
        } catch (err) { warnOnce('storage:publishHypnoState', err); }
    }

    // ── IndexedDB（本機上傳音效 / 大量文本）──
    //  失敗不往外拋：put/delete 回 false、get 回 null、getAll 回 null（空庫回 []），並記錄真正原因。
    function _dbTx(db, store, mode, run, tag, fallback) {
        return new Promise(resolve => {
            const fail = err => { warnOnce(tag, err); resolve(fallback); };
            try {
                const tx = db.transaction(store, mode);
                const req = run(tx.objectStore(store));
                tx.oncomplete = () => resolve(mode === 'readonly' ? (req.result ?? null) : true);
                tx.onabort = () => fail(tx.error);   // 含配額不足：只會觸發 abort
            } catch (err) { fail(err); }
        });
    }
    const HSCDB = {
        db: null,
        open() {
            return new Promise(resolve => {
                const fail = err => { warnOnce('HSCDB.open', err); resolve(false); };
                try {
                    const req = indexedDB.open('liko-hsc', 1);
                    req.onupgradeneeded = e => {
                        const db = e.target.result;
                        if (!db.objectStoreNames.contains('sounds')) db.createObjectStore('sounds', { keyPath: 'id' });
                        if (!db.objectStoreNames.contains('texts'))  db.createObjectStore('texts',  { keyPath: 'key' });
                    };
                    req.onsuccess = () => { this.db = req.result; resolve(true); };
                    req.onerror   = () => fail(req.error);
                } catch (err) { fail(err); }
            });
        },
        put(store, rec)    { return _dbTx(this.db, store, 'readwrite', os => os.put(rec), 'HSCDB.put', false); },
        get(store, key)    { return _dbTx(this.db, store, 'readonly', os => os.get(key), 'HSCDB.get', null); },
        getAll(store)      { return _dbTx(this.db, store, 'readonly', os => os.getAll(), 'HSCDB.getAll', null); },
        delete(store, key) { return _dbTx(this.db, store, 'readwrite', os => os.delete(key), 'HSCDB.delete', false); },
    };

    // ════════════════════════════════════════
    //  匯出 / 匯入（不含語言與音量；本機上傳的音效不匯出）
    // ════════════════════════════════════════
    function downloadSettings(hsc, filename = 'HSC-settings.json') {
        try {
            const data = { plugin: 'Liko-HSC', v: MOD_VER, hsc };
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url  = URL.createObjectURL(blob);
            const a    = document.createElement('a');
            a.href = url; a.download = filename;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            printChat(ui('exportDone'), 6000);
        } catch (e) {
            console.warn('🐈‍⬛ [HSC] 匯出失敗:', e);
            notifyUser(ui('errExport', { msg: e.message }));
        }
    }
    const exportSettings = sections => downloadSettings(pickSections(buildExport(CONFIG), sections));

    function importFailed(e) {
        console.warn('🐈‍⬛ [HSC] 匯入失敗:', e);
        showResultDialog(null, [ui('errImport', { msg: e.message })]);
    }

    // 讓使用者選檔，解析後把設定物件交給 onData
    function pickSettingsFile(onData) {
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = 'application/json,.json';
        inp.onchange = () => {
            const f = inp.files && inp.files[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = () => {
                try {
                    const data  = JSON.parse(String(r.result));
                    if (data.plugin && data.plugin !== 'Liko-HSC') throw new Error('Not an HSC settings file');
                    const saved = data.hsc || data;
                    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new Error('Settings must be an object');
                    onData(saved);
                } catch (e) { importFailed(e); /* silent-ok: importFailed 會記錄並顯示 */ }
            };
            r.onerror = () => { warnOnce('storage:importRead', r.error); showResultDialog(null, [ui('errImportRead')]); };
            r.readAsText(f);
        };
        inp.click();
    }
    function importSettings() {
        pickSettingsFile(saved => {
            const present = presentSections(saved);
            if (!present.length) { showResultDialog(null, [ui('resNone')]); return; }
            showSectionDialog({
                title: ui('xferImportTitle'), confirmLabel: ui('importBtn'),
                disabled: Object.fromEntries(SECTION_IDS.filter(id => !present.includes(id)).map(id => [id, ui('secAbsent')])),
                onConfirm: sections => {
                    try {
                        // 別人套用、仍待許可的網址不能因為自己匯入而順便放行
                        const held = listUntrusted(CONFIG.sounds);
                        const { settings, sounds, applied, report } = mergeImport(CONFIG, saved, { sections });
                        // 本人匯入自己選的檔案 → 其中的網址直接許可
                        if (applied.includes('sounds')) trustSounds(listUntrusted(sounds).filter(url => !held.includes(url)));
                        if (applied.length) applySettings(settings, sounds);
                        if (applied.includes('sounds')) report.sounds.pending = countUntrusted(sounds);
                        showResultDialog(report, applied.length ? [] : [ui('resNone')]);
                    } catch (e) { importFailed(e); /* silent-ok: importFailed 會記錄並顯示 */ }
                },
            });
        });
    }
    // 他人匯入：只覆蓋檔案有提供且有權限的欄位；設定尚未載入或暫停儲存中一律拒絕（回 null）
    function applyRemoteSettings(incoming, textKeys) {
        if (!_settingsLoaded || _saveBlocked) return null;
        const { settings, sounds, applied, report } = mergeImport(CONFIG, incoming, { remote: true, textKeys });
        if (applied.length) applySettings(settings, sounds);
        if (applied.includes('sounds')) report.sounds.pending = countUntrusted(sounds);
        return report;
    }

export {
    applySettings,
    mergeDefaults,
    estimateESBytes,
    serializeConfig,
    SND_LS_KEY,
    loadSounds,
    saveSounds,
    waitForExtensionSettings,
    loadSettings,
    saveSettings,
    publishSharedSettings,
    publishHypnoState,
    HSCDB,
    exportSettings,
    importSettings,
    downloadSettings,
    pickSettingsFile,
    applyRemoteSettings,
};
