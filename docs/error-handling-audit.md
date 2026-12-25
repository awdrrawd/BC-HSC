# try/catch 現況與待辦

> 範圍：`src/**`。`src/expansion/BC_i18n.js` 為外部同步檔，不在此修改。

## 規則

`src/` 內每個 `catch` / `.catch()` 必須三選一：`warnOnce` 或 `console.warn/error` 記錄、往外 `throw`、或以 `/* silent-ok: 原因 */` 說明為何可忽略。
由 `scripts/check-swallowed-errors.mjs` 檢查（已納入 `npm test`）。檢查器只看有沒有記錄或註解，原因是否合理仍需 code review。

排查問題時可在 console 執行 `window.Liko.HSC.diag()` 查看各位置被忽略錯誤的累計次數。

## 設定讀取失敗時的行為

- 無法使用的原始字串另存於 localStorage `HSC_settings_corrupt_<帳號>_<account|backup>_<雜湊>`。
- 有另一份可用資料就改用它；沒有可用資料，或另存失敗時，暫停寫入帳號與本機備份（音效仍可保存）。
- 使用者匯入設定或「重設」後恢復寫入。

## 待辦

- [ ] `core-init.js` 呼叫的 `modApi.onUnload` 在 ModSDK 1.2.0 不存在，卸載清理從未執行；決定移除，或改由 `window.Liko.HSC.unload()` 觸發。
- [ ] 設定暫停寫入期間，遠端編輯仍會回覆成功但不會保存。
- [ ] `waitForExtensionSettings()` 逾時後仍照常載入；需確認能否區分「新帳號」與「伺服器資料未到」。
- [ ] 抽出 `safeHandler(tag, fn)`，減少 `profile.js` 等處的樣板。
- [ ] `BC_i18n.js` 的靜默 catch 需回上游處理後再同步。
