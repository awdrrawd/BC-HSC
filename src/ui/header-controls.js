// ════════════════════════════════════════
//  設定頁右上角按鈕群：由離開鈕（1815）往左依固定間距排列
//  canvas 按鈕 + HTML 浮層；浮層隨設定頁收尾一併移除。
// ════════════════════════════════════════
import { CONFIG, makeDefaultConfig } from '../core/config.js';
import { applySettings, exportSettings, importSettings, saveSettings } from '../core/storage.js';
import { importToRemote, requestRemoteExport } from '../core/remote-settings.js';
import { TEXT_PERMS } from '../core/settings-data.js';
import { showSectionDialog } from './transfer-dialog.js';
import { hscConfirm } from './profile.js';
import { applyVolume } from '../effects/sound.js';
import { HSC_LANGS, HSC_LANG_NAMES, HSC_LANG_FLAGS, ensureLang, hscLang, ui } from '../expansion/i18n.js';
import { HSC_Z } from '../util/zlayers.js';
import { getMainCanvasEl } from '../util/geometry.js';

const EXIT_X = 1815, BUTTON_SIZE = 90, BUTTON_STEP = 100;
const FLAG_FONT = '"Twemoji Country Flags","Segoe UI Emoji",sans-serif';

// 256×256 viewBox 的圖示路徑；長條橫跨 x=40~216
const ICON_DATA = 'M219.31,72,184,36.69A15.86,15.86,0,0,0,172.69,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V83.31A15.86,15.86,0,0,0,219.31,72ZM168,208H88V152h80Zm40,0H184V152a16,16,0,0,0-16-16H88a16,16,0,0,0-16,16v56H48V48H172.69L208,83.31ZM160,72a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h56A8,8,0,0,1,160,72Z';
const ICON_ON = 'M56,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0ZM88,24a8,8,0,0,0-8,8V224a8,8,0,0,0,16,0V32A8,8,0,0,0,88,24Zm40,32a8,8,0,0,0-8,8V192a8,8,0,0,0,16,0V64A8,8,0,0,0,128,56Zm40,32a8,8,0,0,0-8,8v64a8,8,0,0,0,16,0V96A8,8,0,0,0,168,88Zm40-16a8,8,0,0,0-8,8v96a8,8,0,0,0,16,0V80A8,8,0,0,0,208,72Z';
const ICON_MUTED = 'M56,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0ZM53.92,34.62A8,8,0,1,0,42.08,45.38L80,87.09V224a8,8,0,0,0,16,0V104.69l24,26.4V192a8,8,0,0,0,16,0V148.69l66.08,72.69a8,8,0,1,0,11.84-10.76ZM88,44.43a8,8,0,0,0,8-8V32a8,8,0,0,0-16,0v4.43A8,8,0,0,0,88,44.43Zm40,44a8,8,0,0,0,8-8V64a8,8,0,0,0-16,0V80.43A8,8,0,0,0,128,88.43Zm40,44a8,8,0,0,0,8-8V96a8,8,0,0,0-16,0v28.43A8,8,0,0,0,168,132.43ZM208,72a8,8,0,0,0-8,8v88.43a8,8,0,0,0,16,0V80A8,8,0,0,0,208,72Z';

const isMuted = () => CONFIG.muted || CONFIG.volume <= 0;
const volumeLabel = () => ui('volume', { n: isMuted() ? 0 : CONFIG.volume });

let popup = null;   // { kind, el, dispose }

export function closeHeaderPopup() {
    popup?.dispose();
    popup = null;
}

function drawDataIcon(ctx, [x, y]) {
    ctx.save();
    ctx.translate(x + 13, y + 13);
    ctx.scale(64 / 256, 64 / 256);
    ctx.fillStyle = 'black';
    ctx.fill(new Path2D(ICON_DATA));
    ctx.restore();
}

function drawVolumeIcon(ctx, [x, y]) {
    ctx.save();
    ctx.translate(x + 13, y + 13);
    ctx.scale(64 / 256, 64 / 256);
    if (isMuted()) {
        ctx.fillStyle = 'black';
        ctx.fill(new Path2D(ICON_MUTED));
    } else {
        const path = new Path2D(ICON_ON);
        ctx.fillStyle = '#BBBBBB';
        ctx.fill(path);
        // 由左至右依音量百分比塗黑（50% = 一半黑、一半灰）
        ctx.beginPath();
        ctx.rect(40, 0, 176 * CONFIG.volume / 100, 256);
        ctx.clip();
        ctx.fillStyle = 'black';
        ctx.fill(path);
    }
    ctx.restore();
}

function drawLanguageFlag(ctx, [x, y]) {
    const lang = hscLang();   // Auto 時顯示實際套用的語言
    const flags = window.Liko?.__Sys_Flags__;
    const country = flags?.forLanguage(lang);
    if (country && flags.draw(ctx, country, x + 13, y + 21, 64, 48)) return;
    ctx.save();
    ctx.font = '48px ' + FLAG_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'black';
    ctx.fillText(HSC_LANG_FLAGS[lang] || '🌐', x + 45, y + 45);   // SVG 尚未載入時的後備
    ctx.restore();
}

// 按鈕群：陣列順序 = 由右至左；增減按鈕不需重算座標。remote 為訪問他人時的頁面資料。
const BUTTONS = {
    lang:   { width: 260, tip: () => ui('language'), draw: drawLanguageFlag, build: el => buildLanguages(el) },
    volume: { width: 320, tip: volumeLabel, draw: drawVolumeIcon, build: el => buildVolume(el) },
    data:   { width: 260, tip: () => ui('dataMenu'), draw: drawDataIcon, build: (el, remote) => buildData(el, remote) },
};
function layout(remote) {
    return (remote ? ['data'] : ['lang', 'volume', 'data']).map((kind, i) =>
        ({ kind, ...BUTTONS[kind], rect: [EXIT_X - BUTTON_STEP * (i + 1), 75, BUTTON_SIZE, BUTTON_SIZE] }));
}

export function drawHeaderControls(remote = null) {
    applyVolume();   // 匯入設定／恢復預設後，播放中的音效也跟著更新
    for (const b of layout(remote)) {
        DrawButton(...b.rect, '', 'White', '', popup ? '' : b.tip());
        b.draw(MainCanvas, b.rect);
    }
}

export function clickHeaderControls(remote = null) {
    const b = layout(remote).find(item => MouseIn(...item.rect));
    if (!b) return false;
    togglePopup(b.kind, b.rect, b.width, el => b.build(el, remote));
    return true;
}

// 浮層右緣對齊按鈕、位置隨 canvas 縮放；點外面或按 Esc 關閉
function togglePopup(kind, rect, width, build) {
    const same = popup?.kind === kind;
    closeHeaderPopup();
    if (same) return;
    const el = document.createElement('div');
    Object.assign(el.style, {
        position: 'fixed', zIndex: HSC_Z.dialog, boxSizing: 'border-box', overflowY: 'auto', maxHeight: '60vh',
        padding: '8px', background: '#301B3D', color: '#ffffff', border: '2px solid #8E44A1',
        borderRadius: '8px', boxShadow: '0 8px 30px rgba(0,0,0,0.6)', fontFamily: FLAG_FONT, fontSize: '18px',
    });
    const cv = getMainCanvasEl();
    const anchor = () => {
        const r = cv?.getBoundingClientRect();
        if (!r) return null;
        const [x, y, w, h] = rect;
        return { left: r.left + x / 2000 * r.width, right: r.left + (x + w) / 2000 * r.width,
                 top: r.top + y / 1000 * r.height, bottom: r.top + (y + h) / 1000 * r.height };
    };
    const place = () => {
        const a = anchor();
        if (!a) return;
        const w = Math.min(width, window.innerWidth - 16);
        el.style.width = `${w}px`;
        el.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, a.right - w))}px`;
        el.style.top = `${a.bottom + 4}px`;
    };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); closeHeaderPopup(); } };
    const onOutside = e => {
        const a = anchor();
        // 點在自己的按鈕上交給 click() 切換，避免關掉後立刻又打開
        const onButton = a && e.clientX >= a.left && e.clientX <= a.right && e.clientY >= a.top && e.clientY <= a.bottom;
        if (!el.contains(e.target) && !onButton) closeHeaderPopup();
    };
    build(el);
    document.body.appendChild(el);
    place();
    window.addEventListener('resize', place);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onOutside, true);
    popup = {
        kind, el,
        dispose() {
            window.removeEventListener('resize', place);
            document.removeEventListener('keydown', onKey, true);
            document.removeEventListener('pointerdown', onOutside, true);
            el.remove();
        },
    };
}

function popupButton(text) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    Object.assign(b.style, {
        display: 'block', width: '100%', boxSizing: 'border-box', padding: '8px 10px', margin: '0',
        border: '0', borderRadius: '4px', background: 'transparent', color: 'inherit', font: 'inherit',
        textAlign: 'left', cursor: 'pointer',
    });
    return b;
}

const editableTexts = remote => new Set(Object.entries(TEXT_PERMS)
    .filter(([, cat]) => remote.cats?.some(c => c.key === cat && c.editable))
    .map(([key]) => key));

function showExportDialog() {
    showSectionDialog({
        title: ui('xferExportTitle'), confirmLabel: ui('exportJson'),
        notes: { sounds: ui('exportSoundNote') },
        onConfirm: exportSettings,
    });
}

function buildData(el, remote) {
    const num = Number(remote?.C?.MemberNumber);
    const items = remote
        ? [['export', 'exportD', () => requestRemoteExport(num)],
           ['import', 'importD', () => importToRemote(num, remote.name, editableTexts(remote))]]
        : [['export', 'exportD', showExportDialog],
           ['import', 'importD', importSettings],
           ['resetAll', 'resetAllD', () => hscConfirm(ui('confirmResetAll'), () => applySettings(makeDefaultConfig()))]];
    for (const [label, desc, run] of items) {
        const row = popupButton(ui(label));
        row.title = ui(desc);
        row.addEventListener('click', () => { closeHeaderPopup(); run(); });
        // 對方未開放匯入權限：按鈕照樣顯示，但反灰並註明
        if (remote && !remote.canImport) {
            row.disabled = true;
            row.textContent = `${ui(label)}（${ui('noPermission')}）`;
            row.title = ui('importNoPerm');
            Object.assign(row.style, { color: '#999', cursor: 'not-allowed' });
        }
        el.appendChild(row);
    }
}

function buildLanguages(el) {
    const flags = window.Liko?.__Sys_Flags__;
    const current = CONFIG.lang || 'auto';
    for (const code of HSC_LANGS) {
        const label = `${HSC_LANG_FLAGS[code] || ''} ${HSC_LANG_NAMES[code] || code}`.trim();
        const row = popupButton(label);
        if (flags?.renderLabel) flags.renderLabel(row, label);   // 以 SVG 國旗取代 emoji
        if (code === current) row.style.background = '#8E44A1';
        row.addEventListener('click', () => {
            CONFIG.lang = code;
            saveSettings();
            ensureLang(code);
            closeHeaderPopup();
        });
        el.appendChild(row);
    }
}

function buildVolume(el) {
    const title = document.createElement('div');
    title.style.textAlign = 'center';
    const slider = document.createElement('input');
    Object.assign(slider, { type: 'range', min: '0', max: '100', step: '1' });
    Object.assign(slider.style, { width: '100%', margin: '12px 0', accentColor: '#b060c0', cursor: 'pointer' });
    const mute = popupButton('');
    Object.assign(mute.style, { textAlign: 'center', background: '#8E44A1' });
    const sync = () => {
        title.textContent = volumeLabel();
        slider.value = String(isMuted() ? 0 : CONFIG.volume);
        mute.textContent = isMuted() ? ui('unmute') : ui('mute');
    };
    slider.addEventListener('input', () => {
        CONFIG.volume = Number(slider.value);
        CONFIG.muted = false;
        applyVolume();
        sync();
    });
    slider.addEventListener('change', () => saveSettings());
    mute.addEventListener('click', () => {
        if (isMuted()) {
            CONFIG.muted = false;
            if (CONFIG.volume <= 0) CONFIG.volume = 50;
        } else CONFIG.muted = true;
        applyVolume();
        saveSettings();
        sync();
    });
    el.append(title, slider, mute);
    sync();
}
