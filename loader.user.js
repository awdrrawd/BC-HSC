// ==UserScript==
// @name         HSC - Hypnotic Slave Club
// @name:zh      沉浸式聲音催眠效果
// @namespace    https://likulisu.dev/
// @version      1.3
// @description  收到 [Voice] 訊息時觸發深度催眠視覺效果，支援 /hsc 指令
// @author       莉柯莉絲(Likolisu)
// @icon         https://raw.githubusercontent.com/awdrrawd/liko-tool-Image-storage/refs/heads/main/Images/LOGO_2.png
// @supportURL   https://github.com/awdrrawd/BC-HSC
// @downloadURL  https://awdrrawd.github.io/BC-HSC/loader.user.js
// @updateURL    https://awdrrawd.github.io/BC-HSC/loader.user.js
// @match        https://*.bondageprojects.elementfx.com/R*/BondageClub/
// @match        https://*.bondage-europe.com/R*/BondageClub/
// @match        https://*.bondageeurope.com/R*/BondageClub/
// @match        https://*.bondage-asia.com/club/R*/
// @exclude      *://*/*changelog.html*
// @run-at       document-end
// @grant        none
// ==/UserScript==

// Thin loader: pulls the built HSC bundle from GitHub Pages and lets it run.
// Source & modules live at https://github.com/awdrrawd/BC-HSC (built by CI to /assets/main.js).
window.Liko = window.Liko ?? {};
if (window.Liko.HSC) {
    console.warn('🐈‍⬛ [HSC] ⚠️ 已載入，略過重複匯入。');
} else {
    // The flag is reserved synchronously by main.js (no static imports), not here.
    import(`https://awdrrawd.github.io/BC-HSC/assets/main.js?v=${Date.now()}`)
        .catch(e => console.error('🐈‍⬛ [HSC] 載入失敗:', e));
}
