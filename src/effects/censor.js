// ════════════════════════════════════════
//  HSC module: censor.js  （面部識別障礙 / 名稱識別障礙）
//  催眠狀態效果：玩家進入強控（isForced）時，看不清「他人」的臉與名字。
//   - 面部：在對方臉上蓋一團會蠕動的塗鴉（circle 圓圈 / line 線條，二選一）。
//   - 名稱：聊天室名牌（canvas 黑塊）+ profile 的名字/暱稱/ID（R135 起資訊頁為 DOM，改遮 DOM 節點）。
//  座標完全用 BC 原生 DrawCharacter 傳入的 X/Y/Zoom + CharacterAppearanceYOffset，
//  任何身高／姿勢／翻頁都對得準。塗鴉幀預先烘焙成離屏畫布（快取），不吃效能。
// ════════════════════════════════════════

import { CONFIG, modApi } from '../core/config.js';
import { isForced } from '../hypno/hypno.js';
import { faceAssetToBc } from '../util/geometry.js';
import { warnOnce } from '../util/diag.js';
import { applyIdentityMask, drawOptions, drawTarget, drawsAvatar, maskNameTags } from '../util/bc-draw.js';

const CFG = {
    variants: 5, framesPerLoop: 16, loopSeconds: 1.6,
    faceRadius: 80, faceBodyY: 130, liveJitter: 4, color: 'black',
};

// ── 確定性偽隨機（同一角色永遠同一種塗鴉）──
const SR = (s) => { const x = Math.sin(s) * 10000; return x - Math.floor(x); };
const Hash = (n) => Math.abs(Math.floor(SR(n * 0.123 + 7) * 1e6));

function drawCircle(ctx, cx, cy, R, seed) {
    const loop = (baseR, s, nLoops, pts) => {
        const arr = [];
        for (let l = 0; l < nLoops; l++) {
            const coX = (SR(s + l * 11.1) - 0.5) * baseR * 0.7, coY = (SR(s + l * 22.2) - 0.5) * baseR * 0.7;
            const rX = baseR * (0.4 + SR(s + l * 33.3) * 0.7), rY = baseR * (0.4 + SR(s + l * 44.4) * 0.7);
            const rot = SR(s + l * 55.5) * Math.PI * 2, st = SR(s + l * 66.6) * Math.PI * 2, dir = SR(s + l * 77.7) > 0.5 ? 1 : -1;
            for (let p = 0; p <= pts; p++) {
                const a = st + dir * (p / pts) * Math.PI * 2, co = Math.cos(rot), si = Math.sin(rot);
                const ex = Math.cos(a) * rX, ey = Math.sin(a) * rY;
                arr.push({ x: cx + coX + (ex * co - ey * si), y: cy + coY + (ex * si + ey * co) });
            }
        }
        return arr;
    };
    const smooth = (pts, lw) => {
        ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++)
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
        ctx.stroke();
    };
    smooth(loop(R, seed, 10, 14), 5); smooth(loop(R * 0.7, seed + 999, 10, 14), 3);
}
function drawLine(ctx, cx, cy, R, seed) {
    const radial = (baseR, s, n) => {
        const arr = [];
        for (let i = 0; i < n; i++) { const a = SR(s + i * 12.9898) * Math.PI * 2, d = SR(s + i * 78.233) * baseR; arr.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d }); }
        return arr;
    };
    const poly = (pts, lw) => {
        ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.closePath(); ctx.stroke();
    };
    poly(radial(R, seed, 20), 10); poly(radial(R * 0.7, seed + 999, 20), 14);
}

function bake(style, variant, frameIdx) {
    const R = CFG.faceRadius, pad = R + 14 + 6, size = Math.ceil(pad * 2);
    const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
    const ctx = cv.getContext('2d');
    ctx.strokeStyle = CFG.color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    (style === 'line' ? drawLine : drawCircle)(ctx, pad, pad, R, variant * 1000 + frameIdx * 7.77 + 3.3);
    return cv;
}
const CACHE = { key: null, frames: null };
function ensureCache(style) {
    const key = `${style}|${CFG.variants}|${CFG.framesPerLoop}|${CFG.faceRadius}`;
    if (CACHE.key === key) return;
    CACHE.frames = [];
    for (let v = 0; v < CFG.variants; v++) { const a = []; for (let f = 0; f < CFG.framesPerLoop; f++) a.push(bake(style, v, f)); CACHE.frames.push(a); }
    CACHE.key = key;
}

// 目前是否該套用識別障礙（催眠系統開 + 強控中）
function _active() { return CONFIG.enabled && CONFIG.hypnoEnabled && isForced(); }

// 面部塗鴉：畫在「他人」臉上（聊天室 / profile）
function _drawFaceCensor(C, X, Y, Zoom, ctx) {
    const style = CONFIG.faceCensorStyle === 'line' ? 'line' : 'circle';
    ensureCache(style);
    const HR = (typeof C.HeightRatio === 'number') ? C.HeightRatio : 1;
    // 臉部座標改用共用工具 faceAssetToBc（與喘氣／符咒同一套 bodyAssetToBc 定位公式，含身高/姿勢/活動位移補正）
    const f = faceAssetToBc(C, X, Y, Zoom);
    const faceX = f.x, faceY = f.y;
    const h = Hash(C.MemberNumber || C.ID || 0);
    const period = (CFG.loopSeconds * 1000) / CFG.framesPerLoop;
    const now = (typeof CurrentTime !== 'undefined') ? CurrentTime : Date.now();
    const idx = (Math.floor(now / period) + h) % CFG.framesPerLoop;
    const sprite = CACHE.frames[h % CFG.variants][idx];
    const scale = Zoom * HR;
    const dw = sprite.width * scale, dh = sprite.height * scale;
    const jx = (Math.random() - 0.5) * CFG.liveJitter * scale, jy = (Math.random() - 0.5) * CFG.liveJitter * scale;
    ctx.drawImage(sprite, faceX - dw / 2 + jx, faceY - dh / 2 + jy, dw, dh);
}

// 名牌黑塊（聊天室）：蓋在 BC 畫名字的位置（Drawing.js:493，Y+980*Zoom）
function _drawNameCensor(C, X, Y, Zoom, ctx, fontSizeZoom = 1) {
    if (!C.Name) return;
    const prevFont = ctx.font, prevAlign = ctx.textAlign;
    const name = (typeof CharacterNickname === 'function') ? CharacterNickname(C) : (C.Name || '');
    const fontPx = Math.floor(30 * fontSizeZoom);
    ctx.font = (typeof CommonGetFont === 'function') ? CommonGetFont(fontPx) : `${fontPx}px Arial`;
    const nameW = ctx.measureText(name).width;
    const cx = X + 255 * Zoom, cy = Y + 980 * Zoom;
    // R135 在房內人多時會把名字上移 4px → 黑塊同時涵蓋 cy 與 cy-4 兩種位置
    const boxW = nameW + 16, boxH = fontPx + 10;
    ctx.fillStyle = 'black';
    ctx.fillRect(cx - boxW / 2, cy - boxH / 2 - 2, boxW, boxH);
    ctx.font = prevFont; ctx.textAlign = prevAlign;
}

// profile：遮掉名字 / 暱稱 / ID。
//  R135 起資訊頁改為 DOM（不再用 DrawText/DrawTextFit 畫字），名字／暱稱／編號／主人／戀人
//  都包在 span.information-sheet-copy 裡 → 直接遮 DOM 節點（舊的 canvas 攔截已移除）。
function _profileTokens(C) {
    const nick = (typeof CharacterNickname === 'function') ? CharacterNickname(C) : null;
    const tokens = [C.Name, nick, C.MemberNumber != null ? String(C.MemberNumber) : null];
    // 含關係網：主人、戀人的名字/編號也一併遮蔽（欄位以 R135 資訊頁實際顯示的為準：OwnerName()/OwnerNumber()/GetLovership()）。
    if (CONFIG.nameCensor === 'network') {
        try {
            const on = (typeof C.OwnerName === 'function') ? C.OwnerName() : (C.Ownership && C.Ownership.Name);
            if (on) tokens.push(on);
            const onum = (typeof C.OwnerNumber === 'function') ? C.OwnerNumber() : (C.Ownership && C.Ownership.MemberNumber);
            if (onum != null && onum !== -1) tokens.push(String(onum));
        } catch (err) { warnOnce('censor:_profileTokens', err); }
        try {
            const loves = (typeof C.GetLovership === 'function') ? C.GetLovership() : (Array.isArray(C.Lovership) ? C.Lovership : []);
            (loves || []).forEach(l => {
                if (!l) return;
                if (l.Name) tokens.push(l.Name);
                if (l.MemberNumber != null) tokens.push(String(l.MemberNumber));
            });
        } catch (err) { warnOnce('censor:_profileTokens#2', err); }
    }
    return [...new Set(tokens.filter(t => t != null && String(t).length > 0).map(String))];
}

let _maskAt = 0;
/** 由 InformationSheetRun hook 每幀呼叫（內部節流）；強控結束或設定關閉時會自動還原。 */
export function maskInformationSheet() {
    const now = Date.now();
    if (now - _maskAt < 200) return;
    _maskAt = now;
    try {
        const root = document.getElementById('information-sheet-screen');
        if (!root) return;
        const C = (typeof InformationSheetSelection !== 'undefined') ? InformationSheetSelection : null;
        const on = !!C && !(typeof C.IsPlayer === 'function' && C.IsPlayer())
            && (CONFIG.nameCensor || 'off') !== 'off' && _active();
        const nodes = root.querySelectorAll('.information-sheet-copy');
        applyIdentityMask(nodes, on ? _profileTokens(C) : [], on);
    } catch (err) { warnOnce('censor:maskInformationSheet', err); }
}

// 是否該遮這個角色的名字：強控中、他人、且聊天室畫面（人影 clone 不處理）
function _maskNameFor(C) {
    if (!C || C.MemberNumber === -99999 || (typeof C.IsPlayer === 'function' && C.IsPlayer())) return false;
    if ((CONFIG.nameCensor || 'off') === 'off' || !_active()) return false;
    return typeof CurrentScreen !== 'undefined' && CurrentScreen === 'ChatRoom';
}

export function hookCensor() {
    if (!modApi) return;
    // R135：名字由 DrawCharacterName 畫（地圖懸停也走它）→ 直接以黑塊取代，不再先畫名字。舊版沒有此函式 → 退回 DrawCharacter 後補黑塊。
    const hasNameFn = typeof DrawCharacterName === 'function';
    try {
        // 臉 + 聊天室名牌：DrawCharacter 之後補畫
        modApi.hookFunction('DrawCharacter', 1, (args, next) => {
            const r = next(args);
            try {
                const C = args[0], X = args[1], Y = args[2], Zoom = args[3];
                // R135：目標畫布在 options.destCanvas（資訊頁肖像畫到獨立 canvas）；舊式第 6 參數仍相容
                const ctx = drawTarget(args, MainCanvas);
                // 略過背後陰影（人影 clone，MemberNumber=-99999）——它已整個黑化，不需再蓋臉部塗鴉。
                // drawAvatar:false（R135 地圖模式第二次繪製，只補狀態圖示）不重畫塗鴉，避免浮在地圖物件上方。
                if (C && _active() && C.MemberNumber !== -99999 && !(typeof C.IsPlayer === 'function' && C.IsPlayer())) {
                    const inChat = typeof CurrentScreen !== 'undefined' && CurrentScreen === 'ChatRoom';
                    const inProfile = typeof CurrentScreen !== 'undefined' && CurrentScreen === 'InformationSheet';
                    if (CONFIG.faceCensor && (inChat || inProfile) && drawsAvatar(args)) _drawFaceCensor(C, X, Y, Zoom, ctx);
                    // BC 沒畫名字時（drawName:false）就不用補黑塊；有 DrawCharacterName 時改由下方 hook 處理
                    if (!hasNameFn && (CONFIG.nameCensor || 'off') !== 'off' && inChat && drawOptions(args).drawName !== false) _drawNameCensor(C, X, Y, Zoom, ctx);
                }
            } catch (err) { warnOnce('censor:hookCensor', err); }
            return r;
        });
    } catch (e) {
        console.warn('🐈‍⬛ [HSC] 識別障礙 hook 失敗:', e);
    }
    if (hasNameFn) {
        try {
            modApi.hookFunction('DrawCharacterName', 1, (args, next) => {
                try {
                    const C = args[0];
                    if (_maskNameFor(C)) {
                        const opts = args[4] && typeof args[4] === 'object' ? args[4] : {};
                        _drawNameCensor(C, args[1], args[2], args[3], opts.canvas || MainCanvas, opts.fontSizeZoom ?? 1);
                        return;   // 不呼叫 next：名字根本不畫出來
                    }
                } catch (err) { warnOnce('censor:hookNameFn', err); }
                return next(args);
            });
        } catch (e) { console.warn('🐈‍⬛ [HSC] DrawCharacterName hook 失敗:', e); }
    }
    // R135 地圖模式的名牌由 ChatRoomMapViewDrawGrid 內的 DrawTextFit 畫，並記在 ChatRoomMapViewNameTags → 畫完後補黑塊
    if (typeof ChatRoomMapViewDrawGrid === 'function') {
        try {
            modApi.hookFunction('ChatRoomMapViewDrawGrid', 1, (args, next) => {
                const r = next(args);
                try {
                    if (typeof ChatRoomMapViewNameTags !== 'undefined' && ChatRoomMapViewNameTags.length) {
                        maskNameTags(ChatRoomMapViewNameTags, MainCanvas, _maskNameFor);
                    }
                } catch (err) { warnOnce('censor:hookMapTags', err); }
                return r;
            });
        } catch (e) { console.warn('🐈‍⬛ [HSC] 地圖名牌 hook 失敗:', e); }
    }
}
