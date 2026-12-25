// Stage self-hosted assets into public/ (which vite deploys to Pages):
//   Assets/Icon/HSC-icon*.png -> public/            (icons; 幾乎不編輯，故獨立資料夾)
//   Assets/Images/HSC-*.png   -> public/            (crowd、electric、status 等會編輯的圖)
//   Assets/Sound/*            -> public/Sound/       (音源)
//   Translation/*.js         -> public/Translation/ (HSC 字庫，一國一檔；文字資料不算素材，留在根目錄)
//   src/expansion/BC_*.js    -> public/expansion/   (共用引擎：BC_i18n，執行期 fetch 的 IIFE)
//   Translation/index.html     -> public/Translation/ (HSC 翻譯工具，隨 Pages 發布)
//   loader*.user.js            -> public/            (userscript 安裝／自動更新來源)
//   docs/hsc-architecture.html -> public/docs/      (互動式架構圖，隨 Pages 發布)
// Edit the sources in Assets/ Translation/ src/expansion/; build refreshes public/.
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function copyInto(srcDir, dstDir, filter) {
  const from = root + srcDir;
  if (!existsSync(from)) { console.warn(`🐈‍⬛ [HSC] ⚠️ 找不到 ${srcDir}，略過`); return; }
  mkdirSync(root + dstDir, { recursive: true });
  let n = 0;
  for (const name of readdirSync(from)) {
    if (filter && !filter(name)) continue;
    copyFileSync(from + name, root + dstDir + name);
    n++;
  }
  console.log(`🐈‍⬛ [HSC] ${srcDir} -> ${dstDir} (${n} 檔)`);
}

// 圖片：部署用的 HSC-*.png（icon + crowd/status-code 動畫圖等）全部複製到 public/ 根目錄。
// icon 與其餘圖片來源分屬 Assets/Icon 與 Assets/Images，但輸出路徑不變（runtime 仍讀 public/HSC-*.png）。
mkdirSync(root + 'public', { recursive: true });
copyInto('Assets/Icon/', 'public/', n => /^HSC-.*\.png$/i.test(n));
copyInto('Assets/Images/', 'public/', n => /^HSC-.*\.png$/i.test(n));

copyInto('Assets/Sound/', 'public/Sound/', n => /\.(mp3|ogg|wav|m4a)$/i.test(n));
copyInto('Translation/', 'public/Translation/', n => n.endsWith('.js') || n === 'index.html');
for (const loader of ['loader.user.js', 'loader.local.user.js']) copyFileSync(root + loader, root + 'public/' + loader);
// 共用引擎：只複製 BC_*.js（IIFE，執行期 fetch）；同資料夾的 i18n.js/l10n.js
//  都是 ES module，由 vite bundle 進 main.js，不複製。
copyInto('src/expansion/', 'public/expansion/', n => /^BC_.*\.js$/i.test(n));

// 互動式架構圖：隨 Pages 一併發布
// https://awdrrawd.github.io/BC-HSC/docs/hsc-architecture.html
mkdirSync(root + 'public/docs/', { recursive: true });
copyFileSync(root + 'docs/hsc-architecture.html', root + 'public/docs/hsc-architecture.html');
console.log('🐈‍⬛ [HSC] docs/hsc-architecture.html -> public/docs/');
