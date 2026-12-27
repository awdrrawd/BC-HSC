import { cleanStringList } from '../util/text.js';
    // 深合併：以 defaults 為底，用 saved 覆蓋（陣列直接取代）
    function mergeDefaults(defaults, saved) {
        if (Array.isArray(defaults)) return Array.isArray(saved) ? saved : defaults;
        if (defaults && typeof defaults === 'object') {
            const out = {};
            for (const k of Object.keys(defaults)) {
                out[k] = (saved && typeof saved === 'object' && Object.hasOwn(saved, k)) ? mergeDefaults(defaults[k], saved[k]) : defaults[k];
            }
            return out;
        }
        return typeof saved === typeof defaults && (typeof saved !== 'number' || Number.isFinite(saved)) ? saved : defaults;
    }

    // 套用一份 saved 設定（含各種舊版欄位遷移）
    function normalizeSettings(defaults, input) {
        if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Settings must be an object');
        const saved = structuredClone(input);
        // 舊版 nameCensor(布林) → 三態字串（true→僅玩家 / false→關）
        if (typeof saved.nameCensor === 'boolean') saved.nameCensor = saved.nameCensor ? 'player' : 'off';
        // 舊版編輯權限遷移 → editModes.catalyst（催眠文本）
        if (saved.editModes === undefined) {
            let m = 'off';
            if (saved.allowEditMode === 'any' || saved.allowEditMode === 'whitelist') m = saved.allowEditMode;
            else if (saved.allowOthersEdit) m = 'any';
            saved.editModes = { catalyst: m, status: 'off', trigger: 'off' };
        }
        // 舊版深度（分層強度）→ 新版（開/關 + 扁平效果）遷移
        if (saved.depthMax !== undefined && saved.depthEnabled === undefined) {
            saved.depthEnabled = saved.depthMax > 0;
        }
        if ((saved.depthLight || saved.depthMed || saved.depthHeavy) && saved.depthEffects === undefined) {
            const L = saved.depthLight || {}, M = saved.depthMed || {}, H = saved.depthHeavy || {};
            saved.depthEffects = {
                smoke: !!L.smoke, chatDanmaku: !!L.chatDanmaku, ghost: !!L.ghost,
                figureBlur: !!M.figureBlur, sfx: !!M.sfx, fade: !!M.fade,
                chatlogBlur: !!H.chatlogBlur, pant: !!(L.pant || M.pant || H.pant),
            };
        }
        // 舊版 wakeWord(單字串) → wakeWords(清單)
        if (typeof saved.wakeWord === 'string' && saved.wakeWords === undefined) {
            saved.wakeWords = saved.wakeWord.trim() ? [saved.wakeWord.trim()] : [];
        }
        // 舊版 arousal(布林)/arousalStep(單值) → 語音/日常 兩個興奮值
        if (saved.arousalStep !== undefined && saved.arousalStepVoice === undefined) {
            saved.arousalStepVoice = saved.arousalStep;
            saved.arousalStepDepth = saved.arousalStep;
        } else if (saved.arousal !== undefined && saved.arousalStepVoice === undefined) {
            const v = saved.arousal ? 5 : 0;
            saved.arousalStepVoice = v; saved.arousalStepDepth = v;
        }
        const result = mergeDefaults(structuredClone(defaults), saved);
        for (const key of ['whitelist', 'importWhitelist']) result[key] = [...new Set(result[key].filter(v =>
            (Number.isSafeInteger(v) && v > 0) || ['$owner', '$lover', '$friend', '$white'].includes(v)))];
        result.expressionSets = result.expressionSets.filter(v => v && typeof v === 'object' && !Array.isArray(v)).slice(0, 10)
            .map(v => Object.fromEntries(['Eyebrows', 'Eyes', 'Eyes2', 'Mouth', 'Blush', '右眼_Luzi', '左眼_Luzi']
                .filter(key => Object.hasOwn(v, key))
                .map(key => [key, typeof v[key] === 'string' ? v[key] : null])));
        const ranges = { volume: [0, 100], intensity: [0.1, 3], autoWakeMin: [15, 99], hypnoExtendSec: [10, 990], depthIntervalMin: [1, 99], hypnoAnimStyle: [1, 12], arousalStepVoice: [0, 20], arousalStepDepth: [0, 20], hypnoVoiceStep: [0, 20], hypnoDepthStep: [0, 20] };
        for (const [key, [min, max]] of Object.entries(ranges)) result[key] = Math.max(min, Math.min(max, result[key]));
        // 顏色會進入 CSS／innerHTML（效果演示）與公告；只接受 #rrggbb，匯入或同步來的惡意字串一律退回預設。
        if (typeof result.hypnoAnimColor !== 'string' || !/^#[0-9a-f]{6}$/i.test(result.hypnoAnimColor)) result.hypnoAnimColor = defaults.hypnoAnimColor;
        for (const key of ['customTexts', 'emoteList', 'wakeWords', 'responseList', 'allowedPhrases', 'triggerWords']) result[key] = result[key].filter(v => typeof v === 'string');
        for (const key of Object.keys(result.editModes)) if (!['off', 'whitelist', 'any'].includes(result.editModes[key])) result.editModes[key] = defaults.editModes[key];
        for (const [key, values] of Object.entries({ nameCensor: ['off', 'player', 'network'], climaxMode: ['orgasm', 'always'], faceCensorStyle: ['circle', 'line'], textSource: ['ES', 'DB'], soundSource: ['ES', 'DB'] })) if (!values.includes(result[key])) result[key] = defaults[key];
        return result;
    }

// 所有設定預設持久化；僅明確排除本機音效，避免新增欄位漏存。
function serializeSettings(config) {
    const { sounds: _sounds, ...saved } = structuredClone(config);
    saved.v = 2;
    if (saved.textSource !== 'ES') saved.customTexts = [];
    return saved;
}
// ── 匯出／匯入 ──
// 個人偏好：任何匯出都不帶，匯入時也保留本機值
const LOCAL_KEYS = ['lang', 'volume', 'muted'];
// 跨玩家匯入／匯出另外排除：總開關、權限名單與文本儲存位置只能由本人決定
const OWNER_KEYS = ['enabled', 'whitelist', 'editModes', 'importWhitelist', 'textSource'];
const excludedKeys = remote => (remote ? [...LOCAL_KEYS, ...OWNER_KEYS] : LOCAL_KEYS);

// 匯出／匯入視窗的勾選項目；新增設定欄位時必須歸入其中一組（測試會檢查）
const SECTION_KEYS = {
    basic: ['enabled', 'voiceEnabled', 'depthEnabled', 'hypnoEnabled', 'hypnoClimax', 'seeOthersPant', 'seeOthersHypno',
        'seeOthersTalisman', 'showProfileButton', 'whitelist', 'editModes', 'importWhitelist'],
    voice: ['intensity', 'arousalStepVoice', 'hypnoVoiceStep', 'pinkFlash', 'hypnoSpiral', 'hypnoWaves', 'screenDistort',
        'vignette', 'danmaku', 'steamParticles', 'expression', 'chatFade', 'climax', 'climaxMode', 'sound', 'centerHeadshot',
        'dualSound', 'emoteEnabled'],
    daily: ['depthIntervalMin', 'arousalStepDepth', 'hypnoDepthStep', 'depthEffects'],
    state: ['autoWake', 'autoWakeMin', 'hypnoExtend', 'hypnoExtendSec', 'forcedGrowthDiv', 'hypnoAnimEnabled', 'hypnoAnimStyle',
        'hypnoAnimColor', 'headTalisman', 'faceCensor', 'faceCensorStyle', 'nameCensor', 'crowd', 'stateDanmakuChat',
        'stateDanmakuWhisper', 'stateMsgSmoke', 'stateMsgInterfere'],
    expr: ['expressionSets'],
    sounds: ['sounds', 'soundSource'],
    texts: ['textSource', 'customTexts', 'emoteList', 'triggerWords', 'wakeWords', 'responseList', 'allowedPhrases'],
};
const SECTION_IDS = Object.keys(SECTION_KEYS);
// 文本清單 → 對應的編輯權限類別（editModes）
const TEXT_PERMS = { customTexts: 'catalyst', emoteList: 'status', triggerWords: 'trigger', wakeWords: 'wake', responseList: 'response', allowedPhrases: 'allowed' };
const sectionKeys = (incoming, id, remote) => SECTION_KEYS[id].filter(k => !excludedKeys(remote).includes(k) && Object.hasOwn(incoming, k));
/** 匯入檔裡實際有內容的項目。 */
const presentSections = (incoming, { remote = false } = {}) => SECTION_IDS.filter(id => sectionKeys(incoming, id, remote).length);
/** 只保留勾選項目的欄位（保留版本號）。 */
function pickSections(data, sections = SECTION_IDS) {
    const keys = new Set(['v', ...sections.flatMap(id => SECTION_KEYS[id] || [])]);
    return Object.fromEntries(Object.entries(data).filter(([k]) => keys.has(k)));
}

const SOUND_SLOTS = { hypno: 5, climax: 5, depth: 3, voice: 3 };
const isSoundUrl = v => typeof v === 'string' && v.length <= 500 && /^https?:\/\//i.test(v);
// 依分類處理音效格；keep(匯入值, 本機值) 決定每格內容
function mapSounds(source, local, keep) {
    return Object.fromEntries(Object.entries(SOUND_SLOTS).map(([cat, max]) => {
        if (!Array.isArray(source?.[cat])) return [cat, [...(local?.[cat] || [])]];
        return [cat, Array.from({ length: Math.min(max, Math.max(source[cat].length, local?.[cat]?.length || 0)) },
            (_, i) => keep(source[cat][i], local?.[cat]?.[i]))];
    }));
}

/** 匯出內容：音效只帶網址，本機上傳（idb:）的格子留空。 */
function buildExport(config, { remote = false } = {}) {
    const data = serializeSettings(config);
    for (const key of excludedKeys(remote)) delete data[key];
    data.sounds = mapSounds(config.sounds, null, v => (isSoundUrl(v) ? v : ''));
    return data;
}

/**
 * 匯入結果。只覆蓋「有勾選且檔案有提供」的欄位，其餘保留 current。
 * textKeys：可寫入的文本清單（null = 不限制，僅限本人匯入）。
 * 匯入的空格不會蓋掉本機上傳的音效。
 */
function mergeImport(current, incoming, { remote = false, sections = SECTION_IDS, textKeys = null } = {}) {
    const normalized = normalizeSettings(current, incoming);
    const settings = structuredClone(current);
    let sounds = structuredClone(current.sounds);
    const applied = [], report = {};
    for (const id of SECTION_IDS) {
        const keys = sectionKeys(incoming, id, remote);
        if (!keys.length) { report[id] = { status: 'absent' }; continue; }
        if (!sections.includes(id)) { report[id] = { status: 'skipped' }; continue; }
        const entry = report[id] = { status: 'ok', denied: [], adjusted: 0, badSounds: 0 };
        const before = applied.length;
        for (const key of keys) {
            if (textKeys && TEXT_PERMS[key] && !textKeys.has(key)) { entry.denied.push(TEXT_PERMS[key]); continue; }
            if (key === 'sounds') {
                sounds = mapSounds(incoming.sounds, current.sounds, (next, old) => {
                    if (isSoundUrl(next)) return next;
                    if (next) entry.badSounds++;
                    return typeof old === 'string' && old.startsWith('idb:') ? old : '';
                });
                applied.push(key);
                continue;
            }
            const raw = incoming[key];
            let value = normalized[key];
            // 型別或選項不合格的單值不套用；超出範圍的數字套用夾限後的值
            if ((raw === null || typeof raw !== 'object') && raw !== value) {
                entry.adjusted++;
                if (!(Number.isFinite(raw) && typeof value === 'number')) continue;
            }
            // 他人送來的文字清單：限制筆數與長度，避免撐爆帳號儲存空間
            if (remote && TEXT_PERMS[key]) value = cleanStringList(value, 200, 500);
            if (Array.isArray(raw) && Array.isArray(value)) entry.adjusted += Math.max(0, raw.length - value.length);
            settings[key] = structuredClone(value);
            applied.push(key);
        }
        const wrote = applied.length > before;
        if (entry.denied.length) entry.status = wrote ? 'partial' : 'denied';
        else if (!wrote) entry.status = 'failed';
    }
    delete settings.sounds;
    return { settings, sounds, applied, report };
}

/** 合併跨玩家匯入結果：local 是送出端整理的結果，peer 是對方回報（不可信，只取已知值）。 */
function mergeReports(local, peer) {
    const count = v => (Number.isSafeInteger(v) && v > 0 ? Math.min(v, 999) : 0);
    const cats = Object.values(TEXT_PERMS);
    return Object.fromEntries(Object.entries(local).map(([id, mine]) => {
        const theirs = peer?.[id];
        if (!theirs || !['ok', 'partial'].includes(mine.status)) return [id, mine];
        const out = { ...mine };
        if (['partial', 'denied', 'failed', 'waiting'].includes(theirs.status)) out.status = theirs.status;
        const extra = Array.isArray(theirs.denied) ? theirs.denied.filter(c => cats.includes(c)) : [];
        out.denied = [...new Set([...(mine.denied || []), ...extra])];
        out.pending = count(theirs.pending);
        return [id, out];
    }));
}
export { mergeDefaults, normalizeSettings, serializeSettings, buildExport, mergeImport, mergeReports, presentSections, pickSections,
    SECTION_KEYS, SECTION_IDS, TEXT_PERMS, LOCAL_KEYS };
