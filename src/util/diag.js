// 診斷輔助（無任何 import，避免循環依賴）。
// 用途：原本被 `catch {}` 吞掉的錯誤，改為「同一個 tag 只記錄第一次」到 console，
// 並保留完整 Error 物件（含 stack）。不改變控制流程；每幀 hook 內也不會洗版。
const _counts = new Map();

function warnOnce(tag, err) {
    const n = (_counts.get(tag) || 0) + 1;
    _counts.set(tag, n);
    if (n > 1) return;
    try {
        console.warn(`🐈‍⬛ [HSC] ⚠️ 已忽略的錯誤（${tag}，同位置僅記錄一次）:`, err);
    } catch { /* silent-ok: console 不可用時不可再往外拋 */ }
}

// 除錯用：回傳各 tag 累計被忽略的次數
function getSwallowedCounts() {
    return Object.fromEntries(_counts);
}

export { warnOnce, getSwallowedCounts };
