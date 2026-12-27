// ════════════════════════════════════════
//  匯出／匯入小窗口（HSC 自繪 DOM）：勾選項目、匯入結果
// ════════════════════════════════════════
import { SECTION_IDS } from '../core/settings-data.js';
import { ui } from '../expansion/i18n.js';
import { HSC_Z } from '../util/zlayers.js';

const SECTION_LABELS = { basic: 'tab_basic', voice: 'tab_voice', daily: 'tab_daily', state: 'tab_state', expr: 'tab_expr', sounds: 'tab_sounds', texts: 'tab_texts' };
const PERM_LABELS = { catalyst: 'sec_hypnoText', status: 'sec_statusMsg', trigger: 'sec_triggerWords', wake: 'sec_wakeWord', response: 'sec_hypnoResponse', allowed: 'allowedPhrasesLabel' };
const STATUS_LABELS = { ok: 'resOk', skipped: 'resSkipped', absent: 'resAbsent', denied: 'resDenied', partial: 'resPartial', failed: 'resFailed', waiting: 'resAwait' };

let current = null;   // { el, onKey }

export function closeTransferDialog() {
    if (!current) return;
    document.removeEventListener('keydown', current.onKey, true);
    current.el.remove();
    current = null;
}

function node(tag, css, text) {
    const el = document.createElement(tag);
    el.style.cssText = css;
    if (text !== undefined) el.textContent = text;
    return el;
}
function button(label, background, onClick) {
    const b = node('button', `font:inherit;font-weight:600;padding:9px 24px;border:0;border-radius:8px;cursor:pointer;background:${background};color:#fff`, label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
}
function open(title) {
    closeTransferDialog();
    const el = node('div', `position:fixed;inset:0;z-index:${HSC_Z.dialog};display:flex;align-items:center;justify-content:center;background:rgba(10,0,15,0.5)`);
    const panel = node('div', 'box-sizing:border-box;width:min(440px,92vw);max-height:86vh;overflow-y:auto;padding:20px;border-radius:12px;'
        + 'background:linear-gradient(135deg,rgba(30,10,40,0.98),rgba(50,15,60,0.98));border:1px solid rgba(255,120,200,0.45);'
        + 'box-shadow:0 8px 40px rgba(180,60,160,0.4);color:#ffddee;font:15px/1.5 "Noto Sans TC","Microsoft JhengHei",sans-serif');
    const body = node('div', 'margin:12px 0 18px');
    const footer = node('div', 'display:flex;gap:14px;justify-content:center');
    panel.append(node('div', 'font-size:18px;font-weight:700;text-align:center', title), body, footer);
    el.appendChild(panel);
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); closeTransferDialog(); } };
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(el);
    current = { el, onKey };
    return { body, footer };
}

// 疊在目前小窗口上的警告框
function warn(message, onAgree) {
    const layer = node('div', 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,0,15,0.7)');
    const panel = node('div', 'box-sizing:border-box;width:min(400px,88vw);max-height:80vh;overflow-y:auto;padding:20px;border-radius:12px;background:#2a0d36;border:2px solid #e0a020');
    const footer = node('div', 'display:flex;gap:14px;justify-content:center;margin-top:16px');
    footer.append(button(ui('agree'), '#8E44A1', () => { layer.remove(); onAgree(); }), button(ui('decline'), '#4a2030', () => layer.remove()));
    panel.append(node('div', 'white-space:pre-line', message), footer);
    layer.appendChild(panel);
    current.el.appendChild(layer);
    layer.style.color = '#ffddee';
    layer.style.font = current.el.firstChild.style.font;
}

/**
 * 勾選項目視窗。disabled: { id: 原因 }、notes: { id: 說明 }。預設全選可用項目；guard: { id: 警告 } 的項目預設不勾，勾選時要先同意警告。
 */
export function showSectionDialog({ title, message, confirmLabel, disabled = {}, notes = {}, guard = {}, onConfirm }) {
    const { body, footer } = open(title);
    if (message) body.appendChild(node('div', 'margin-bottom:10px;white-space:pre-line', message));
    const boxes = new Map();
    const ok = button(confirmLabel, '#8E44A1', () => {
        const picked = [...boxes].filter(([, box]) => box.checked).map(([id]) => id);
        closeTransferDialog();
        onConfirm(picked);
    });
    const sync = () => {
        ok.disabled = ![...boxes.values()].some(box => box.checked);
        ok.style.opacity = ok.disabled ? '0.45' : '1';
    };
    for (const id of SECTION_IDS) {
        const row = node('label', `display:flex;gap:10px;align-items:flex-start;padding:5px 2px;cursor:${disabled[id] ? 'not-allowed' : 'pointer'};opacity:${disabled[id] ? '0.45' : '1'}`);
        const box = node('input', 'margin:4px 0 0;width:16px;height:16px;accent-color:#b060c0');
        box.type = 'checkbox';
        box.checked = !disabled[id] && !guard[id];
        box.disabled = !!disabled[id];
        box.addEventListener('change', () => {
            if (guard[id] && box.checked) { box.checked = false; warn(guard[id], () => { box.checked = true; sync(); }); }
            sync();
        });
        boxes.set(id, box);
        const text = node('div', '', ui(SECTION_LABELS[id]));
        const note = disabled[id] || notes[id];
        if (note) text.appendChild(node('div', 'font-size:12px;color:#d8a8c8', note));
        row.append(box, text);
        body.appendChild(row);
    }
    footer.append(ok, button(ui('cancel'), '#4a2030', closeTransferDialog));
    sync();
}

/** 匯入結果視窗。report: mergeImport 的結果；notes: 額外說明行。 */
export function showResultDialog(report, notes = []) {
    const { body, footer } = open(ui('resultTitle'));
    for (const id of SECTION_IDS) {
        const r = report?.[id];
        if (!r) continue;
        const row = node('div', 'padding:5px 2px;border-bottom:1px solid rgba(255,120,200,0.18)');
        const head = node('div', 'display:flex;justify-content:space-between;gap:12px');
        head.append(node('span', '', ui(SECTION_LABELS[id])), node('span', 'text-align:right', ui(STATUS_LABELS[r.status] || 'resFailed')));
        row.appendChild(head);
        const details = [];
        if (r.denied?.length) details.push(ui('resDeniedList', { list: r.denied.map(c => ui(PERM_LABELS[c])).join(', ') }));
        if (r.adjusted) details.push(ui('resAdjusted', { n: r.adjusted }));
        if (r.badSounds) details.push(ui('resBadSound', { n: r.badSounds }));
        if (r.pending) details.push(ui('resPendingSound', { n: r.pending }));
        for (const line of details) row.appendChild(node('div', 'font-size:12px;color:#d8a8c8', line));
        body.appendChild(row);
    }
    for (const line of notes) body.appendChild(node('div', 'margin-top:10px;white-space:pre-line;overflow-wrap:anywhere', line));
    footer.append(button(ui('confirm'), '#8E44A1', closeTransferDialog));
}
