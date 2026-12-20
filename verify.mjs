import './sync.mjs'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const read=p=>readFileSync(p,'utf8')
const {graph,analyze,PM,Trial,Classics,Character,Occupation,TenStudy,KB,Impact}=runInNewContext(['lunar','kb','engine'].map(n=>read('public/'+n+'.js')).join('\n')+';({graph:Ontology.graph,analyze:analyzeCareer,PM,Trial,Classics,Character,Occupation,TenStudy,KB,Impact})')
const fixture=JSON.parse(read('example/input.json'))
const a=analyze(fixture.profile,fixture.year)
assert.deepEqual(a.persona,analyze(fixture.profile,2023).persona)
assert.equal(a.rows.map(r=>r.g+r.z).join(' '),'丙子 癸巳 己酉 辛未 丙申 甲辰')
assert.equal(a.links.find(l=>l.rule==='rule:TRINE-申子辰').layer,2)
assert(a.claims.every(c=>c.verdict==='abstain'))
const count=(xs,k)=>Object.fromEntries(Object.entries(Object.groupBy(xs,t=>t[k])).map(([k,v])=>[k,v.length]))
const db=new DatabaseSync(':memory:')
db.exec('PRAGMA foreign_keys=ON')
for(const f of ['0000_journal','0001_alpha','0002_life_book','0003_patterns','0004_trial','0005_self_notes','0006_chart_names','0007_dialog'])db.exec(read('drizzle/'+f+'.sql'))
const tables=db.prepare("SELECT name,sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all()
assert.equal(tables.length,12)
assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[])
db.close()
const patterns={classics:Classics,character:Character.templates,occupation:Occupation.templates,ten:TenStudy.templates}
const all=Object.values(patterns).flat()
assert.equal(new Set(all.map(p=>p.pid||p.id||p.key)).size,157)
const stats={nodes:graph.nodes.length,edges:graph.edges.length,nodeTypes:count(graph.nodes,'type'),relations:count(graph.edges,'type'),analysis:PM.version([]),classStats:Trial.version,classicTemplates:Classics.length,templates:all.length,tables:tables.length}
assert.equal(stats.nodes,172)
assert.equal(stats.edges,660)
for(const [name,obj] of Object.entries({'exports/patterns.json':patterns,'exports/knowledge.json':KB,'exports/impact.json':Impact.table,'exports/ten.json':TenStudy,'ontology.json':graph,'example/analysis.json':a,'example/counts.json':stats,'example/tables.json':tables})){
 const content=JSON.stringify(obj,null,2)+'\n'
 if(existsSync(name))assert(read(name)===content,'Snapshot differs: '+name)
 else writeFileSync(name,content)
}
console.log('Verified',stats.nodes,stats.edges,'·',tables.length,'tables ·',a.persona.main)
