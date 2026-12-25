// 符咒精靈圖 HSC-Status-Code1.png（2 列 × 6 欄）：催眠動畫與頭上符咒共用的切格／染色。
export const TALISMAN_COLS = 6;
export const TALISMAN_ROWS = 2;

/** 樣式 1~12 → 來源矩形。 */
export function talismanCell(img, style) {
    const i = Math.min(11, Math.max(0, ((style | 0) || 1) - 1));
    const sw = img.naturalWidth / TALISMAN_COLS, sh = img.naturalHeight / TALISMAN_ROWS;
    return { sx: (i % TALISMAN_COLS) * sw, sy: Math.floor(i / TALISMAN_COLS) * sh, sw, sh };
}

/** 把指定樣式畫滿 ctx（w×h）並以 color 平塗染色（source-in）。 */
export function drawTintedTalisman(ctx, img, style, w, h, color) {
    const { sx, sy, sw, sh } = talismanCell(img, style);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
}
