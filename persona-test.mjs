import vm from 'node:vm'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const elements={}
const ctx=vm.createContext({innerWidth:375,window:{scrollTo(){}},document:{body:{classList:{toggle(){},remove(){}}},getElementById:id=>elements[id]??={querySelector:()=>null,showModal(){this.open=true},close(){this.open=false}}}})
const ui=s=>vm.runInContext(s,ctx)
ui(['lunar','kb','engine','alpha','strength','deck','journal','kin','course','app'].map(f=>readFileSync('public/'+f+'.js','utf8')).join('\n'))
const {analyze,graph}=ui('({analyze:analyzeCareer,graph:Ontology.graph})')
assert.equal(graph.nodes.filter(n=>n.type==='persona').length,28)
assert.equal(graph.edges.filter(n=>n.type==='性格線索').length,28)
const seen=new Set()
for(let i=0;i<60;i++){
 const p={date:new Date(Date.UTC(1985,0,1+i)).toISOString().slice(0,10),time:'11:10',sex:i%2}
 const a=analyze(p,1985),b=analyze(p,2026)
 seen.add(a.rows[2].g+a.rows[2].z)
 assert.deepEqual(a.persona,b.persona)
 assert.equal(a.persona.sections.length,4)
 assert.doesNotMatch(JSON.stringify(a.persona),/undefined|NaN/)
 for(const t of a.persona.sections){
  assert.doesNotMatch(t.text+t.more,/十神|透干|偏財|正財|七殺|日支|月令|格局|印星|食神|傷官/)
  for(const e of t.evidence){
   assert(a.facts.some(f=>f.layer===0&&f.id===e.id))
   assert(graph.nodes.some(n=>n.id===e.symbol))
  }
 }
}
assert.equal(seen.size,60)
ui('go(0)')
const first=elements.app.innerHTML
assert.match(first,/id="natalData".*時柱.*日柱.*月柱.*年柱.*月令與旺衰.*大運流年.*選擇大運.*選擇流年.*characterPanel.*個性與做事方式/s)
assert.equal((first.match(/class="pillar"/g)||[]).length,4)
assert.doesNotMatch(first,/<details id="natalData"/)
assert.equal((first.match(/查看依據/g)||[]).length,4)
assert.match(first,/原生家庭與成長.*適合的工作.*六親與相處/s)
ui('personProof(2)')
assert.match(elements.modal.innerHTML,/月令.*性格線索/s)
assert.match(ui("answer('我適合什麼職業？')"),/適合的工作/)
ui("go(1);change(2020)")
assert.match(elements.app.innerHTML,/2020 年的觀察方向/)
ui("go(0)")
assert.match(elements.app.innerHTML,/流年 · 2020 庚子/)
const portrait=html=>html.split('id="natalPortrait"')[1].split('</section>')[0]
assert.equal(portrait(elements.app.innerHTML),portrait(first))
for(const y of [1992,2004,2026,2102]){
 ui('change('+y+')')
 assert.equal((elements.app.innerHTML.match(/aria-pressed="true"/g)||[]).length,2)
 assert(elements.app.innerHTML.includes('流年 · '+y+' '+ui('annual()')))
 assert.equal(portrait(elements.app.innerHTML),portrait(first))
}
ui("date='1987-05-16';sample=false;calculate()")
assert.notEqual(elements.app.innerHTML,first)
console.log('60 natal pillars, two years, graph links, reader navigation and proof dialog passed')
const jobSeen=new Set()
for(let i=0;i<150;i++){
 const a=analyze({date:new Date(Date.UTC(1990,1,i+1)).toISOString().slice(0,10),time:'04:00',sex:0},2026)
 const o=a.persona.occupation
 assert.equal(Object.values(o.counts).reduce((a,b)=>a+b),8)
 const names=o.hits.map(h=>h.name).join(' ')
 const day=a.facts.find(f=>f.id==='Dg').element
 const woodFire=day==='木'&&a.facts.some(f=>!f.layer&&f.rank===1&&f.element==='木')&&a.facts.some(f=>!f.layer&&!f.hidden&&f.element==='火')
 assert.equal(names.includes('木火通明'),woodFire)
 if(woodFire){assert.match(ui('jobPanel')(a.persona),/教職/);jobSeen.add('wood')}
 if(day==='土'){assert.match(names,/建築/);jobSeen.add('soil')}
 if(a.engine.main.title==='主格待定')assert(!names.includes('職務取向'))
}
assert.equal(jobSeen.size,2)
console.log('Five-element distribution, wood-fire and earth examples passed')
for(let i=0;i<4;i++){
 const a=ui('myReading()'),base=a.engine.passes[0]
 ui('personProof('+i+')')
 const proof=elements.modal.innerHTML
 assert.match(proof,/本命強弱.*十二星運.*同干根.*生扶.*五行在.*十神強弱/s)
 assert(proof.includes(base.balance.verdict))
 for(const v of base.gods.filter(x=>x.positions.length))assert(proof.includes(v.god+'（'+v.g+'）'))
 assert.doesNotMatch(proof,/undefined|NaN/)
}
console.log('Natal strength in all four proof dialogs passed')
