// ════════════════════════════════════════
//  跨玩家匯出／匯入全部設定（隱藏訊息，只送給對方本人）
//  權限由「被操作的一方」以自己的 importWhitelist 驗證；回覆只接受自己發出過的請求。
// ════════════════════════════════════════
import { CONFIG, makeDefaultConfig } from './config.js';
import { buildExport, mergeImport, mergeReports, pickSections, presentSections, SECTION_IDS, TEXT_PERMS } from './settings-data.js';
import { showResultDialog, showSectionDialog } from '../ui/transfer-dialog.js';
import { applyRemoteSettings, downloadSettings, pickSettingsFile } from './storage.js';
import { hscServerSend } from './net.js';
import { printChat } from './commands.js';
import { ui } from '../expansion/i18n.js';
import { resolveWhitelistNumbers } from '../ui/panel.js';
import { EXT } from '../ui/preference.js';
import { safeDisplayName } from '../util/text.js';
import { displayName } from '../util/util.js';
import { warnOnce } from '../util/diag.js';

const MAX_PACKED = 50000;    // 單則訊息的壓縮後上限
const MAX_JSON = 200000;     // 解壓後上限
const TIMEOUT = 8000;
const pending = new Map();   // 'export:123' -> { timer, context }

const canTransferMine = sender => resolveWhitelistNumbers({ list: CONFIG.importWhitelist }).has(sender);
const nameOf = num => safeDisplayName(displayName(ChatRoomCharacter?.find(c => c.MemberNumber === num)) || num);
const pack = data => LZString.compressToBase64(JSON.stringify(data));
function unpack(text) {
    if (typeof text !== 'string' || text.length > MAX_PACKED) throw new Error('Invalid settings payload');
    const json = LZString.decompressFromBase64(text);
    if (!json || json.length > MAX_JSON) throw new Error('Invalid settings payload');
    const data = JSON.parse(json);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid settings payload');
    return data;
}
function send(type, target, extra = {}) {
    hscServerSend(type, [{ Tag: type, Target: target, ...extra }], { target, priority: true });
}
function expect(kind, num, context, onTimeout) {
    const key = kind + ':' + num;
    clearTimeout(pending.get(key)?.timer);
    pending.set(key, { context, timer: setTimeout(() => {
        pending.delete(key);
        onTimeout();
    }, TIMEOUT) });
}
function take(kind, num) {
    const key = kind + ':' + num;
    const item = pending.get(key);
    if (!item) return null;
    clearTimeout(item.timer);
    pending.delete(key);
    return item.context;
}

export function requestRemoteExport(num) {
    showSectionDialog({
        title: ui('xferExportTitle'), confirmLabel: ui('exportJson'),
        notes: { basic: ui('secOwnerOnly'), sounds: ui('exportSoundNote') },
        onConfirm: sections => {
            expect('export', num, { sections }, () => printChat(ui('xferTimeout', { name: nameOf(num) }), 8000));
            send('HSC_ExportReq', num);
        },
    });
}

/** editable：我在對方那裡可編輯的文本清單（對方收到後仍會自行驗證）。 */
export function importToRemote(num, name, editable) {
    pickSettingsFile(saved => {
        const present = presentSections(saved, { remote: true });
        if (!present.length) { showResultDialog(null, [ui('resNone')]); return; }
        const disabled = Object.fromEntries(SECTION_IDS.filter(id => !present.includes(id)).map(id => [id, ui('secAbsent')]));
        const notes = { basic: ui('secOwnerOnly') };
        const noTexts = present.includes('texts') && !editable.size;
        if (noTexts) disabled.texts = ui('secNoEdit');
        else if (editable.size < Object.keys(TEXT_PERMS).length) notes.texts = ui('secPartialEdit');
        showSectionDialog({
            title: ui('xferImportRemoteTitle', { name }), message: ui('confirmRemoteImport', { name }),
            confirmLabel: ui('importBtn'), disabled, notes, guard: { sounds: ui('sndRemoteWarn') },
            onConfirm: picked => sendImport(num, saved, noTexts ? [...picked, 'texts'] : picked, editable),
        });
    });
}

// 先在本端整理：只送出勾選且有權限的欄位（不含權限名單、語言、音量等）
function sendImport(num, saved, sections, editable) {
    try {
        const { settings, sounds, applied, report } = mergeImport(makeDefaultConfig(), saved, { remote: true, sections, textKeys: editable });
        if (!applied.length) { showResultDialog(report, [ui('resNone')]); return; }
        const data = { v: 2 };
        for (const key of applied) data[key] = settings[key];
        if (applied.includes('sounds')) {
            data.sounds = Object.fromEntries(Object.entries(sounds).filter(([cat]) => Array.isArray(saved.sounds?.[cat])));
        }
        const packed = pack(data);
        if (packed.length > MAX_PACKED) { showResultDialog(null, [ui('xferTooBig')]); return; }
        expect('import', num, { report }, () => showResultDialog(null, [ui('xferTimeout', { name: nameOf(num) })]));
        send('HSC_Import', num, { Data: packed });
    } catch (err) {
        warnOnce('remote-settings:send', err);
        showResultDialog(null, [ui('xferDenied', { name: nameOf(num) })]);
    }
}

function onExportReq(sender) {
    if (!canTransferMine(sender)) { send('HSC_ExportReply', sender); return; }
    const packed = pack(buildExport(CONFIG, { remote: true }));
    if (packed.length > MAX_PACKED) { send('HSC_ExportReply', sender); return; }
    send('HSC_ExportReply', sender, { Data: packed });
    printChat(ui('settingsExportedBy', { who: nameOf(sender) }), 8000);
}
function onExportReply(sender, d) {
    const context = take('export', sender);
    if (!context) return;   // 沒有要求過的檔案一律不下載
    if (!d.Data) { printChat(ui('xferDenied', { name: nameOf(sender) }), 8000); return; }
    // 經 mergeImport 正規化後再存檔
    const { settings, sounds } = mergeImport(makeDefaultConfig(), unpack(d.Data), { remote: true });
    downloadSettings(pickSections(buildExport({ ...settings, sounds }, { remote: true }), context.sections), `HSC-settings-${sender}.json`);
}
// 對方可寫入我的哪些文本清單（依我的 editModes 與白名單）
function textKeysFor(sender) {
    const modes = CONFIG.editModes || {}, whitelist = resolveWhitelistNumbers();
    return new Set(Object.entries(TEXT_PERMS)
        .filter(([, cat]) => modes[cat] === 'any' || (modes[cat] === 'whitelist' && whitelist.has(sender)))
        .map(([key]) => key));
}
// 音效要本人在聊天室按同意才套用；同一人再次送來時，舊的按鈕失效
const offers = new Map();   // sender -> { sounds, soundSource? }
function offerSounds(sender, offer) {
    offers.set(sender, offer);
    const urls = [...new Set(Object.values(offer.sounds).flat().filter(v => typeof v === 'string' && /^https?:/i.test(v)))];
    const answer = accept => () => {
        if (offers.get(sender) !== offer) { printChat(ui('sndOfferGone'), 8000); return; }
        offers.delete(sender);
        const who = nameOf(sender);
        if (!accept) { printChat(ui('sndOfferDenied', { who })); return; }
        try {
            const report = canTransferMine(sender) ? applyRemoteSettings(offer, new Set()) : null;
            if (report?.sounds?.status !== 'ok') { printChat(ui('sndOfferGone')); return; }
            printChat(ui('sndOfferDone', { who }));
            if (report.sounds.pending) printChat(ui('resPendingSound', { n: report.sounds.pending }));
        } catch (err) { warnOnce('remote-settings:offer', err); printChat(ui('sndOfferGone')); }
    };
    printChat(ui('sndOffer', { who: nameOf(sender), list: urls.map(u => u.slice(0, 500)).join('\n') || '—' }), 0,
        [{ label: ui('agree'), onClick: answer(true) }, { label: ui('decline'), onClick: answer(false) }]);
}
function onImport(sender, d) {
    let report = null, offer = null;
    try {
        if (canTransferMine(sender)) {
            const { sounds, soundSource, ...rest } = unpack(d.Data);
            report = applyRemoteSettings(rest, textKeysFor(sender));
            if (report && sounds && Object.values(sounds).some(Array.isArray)) {
                offer = { sounds, ...(soundSource !== undefined && { soundSource }) };
                report.sounds = { status: 'waiting' };
            }
        }
    } catch (err) { warnOnce('remote-settings:import', err); }
    send('HSC_ImportAck', sender, { Ok: !!report, Report: report || undefined });
    if (!report) return;
    if (Object.values(report).some(r => r.status === 'ok' || r.status === 'partial')) printChat(ui('settingsImportedBy', { who: nameOf(sender) }), 8000);
    if (offer) offerSounds(sender, offer);
}
function onImportAck(sender, d) {
    const context = take('import', sender);
    if (!context) return;
    const name = nameOf(sender);
    if (!d.Ok) {
        const failed = Object.fromEntries(Object.entries(context.report)
            .map(([id, r]) => [id, ['ok', 'partial'].includes(r.status) ? { status: 'failed' } : r]));
        showResultDialog(failed, [ui('xferDenied', { name })]);
        return;
    }
    // 開著的編輯頁仍是匯入前的文本，關掉以免之後存檔蓋回去（會一併關閉小窗口，所以先關再顯示結果）
    if (EXT.ctx === 'remote' && Number(EXT.remote?.C?.MemberNumber) === sender) EXT.closeRemote();
    showResultDialog(mergeReports(context.report, d.Report));
}

const HANDLERS = { HSC_ExportReq: onExportReq, HSC_ExportReply: onExportReply, HSC_Import: onImport, HSC_ImportAck: onImportAck };

/** 處理跨玩家設定訊息；是本模組的訊息回 true（呼叫端不再往下傳）。 */
export function handleSettingsMessage(data) {
    if (data?.Type !== 'Hidden' || !Object.hasOwn(HANDLERS, data.Content)) return false;
    const d = (data.Dictionary || []).find(x => x && x.Tag === data.Content);
    if (d && Number(d.Target) === Player?.MemberNumber) {
        // 延到下一輪：避免在 BC 的 socket 事件流程內送訊息／同步帳號
        setTimeout(() => {
            try { HANDLERS[data.Content](Number(data.Sender), d); } catch (err) { warnOnce('remote-settings:handle', err); }
        }, 0);
    }
    return true;
}
