// ════════════════════════════════════════
//  媒體檢測：安全來源判斷 + 檔案內容檢查
//  「安全來源」＝檔案上傳者看不到存取紀錄的公開託管站，套用到別人身上時不必再詢問。
//  檔案內容每個人播放前都在自己的瀏覽器檢查，不採信任何人傳來的「已檢測」標記。
// ════════════════════════════════════════

export const MAX_MEDIA_BYTES = 5 * 1024 * 1024;

// 只放「上傳者拿不到存取紀錄」的站；自架網域、可看點擊統計的短網址都不能放。
const SAFE_HOSTS = ['cdn.jsdelivr.net', 'raw.githubusercontent.com'];
const SAFE_SUFFIXES = ['.github.io'];

// 副檔名 → 應有的實際格式
const EXT_TYPES = {
    audio: { mp3: 'mp3', aac: 'aac', ogg: 'ogg', wav: 'wav', m4a: 'm4a' },
    image: { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', gif: 'gif', webp: 'webp' },
};

function extOf(url) {
    try { return (new URL(url).pathname.match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase(); }
    catch { return ''; /* silent-ok: 不是完整網址 */ }
}

export function isSafeHostUrl(url, kind = 'audio') {
    let u;
    try { u = new URL(url); } catch { return false; /* silent-ok: 不是完整網址 */ }
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
    const hostOk = SAFE_HOSTS.includes(u.hostname) || SAFE_SUFFIXES.some(s => u.hostname.endsWith(s));
    return hostOk && Object.hasOwn(EXT_TYPES[kind], extOf(url));
}

/** 依檔頭判斷實際格式；認不出回傳 null。 */
export function detectType(buffer) {
    const b = new Uint8Array(buffer);
    const text = (at, s) => [...s].every((c, i) => b[at + i] === c.charCodeAt(0));
    let at = 0;
    const hasId3 = text(0, 'ID3') && b.length > 10;
    if (hasId3) {   // ID3 標籤後面可能是 MP3 或 AAC，跳過再看
        at = 10 + ((b[6] & 0x7f) << 21 | (b[7] & 0x7f) << 14 | (b[8] & 0x7f) << 7 | (b[9] & 0x7f));
        while (at < b.length && b[at] === 0) at++;
    }
    if (b[at] === 0xff && (b[at + 1] & 0xf6) === 0xf0) return 'aac';
    if (b[at] === 0xff && (b[at + 1] & 0xe0) === 0xe0 && (b[at + 1] & 0x06) !== 0) return 'mp3';
    if (hasId3) return null;
    if (text(0, 'OggS')) return 'ogg';
    if (text(0, 'RIFF') && text(8, 'WAVE')) return 'wav';
    if (text(4, 'ftyp')) return 'm4a';
    if (b[0] === 0x89 && text(1, 'PNG')) return 'png';
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
    if (text(0, 'GIF87a') || text(0, 'GIF89a')) return 'gif';
    if (text(0, 'RIFF') && text(8, 'WEBP')) return 'webp';
    return null;
}

/** @returns {{ok:boolean, type:string|null, reason?:'size'|'type'|'mismatch'}} */
export function checkMedia(buffer, { url = '', kind = 'audio' } = {}) {
    const type = detectType(buffer);
    if (buffer.byteLength > MAX_MEDIA_BYTES) return { ok: false, type, reason: 'size' };
    if (!Object.values(EXT_TYPES[kind]).includes(type)) return { ok: false, type, reason: 'type' };
    const expected = EXT_TYPES[kind][extOf(url)];   // 沒有副檔名（本人手動允許的網址）就只看內容
    if (expected && expected !== type) return { ok: false, type, reason: 'mismatch' };
    return { ok: true, type };
}

// 邊下載邊計算大小，超過上限立即中止，不把整個大檔收完
async function readLimited(response) {
    const reader = response.body.getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_MEDIA_BYTES) { await reader.cancel(); throw new Error('size'); }
        chunks.push(value);
    }
    return new Blob(chunks).arrayBuffer();
}

/** 下載並檢測；不合格會 throw，message 為原因代碼。 */
export async function fetchChecked(url, { kind = 'audio' } = {}) {
    const r = await fetch(url, {
        referrerPolicy: 'no-referrer', credentials: 'omit',
        redirect: isSafeHostUrl(url, kind) ? 'error' : 'follow',   // 免詢問的網址不准轉址到別站
        signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const buffer = await readLimited(r);
    const result = checkMedia(buffer, { url, kind });
    if (!result.ok) throw new Error(result.reason);
    return buffer;
}
