# try/catch 審查紀錄與待辦

> 審查範圍：`src/**`（`scripts/**` 內 7 處 catch 未納入；`src/expansion/BC_i18n.js` 為外部同步檔，eslint 亦忽略，未修改）。
> 方法：以 acorn 解析 AST，逐一分類每個 `try/catch` 與 `.catch()`，而非單純 grep。

## 結論摘要

| 問題類型 | 修補前 | 本次 PATCH 後 | 說明 |
| --- | --- | --- | --- |
| 空 `catch {}`（錯誤被完全吞掉） | 141 | 41 | 100 處補上 `warnOnce`；其餘 41 處為純 UI 收尾（`el.remove()`、`source.stop()`、`blur()` 等）或已有註解說明刻意忽略 |
| `console.warn(..., e.message)`（丟失 stack） | 26 | 0 | 改傳整個 error 物件，保留 stack |
| 包裝錯誤但未帶 `cause`（`throw new Error(...)` 於 catch 內） | 0 | 0 | **未發現「錯誤包裝導致真實錯誤被隱藏」的情形** |
| 正確 rethrow | 3 | 3 | `expression-state.js`、`icons.js`、`BC_i18n.js` |
| catch 後回傳預設值 | 25 | 25 | 多為「讀 BC 全域狀態失敗 → 安全預設」，屬合理防禦；見下方 P1/P2 的例外 |

「錯誤包裝」面向：專案內沒有把例外轉成新 Error 卻丟掉原因的寫法；真正的風險集中在**吞錯誤**，而非**包錯誤**。

## 本次 PATCH 已完成（零控制流程變更）

- 新增 `src/util/diag.js`：`warnOnce(tag, err)`（同一 tag 只記錄一次，保留完整 Error；每幀 hook 內也不會洗版）與 `getSwallowedCounts()`（console 可查各 tag 累計次數）。
- 100 處「會吞掉邏輯錯誤」的空 catch 改為 `catch (err) { warnOnce('檔名:函式名', err); }`。
- 26 處 `console.warn/error(..., e.message)` 改為傳 `e`。
- 新增 `scripts/test-diag.mjs` 並納入 `npm test`。
- 未動：28 處純收尾 catch、10 處已註明意圖的 catch、`BC_i18n.js`。

## 待辦（依優先級）

### P1：可能造成使用者資料遺失（需行為變更＋測試）

- [ ] **T1 `loadSettings()` 套用失敗後仍開放存檔**（`src/core/storage.js`）
  `_applySaved(saved)` 失敗只 `console.warn`，隨後 `setConfig(makeDefaultConfig())` 並設 `_settingsLoaded = true`；之後任何一次 `saveSettings()` 會用預設值覆蓋帳號上那份「無法套用的設定」。
  建議：失敗時先把原始字串另存為 `HSC_settings_corrupt_<ts>`（localStorage），`printChat` 通知使用者，並在使用者確認前暫停自動存檔。
- [ ] **T2 `_decodeSaved()` 無法區分「沒有資料」與「資料毀損」**（`storage.js`）
  解壓/JSON 解析失敗一律回 `null`，與帳號上本來就沒有設定無法區分，因此 T1 的保護也無從判斷。
  建議：回傳 `{ ok, value, error }`，並讓 `loadSettings` 依此決定是否隔離備份。
- [ ] **T3 `HSCDB.*`（IndexedDB）失敗回 `false/null/[]`**（`storage.js`）
  與「資料庫是空的」無法區分；使用者上傳的音效可能看起來「消失」。
  建議：`open()` 失敗時記錄並讓音效庫 UI 顯示「本機音效庫無法讀取」，不要當成空庫。

### P2：使用者看不到失敗（需 UI 文案）

- [ ] **T4 `exportSettings()` 失敗只有 console**：比照 `importSettings()` 加 `printChat` 提示。
- [ ] **T5 `saveSounds()` / 本機備份寫入失敗**（localStorage 配額滿或被禁用）：目前僅 `warnOnce`；建議提示使用者音效與備份不會被保存。
- [ ] **T6 預設音源載入失敗靜默**（`src/effects/sound.js`）
  `fetchAsset(...).then(r => r.ok ? ... : Promise.reject())` 的 reject 沒有原因，`.catch(() => resolve(null))` 又吞掉 decode 錯誤，結果是效果「無聲」卻查無線索。
  建議：`reject(new Error(\`HTTP ${r.status}\`))`，catch 內 `warnOnce('sound:load', err)`（`preloadSounds` 已有一次性通知，可共用）。
- [ ] **T7 `l10nTest()` 把例外轉成 `'⚠️ 錯誤：' + e.message` 字串回傳**（`l10n.js`）：呼叫端可能當成成功結果；僅測試指令，優先級低。

### P3：結構與防再發

- [ ] **T8 抽出 `safeHandler(tag, fn)`**：`profile.js` 有 27 處、`core-init.js` 有一串 `try { x() } catch {}` 清理流程，樣板重複；統一包裝後也比較容易加 debug 開關。
- [ ] **T9 提供診斷入口**：例如 `/hsc diag` 輸出 `getSwallowedCounts()`，讓使用者回報問題時能附上。
- [ ] **T10 CI 閘門**：把 AST 掃描器放進 `scripts/check-swallowed-errors.mjs`，禁止「無註解且無 warnOnce 的空 catch」，並把 eslint `no-empty` 由 `off` 改為 `['warn', { allowEmptyCatch: false }]`。
- [ ] **T11 `BC_i18n.js`**：2 處 `.catch(() => {})`、4 處 `return` 預設值，需回到上游來源處理後再同步。
- [ ] **T12 `scripts/` 內 7 處 catch**（`check-bc-compat.mjs` 等）尚未審查；CI 腳本若吞錯誤，可能讓檢查「假綠燈」，建議優先看 `check-bc-compat.mjs`。

## 刻意保留的靜默 catch（不建議改）

- DOM / 音訊收尾：`el.remove()`、`source.stop()`（已停止會拋 `InvalidStateError`）、`activeElement.blur()`、`window.open`。
- 已有註解說明意圖：`modApi.onUnload`（舊版 bcModSdk 不支援）、`hookFunction` 逐一嘗試保底、localStorage 被禁用。
- 讀取其他外掛狀態（`window.bcx` / `LSCG` / `MPA`）：對方不存在或版本不符時失敗屬正常情況。
