# in-gratuity-epf 接手紀錄

## 專案定位與地區標記
- **產品名稱**：印度 Gratuity 與 EPF 試算（IN Gratuity & EPF Calc）
- **Slug / Repo 預定**：`in-gratuity-epf` / `peterkuo/in-gratuity-epf`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IN`**（India，公開清單 `webApps` 標記 `data-region="IN"`）。
- **語系政策**：依 `webapp-kit/languages.md` 與 Phase 2 規格，產品內文 UI 僅提供 `hi` + `en`（其餘語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標示印度（India / IN）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單外部連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-gratuity-epf --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-gratuity-epf
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**已完成本機獨立 Git 提交與全套驗收，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 GH 單線發布解耦規範，本對話不執行 `gh repo create` 或 `git push`）。
- **預定遠端**：`https://github.com/peterkuo/in-gratuity-epf`（Public，主分支 `main`）
- **預定 Pages 正式網址**：`https://peterkuo.github.io/in-gratuity-epf/`（`main` `/` 根目錄部署，HTTPS 強制）
- **公開清單投遞規格**：`data-region="IN"`、**(A) 類硬地區限定**、`Beta` 標籤、`v001`。
- **Local 測試清單**：已透過 `catalog.mjs --add in-gratuity-epf "IN Gratuity & EPF Calc"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，建置零 CDN `offline.html`）
- `node --test tools/verify.mjs`：20/20 PASS（含 Gratuity 15/26・5 年門檻・>6 個月進位・₹20L 免稅上限、Uncovered 15/30、EPF 8.25% 複利與 EPS ₹15,000／₹2.5L 上限單元測試、`(A)` 類 `hi+en` 語系回退、18 語系 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-gratuity-epf --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-gratuity-epf`：PASS（5/5 gates，已透過 `concurrency-gate.mjs` 取得並釋放槽位）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`en`/`hi`、`+5k` 步進、Reset+Undo Toast、`?` 彈窗 `#share`/`#moreApps`/`#feedback`/規則切換、`file://offline.html`）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026 India）：Payment of Gratuity Act, 1972 Sec 4(2)（`15/26 × (Basic+DA) × Years`、`> 6 months` 進位、滿 5 年門檻）、Income Tax Act Sec 10(10) ₹20,00,000（₹20 Lakh）免稅上限、EPFO 8.25% 年利率（月計餘額按年複利結息）、EPS ₹15,000 月薪上限（8.33% 封頂 ₹1,250/月）、Finance Act 2021 員工自提 ₹2,50,000/年免稅利息上限。

## 已知限制與下一步
- **下一步**：由常駐窗口「**GH 發布員**」依序為 `in-gratuity-epf` 建倉、推送 `main`、啟用 GitHub Pages、驗證線上首頁與 `version.js`，並投遞 `directory-queue`（標註 `data-region="IN"`、`Beta`）。
- 未來轉正（移除 `Beta`）前需補齊 18 語系 UI（若轉正須全語系）並通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T02:10:50.250Z
- **GitHub 儲存庫**：https://github.com/peterkuo/in-gratuity-epf（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/in-gratuity-epf/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs in-gratuity-epf --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
