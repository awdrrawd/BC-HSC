// ==UserScript==
// @name         本地測試 - HSC
// @namespace    https://github.com/awdrrawd/BC-HSC
// @version      0.3
// @description  HSC 本地開發載入器
// @author       莉柯莉絲(Likolisu)
// @icon         https://raw.githubusercontent.com/awdrrawd/liko-tool-Image-storage/refs/heads/main/Images/LOGO_2.png
// @supportURL   https://github.com/awdrrawd/BC-HSC
// @downloadURL  https://awdrrawd.github.io/BC-HSC/loader.local.user.js
// @updateURL    https://awdrrawd.github.io/BC-HSC/loader.local.user.js
// @match        https://*.bondageprojects.elementfx.com/R*/BondageClub/
// @match        https://*.bondage-europe.com/R*/BondageClub/
// @match        https://*.bondageeurope.com/R*/BondageClub/
// @match        https://*.bondage-asia.com/club/R*/
// @exclude      *://*/*changelog.html*
// @run-at       document-end
// @grant        none
// ==/UserScript==

window.Liko = window.Liko ?? {};
if (window.Liko.HSC) {
    console.warn('🐈‍⬛ [HSC] ⚠️ 已載入，略過重複匯入。');
} else {
    import(`http://localhost:5174/assets/main.js?v=${Date.now()}`)
        .catch(e => console.error('🐈‍⬛ [HSC] 本地載入失敗（vite preview 有開嗎？）:', e));
}

// Local dev loader: reads the bundle from the local vite preview server.
// The ?v= timestamp busts the cache so every reload picks up the latest build.
// Run ` npm run dev ` , then reload BC.
