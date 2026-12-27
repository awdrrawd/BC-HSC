import { transientEffects } from './lifecycle.js';
import { notifyUser, printChat } from '../core/commands.js';
import { CONFIG } from '../core/config.js';
import { isSoundTrusted } from '../core/sound-trust.js';
import { soundUrl, fetchAsset, toPagesUrl } from '../util/icons.js';
import { checkMedia, fetchChecked } from '../core/media-check.js';
import { EXT } from '../ui/preference.js';
import { HSCDB, saveSettings } from '../core/storage.js';
import { ui } from '../expansion/i18n.js';
import { warnOnce } from '../util/diag.js';

    // ════════════════════════════════════════
    //  聲音系統
    //  音源系統：預載 GitHub 音源，有快取才播放
    //  載入失敗 → 本地聊天訊息提示（10秒後自動消失）
    //  音源來自 https://www.pincree.jp/
    // ════════════════════════════════════════
    // 音源：CDN（jsDelivr）優先、失效回退 Pages（見 fetchAsset）。
    //  URL 同時當快取鍵並會存進 CONFIG.sounds；音源穩定、不需像翻譯那樣即時更新，適合走 CDN。
    const SND_BASE = soundUrl('');

    // 內建音效庫（唯一一份；「其他」可從這裡挑選，依類別分組）
    const SOUND_PRESETS = [
        { url: SND_BASE + 'groan-KitakamiTsubasa01_pincree_.mp3',        cat: '催眠', name: '呻吟1' },
        { url: SND_BASE + 'groan-KitakamiTsubasa02_pincree_.mp3',        cat: '催眠', name: '呻吟2' },
        { url: SND_BASE + 'groan-KitakamiTsubasa03_pincree_.mp3',        cat: '催眠', name: '呻吟3' },
        { url: SND_BASE + 'groan-KitakamiTsubasa04_pincree_.mp3',        cat: '催眠', name: '呻吟4' },
        { url: SND_BASE + 'cum-KitakamiTsubasa_pincree_.mp3',            cat: '高潮', name: '高潮' },
        { url: SND_BASE + 'short-Heartbeat_vita-chi_.mp3',               cat: '短音', name: '心跳' },
        { url: SND_BASE + 'short-Whip-universfield_pixabay_.mp3',        cat: '短音', name: '鞭打' },
        { url: SND_BASE + 'short-Whip2-universfield_pixabay_.mp3',       cat: '短音', name: '鞭打2' },
        { url: SND_BASE + 'long-Whips-dragon-studio_pixabay_.mp3',       cat: '長音', name: '連續鞭打' },
        { url: SND_BASE + 'short-WindChime-wingsoarstudio_pixabay_.mp3', cat: '短音', name: '風鈴' },
        { url: SND_BASE + 'short-Bell-soundreality_pixabay_.mp3',        cat: '短音', name: '鍾聲' },
        { url: SND_BASE + 'short-BeepTone_vita-chi.mp3',                 cat: '短音', name: 'Beep音' },
        { url: SND_BASE + 'short-Pointer_vita-chi_.mp3',                 cat: '短音', name: '指針' },
        { url: SND_BASE + 'long-Pointers_vita-chi_.mp3',                 cat: '長音', name: '連續指針' },
    ];

    // 各分類的內建預設音效（空格時生效；effect 播放也以此後備）
    const SOUND_DEFAULTS = {
        hypno:  SOUND_PRESETS.filter(p => p.cat === '催眠').map(p => p.url),  // 呻吟 ×4
        voice:  [SND_BASE + 'short-Heartbeat_vita-chi_.mp3'],                 // 催眠2＝心跳
        climax: [SND_BASE + 'cum-KitakamiTsubasa_pincree_.mp3'],              // 高潮
        depth:  [SND_BASE + 'long-Pointers_vita-chi_.mp3'],                   // 深度
    };

    const _soundBufferCache = new Map(); // url → AudioBuffer
    let _audioCtx = null;

    function _getAudioCtx() {
        if (!_audioCtx || _audioCtx.state === 'closed') {
            _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (_audioCtx.state === 'suspended') _audioCtx.resume();
        return _audioCtx;
    }

    // HSC 專用總音量：只影響本插件的音效，與 BC 的音量設定互不相干
    let _masterGain = null;
    const _masterVolume = () => (CONFIG.muted ? 0 : CONFIG.volume / 100);
    function _getMasterGain(ctx) {
        if (!_masterGain || _masterGain.context !== ctx) {
            _masterGain = ctx.createGain();
            _masterGain.connect(ctx.destination);
        }
        return _masterGain;
    }
    // 音量／靜音變更後呼叫，播放中的音效立即生效
    function applyVolume() {
        if (_masterGain) _masterGain.gain.value = _masterVolume();
    }

    // 預載所有音源（進房間後呼叫一次）
    // 失敗時用 printChat 留訊息（10 秒後自動消失）
    function preloadSounds() {
        // 預載各類別實際會用到的預設音源，避免首次效果才開始下載／解碼。
        const list = [...new Set(Object.values(SOUND_DEFAULTS).flat())];
        if (!list.length) return;
        let _failNotified = false;
        list.forEach(url => {
            if (_soundBufferCache.has(url)) return;
            const ctx = _getAudioCtx();
            fetchAsset(url)
                .then(r => {
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.arrayBuffer();
            })
                .then(ab => ctx.decodeAudioData(ab))
                .then(buf => {
                _soundBufferCache.set(url, buf);
            })
                .catch(e => {
                warnOnce(`sound:preload:${url}`, e);
                // 每次重新進房間只通知一次，避免多個 URL 連續刷訊息
                if (!_failNotified) {
                    _failNotified = true;
                    // 延遲 3 秒，等玩家看完催眠特效再顯示
                    setTimeout(() => {
                        printChat(
                            ui('errSoundLoad'),
                            10000  // 10 秒後消失
                        );
                    }, 3000);
                }
            });
        });
    }

    // 內建音源保留 CDN→Pages 回退；其他網址一律下載後檢測
    function loadRemoteSound(url) {
        if (toPagesUrl(url) === url) return fetchChecked(url);
        return fetchAsset(url, { referrerPolicy: 'no-referrer' }).then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.arrayBuffer();
        });
    }

    function failureText(url, err) {
        const code = err?.name === 'EncodingError' ? 'type' : err?.message;
        const known = { type: 'sndReasonType', mismatch: 'sndReasonMismatch', size: 'sndReasonSize' };
        const reason = known[code] ? ui(known[code]) : /^HTTP /.test(code) ? code : ui('sndReasonNetwork');
        return ui('sndCheckFail', { url, reason });
    }

    // ── 通用音效解析 / 播放（支援 URL 與本機 idb:<id>）──
    function resolveSoundBuffer(entry, onError) {
        return new Promise(resolve => {
            if (!isSoundTrusted(entry)) return resolve(null);   // 未許可的網址不連線
            if (_soundBufferCache.has(entry)) return resolve(_soundBufferCache.get(entry));
            const ctx = _getAudioCtx();
            const load = entry.startsWith('idb:')
                ? HSCDB.get('sounds', entry.slice(4)).then(rec => rec?.bytes ?? null)
                : loadRemoteSound(entry);
            load.then(ab => ab ? ctx.decodeAudioData(ab.slice(0)) : null)
                .then(buf => { if (buf) _soundBufferCache.set(entry, buf); resolve(buf); })
                .catch(err => {
                    warnOnce(`sound:load:${entry}`, err);
                    onError?.(err);
                    resolve(null);
                });
        });
    }
    const sources = new Set();
    transientEffects.onStop(() => {
        for (const src of sources) { try { src.stop(); } catch { /* silent-ok: 已停止的音源 */ } }
        sources.clear();
        _previewSrc = null;
    });
    let _previewSrc = null;   // 目前的試聽音源（換一個會停掉前一個）
    function playSoundEntry(entry, vol = 0.8, stopPrev = false, onError) {
        const active = transientEffects.checkpoint();
        resolveSoundBuffer(entry, onError).then(buf => {
            if (!active()) return;
            if (!buf) return;
            try {
                if (stopPrev && _previewSrc) { try { _previewSrc.stop(); } catch { /* silent-ok: 已停止的音源 */ } _previewSrc = null; }
                const ctx = _getAudioCtx();
                const src = ctx.createBufferSource(); src.buffer = buf;
                const g = ctx.createGain(); g.gain.value = Math.min(Math.max(vol, 0), 1);
                src.connect(g); g.connect(_getMasterGain(ctx)); applyVolume(); src.start();
                sources.add(src);
                if (stopPrev) _previewSrc = src;
                src.onended = () => { sources.delete(src); src.disconnect(); g.disconnect(); if (_previewSrc === src) _previewSrc = null; };
            } catch (err) { warnOnce('sound:playSoundEntry', err); }
        });
    }
    // 播放某分類的隨機一個（hypno/climax/depth/voice）；無設定回傳 false
    function playSoundCategory(cat, vol = 0.8, useDefault = true) {
        let list = ((CONFIG.sounds && CONFIG.sounds[cat]) || []).filter(isSoundTrusted);   // 全部未許可時改用內建預設
        if (list.length === 0 && useDefault) list = SOUND_DEFAULTS[cat] || [];
        if (list.length === 0) return false;
        playSoundEntry(list[Math.floor(Math.random() * list.length)], vol);
        return true;
    }
    // 本機檔案上傳 → 存 IndexedDB，設定為 idb:<id>
    function uploadSoundFile(cat, idx) {
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = 'audio/*';
        inp.onchange = () => {
            const f = inp.files && inp.files[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = async () => {
                const check = checkMedia(r.result, { url: 'file:///' + encodeURIComponent(f.name) });
                if (!check.ok) { notifyUser(ui('sndCheckFail', { url: f.name, reason: check.reason })); return; }
                const id = 'snd_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
                const name = f.name.replace(/\.[^.]+$/, '');   // 去副檔名當名稱
                if (!await HSCDB.put('sounds', { id, name, bytes: r.result })) {
                    notifyUser(ui('errSoundStore'));
                    return;   // 不可把格子指向不存在的紀錄
                }
                _sndNameCache[id] = name;
                CONFIG.sounds[cat][idx] = 'idb:' + id;
                saveSettings();
                EXT._localLoaded = false;   // 讓音效庫重新載入顯示
            };
            r.onerror = () => { warnOnce('sound:uploadRead', r.error); notifyUser(ui('errSoundRead')); };
            r.readAsArrayBuffer(f);
        };
        inp.click();
    }
    const _sndNameCache = {}; // id -> filename（顯示用）

    // 刪除一個本機音效（從 DB 移除、清掉所有引用的格子、刷新音效庫）
    async function deleteLocalSound(id) {
        const ref = 'idb:' + id;
        if (!await HSCDB.delete('sounds', id)) {
            notifyUser(ui('errSoundDelete'));
            return;
        }
        for (const cat in CONFIG.sounds) {
            CONFIG.sounds[cat] = (CONFIG.sounds[cat] || []).map(e => (e === ref ? '' : e));
        }
        delete _sndNameCache[id];
        saveSettings();
        EXT._localLoaded = false;
    }

    // 播放催眠喘息聲（催眠分類，含預設後備）
    function triggerBreathSound(scale = 1) {
        if (!CONFIG.sound) return;
        const vol = Math.min(0.5 + scale * 0.15, 0.9);
        playSoundCategory('hypno', vol);
    }


export {
    SND_BASE,
    SOUND_PRESETS,
    SOUND_DEFAULTS,
    _soundBufferCache,
    _sndNameCache,
    _getAudioCtx,
    applyVolume,
    preloadSounds,
    resolveSoundBuffer,
    playSoundEntry,
    playSoundCategory,
    uploadSoundFile,
    failureText,
    deleteLocalSound,
    triggerBreathSound,
};
