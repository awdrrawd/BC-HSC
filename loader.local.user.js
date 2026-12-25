// ==UserScript==
// @name         本地測試 - HSC
// @namespace    https://github.com/awdrrawd/BC-HSC
// @version      0.2
// @description  HSC 本地開發載入器
// @author       莉柯莉絲(Likolisu)
// @supportURL   https://github.com/awdrrawd/BC-HSC
// @updateURL    https://awdrrawd.github.io/BC-HSC/loader.local.user.js
// @downloadURL  https://awdrrawd.github.io/BC-HSC/loader.local.user.js
// @include      /^https:\/\/(www\.)?(bondage(projects\.elementfx|-(europe|asia))\.com|bondageeurope\.com)\/R*/
// @icon         https://raw.githubusercontent.com/awdrrawd/liko-tool-Image-storage/refs/heads/main/Images/LOGO_2.png
// @grant        none
// @run-at       document-end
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
