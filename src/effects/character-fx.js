import { transientEffects } from './lifecycle.js';
import { createExpressionState } from './expression-state.js';
import { CONFIG } from '../core/config.js';
import { _emitBreathPuff, breathIntervalMs } from './breath.js';
import { BODY_PANT_DY, DEPTH_PANT_EXTRA, HEAD_OFFSET, _cachedRect, _cachedScaleX, _charDrawPos, getBodyAnchorScreen, getCenterHeadshotGeom, otherCharMouthScreenPos, refreshCanvasCache } from '../util/geometry.js';
import { getOverlay } from '../util/util.js';
import { HSC_Z } from '../util/zlayers.js';
import { hscServerSend } from '../core/net.js';
import { warnOnce } from '../util/diag.js';

    // ════════════════════════════════════════
    //  8. 表情
    // ════════════════════════════════════════
    //  BC 有兩個眼睛組：Eyes(右眼) / Eyes2(左眼)；WCE 再對應 右眼_Luzi / 左眼_Luzi
    function saveExpression() {
        const groups = ["Eyebrows", "Eyes", "Eyes2", "Mouth", "Blush", "右眼_Luzi", "左眼_Luzi"];
        const saved  = {};
        for (const g of groups) {
            const item = Player.Appearance.find(a => a.Asset.Group.Name === g);
            saved[g]   = item?.Property?.Expression ?? null;
        }
        return saved;
    }

    // 把一組表情展開成各群組要套用的值（雙眼預設一致；含 Luzi）
    function _expandExpr(exprObj) {
        const eyes  = exprObj.Eyes ?? null;
        const eyes2 = (exprObj.Eyes2 !== undefined) ? exprObj.Eyes2 : eyes;  // 沒指定左眼 → 跟右眼一致
        return {
            Eyebrows:   exprObj.Eyebrows ?? null,
            Eyes:       eyes,
            Eyes2:      eyes2,
            Mouth:      exprObj.Mouth ?? null,
            Blush:      exprObj.Blush ?? null,
            '右眼_Luzi': exprObj['右眼_Luzi'] !== undefined ? exprObj['右眼_Luzi'] : eyes,
            '左眼_Luzi': exprObj['左眼_Luzi'] !== undefined ? exprObj['左眼_Luzi'] : eyes2,
        };
    }

    function applyExpression(exprObj) {
        const map = _expandExpr(exprObj);
        // 一次寫完所有部位，避免逐部位同步留下中間狀態；左右眼保持獨立。
        for (const item of Player.Appearance) {
            const group = item.Asset.Group.Name;
            if (!Object.hasOwn(map, group)) continue;
            item.Property ??= {};
            item.Property.Expression = map[group];
        }
        // 與原生表情設定相同，取消被替換部位的舊計時表情，避免稍後覆蓋還原值。
        if (Player.ExpressionQueue) {
            Player.ExpressionQueue = Player.ExpressionQueue.filter(({ Group }) => !Object.hasOwn(map, Group));
        }
        CharacterRefresh(Player, false, false);
        // 與原生玩家換表情一致，使用 Name / Group 專用封包同步暫態臉部表情。
        // R132 !6666 已修復完整外觀壓縮遺失群組表情；保留此路徑兼容修復前後版本，
        // 不修改遊戲打包函式，也不需要依版本切換同步方式。
        // 全部部位寫完、刷新一次後才同步；Emoticon 不屬於 HSC，不能代送。
        try {
            for (const item of Player.Appearance) {
                const group = item.Asset.Group.Name;
                if (Object.hasOwn(map, group)) ChatRoomCharacterExpressionUpdate(Player, group);
            }
        } catch (e) {
            console.warn('🐈‍⬛ [HSC] 表情外觀同步失敗:', e);
        }
    }

    // 共用原始快取；每個語音、深度與強控效果持有自己的識別碼。
    const expressionState = createExpressionState(saveExpression, applyExpression);
    const pushExprEffect = expressionState.push;
    const popExprEffect = expressionState.pop;
    const clearExprEffects = expressionState.clear;
    // Optional interoperability: HSC still applies/restores its own face without LCE.
    function getExpressionState() {
        const state = expressionState.getState();
        return { ...state, groups: state.active ? Object.keys(_expandExpr({})) : [] };
    }

    // 取某表情組的有效值清單（含 null=無表情），用於設定頁循環選擇
    const _exprOptCache = {};
    function getExpressionOptions(group) {
        if (_exprOptCache[group]) return _exprOptCache[group];
        let arr = [];
        try {
            const item = Player?.Appearance?.find(a => a.Asset.Group.Name === group);
            const g = item?.Asset?.Group
                   || (typeof AssetGroupGet === 'function' ? AssetGroupGet(Player?.AssetFamily || 'Female3DCG', group) : null);
            if (g && Array.isArray(g.AllowExpression)) arr = [...g.AllowExpression];
        } catch (err) { warnOnce('character-fx:getExpressionOptions', err); }
        if (!arr.includes(null)) arr = [null, ...arr];
        _exprOptCache[group] = arr;
        return arr;
    }
    // 循環切換某表情組的值
    function cycleExpression(setObj, group, dir = 1) {
        const opts = getExpressionOptions(group);
        const cur  = setObj[group] ?? null;
        let idx = opts.indexOf(cur); if (idx < 0) idx = 0;
        idx = (idx + dir + opts.length) % opts.length;
        setObj[group] = opts[idx];
    }
    // 截目前 Player 臉部成 Image（給設定頁臉部預覽）
    function captureFaceImage(cb, srcCanvas) {
        try {
            const src = srcCanvas || (Player && Player.Canvas);
            if (!src || !src.width) return;
            const SZ = 320;
            const cv = document.createElement('canvas'); cv.width = cv.height = SZ;
            const c  = cv.getContext('2d');
            const side = 210;
            const cropX = src.width / 2 - side / 2;
            c.drawImage(src, cropX, 740, side, side, 0, 0, SZ, SZ);
            const img = new Image();
            img.onload = () => cb(img);
            img.src = cv.toDataURL('image/webp', 0.9);
        } catch (err) { warnOnce('character-fx:captureFaceImage', err); }
    }

    // ════════════════════════════════════════
    //  9. 興奮度
    // ════════════════════════════════════════
    // 興奮條震動：用 BC 原生 VibratorLevel（DrawArousalMeter 每幀讀取 → 免 CharacterRefresh）。
    //  BC 的更新迴圈會把 VibratorLevel 歸零，所以在震動期間每 ~50ms 重設一次維持；
    //  結束時歸零，交還給 BC 依實際玩具重算。
    let _vibeUntil = 0, _vibeTimer = null;
    transientEffects.onStop(() => {
        if (_vibeTimer) {
            clearInterval(_vibeTimer);
            if (typeof Player !== 'undefined' && Player.ArousalSettings) Player.ArousalSettings.VibratorLevel = 0;
        }
        _vibeTimer = null;
        _vibeUntil = 0;
        _chatFadeUntil = 0;
        _centerHeadEl?.remove();
        _centerHeadEl = null;
        for (const key of Object.keys(_otherPantUntil)) {
            delete _otherPantUntil[key]; delete _otherPantActive[key]; delete _otherPantInten[key];
        }
    });
    function triggerArousalMeterVibe(durationMs = 5000, level = 4) {
        if (typeof Player === 'undefined' || !Player.ArousalSettings) return;
        _vibeUntil = Date.now() + durationMs;   // 持續震動 5 秒（期間再觸發只延長）
        const tick = () => {
            if (typeof Player === 'undefined' || !Player.ArousalSettings) { if (_vibeTimer) { clearInterval(_vibeTimer); _vibeTimer = null; } return; }
            if (Date.now() >= _vibeUntil) {
                Player.ArousalSettings.VibratorLevel = 0;
                if (_vibeTimer) { clearInterval(_vibeTimer); _vibeTimer = null; }
                return;
            }
            // 每 ~50ms 補寫（BC 更新迴圈會歸零 VibratorLevel），並持續刷新 ChangeTime
            //  → 讓 DrawArousalGlow 的抖動幅度(AnimFactor)維持在最大，看起來是「連續」而非一閃一閃。
            Player.ArousalSettings.VibratorLevel = level;
            Player.ArousalSettings.ChangeTime = (typeof CommonTime === 'function') ? CommonTime() : Date.now();
        };
        tick();
        if (!_vibeTimer) _vibeTimer = setInterval(tick, 50);
    }

// 催眠高潮：因催眠而達到高潮。興奮系統未啟用（Inactive）時不作用。
//   climax=true  → 保證正常高潮：ActivityOrgasmRuined=false + ActivityOrgasmStart（OrgasmStage=2，直接釋放，
//                  跳過玩家自己才會出現的「抵抗小遊戲」，所以一定會高潮）。
//   climax=false → 邊緣效果：把興奮拉到臨界 99（BC 到 100 才觸發），只吊在邊緣、不釋放。
function hypnoOrgasm(climax) {
    try {
        if (typeof Player === 'undefined' || !Player.ArousalSettings) return;
        if (Player.ArousalSettings.Active === 'Inactive') return;
        if (climax) {
            if (typeof ActivitySetArousal === 'function') ActivitySetArousal(Player, 100);
            try { window.ActivityOrgasmRuined = false; } catch { /* silent-ok: 唯讀全域時略過 */ }
            if (typeof ActivityOrgasmStart === 'function') ActivityOrgasmStart(Player);
            else if (typeof ActivityOrgasmPrepare === 'function') ActivityOrgasmPrepare(Player);   // 舊版後備
        } else {
            if (typeof ActivitySetArousal === 'function') ActivitySetArousal(Player, 99);   // 邊緣：吊在臨界
        }
    } catch (e) { console.warn('🐈‍⬛ [HSC] 催眠高潮觸發失敗:', e); }
}

function addArousal(kind) {
    const step = (kind === 'depth' ? CONFIG.arousalStepDepth : CONFIG.arousalStepVoice) || 0;
    if (step <= 0) return 1;   // 0 = 停用（仍回傳 1，讓彈幕數量等不歸零）
    try {
        if (!Player.ArousalSettings || Player.ArousalSettings.Active === "Inactive") return 1;
        const current = Player.ArousalSettings.Progress ?? 0;
        const newVal = Math.min(current + step, 100);
        ActivitySetArousal(Player, newVal);
        if (newVal > current) triggerArousalMeterVibe();   // 興奮成長 → 興奮條震動（BC 原生 VibratorLevel）
        return step;
    } catch (e) {
        console.error("[HSC] addArousal 錯誤:", e);
        return 1;
    }
}

    // ════════════════════════════════════════
    //  以 BC 原生流程送出「一般說話」：會依目前堵嘴等級／嬰兒語／口吃做胡言亂語處理
    //  （直接 ServerSend Type:'Chat' 會繞過堵嘴，所以一律走這裡）
    //  優先序：ChatRoomGenerateChatRoomChatMessage（含 NoSpeechGarble 的 Original 夾帶、OOC 自動補括號）
    //        → SpeechTransformProcess 手動處理 → 都沒有就不送（寧可不說也不能無視堵嘴）
    // ════════════════════════════════════════
    function sendGarbledChat(text) {
        const msg = String(text ?? '').trim();
        if (!msg || typeof ServerSend !== 'function') return false;
        try {
            // 主人的「禁止說話」規則同樣適用於自動說話
            if (typeof ChatRoomOwnerPresenceRule === 'function' && ChatRoomOwnerPresenceRule('BlockTalk', null)) return false;
        } catch (err) { warnOnce('character-fx:sendGarbledChat', err); }
        let data = null;
        try {
            if (typeof ChatRoomGenerateChatRoomChatMessage === 'function') {
                // replyId 傳 null：不要誤把玩家正在回覆的訊息綁到自動說話上
                data = ChatRoomGenerateChatRoomChatMessage('Chat', msg, null);
            } else if (typeof SpeechTransformProcess === 'function') {
                const effects = (typeof SpeechTransformSenderEffects !== 'undefined')
                    ? SpeechTransformSenderEffects : ['babyTalk', 'gagGarble', 'stutter'];
                const out = SpeechTransformProcess(Player, msg, effects);
                data = { Type: 'Chat', Content: out.text };
                if (Player?.RestrictionSettings?.NoSpeechGarble && out.text !== msg) {
                    data.Dictionary = [{ Effects: out.effects, Original: msg }];
                }
            }
        } catch (e) { console.warn('🐈‍⬛ [HSC] 堵嘴說話處理失敗:', e); }
        if (!data) return false;   // 取不到 BC 的說話處理 → 不送，避免無視堵嘴
        try { ServerSend('ChatRoomChat', data); return true; } catch (err) { warnOnce('character-fx:sendGarbledChat#2', err); return false; }
    }

    // ════════════════════════════════════════
    //  觸發時發送狀態 emote（讓他人知道你的狀態）
    //  使用 BC 無自動名稱的 Emote 格式，完整句子由模板與 $me 控制。
    // ════════════════════════════════════════
    function sendStatusEmote() {
        if (!CONFIG.emoteEnabled) return;
        const list = CONFIG.emoteList || [];
        if (list.length === 0) return;
        let msg = list[Math.floor(Math.random() * list.length)];
        // 前綴決定發送方式：$a → Action（系統動作）、$c → Chat（一般說話，可用於呻吟）、無 → Emote（"*"）
        let mode = 'emote';
        if (/^\s*\$a/i.test(msg))      { mode = 'action'; msg = msg.replace(/^\s*\$a\s*/i, ''); }
        else if (/^\s*\$c/i.test(msg)) { mode = 'chat';   msg = msg.replace(/^\s*\$c\s*/i, ''); }
        // $me 換成玩家暱稱；聊天不支援換行 → $n 轉空格
        const me = (typeof CharacterNickname === 'function' ? CharacterNickname(Player) : '')
                   || Player?.Nickname || Player?.Name || '';
        msg = msg.split('$me').join(me).split('$n').join(' ').split('\\n').join(' ').trim();
        if (!msg) return;
        try {
            if (typeof ServerSend !== 'function') return;
            if (mode === 'action') {
                // BC 自訂系統動作：以 CUSTOM_SYSTEM_ACTION + Dictionary 帶出純文字
                ServerSend('ChatRoomChat', {
                    Type: 'Action', Content: 'CUSTOM_SYSTEM_ACTION',
                    Dictionary: [{ Tag: 'MISSING TEXT IN "Interface.csv": CUSTOM_SYSTEM_ACTION', Text: msg }],
                });
            } else if (mode === 'chat') {
                // 一般說話（會像自己開口，可用於呻吟等）；經 BC 的說話處理，堵嘴時會變成胡言亂語
                sendGarbledChat(msg);
            } else {
                // BC 接收端移除前導 * 並略過自動名稱；已有標記的模板不重複添加。
                ServerSend('ChatRoomChat', { Type: 'Emote', Content: msg.startsWith('*') ? msg : '*' + msg });
            }
        } catch (err) { warnOnce('character-fx:sendStatusEmote', err); }
    }

    // ════════════════════════════════════════
    //  訊息浮現：觸發後一段時間內，新進聊天訊息字體慢慢浮現（LSCG 幽靈風）
    //  setupDOMObserver 對新節點呼叫 maybeFadeChatNode；視窗開啟時加動畫 class
    // ════════════════════════════════════════
    let _chatFadeUntil = 0;
    function startChatFade(durationMs = 10000) {
        _chatFadeUntil = Date.now() + durationMs;
    }
    function maybeFadeChatNode(node) {
        if (Date.now() > _chatFadeUntil) return;
        try {
            const el = node.classList?.contains('ChatMessage')
                       ? node : node.querySelector?.('.ChatMessage');
            if (!el || el._hscFaded) return;
            el._hscFaded = true;
            el.classList.add('hsc-chat-emerge');
            // 動畫結束後移除 class，避免殘留影響後續樣式
            setTimeout(() => { try { el.classList.remove('hsc-chat-emerge'); } catch { /* silent-ok: DOM 收尾，元素可能已移除 */ } }, 2600);
        } catch (err) { warnOnce('character-fx:maybeFadeChatNode', err); }
    }

    // ════════════════════════════════════════
    //  催眠廣播：觸發時送一個 Hidden 訊息，讓開啟「看到他人喘氣」的人能在你身上看到喘氣
    // ════════════════════════════════════════
    let _lastHypnoBroadcast = 0;
    function broadcastHypnotized() {
        const now = Date.now();
        if (now - _lastHypnoBroadcast < 5000) return;   // 節流，避免洗版伺服器
        _lastHypnoBroadcast = now;
        // Intensity = 催眠等級，決定對方看到的喘氣強度（頻率／大小）
        hscServerSend('HSC_Hypnotized', [{ Tag: 'HSC_Hypnotized', Duration: 7000, Intensity: CONFIG.intensity }],
            { dedupeKey: 'hypno', dedupeMs: 4000 });
    }

    // 收到他人催眠廣播 → 在其角色嘴部顯示喘氣（需開啟 seeOthersPant，且對方在目前畫面）
    //  位置由本端 _charDrawPos（每幀繪製座標）算出，已含分頁：對方不在當前頁面自然不會被繪製 → 無動畫
    //  廣播夾帶的 intensity 決定喘氣頻率與大小
    const _otherPantUntil  = {};
    const _otherPantActive = {};
    const _otherPantInten  = {};
    function startOtherPant(memberNum, durationMs = 7000, intensity = 1) {
        if (!CONFIG.seeOthersPant || memberNum == null) return;
        _otherPantUntil[memberNum] = Date.now() + durationMs;
        _otherPantInten[memberNum] = intensity;
        if (_otherPantActive[memberNum]) return;   // 已有迴圈在跑 → 只延長/更新強度
        _otherPantActive[memberNum] = true;
        const active = transientEffects.checkpoint();
        const overlay = getOverlay();
        const loop = () => {
            if (!active()) return;
            if (Date.now() > (_otherPantUntil[memberNum] || 0)) {
                delete _otherPantActive[memberNum]; delete _otherPantUntil[memberNum]; delete _otherPantInten[memberNum];
                return;
            }
            try {
                refreshCanvasCache();
                const dp = _charDrawPos[memberNum];
                const C  = (typeof ChatRoomCharacter !== 'undefined' && Array.isArray(ChatRoomCharacter))
                    ? ChatRoomCharacter.find(c => c && c.MemberNumber === memberNum) : null;
                // 對方在目前畫面（最近 1 秒內有被繪製）才顯示
                if (C && dp && _cachedRect && (Date.now() - dp.t < 1000)) {
                    const ss = Math.max(0.5, Math.min(2.2, (dp.zoom || 1) * (_cachedScaleX || 0.3) * 2.4));
                    // 用共用定位（含 ECHO 貼貼等 X 位移）＋與自身相同的身體偏移 → A 看到的位置與 B 自己看到的一致
                    const m = getBodyAnchorScreen(C, 250 + HEAD_OFFSET.x, HEAD_OFFSET.mouthAY, 0, BODY_PANT_DY + DEPTH_PANT_EXTRA + 5)
                        || (() => { const p = otherCharMouthScreenPos(C, dp); return { x: p.x, y: p.y + BODY_PANT_DY + DEPTH_PANT_EXTRA + 5 }; })();
                    if (m) _emitBreathPuff(overlay, { x: m.x, y: m.y, ss });
                }
            } catch (err) { warnOnce('character-fx:loop', err); }
            setTimeout(loop, breathIntervalMs(_otherPantInten[memberNum] || 1));
        };
        loop();
    }

    // ════════════════════════════════════════
    //  中央頭像：裁玩家臉部成 300×300，置於「人物 ZOOM 的正中央」
    //  （螺旋／喘氣等效果會以此為基準，忽略分頁問題）
    //  breathe=true（啟用喘氣時）→ 頭像會隨呼吸微幅縮放（速度為原喘氣頭像的一半）
    // ════════════════════════════════════════
    let _centerHeadEl = null;
    function showCenterHeadshot(durationMs, breathe = false) {
        try {
            if (_centerHeadEl) { _centerHeadEl.remove(); _centerHeadEl = null; }

            const geom = getCenterHeadshotGeom();
            if (!geom) return;
            const { cx, cy, size: dispSZ } = geom;
            const SZ  = 300;
            const cv  = document.createElement('canvas'); cv.width = cv.height = SZ;
            const ctx = cv.getContext('2d');

            const el = cv;
            Object.assign(el.style, {
                position:      'fixed',
                left:          `${cx - dispSZ / 2}px`,
                top:           `${cy - dispSZ / 2}px`,
                width:         `${dispSZ}px`,
                height:        `${dispSZ}px`,
                borderRadius:  '50%',
                objectFit:     'cover',
                pointerEvents: 'none',
                margin:        '0',
                transformOrigin: 'center',
                zIndex:        HSC_Z.base, // 頭像層：煙霧 > 螺旋 > 頭像 > 其它特效(auto)
                boxShadow:     '0 0 40px rgba(255,80,160,0.5)',
                opacity:       '0',
                transition:    'opacity 1.5s ease',
            });
            getOverlay().appendChild(el);  // 放 overlay
            _centerHeadEl = el;

            // 呼吸縮放（啟用喘氣時）：週期 1300ms＝原喘氣頭像 650ms 的一半速度，±6%
            if (breathe) {
                const bstart = Date.now();
                const doBreathe = () => {
                    if (el !== _centerHeadEl) return;
                    el.style.transform = `scale(${1 + Math.sin((Date.now() - bstart) / 1300 * Math.PI * 2) * 0.06})`;
                    requestAnimationFrame(doBreathe);
                };
                requestAnimationFrame(doBreathe);
            }

            // 從玩家自己的角色 Canvas 裁臉（FCM 同款來源，不會截到別人）
            // 正方裁切並以臉部為中心；側臉 0.43h 含瀏海，避免人物偏低
            const capture = () => {
                const src = Player && Player.Canvas;
                if (!src || !src.width) return false;
                // 較緊裁切 → 圓內的臉更大（比照設定頁臉部預覽 captureFaceImage 的做法）
                const side = 210;
                const cropX = src.width / 2 - side / 2;
                ctx.clearRect(0, 0, SZ, SZ);
                ctx.drawImage(src, cropX, 740, side, side, 0, 0, SZ, SZ);
                return true;
            };
            capture();
            requestAnimationFrame(() => { el.style.opacity = '1'; });

            // 每幀重新擷取（前 ~0.6 秒）：表情替換 / Canvas 重建是非同步，
            //   逐幀更新讓正確的臉盡快出現，不會等待
            let frames = 0;
            const recap = () => {
                if (el !== _centerHeadEl) return;
                capture();
                if (++frames < 36) requestAnimationFrame(recap);
            };
            requestAnimationFrame(recap);

            // 淡入 1.5s / 淡出 1.5s；整體時間不變（消失仍提早約 1 秒）
            const dur = Math.max(3800, durationMs || 4000);
            setTimeout(() => { if (el) el.style.opacity = '0'; }, dur - 2300);
            setTimeout(() => {
                if (el === _centerHeadEl) _centerHeadEl = null;
                el.remove();
            }, dur - 800);
        } catch (err) { warnOnce('character-fx:showCenterHeadshot', err); }
    }


export {
    saveExpression,
    _expandExpr,
    applyExpression,
    pushExprEffect,
    popExprEffect,
    clearExprEffects,
    getExpressionState,
    getExpressionOptions,
    cycleExpression,
    captureFaceImage,
    addArousal,
    hypnoOrgasm,
    sendStatusEmote,
    startChatFade,
    maybeFadeChatNode,
    broadcastHypnotized,
    startOtherPant,
    showCenterHeadshot,
    _otherPantUntil,
    _otherPantActive,
    _otherPantInten,
};
