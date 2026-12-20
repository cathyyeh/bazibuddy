import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_journal.sql','utf8'))
const DB={prepare:q=>({bind:(...args)=>({all:()=>({results:db.prepare(q).all(...args)}),run:()=>({meta:db.prepare(q).run(...args)})})}),batch:qs=>qs.map(q=>q.run())}
const call=(user,v,path='')=>worker.fetch(new Request('https://example.test/api/alpha'+path,{headers:{Origin:'https://example.test','Content-Type':'application/json','X-Buddy':'alpha','oai-authenticated-user-id':user},method:v?'POST':'GET',body:JSON.stringify(v)}),{DB,BUDDY_TRIAL_OWNER:'teacher'})
import worker from './dist/server/index.js'
db.exec('PRAGMA foreign_keys=ON;'+readFileSync('drizzle/0001_alpha.sql','utf8'))
db.exec(readFileSync('drizzle/0002_life_book.sql','utf8'))
db.exec(readFileSync("drizzle/0003_patterns.sql","utf8"))
db.exec(readFileSync('drizzle/0004_trial.sql','utf8'))
import vm from 'node:vm'
const app=['lunar','kb','engine','alpha','strength','deck','journal','kin','course','app'].map(n=>readFileSync('public/'+n+'.js','utf8')).join('\n')
const fetch=(path,opts)=>call('a',opts?.body?JSON.parse(opts.body):undefined,path.slice(10))
function start(){
 const elements={}
 const context=vm.createContext({fetch,assert,crypto,innerWidth:380,window:{scrollTo(){}},document:{body:{classList:{toggle(){},remove(){}}},getElementById:id=>elements[id]??={dataset:{},querySelector:()=>null,showModal(){this.open=true},close(){this.open=false}}}})
 const ui=s=>vm.runInContext(s,context)
 ui(app)
 return {ui,view:()=>elements.app.innerHTML}
}
const uuid=()=>crypto.randomUUID()
const post=async(user,action,args,status=200)=>{
 const res=await call(user,{id:uuid(),action,...args})
 assert.equal(res.status,status,await res.text())
}
const home=async u=>(await call(u,null??undefined,'?trial=1')).json()
const {view,ui}=start()
const version=ui('Trial.version')
assert.match(view(),/回首來時路看我的原廠設定/)
assert.doesNotMatch(view(),/class="enterA"|開始或繼續我的試用/)
assert.match(view(),/class="doors".*回首來時路看我的原廠設定.*已存命盤.*我的紀錄與驗證/s)
assert.doesNotMatch(view(),/2[.]0|Alpha|ALPHA|試用/)
await ui('A.open(5)')
assert.match(view(),/建立我的命盤/)
const users=['a','b','c','d','e']
const list=[]
const event={period:'2014',domain:'school',code:'LIFE',kind:'exam',subject:'本人',outcome:'有',seen:0,note:'private'}
for(const u of users){
 const profile=uuid(),id=uuid()
 await post(u,'profile',{id:profile,date:'1991-01-04',time:'08:00',sex:0,consent:true,name:'example '+u})
 await post(u,'home',{profile})
 await post(u,'event',{...event,profile,id})
 const e=(await (await call(u,undefined,'?profile='+profile)).json()).events[0]
 const data={id,profile,revision:e.created,version,consent:true}
 list.push(data)
 assert.equal((await home(u)).choices.length,0)
 await post(u,'share',{...data,consent:false},400)
 await post(u,'share',{...data,revision:0},400)
 await post('outsider','share',data,404)
 await post(u,'share',data)
 await post(u,'share',data,400)
 assert.equal((await home(u)).choices.length,1)
 assert.equal((await home('teacher')).stats.length,u==='e'?1:0)
}
const admin=await home('teacher')
assert(admin.admin)
assert.equal(admin.stats[0].total,5)
assert(!JSON.stringify(admin).includes('private'))
assert.equal((await home('b')).stats.length,0)
await ui('A.open(5)')
assert.match(view(),/已加入 · 撤回/)
assert.match(view(),/example a/)
assert.doesNotMatch(view(),/example b|班級驗證 · 管理者/)
await post('b','withdraw',{id:list[0].id})
assert.equal((await home('a')).choices.length,1)
await ui("A.unshare('"+list[0].id+"')")
assert.equal((await home('teacher')).stats.length,0)
assert.equal((await home('a')).choices.length,0)
assert.match(view(),/自願加入班級統計/)
await ui("A.shareEvent('"+list[0].id+"')")
assert.match(ui("$('modal').innerHTML"),/確認為本人紀錄/)
await ui("A.contribute('"+list[0].id+"')")
assert.equal((await home('a')).choices.length,1)
await post('a','editEvent',{...event,...list[0],note:'edited'})
assert.equal((await home('a')).choices.length,0)
await post('b','removeProfile',{profile:list[1].profile})
assert.equal((await home('b')).choices.length,0)
assert.equal((await home('b')).home,'')
await post('c','removeEvent',list[2])
assert.equal((await home('c')).choices.length,0)
await post('d','withdrawAll',{})
assert.equal((await home('d')).choices.length,0)
assert.equal((await home('e')).choices.length,1)
for(const v of [{domain:'health'},{kind:'custom'},{subject:'父親'},{outcome:'無',period:'2014-01'},{outcome:'不適用'}]){
 assert(!ui('Trial.eligible('+JSON.stringify({...event,...v})+',2026)'))
}
console.log('Class trial checks passed')
