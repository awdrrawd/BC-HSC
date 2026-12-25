// 輪詢直到條件成立。回傳 true；超過 timeout 毫秒回傳 false（預設不逾時）。
export function waitUntil(ready, { timeout = Infinity, interval = 100 } = {}) {
    const start = Date.now();
    return new Promise(resolve => {
        const check = () => {
            if (ready()) resolve(true);
            else if (Date.now() - start > timeout) resolve(false);
            else setTimeout(check, interval);
        };
        check();
    });
}
