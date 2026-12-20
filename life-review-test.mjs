import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_journal.sql','utf8'))
const DB={prepare:q=>({bind:(...args)=>({all:()=>({results:db.prepare(q).all(...args)}),run:()=>({meta:db.prepare(q).run(...args)})})}),batch:qs=>qs.map(q=>q.run())}
const call=(user,v,path='')=>worker.fetch(new Request('https://example.test/api/alpha'+path,{headers:{Origin:'https://example.test','Content-Type':'application/json','X-Buddy':'alpha','oai-authenticated-user-id':user},method:v?'POST':'GET',body:JSON.stringify(v)}),{DB})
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
let {ui,view}=start()
const profile=crypto.randomUUID(),other=crypto.randomUUID()
for(const id of [profile,other]){
 const r=await call('a',{action:'profile',id,date:'1980-05-12',time:'07:10',sex:0,name:id.slice(0,8),consent:true})
 assert.equal(r.status,200)
}
const add=async obj=>{
 const r=await call('a',{action:'event',id:crypto.randomUUID(),profile,period:'2014',outcome:'有',note:'私人備註',code:'LIFE',seen:0,...obj})
 assert.equal(r.status,200,await r.text())
}
const {domains,subjects}=JSON.parse(readFileSync('knowledge/life.json','utf8'))
for(const [domain,[,kinds]] of Object.entries(domains)){
 await add({domain,kind:Object.keys(kinds)[0],subject:domain==='kin'?'父親':'本人'})
}
await add({domain:'school',kind:'exam',period:'2014-10',title:'<考試>',outcome:'無'})
await add({domain:'marriage',kind:'marry',period:'2016-04'})
await add({code:'OTHER:獲得大筆績效獎金',period:'2014-09'})
await add({domain:'wealth',kind:'income',profile:other,title:'別人的紀錄'})
const path='?profile='+profile+'&summary=1&book=1'
assert.equal((await (await call('b',undefined,path)).json()).events.length,0)
const res=await (await call('a',undefined,path)).json()
assert.equal(res.events.length,13)
assert(!JSON.stringify(res).includes('私人備註'))
await ui('A.open()')
await ui("A.pick('"+profile+"')")
await ui("A.years({querySelectorAll:()=>[{value:2014},{value:''}]})")
assert.match(view(),/2014 年人生事件解讀/)
await ui("A.reading()")
await ui("A.attachLife()")
const panel=()=>ui("$('lifeReading').innerHTML")
assert.match(view(),/人生事件解讀/)
for(const [name] of Object.values(domains))assert(panel().includes(name),name)
assert.match(panel(),/借用財星/)
assert.match(panel(),/&lt;考試&gt;/)
assert.match(panel(),/父親在這套六親表/)
assert.match(panel(),/已明確記為未發生/)
assert.doesNotMatch(panel(),/私人備註|別人的紀錄|2016-04/)
await ui("A.reviewYear(2016,'reading')")
await ui("A.attachLife()")
assert.match(panel(),/2016-04/)
assert.doesNotMatch(panel(),/借用財星/)
await ui("A.open();")
await ui("A.pick('"+other+"')")
await ui("A.years({querySelectorAll:()=>[{value:2014},{value:''}]})")
assert.match(view(),/別人的紀錄/)
assert.doesNotMatch(view(),/借用財星/)
assert.equal(db.prepare('SELECT count(*) n FROM readings').get().n,0)
ui(`for(const sex of [0,1])for(const year of [1980,2014,2026]){
 const a=analyzeCareer({date:'1980-05-12',time:'07:10',sex},year)
 for(const [domain,[,kinds]] of Object.entries(KB.life.domains))for(const kind of Object.keys(kinds)){
  const v=LifeReview.review(a,{domain,kind,code:'LIFE:1',subject:'本人',outcome:'有'})
  assert(v.evidence.length>=2&&v.question&&v.finding)
  if(domain==='health')assert(!v.transitions.length&&!v.interpretation)
 }
}`)
console.log('Life reading, years, ten domains and privacy checks passed')
await ui("A.reading();A.attachLife()")
assert.match(panel(),/A.recordHere/)
ui(`Object.assign($('lifeForm'),Object.fromEntries(Object.entries({
 yr:'2019',month:'05',datePart:'',kind:'music',domain:'hobby',caption:'我的音樂會',subject:'本人',outcome:'有',note:'不進教材',seen:'0'
}).map(([k,value])=>[k,{value,options:[{}]}])))
A.recordHere()`)
assert.match(ui("$('modal').innerHTML"),/2014 年/)
await ui("A.saveLife($('lifeForm'),'')")
await ui("A.attachLife()")
assert.equal(ui('page'),0)
assert.match(panel(),/我的音樂會/)
assert.match(panel(),/2019 年人生事件解讀/)
assert(!JSON.stringify(await (await call('a',undefined,path)).json()).includes('我的音樂會'))
for(const [i,pattern] of [/辰戌六沖/,/申子辰三合水/,/運干己為食神/].entries()){
 ui('caseStudy('+i+')')
 assert.match(view(),pattern)
 assert.doesNotMatch(view(),/我的音樂會|不進教材/)
 ui('caseAnswer(caseLibrary[caseIndex].answer)')
 assert.match(ui("$('caseFeedback').textContent"),/答對/)
}
ui('caseStudy(-1)')
assert.match(view(),/2019 年 · 我的練習/)
assert.equal(ui('linked.id'),other)
await ui('go(0);A.attachLife()')
assert.match(panel(),/我的音樂會/)
console.log('Reading entry, profile isolation and case practice passed')
