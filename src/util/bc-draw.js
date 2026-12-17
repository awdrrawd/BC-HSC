// ════════════════════════════════════════
//  BC 繪圖／資訊頁相容輔助（R135）
//   - DrawCharacter 的目標畫布：R135 起以 options.destCanvas 傳入（舊式第 6 個參數仍相容）
//   - 資訊頁（InformationSheet）改為 DOM：名字／暱稱／編號／主人／戀人都是 span.information-sheet-copy
//  這個檔案不依賴 BC 全域，方便單獨測試。
// ════════════════════════════════════════

/** DrawCharacter(C, X, Y, Zoom, options | IsHeightResizeAllowed, legacyCanvas) 的 options；舊式呼叫回傳空物件。 */
export function drawOptions(args) {
    const o = args && args[4];
    return o !== null && typeof o === 'object' ? o : {};
}

/** DrawCharacter 實際繪製的目標畫布：options.destCanvas → 舊式 args[5] → fallback（MainCanvas）。 */
export function drawTarget(args, fallback) {
    return drawOptions(args).destCanvas || (args && args[5]) || fallback;
}

const MASK_CSS = 'background:#000;color:transparent;text-shadow:none;border-radius:2px;user-select:none;pointer-events:none';

/**
 * 依 tokens 遮蔽（或在 on=false 時還原）資訊頁內的身分文字節點。
 * 只動「文字完全等於 token」的節點，並用 data-hsc-mask 記住原本的 inline style，才能完整還原。
 * @param {Iterable<{textContent: string, style: {cssText: string}, dataset: object}>} nodes
 * @param {Iterable<string>} tokens
 * @param {boolean} on
 */
export function applyIdentityMask(nodes, tokens, on) {
    const set = new Set(tokens);
    for (const node of nodes) {
        const masked = node.dataset.hscMask !== undefined;
        const want = on && set.has((node.textContent || '').trim());
        if (want && !masked) {
            node.dataset.hscMask = node.style.cssText || '';
            node.style.cssText = `${node.style.cssText};${MASK_CSS}`;
        } else if (!want && masked) {
            node.style.cssText = node.dataset.hscMask;
            delete node.dataset.hscMask;
        }
    }
}
