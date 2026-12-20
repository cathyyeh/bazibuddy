// 登入閘道：取代原平台注入的 oai-authenticated-user-id。
// 1. 一律刪除瀏覽器送來的同名標頭，避免假冒身分。
// 2. 只在 /api/ 請求查 session；有效才寫入帳戶 ID，再交給原本的 journal / alpha / dialog。
// 本檔不依賴任何套件，方便用 node 直接測試。
export const IDENTITY='oai-authenticated-user-id'

const safeReturn=v=>typeof v==='string'&&v.startsWith('/')&&!v.startsWith('//')&&!v.includes('\\')?v:'/'
const html=(title,body)=>new Response(`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}｜八字 Buddy</title><style>body{font-family:system-ui,sans-serif;max-width:28rem;margin:15vh auto;padding:0 1.5rem;line-height:1.6}button{font-size:1rem;padding:.7rem 1.2rem;border-radius:.5rem;border:1px solid #888;background:#fff;cursor:pointer}p.err{color:#b00}</style></head><body>${body}</body></html>`,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','x-frame-options':'DENY'}})

function loginPage(url){
 const to=JSON.stringify(safeReturn(url.searchParams.get('return_to')))
 return html('登入',`<h1>登入八字 Buddy</h1><p>命盤、事件與問答依帳戶分開保存，其他人看不到。</p><button id="g">使用 Google 登入</button><p id="m" class="err" role="alert"></p>
<script>document.getElementById('g').onclick=async()=>{const m=document.getElementById('m');m.textContent='';try{const r=await fetch('/api/auth/sign-in/social',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider:'google',callbackURL:${to}})});const d=await r.json();if(!r.ok||!d.url)throw Error();location.href=d.url}catch{m.textContent='暫時無法登入，請稍後再試。'}}</script>`)
}

function logoutPage(){
 return html('登出',`<h1>正在登出…</h1><p id="m" class="err" role="alert"></p>
<script>fetch('/api/auth/sign-out',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(r=>{if(!r.ok)throw Error();location.href='/'}).catch(()=>{document.getElementById('m').textContent='登出失敗，請重新整理再試。'})</script>`)
}

// app：原本 build.mjs 產生的 worker（含 journal / alpha / dialog）。
// auth.handler(req)：處理 /api/auth/*。auth.userOf(req)：回傳已登入帳戶 ID 或空值。
export function gate(app,auth){
 return {async fetch(req,env,ctx){
  const url=new URL(req.url)
  if(url.pathname.startsWith('/api/auth/'))return auth.handler(req,env)
  if(req.method==='GET'&&url.pathname==='/login')return loginPage(url)
  if(req.method==='GET'&&url.pathname==='/logout')return logoutPage()
  const headers=new Headers(req.headers)
  headers.delete(IDENTITY)
  if(url.pathname.startsWith('/api/')){
   let user=null
   try{user=await auth.userOf(req,env)}catch{return Response.json({error:'登入服務暫時無法使用'},{status:503,headers:{'Cache-Control':'private, no-store'}})}
   if(typeof user==='string'&&user)headers.set(IDENTITY,user)
  }
  return app.fetch(new Request(req,{headers}),env,ctx)
 }}
}
