import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=['lunar','kb','engine'].map(file=>readFileSync('public/'+file+'.js','utf8')).join('\n')
const {O,K,analyze}=vm.runInNewContext(code+';({O:Ontology,K:KB,analyze:analyzeCareer})')
const run=(pillars,luck='甲子',year=2026)=>{
 const [y,m,d,h]=pillars.split(' ')
 const yun={getStartSolar:()=>({getMonth:()=>1}),getDaYun:()=>[{}, {getStartYear:()=>2000,getGanZhi:()=>luck}]}
 const chart={setSect(){},getYun:()=>yun,getYear:()=>y,getMonth:()=>m,getDay:()=>d,getTime:()=>h}
 const solar={fromYmdHms:()=>({getLunar:()=>({getEightChar:()=>chart})})}
 return analyze({date:'1992-08-14',time:'08:00',sex:0},year,solar)
}
const a=run('甲申 戊申 壬子 甲辰','壬寅')
const b=run('甲申 戊申 壬子 甲辰','癸卯',2014)
const [n,l,y]=a.engine.passes
assert.deepEqual(n,b.engine.passes[0])
assert.deepEqual(a.engine.main,b.engine.main)
assert.equal(n.balance.anchor.stage,'長生')
assert.equal(n.gods.find(t=>t.god==='偏印').anchor.stage,'臨官')
assert.equal(l.effects.find(t=>t.label==='寅申六沖').first.length,1)
assert.equal(y.balance.anchor.stage,'胎')
assert.equal(n.effects.find(t=>t.label==='申子辰三合水').checks[0].blockers.length,0)
assert(l.effects.find(t=>t.label==='申子辰三合水').checks[0].blockers.length>0)
assert.equal(a.patterns.length,24)
assert(!a.engine.main.title.includes('七殺'))
const c=run('甲申 己卯 丙子 甲午','壬辰')
assert(c.engine.passes[0].effects.some(t=>t.label==='申子半合水'))
assert(!c.engine.passes[1].effects.some(t=>t.label==='申子半合水'))
assert(c.engine.passes[1].effects.some(t=>t.label==='申子辰三合水'))
assert(c.engine.passes[0].effects.some(t=>t.limits.includes('多干爭合')))
const d=run('甲寅 丙午 丙子 乙未')
assert.equal(d.engine.main.special,'羊刃')
assert.equal(d.engine.passes[0].effects.find(t=>t.label==='午未六合').checks.length,2)
assert.equal(run('甲寅 丙寅 甲辰 甲午').engine.main.special,'建祿')
for(const g of K.stems)for(const z of K.branches){
 const st=O.stage(g,z)
 assert(K.engine.stages[st])
}
for(const sex of [0,1])for(let year=1992;year<=2080;year++){
 const snapshot=analyze({date:'1992-08-14',time:'08:00',sex},year)
 for(const p of snapshot.engine.passes){
  assert.equal(p.gods.length,10)
  assert(p.gods.every(g=>g.entries.length===p.balance.entries.length))
  assert(p.balance.entries.every(t=>t.focus===['臨官','帝旺','絕'].includes(t.stage)))
  const rank=p.effects.map(e=>e.priority??99)
  assert.deepEqual([...rank],[...rank].sort((a,b)=>a-b))
 }
}
console.log('Rules and stage checks passed')

const checkImpact=run('壬子 戊申 壬申 甲辰','壬寅',2026).engine.impact
assert.equal(checkImpact.tracks.map(t=>t.items.find(i=>i.label==='申子辰三合水').level).join(','),'較強,中等,較弱')
assert(checkImpact.tracks[2].items.some(i=>i.caution.join('').includes('中神子逢沖')))
assert(checkImpact.stems.some(t=>t.msg.includes('反制')))
assert.match(checkImpact.pillars[0],/干支比和.*干\+5、支\+5/)
assert.match(checkImpact.pillars[3],/持平.*−7/)
const natalEffects=p=>run(p).engine.impact.tracks[0].items
assert.equal(natalEffects('甲子 丙寅 丁未 丁巳').find(e=>e.label.includes('六害')&&e.label.includes('子未')).power,0)
assert.equal(natalEffects('甲子 戊午 丙寅 丁未').find(e=>e.label.includes('子午')).power,3)
assert(natalEffects('甲寅 己亥 甲辰 丙子').some(e=>e.label.includes('五合')&&e.caution.join('').includes('爭合')))
assert(natalEffects('甲寅 己亥 甲辰 丙子').some(e=>e.why.join('').includes('合中有破')))
const I=vm.runInNewContext(code+';Impact')
assert.equal(Object.keys(I.table).length,60)
for(let i=0;i<60;i++){
 const g=K.stems[i%10],z=K.branches[i%12]
 assert.equal(I.table[g+z].type,{'生':'干生支','剋':'干剋支','受生':'支生干','受剋':'支剋干','比和':'干支比和'}[I.kind(g,I.base(z))])
}
assert.match(I.describe({g:'甲',z:'午'}),/暗合/)
assert.match(I.describe({g:'壬',z:'戌'}),/未單列/)
for(let i=0;i<60;i++){
 const sample=analyze({date:'1980-06-01',time:'06:00',sex:i%2},1980+i)
 assert.doesNotMatch(JSON.stringify(sample.engine.impact),/undefined|NaN/)
 assert.doesNotMatch(I.summary(sample,sample.engine.impact),/undefined|NaN/)
}
