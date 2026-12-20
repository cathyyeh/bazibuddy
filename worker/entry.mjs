// Cloudflare Worker 入口（wrangler.toml 的 main）。
// 先執行 node build.mjs 產生 dist/server/index.js，再由 wrangler 打包本檔。
import app from '../dist/server/index.js'
import {gate} from './gate.mjs'
import {betterAuthGate} from './auth.mjs'

export default gate(app,betterAuthGate)
