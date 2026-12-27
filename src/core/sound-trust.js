// ════════════════════════════════════════
//  音效網址許可名單
//  只有「別人套用到我身上」、且不是內建或安全來源（見 media-check.js）的網址需要許可；本人輸入、上傳、匯入自己的檔案視為已許可。
//  只存在這台瀏覽器的 localStorage：不在 CONFIG 裡，因此不會匯出、匯入或同步給任何人。
//  以「完整網址」許可（不是網域），避免許可一次公用圖床／CDN 就放行上面所有檔案。
// ════════════════════════════════════════
import { assetUrl, soundUrl } from '../util/icons.js';
import { warnOnce } from '../util/diag.js';
import { isSafeHostUrl } from './media-check.js';

const TRUST_KEY = 'HSC_sound_trust';
let _trusted = null;

function trusted() {
    if (_trusted) return _trusted;
    _trusted = new Set();
    try {
        const list = JSON.parse(localStorage.getItem(TRUST_KEY) || '[]');
        if (Array.isArray(list)) _trusted = new Set(list.filter(v => typeof v === 'string'));
    } catch (err) { warnOnce('sound-trust:read', err); }
    return _trusted;
}
function save() {
    try { localStorage.setItem(TRUST_KEY, JSON.stringify([...trusted()])); }
    catch (err) { warnOnce('sound-trust:write', err); }
}
// HSC 內建音源：經 URL 正規化後必須仍位於音源資料夾內（擋掉 ../ 跳脫）
function isBuiltin(entry) {
    try {
        const href = new URL(entry).href;
        return [soundUrl(''), assetUrl('Sound/')].some(base => href.startsWith(base) && /^[\w.-]+$/.test(href.slice(base.length)));
    } catch { return false; /* silent-ok: 不是完整網址就不是內建音源 */ }
}
export function isSoundTrusted(entry) {
    if (typeof entry !== 'string' || !entry) return false;
    return entry.startsWith('idb:') || isBuiltin(entry) || isSafeHostUrl(entry, 'audio') || trusted().has(entry);
}
export function trustSounds(urls) {
    for (const url of urls) if (typeof url === 'string' && url) trusted().add(url);
    save();
}
/** 尚未許可的網址（不重複）。 */
export function listUntrusted(sounds) {
    return [...new Set(Object.values(sounds || {}).flat().filter(v => v && !isSoundTrusted(v)))];
}
export const countUntrusted = sounds => listUntrusted(sounds).length;
