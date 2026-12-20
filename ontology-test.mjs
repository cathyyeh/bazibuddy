import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=['lunar','kb','engine'].map(file=>readFileSync('public/'+file+'.js','utf8')).join('\n')
const {O,K,analyze}=vm.runInNewContext(code+';({O:Ontology,K:KB,analyze:analyzeCareer})')
const {nodes,edges}=O.graph
const ids=new Set(nodes.map(n=>n.id))
assert.equal(ids.size,nodes.length)
for(const e of edges){
 for(const key of [e.from,e.to,e.target,e.at].filter(Boolean))assert(ids.has(key))
 assert(K.sources[e.source])
}
for(const g of K.stems){
 assert.equal(new Set([...K.stems].map(v=>O.ten(g,v).god)).size,10)
 assert.equal(new Set([...K.branches].map(v=>O.stage(g,v))).size,12)
}
assert.equal(O.stage('壬','申'),'長生')
assert.equal(O.stage('庚','申'),'臨官')
assert.equal(O.ten('壬','庚').god,'偏印')
for(const [,a,b,v] of K.pairs)assert(O.out('god:'+K.gods[a]).some(e=>e.type===v&&e.to==='god:'+K.gods[b]))
for(const sex of [0,1])for(const year of [1993,2000,2014,2020,2026,2030]){
 const a=analyze({date:'1992-08-14',time:'08:00',sex},year)
 const occ=new Set(a.occurrences.map(x=>x.id))
 assert.equal(occ.size,a.occurrences.length)
 for(const o of a.occurrences)assert(ids.has(o.concept)&&a.contexts.some(c=>c.id===o.context&&c.active))
 for(const l of a.links){
  assert(ids.has(l.rule))
  assert(l.triggers.length&&l.triggers.every(t=>l.participants.includes(t)))
  assert(l.participants.every(k=>occ.has(k)))
  assert(l.overlap.every(k=>a.links.some(m=>m.id===k&&m.layer<=l.layer)))
 }
 for(const f of a.facts)if(f.god!=='日主')assert.equal(f.roles.join('／'),K.roles[sex][K.gods.indexOf(f.god)])
 assert(a.claims.every(q=>q.verdict==='abstain'))
}
console.log(nodes.length,edges.length,O.rules.length)
