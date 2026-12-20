# 八字 Buddy｜開發交接包

2026-12-20　·　Sites 第 26 版　·　提交 `62ca88e89eb247197a4a66d26f76f5ab36544ddf`

## 按目的開始

| 工作 | 先看 | 可驗收的結果 |
|---|---|---|
| 理解架構 | [開發交接手冊](BaziBuddy-Developer-Handoff.md) | 從命盤事實追到判讀依據、反例與使用者回報 |
| 內容審核 | [教材索引](references/INDEX.md)、[屬性說明](BaziBuddy-Attributes.md)、[模式清單](exports/patterns.csv) | 依來源檢查解讀、條件及核對問題 |
| 接手工程 | 下方指令、[部署到 Cloudflare](docs/DEPLOY-CLOUDFLARE.md)、[部署與驗收](docs/OPERATIONS.md) | 在乾淨環境重建網站與測試資料庫 |
| 匯入其他工具 | [圖譜](ontology.json)、[模式](exports/patterns.json)、[範例結果](example/analysis.json) | 保留原始 ID、方向與來源，核對 [計數](example/counts.json) |

## 在本機重現

解壓後進入含此 README 的資料夾。已測環境為 Node.js 24.24.0，使用內建 SQLite。以下流程不需 API 金鑰、套件安裝或正式站資料。

```sh
node verify.mjs
node check-all.mjs
```

第一步從 `knowledge/` 重建共用資料，檢查圖譜、本命和年度快照，在記憶體執行 8 份 SQL，預期看到 `Verified 172 660 · 12 tables`。第二步建置並執行 15 組測試，任一失敗即停止。檔案完整性可在首次建置前使用 `sha256sum -c SHA256SUMS` 檢查。

僅看版面可在建置後使用 `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/client`，開啟 <http://127.0.0.1:8080/>。靜態預覽缺少登入、雲端紀錄及 AI 服務。請勿將根目錄當成網站公開。

## 交付範圍

- `public/`、`worker/`、`drizzle/`、`knowledge/`、建置程式與原測試沿用上述提交。`public/LICENSE` 為曆法程式授權。
- `verify.mjs`、`check-all.mjs`、JSON 快照、CSV、參考資料和交接說明為交付用附件。`exports/` 是可閱讀的資料快照，運算函式仍須參照原始碼。
- `references/` 含授課及書頁材料，限內部交接核對。對外發布前確認教材與圖像使用權。未收錄原始錄音、整本書、私人規劃案例附錄或外站全文。
- 未匯出正式資料庫、私人模式修訂、金鑰、邀請清單與聊天紀錄。範例及測試用固定命盤保留於程式中。現有站台的部署識別碼只用於追溯，新站須更換。
