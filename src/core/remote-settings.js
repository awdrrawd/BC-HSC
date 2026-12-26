// ════════════════════════════════════════
//  跨玩家匯出／匯入全部設定（隱藏訊息，只送給對方本人）
//  權限由「被操作的一方」以自己的 importWhitelist 驗證；回覆只接受自己發出過的請求。
// ════════════════════════════════════════
import { CONFIG, makeDefaultConfig } from './config.js';
import { buildExport, mergeImport } from './settings-data.js';
import { applyRemoteSettings, downloadSettings, pickSettingsFile } from './storage.js';
import { hscServerSend } from './net.js';
import { printChat } from './commands.js';
import { ui } from '../expansion/i18n.js';
import { resolveWhitelistNumbers } from '../ui/panel.js';
import { hscConfirm } from '../ui/profile.js';
import { EXT } from '../ui/preference.js';
import { safeDisplayName } from '../util/text.js';
import { displayName } from '../util/util.js';
import { warnOnce } from '../util/diag.js';

const MAX_PACKED = 50000;    // 單則訊息的壓縮後上限
const MAX_JSON = 200000;     // 解壓後上限
const TIMEOUT = 8000;
const pending = new Map();   // 'export:123' -> timer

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
function expect(kind, num) {
    const key = kind + ':' + num;
    clearTimeout(pending.get(key));
    pending.set(key, setTimeout(() => {
        pending.delete(key);
        printChat(ui('xferTimeout', { name: nameOf(num) }), 8000);
    }, TIMEOUT));
}
function take(kind, num) {
    const key = kind + ':' + num;
    if (!pending.has(key)) return false;
    clearTimeout(pending.get(key));
    pending.delete(key);
    return true;
}

export function requestRemoteExport(num) {
    expect('export', num);
    send('HSC_ExportReq', num);
}

export function importToRemote(num, name) {
    pickSettingsFile(saved => {
        // 先在本端整理：不把權限名單、語言、音量等排除欄位送出去
        const data = buildExport({ ...CONFIG, ...saved, sounds: saved.sounds || {} }, { remote: true });
        for (const key of Object.keys(data)) if (key !== 'v' && !Object.hasOwn(saved, key)) delete data[key];
        const packed = pack(data);
        if (packed.length > MAX_PACKED) { printChat(ui('xferTooBig'), 8000); return; }
        hscConfirm(ui('confirmRemoteImport', { name }), () => {
            expect('import', num);
            send('HSC_Import', num, { Data: packed });
        });
    });
}

function onExportReq(sender) {
    if (!canTransferMine(sender)) { send('HSC_ExportReply', sender); return; }
    const packed = pack(buildExport(CONFIG, { remote: true }));
    if (packed.length > MAX_PACKED) { send('HSC_ExportReply', sender); return; }
    send('HSC_ExportReply', sender, { Data: packed });
    printChat(ui('settingsExportedBy', { who: nameOf(sender) }), 8000);
}
function onExportReply(sender, d) {
    if (!take('export', sender)) return;   // 沒有要求過的檔案一律不下載
    if (!d.Data) { printChat(ui('xferDenied', { name: nameOf(sender) }), 8000); return; }
    // 經 mergeImport 正規化後再存檔
    const { settings, sounds } = mergeImport(makeDefaultConfig(), makeDefaultConfig(), unpack(d.Data), { remote: true });
    downloadSettings(buildExport({ ...settings, sounds }, { remote: true }), `HSC-settings-${sender}.json`);
}
function onImport(sender, d) {
    let ok = false;
    try { ok = canTransferMine(sender) && applyRemoteSettings(unpack(d.Data)); }
    catch (err) { warnOnce('remote-settings:import', err); }
    send('HSC_ImportAck', sender, { Ok: ok });
    if (ok) printChat(ui('settingsImportedBy', { who: nameOf(sender) }), 8000);
}
function onImportAck(sender, d) {
    if (!take('import', sender)) return;
    const name = nameOf(sender);
    if (!d.Ok) { printChat(ui('xferDenied', { name }), 8000); return; }
    printChat(ui('remoteImportOk', { name }), 8000);
    // 開著的編輯頁仍是匯入前的文本，關掉以免之後存檔蓋回去
    if (EXT.ctx === 'remote' && Number(EXT.remote?.C?.MemberNumber) === sender) EXT.closeRemote();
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
