// 登入閘道測試：不需網路或套件，用假的登入服務驗證身分標頭的處理。
import assert from 'node:assert/strict'
import {gate,IDENTITY} from './worker/gate.mjs'
const seen=[]
const app={fetch:async req=>{seen.push(req.headers.get(IDENTITY));return new Response(await req.text()||'ok')}}
const sessions={'cookie-a':'user-a'}
const auth={
 handler:async req=>new Response('auth:'+new URL(req.url).pathname),
 userOf:async req=>{const c=req.headers.get('cookie');if(c==='boom')throw Error('db down');return sessions[c]||null}
}
const w=gate(app,auth)
const call=(path,init={})=>w.fetch(new Request('https://buddy.test'+path,init),{},{})

// 未登入：偽造的標頭被刪除
await call('/api/alpha',{headers:{[IDENTITY]:'user-a'}})
assert.equal(seen.pop(),null)
// 已登入：寫入 session 的帳戶，且覆蓋偽造值
await call('/api/alpha',{headers:{cookie:'cookie-a',[IDENTITY]:'user-b'}})
assert.equal(seen.pop(),'user-a')
// 非 API 路徑不帶身分，也不查 session
await call('/',{headers:{cookie:'cookie-a',[IDENTITY]:'user-a'}})
assert.equal(seen.pop(),null)
// POST 內容原樣轉交
const r=await call('/api/journal',{method:'POST',headers:{cookie:'cookie-a','Content-Type':'application/json'},body:'{"x":1}'})
assert.equal(await r.text(),'{"x":1}');assert.equal(seen.pop(),'user-a')
// /api/auth/* 交給登入服務，不進入原程式
assert.equal(await (await call('/api/auth/sign-in/social',{method:'POST'})).text(),'auth:/api/auth/sign-in/social')
assert.equal(seen.length,0)
// 登入服務故障時回 503，不以匿名身分繼續
const down=await call('/api/alpha',{headers:{cookie:'boom'}})
assert.equal(down.status,503);assert.equal(seen.length,0)
// 登入頁只接受站內返回路徑
const page=async q=>(await (await call('/login'+q)).text())
assert.match(await page('?return_to=/journal'),/callbackURL:"\/journal"/)
for(const bad of ['?return_to=//evil.test','?return_to=https://evil.test','?return_to=/\\evil.test',''])assert.match(await page(bad),/callbackURL:"\/"/)
assert.equal((await call('/logout')).status,200)
console.log('gate ok')
