// The engine sees chart evidence only. Every context is evaluated independently.
function evaluateRules({dm,rows,facts,links,sex}){
 const cfg=KB.engine, O=Ontology, month=rows[1], natal=facts.filter(f=>!f.layer)
 const ids=fs=>fs.map(f=>f.id)
 const name=f=>rows.find(r=>r.id===f.row).name+(f.hidden?'藏':'干')+f.g
 const show=fs=>fs.map(name).join('、')||'未見'
 const candidates=natal.filter(f=>f.row==='M'&&f.hidden).map(f=>{
  const seen=natal.filter(t=>!t.hidden&&t.id!=='Dg'&&t.g===f.g)
  return {id:f.id,g:f.g,god:f.god,rank:f.rank,seen:ids(seen),text:(f.rank===1?'本氣':'藏干')+f.g+'（'+f.god+'）'+(seen.length?'透於'+show(seen):'未另透')}
 })
 const base=candidates[0],primary=candidates.find(c=>c.seen.length)
 const special=month.stage==='臨官'?'建祿':month.stage==='帝旺'?(KB.stems.indexOf(dm)%2?'陰刃':'羊刃'):''
 const main={candidates,special,stage:month.stage,
  title:special?special+'候選':primary?.rank===1&&!['比肩','劫財'].includes(primary.god)?primary.god+'格候選':'主格待定',
  reason:dm+'見月支'+month.z+'為'+month.stage+'。'+(special?'依月令祿刃另查。':'')+
   (primary?(primary.rank===1?'本氣同字透出。':'本氣未另透，另見'+primary.g+primary.god+'透出，列為次候選，暫不定主格。'):'月支藏干未另透，保留本氣'+base.god+'線索。')+
   (natal.some(f=>f.id==='Mg'&&f.god==='七殺')&&base.god!=='七殺'?'月干透七殺不等於月令以七殺為本氣。':'')}
 const rank=x=>{const i=cfg.priority.indexOf(x.type);return i<0?99:i}
 const passes=[],patterns=[]
 for(const row of rows.filter(r=>['Y','L','A'].includes(r.id))){
  const l=row.layer,rs=rows.filter(r=>r.layer<=l),fs=facts.filter(f=>f.layer<=l)
  const visible=fs.filter(f=>!f.hidden),roots=fs.filter(f=>f.hidden)
  // Repeated relations retain all participating positions. Full triads supersede their incomplete subsets.
  const latest=[...new Map(links.filter(k=>k.layer<=l).map(k=>[k.rule,k])).values()]
  const active=latest.filter(k=>k.type!=='HALF'||!latest.some(t=>t.type==='TRINE'&&k.pos.every(p=>t.pos.includes(p)))).sort((a,b)=>rank(a)-rank(b))
  const clashes=active.filter(k=>k.type==='CLASH')
  const effects=active.map(k=>{
   const shared=active.filter(t=>t!==k&&t.participants.some(p=>k.participants.includes(p)))
   const prior=shared.filter(t=>rank(t)<rank(k)&&rank(k)<99)
   const evidence=[],limits=[]
   const nat=k.pos.map(p=>'YMDH'.indexOf(p)).filter(i=>i>=0)
   if(['STEM','BIND'].includes(k.type)&&!k.layer&&nat.length===2&&Math.abs(nat[0]-nat[1])>1)limits.push('原局隔柱，直接作用待核')
   if(k.type==='STEM'&&k.pos.length>2)limits.push('多干爭合')
   if(k.type==='ARCH')limits.push('缺中神，僅列拱合')
   if(k.type==='HALF')limits.push('三支尚未齊，僅列半合')
   if(prior.length)limits.push('共用位置，先看'+prior.map(t=>t.label).join('、'))
   if(k.type==='CLASH'){
    for(const p of k.pos){
     const side=rs.find(r=>r.id===p),w=O.element(side.h[0])
     evidence.push(side.name+side.z+'本氣'+side.h[0]+w+'，月令為'+O.season(w,month.z)+'，同五行透干'+show(visible.filter(f=>f.element===w)))
    }
    limits.push('只確認兩方受牽動，不能據此認定離職或搬遷')
   }
   const target=k.type==='BIND'?cfg.bind[k.rule.split('-').pop()]:k.transformation?.target
   const checks=[...(target||'')].map(w=>{
    const season=O.season(w,month.z),stem=visible.filter(f=>f.element===w&&!k.participants.includes(f.id)),root=roots.filter(f=>f.element===w)
    const shaken=clashes.filter(t=>t.pos.some(p=>root.some(f=>f.row===p)||k.pos.includes(p)))
    const conflict=shared.filter(t=>['PENALTY','BREAK','HARM'].includes(t.type))
    const missing=[]
    if(!'旺相'.includes(season))missing.push('月令未得旺相')
    if(!stem.length)missing.push('未見另透')
    if(!root.length)missing.push('未見同五行根')
    const blockers=[...limits,...shaken.map(t=>t.label+'涉及參與柱或根'),...conflict.map(t=>t.label+'同時作用')]
    const status=k.type==='HALF'||k.type==='ARCH'?'待補齊':blockers.length?'有牽制，暫緩判化':missing.length?'條件未齊':'具備合化候選條件'
    return {w,season,stem:ids(stem),root:ids(root),missing,blockers,status,
     text:w+'在'+month.z+'月為'+season+'，另透 '+show(stem)+'，同五行根 '+show(root)}
   })
   if(checks.length>1)limits.push('午未分查火、土，兩者不自動擇一')
   return {id:k.id,rule:k.rule,label:k.label,parts:k.parts,layer:k.layer,priority:rank(k)===99?null:rank(k)+1,
    first:prior.map(t=>t.id),shared:shared.map(t=>t.id),checks,evidence,limits}
  })
  // The day stem is the classroom reference. Other stems have a separate lookup.
  const stageFor=(g,r)=>{
   const stage=O.stage(g,r.z),[direction,meaning]=cfg.stages[stage]
   return {row:r.id,z:r.z,stage,direction,meaning,focus:cfg.focus.includes(stage)}
  }
  const reference=l===0?month:row
  function assess(g){
   const entries=rs.map(r=>stageFor(g,r)),anchor=entries.find(t=>t.row===reference.id)
   const season=O.season(O.element(g),month.z)
   const support=fs.filter(f=>f.g!==g&&O.ten(g,f.g).relation==='生我')
   const root=roots.filter(f=>f.g===g)
   const opposed=entries.filter(t=>t.direction*anchor.direction<0)
   const problems=[]
   if(opposed.length)problems.push(opposed.map(t=>t.z+t.stage).join('、')+'呈相反訊號')
   if(anchor.direction>0&&!'旺相'.includes(season))problems.push('原局月令未得旺相')
   if(anchor.direction<0&&'旺相'.includes(season))problems.push('原局月令仍得旺相')
   if(anchor.direction<0&&root.length)problems.push('仍有同干根')
   if(anchor.direction>0&&!root.length&&!support.length)problems.push('未見同干根或生扶')
   if(clashes.some(c=>c.pos.includes(reference.id)||root.some(f=>c.pos.includes(f.row))))problems.push('落支或根所在支逢沖')
   const verdict=anchor.direction===0?'過渡期，強弱待核':problems.length?'訊號並存，暫不定強弱':anchor.direction>0?(['長生','冠帶'].includes(anchor.stage)?'氣勢漸起':'此處偏強'):'此處偏弱'
   return {g,entries,anchor,season,root:show(root),support:show(support),verdict,problems}
  }
  const balance=assess(dm)
  const gods=KB.gods.map((god,i)=>{
   const g=[...KB.stems].find(t=>O.ten(dm,t).index===i)
   const found=fs.filter(f=>f.god===god)
   return {god,role:KB.roles[sex][i],positions:found.map(f=>({id:f.id,name:name(f),day:O.stage(dm,rs.find(r=>r.id===f.row).z),own:f.ownStage})),...assess(g)}
  })
  for(const {id,title,required} of KB.patterns){
   const groups=required.map(xs=>fs.filter(f=>xs.includes(f.god)))
   const missing=required.filter((_,i)=>!groups[i].length).map(xs=>xs.join('或'))
   const all=groups.flat(),problems=[]
   const supporting=groups[1],root=supporting.filter(f=>f.hidden)
   if(!missing.length){
    for(const group of groups){
     const tracks=gods.filter(t=>group.some(f=>t.god===f.god))
     if(tracks.every(t=>t.anchor.direction<0))problems.push(tracks.map(t=>t.god+'見'+t.anchor.stage).join('、')+'，須核生扶')
    }
    if(groups.some(g=>g.every(f=>f.hidden)))problems.push('有一方只藏未透')
    if(!root.length)problems.push('第二組未見藏干根')
    if(clashes.some(c=>root.some(t=>c.pos.includes(t.row))))problems.push('根所在支逢沖')
    if(title==='食神制殺'){
     if(!fs.some(f=>f.god==='比肩'))problems.push('未另見比肩生食神')
     if(fs.some(f=>f.god==='偏印'))problems.push('偏印亦能尅食神')
    }
    if(title==='殺印相生'&&fs.some(f=>f.god==='食神'))problems.push('印亦尅食神，制殺與化殺需分辨')
   }
   patterns.push({layer:l,title,rule:'pattern:'+id,missing,required,ids:ids(all),problems,
    status:missing.length?'缺少'+missing.join('、'):problems.length?'候選，待核':'條件相符，仍屬候選',
    limit:missing.length?'條件未齊':problems.join('。')||'兩組皆有透干，第二組有根。仍須辨別作用是否適合。'})
  }
  passes.push({layer:l,effects,balance,gods})
 }
 return {version:cfg.version,sources:cfg.sources,main,passes,patterns}
}
