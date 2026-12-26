<h1 align="center">🌀 Liko-HSC — Hypnotic Slave Club</h1>
<h3 align="center">沉浸式催眠視覺與聲音效果</h3>

<p align="center"><b>繁體中文</b> · <a href="README.en.md">English</a></p>

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.2-purple.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)
![BondageClub](https://img.shields.io/badge/BondageClub-Compatible-pink.svg)
![Languages](https://img.shields.io/badge/i18n-11%20languages-blue.svg)

</div>

Bondage Club UserScript：收到 `[Voice]` 訊息或自訂觸發詞時，播放沉浸式催眠視覺與音效；累積催眠值達 100% 後進入**催眠狀態（強控）**，並可在個人資料頁遠端編輯他人允許的催眠文本。

---

## ✨ 功能

### 🔊 語音催眠
收到 `[Voice]` 訊息，或任何人在聊天／悄悄話說出自訂觸發詞時觸發；白名單用於遠端編輯權限。

- **視覺**：粉紅暈染、催眠螺旋、同心圓電波、畫面扭曲、邊緣暗角、彈幕文字、氣喘粒子、訊息浮現、**高潮特效**（快照碎裂＋紅白閃＋震動；可設定「高潮時才觸發」或「每次都觸發」）。
- **角色**：表情切換（最多 10 組，4 組內建，可自訂編輯）、狀態 emote。
- **聲音**：喘息／催眠／高潮／深度四類音效庫（預設關閉），可選預設音源或上傳本機音檔。設定頁右上角可調整 HSC 專用音量（預設 50%，不受 BC 音量影響）或靜音。
- 強度 0.1–3.0；可啟用中央頭像模式；每次觸發可累加興奮值與催眠值。

### 🕯 日常干擾
無需觸發詞，依間隔（1–99 分鐘）定時播放輕度催眠效果：煙霧、氣喘、彈幕、幽靈、人影模糊、音效、訊息浮現、聊天紀錄模糊（可逐項開關）。

### 🌀 催眠狀態
- **催眠值 0–100**：語音與日常干擾各自累加，未強控時每 12 秒 −1；達 100% 進入強控。
- **時間制清醒**：自動清醒 15–99 分鐘（或關閉自動清醒，只能靠清醒詞）；強控中再被觸發可延長 10–990 秒。他人說出清醒詞即清醒，本人隨時可用 `/hsc wake`。
- **強控效果**（皆可單獨開關）：世界模糊與淡紫染色、額頭符咒（持續震動）、面部與名稱識別障礙、畫面下緣圍觀人群、他人聊天／悄悄話化為彈幕、訊息煙霧遮蔽、進出訊息改為模糊敘述、催眠高潮。
- **說話攔截**：強控中說話會先發出「思考」動作，2 秒後隨機四選一：呆立不說話、停頓後照說原句、改說「催眠回應」中的一句，或被念頭占滿而觸發自慰活動（無法執行時改發動作描述）。整句剛好是「允許句」之一時不攔截。
- **他人可見**：頭上的催眠進度球、符咒與倒數，可選擇是否看到他人的氣喘。

### ✍ 個人資料頁遠端編輯
在其他玩家的個人資料頁開啟 HSC 按鈕（對方未安裝 HSC 不顯示；未授權為灰色）：依對方設定新增或移除催眠文本、狀態訊息、觸發詞、清醒詞、催眠回應與允許句。每類內容可分別設為**僅自己／白名單／所有人**。

### ⚙ 設定與面板
- **BC 偏好設定 → HSC**：基本、效果、文本、表情、聲音、關於六個分頁，並含語音／日常／催眠狀態的獨立表單；右上角按鈕可切換語言、HSC 音量，以及匯出／匯入／重設設定。「允許匯入設定的對象」（預設僅主人）可在你的個人資料頁匯出、匯入你的設定。
- **`/hsc show`** 開啟聊天室內的快速控制面板。
- 設定存於 BC 帳號並同步，可匯出／匯入 JSON；本機上傳的音檔與大量文本存在瀏覽器 IndexedDB。
- 白名單可含會員編號與代號 `$owner`（主人）、`$lover`（愛人，含 [AFC](https://github.com/awdrrawd/BC-AFC) 拓展戀人）、`$friend`、`$white`。

### 🌐 多語系
繁體中文、簡體中文、英文、日文、韓文、德文、法文、西班牙文、越南文、俄文、烏克蘭文；語言預設跟隨遊戲。

---

## 💬 聊天指令

| 指令 | 說明 |
|---|---|
| `/hsc help` | 顯示說明 |
| `/hsc setting` | 開啟設定頁 |
| `/hsc show` | 顯示聊天室控制面板 |
| `/hsc test [文字]` | 立即觸發一次語音效果 |
| `/hsc climax` | 測試高潮特效 |
| `/hsc wake` | 強控中立即清醒 |

---

## 📦 安裝

| 方式 | 步驟 |
|---|---|
| **Tampermonkey / Violentmonkey** | 安裝 **[loader.user.js](https://awdrrawd.github.io/BC-HSC/loader.user.js)**，載入器會抓取 CI 發佈在 GitHub Pages 的最新版 |
| **瀏覽器控制台** | 進入 BC 後按 F12 → Console 貼上下方程式碼（BC R128 起已內建 [bcModSdk](https://github.com/Jomshir98/bondage-club-mod-sdk)） |
| **書籤** | 使用下方的書籤程式碼 |

```javascript
import(`https://awdrrawd.github.io/BC-HSC/assets/main.js?v=${Date.now()}`);
```

**書籤安裝**：新增一個書籤，把下面整行貼到「網址」欄位；進入 BC 後點一下該書籤即可載入（重新整理後需再點一次）。

```javascript
javascript:(function(){import('https://awdrrawd.github.io/BC-HSC/assets/main.js?v='+Date.now());})();
```

選用相容：BCX（「Hear my voice」類規則）、LSCG（進度球顯示在其狀態圖示上方）、[AFC](https://github.com/awdrrawd/BC-AFC)（`$lover` 白名單）、WCE（表情眼睛組）。

---

## 🌐 協助翻譯

想修改或補充翻譯，請到 **[HSC Translation Studio](https://awdrrawd.github.io/BC-HSC/Translation/)** 線上編輯並提交 PR：

1. 在「目標語言」選擇要修改的語言並編輯（`{v}`、`{0}` 這類佔位符請保留）。
2. 按「複製檔案內容」。
3. 按「在 GitHub 提交 PR」，在 GitHub 編輯器全選後貼上，選擇 **Propose changes** → **Create pull request**（沒有寫入權限時 GitHub 會自動幫你 fork）。

新增語言時，除了新的 `Translation/<語言碼>.js`，還需要在 `src/expansion/i18n.js`（`T_LANGS`、`HSC_LANGS`、名稱與旗幟）及 `Translation/index.html`（`HSC_LANGS`）註冊。

---

## 🛠️ 開發與本地測試

ES 模組位於 `src/`，由 Vite 打包為極小的 `dist/assets/main.js`（入口）與 `app.js`（本體）；推送到 `main` 後由 GitHub Actions 檢查並部署到 Pages。

### 環境需求
Node.js `^20.19.0` 或 `>=22.12.0`（CI 使用 Node 24）、Git，以及安裝了 Tampermonkey／Violentmonkey 的瀏覽器。

### 在遊戲內測試

```bash
git clone https://github.com/awdrrawd/BC-HSC.git
cd BC-HSC
npm ci
npm run dev
```

`npm ci` 依 `package-lock.json` 安裝依賴。`npm run dev` 會先複製素材與字庫、建置一次，再同時啟動 `vite build --watch` 與 `http://localhost:5174` 預覽伺服器（Windows 也可直接執行 `run_dev.bat`）。

1. 保持 `npm run dev` 執行中。
2. 開啟 `http://localhost:5174/loader.local.user.js` 安裝本地載入器，並**停用正式版載入器**（兩者同時啟用時只有先載入的生效）。
3. 重新整理 BC 分頁。瀏覽器若詢問是否允許存取本機網路，請允許。
4. 在 Console 看到 `[HSC] ✅ 初始化完成` 即成功；`window.Liko.HSC.diag()` 可查看被忽略錯誤的次數。

注意：
- 修改 `src/` 會自動重建，重新整理 BC 即可；修改 `Translation/` 或 `Assets/` 需重新啟動 `npm run dev`。
- 圖片與音效**優先讀取 jsDelivr 上 `main` 分支的版本**，本地修改的素材要到 CDN 載入失敗時才會用到。字庫則讀本地伺服器。

### 提交前檢查

```bash
npm run lint        # ESLint，警告數必須為 0
npm test            # 吞錯規則、儲存安全、生命週期、設定遷移、表情、安全、BC 相容、翻譯
npm run build       # 產生 dist/（不進版控）
npm run check       # 上面三項一次跑完（PR 的 CI 即執行此指令）
npm run check:i18n  # 驗證共用 i18n 引擎副本
```

### 比對 BC 原始碼

```bash
# macOS / Linux
BC_SOURCE_DIR=/path/to/BondageClub npm run check:bc
```
```powershell
# Windows PowerShell
$env:BC_SOURCE_DIR="C:\path\to\BondageClub"; npm run check:bc
```

### 本地測試翻譯工具

執行 `npm run dev` 後開啟 `http://localhost:5174/Translation/index.html`。

---

主程式版本號來源為 `package.json`（經 Vite `define` 注入為 `__HSC_VERSION__`）；loader 版本獨立，只有載入機制變更時才更新。

對外 API：`window.Liko.HSC`（`trigger`、`test`、`runDepth`、`command`、`hypno`、`isForced`、`wake`、`getConfig`、`save`、`reload`、`exportSettings`、`importSettings`、`expressions.getState`…），供測試與其他插件連動。

## 📚 文件

架構、自動化與實作筆記見 **[docs/](docs/README.md)**；互動式架構圖見 [hsc-architecture.html](https://awdrrawd.github.io/BC-HSC/docs/hsc-architecture.html)。

## 📄 授權

MIT License © Likolisu。使用本專案程式碼時請附上來源連結或保留版權聲明。

🐾 Made with 🐾 by **Likolisu**
