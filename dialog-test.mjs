import {DatabaseSync} from 'node:sqlite'
import {randomBytes,createCipheriv} from 'node:crypto'
import worker from './dist/server/index.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0007_dialog.sql','utf8'))
const key=randomBytes(32),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv)
const sealed=Buffer.concat([iv,cipher.update('sk-dummy'),cipher.final(),cipher.getAuthTag()])
const env={DB:{prepare:s=>({bind:(...args)=>({run:()=>({meta:db.prepare(s).run(...args)})})})},BUDDY_TRIAL_OWNER:'admin',BUDDY_WRAP:key.toString('base64'),BUDDY_SEALED:sealed.toString('base64')}
const body=JSON.stringify({question:'那明年呢',year:2026,previous:[['工作','轉職']],basis:'明年先看職涯'})
const call=(who,method='POST',origin='https://buddy.test')=>worker.fetch(new Request('https://buddy.test/api/dialog',{method,headers:{Origin:origin,'Content-Type':'application/json','X-Buddy':'dialog','oai-authenticated-user-id':who},body:method==='GET'?undefined:body}),env)
let count=0
globalThis.fetch=async(url,opt)=>{
 count++
 assert.equal(url,'https://api.openai.com/v1/responses')
 assert.equal(opt.headers.Authorization,'Bearer sk-dummy')
 const r=JSON.parse(opt.body)
 assert.equal(r.store,false)
 assert.deepEqual(JSON.parse(r.input),JSON.parse(body))
 if(count===2)return Response.json({}, {status:401})
 return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'test'}]}]})
}
assert.equal((await call('guest')).status,403)
assert.equal((await call('admin','POST','https://other.test')).status,400)
assert.equal((await (await call('admin','GET')).json()).ready,true)
assert.equal(count,0)
assert.equal((await (await call('admin')).json()).reply,'test')
assert.equal((await (await call('admin')).json()).reason,'auth')
for(let i=2;i<20;i++)assert.equal((await call('admin')).status,200)
assert.equal((await call('admin')).status,429)
assert.equal(count,20)
