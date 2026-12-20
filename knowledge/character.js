// Reference percentages are not converted into personality scores.
const Character=(()=>{
 const d=KB.attributes,templates=[]
 function add(key,name,text,...rules){
  templates.push({pid:'ba218888-2222-4000-8000-'+String(key).padStart(12,'0'),body:{level:4,name,text,status:'假設',source:key<20&&![10,11].includes(key)?d.source:'Buddy 本命觀察',question:'最近哪一次經驗符合這個描述？有沒有反例？',domain:'none',target:'none',custom:'',rules:rules.map(([type,a,b=''])=>({mode:'all',layer:0,type,a,b}))}})
 }
 ;[...KB.stems].forEach((g,i)=>add(i,g+Ontology.element(g)+' · '+d.stems[g].image,d.stems[g].text,['dayStem',g]))
 KB.gods.forEach((g,i)=>add(10+i,g+'明顯',d.gods[g].text,['prominent',g]))
 add(20,'七殺與正印並見','碰到有壓力的任務，你可能一邊接下責任，一邊找有經驗的人或可靠的方法，讓團隊有章可循。',['prominent','七殺'],['prominent','正印'])
 add(21,'比劫多','你可能既想自己拿主意，又很在意同伴能否一起前進。合作前先說好分工，能減少彼此搶著做。',['godCount','比劫','至少2柱'])
 add(22,'傷官透出','遇到不合理的做法，你可能當場就會點出來。先問對方想解決什麼，再提改法，能讓直率變成助力。',['stem','傷官'])
 ;['你可能很快察覺氣氛變化。回想在群體裡，自己是否經常扮演牽線的人？','你可能在換環境或跨領域時更有精神。回想最近的一次轉換，什麼讓你想動起來？','你可能喜歡把經驗、物品或資源留待日後使用。哪些累積已經可以拿出來分享？'].forEach((t,i)=>add(23+i,['桃花','驛馬','庫'][i]+'較多',t,['branchCount',Object.keys(d.groups)[i],'至少2個']))
 function inspect(a){
  const rs=a.rows.filter(r=>!r.layer),fs=a.facts.filter(f=>!f.layer&&f.id!=='Dg')
  const counts=Object.fromEntries(Object.entries(d.groups).map(([k,v])=>[k,rs.filter(r=>v.includes(r.z)).map(r=>r.name+r.z)]))
  const gods=KB.gods.map(g=>{
   const hits=fs.filter(f=>f.god===g)
   const score=hits.reduce((s,f)=>s+(!f.hidden?3:f.rank===1?(f.row==='M'?3:2):1),0)
   return {g,score,hits}
  }).filter(t=>t.hits.length).sort((a,b)=>b.score-a.score)
  const top=gods.filter(t=>t.hits.some(f=>f.rank<2)).slice(0,3).map(t=>t.g)
  return {stem:rs.find(r=>r.id==='D').g,month:rs.find(r=>r.id==='M').z,counts,top,gods,fs}
 }
 function check(c,a){
  const v=inspect(a)
  if(c.type==='dayStem')return v.stem===c.a?['日干'+v.stem]:[]
  if(c.type==='prominent')return v.top.includes(c.a)?[c.a+'列前段']: []
  const n=c.type==='branchCount'?v.counts[c.a].length:new Set(v.fs.filter(f=>PM.groups[c.a].includes(f.god)).map(f=>f.row)).size
  return (c.b.startsWith('至少')?n>=parseInt(c.b.slice(2)):n===parseInt(c.b))?[c.a+n+(c.type==='branchCount'?'個':'柱')]:[]
 }
 function apply(a,rows=[]){
  const v=inspect(a),edits=PM.latest(rows)
  const all=[...templates.map(t=>edits.find(r=>r.pid===t.pid)||t),...edits.filter(r=>!templates.some(t=>t.pid===r.pid))]
  const hits=all.filter(r=>r.body.level===4&&(r.enabled||r.enabled===undefined)&&PM.evaluate(r.body,a,rows).result)
  const names=hits.map(r=>r.body.name)
  const texts=hits.filter(r=>r.rev||!(names.includes('七殺與正印並見')&&['七殺明顯','正印明顯'].includes(r.body.name)||names.includes('傷官透出')&&r.body.name==='傷官明顯')).map(r=>r.body.text)
  const summary=Object.entries(v.counts).map(([k,list])=>k+' '+list.length).join('　')
  a.persona.character={stem:v.stem,month:v.month,top:v.top,counts:v.counts,summary,texts,names,proof:hits.map(r=>r.body.name+' · '+r.body.rules.map(c=>PM.modes[c.mode]+' '+PM.label(c,rows)).join('，'))}
  return TenStudy.apply(Occupation.apply(a,rows),rows)
 }
 return {templates,inspect,check,apply}
})()
