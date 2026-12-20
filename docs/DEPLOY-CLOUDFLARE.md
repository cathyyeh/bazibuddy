# 部署到 Cloudflare Workers + D1

本專案已從原 Sites 平台改為 Cloudflare：後端維持原本的 D1 寫法，入口 `worker/entry.mjs` 外加登入閘道（`worker/gate.mjs` + Better Auth）。原 `.openai/hosting.json` 已移除。

## 架構

- `node build.mjs` 照舊產生 `dist/server/index.js`（journal / alpha / dialog）與 `dist/client/`。
- `worker/entry.mjs` 包住上述程式：刪除瀏覽器送來的 `oai-authenticated-user-id`，查 Better Auth session，有效才寫入帳戶 ID。原本三支 API 不需修改。
- `/login`、`/logout` 是閘道提供的簡易頁面；`/api/auth/*` 交給 Better Auth。
- 帳戶表在 `drizzle/0008_auth.sql`，與原 12 張表放在同一個 D1。

## 第一次部署（測試站）

需要 Node 22.5 以上、Cloudflare 帳戶（正式站建議 Workers Paid）。

```sh
npm install
npx wrangler login
npx wrangler d1 create bazibuddy          # 把 database_id 填進 wrangler.toml
npm run db:migrate                        # 依序套用 drizzle/0000–0008
npx wrangler deploy                       # 取得 https://bazibuddy.<子網域>.workers.dev
```

設定秘密（不要寫進程式庫）。`BETTER_AUTH_URL` 也用 Secret 設定，值為部署後的網址：

```sh
npx wrangler secret put BETTER_AUTH_URL        # 例如 https://bazibuddy.<子網域>.workers.dev
npx wrangler secret put BETTER_AUTH_SECRET     # openssl rand -hex 32 產生
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put OPENAI_API_KEY         # 需要 AI 對話才設
npx wrangler secret put BUDDY_TRIAL_OWNER      # 站主第一次登入後，從 user 表查到的 id
npx wrangler deploy
```

Google OAuth：在 Google Cloud Console 建立「網頁應用程式」用戶端，授權重新導向 URI 填 `<BETTER_AUTH_URL>/api/auth/callback/google`。

查站主帳戶 ID：

```sh
npx wrangler d1 execute bazibuddy --remote --command "SELECT id,email FROM user"
```

## 本機開發

```sh
cp .dev.vars.example .dev.vars    # 填入測試用值
npm run db:migrate:local
npx wrangler dev
```

## 驗證

- `node verify.mjs`：預期 `Verified 172 660 · 12 tables`（只檢查原 12 張表）。
- `node check-all.mjs`：16 組測試，含新的 `gate-test.mjs`（偽造身分標頭會被刪除、登入服務故障回 503、登入頁只接受站內返回路徑）。
- `SHA256SUMS` 是交接包原始雜湊；`build.mjs`、`public/alpha.js`、`public/journal.js` 已修改，這三行不會再相符。

## 備份

- D1 Time Travel：自動，付費版可還原到 30 天內任一分鐘：`npx wrangler d1 time-travel restore bazibuddy --timestamp=<時間>`。
- 每日匯出：`npm run db:backup` 產生 `backup.sql`（已列入 .gitignore，含個資，請存放在只有站主能讀的位置）。
