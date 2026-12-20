// Declarative, finite predicates shared by browser and server. No user expressions.
const PM=(()=>{
 const levels=['基礎作用','本命格局','人生狀態','人生事件','本命人設','職業初判','十神互動']
 const modes={all:'必要 AND',any:'至少一項 OR',not:'排除 NOT',plus:'加強（選填）'}
 const layers=['本命','大運','流年']
 const groups=Object.fromEntries(['日主',...KB.gods].map(t=>[t,[t]]))
 Object.assign(groups,{官殺:['正官','七殺'],印星:['正印','偏印'],食傷:['食神','傷官'],財星:['正財','偏財'],比劫:['比肩','劫財']})
 const stages={'臨官或帝旺':['臨官','帝旺'],'病、死或絕':['病','死','絕'],...Object.fromEntries(KB.stages.map(t=>[t,[t]]))}
 const kinds={force:'本命強弱',instances:'出現處數',element:'本命五行',dayStem:'日干',prominent:'明顯十神',godCount:'十神分布',branchCount:'地支計數',month:'月支本氣',present:'透或藏',stage:'十二宮星運',stem:'透干',hide:'藏干',link:'新增作用',pair:'指定干支配對',pattern:'十神模式候選',main:'月令格局',ref:'引用低層模式'}
 const positions={any:'任一位置',Y:'年柱',M:'月柱',D:'日柱',H:'時柱'}
 const relations=Object.fromEntries(Object.entries(KB.rules).filter(([k])=>k!=='ELEMENT').map(([k,v])=>[k,v[0]]))
 const latest=rows=>[...new Map([...rows].sort((a,b)=>a.seq-b.seq).map(r=>[r.pid,r])).values()].reverse()
 const active=rows=>latest(rows).filter(r=>r.enabled)
 const version=rows=>KB.version+'-impact1-persona2-job1-ten1-'+latest(rows).filter(r=>r.body.level>=4).map(r=>r.seq).join('.')+(active(rows).length?' · P'+active(rows).map(r=>r.seq).join('.'):'')
 const choices=(type,level,rows)=>{
  const gods=Object.keys(groups).slice(1)
  if(type==='force')return [Object.keys(groups),['偏強','偏弱','待核']]
  if(type==='instances')return [gods,['恰好1處','恰好2處','恰好3處','至少2處','至少3處','至少4處']]
  if(type==='element')return [[...KB.elements],Occupation.options]
  if(type==='dayStem')return [[...KB.stems],['']]
  if(type==='prominent')return [KB.gods,['']]
  if(type==='godCount')return [gods,['至少1柱','至少2柱','至少3柱','至少4柱']]
  if(type==='branchCount')return [Object.keys(KB.attributes.groups),['0個','1個','2個','3個','4個','至少1個','至少2個','至少3個']]
  if(type==='stage')return [Object.keys(groups),Object.keys(stages)]
  if(type==='link')return [Object.keys(relations),Object.keys(positions)]
  if(type==='pair')return [Ontology.rules.map(r=>r.seq+r.name),Object.keys(positions)]
  if(type==='pattern')return [KB.patterns.map(p=>p.title),['']]
  if(type==='main')return [['建祿','羊刃','陰刃',...KB.gods.slice(2).map(t=>t+'格')],['']]
  if(type==='ref')return [rows.filter(r=>r.body.level<level).map(r=>String(r.seq)),['']]
  return [gods,['']]
 }
 const targets=domain=>domain==='none'?{none:'僅研究結構'}:({...KB.life.domains[domain][1],...(domain==='work'?Object.fromEntries(Object.entries(KB.jobs).map(([k,v])=>[k,v[0]])):{}),custom:'自訂名稱'})
 function validate(p,rows){
  const string=(s,n)=>typeof s==='string'&&s.length<=n
  if(!p||!string(p.name,48)||!p.name.trim()||!Number.isInteger(p.level)||!levels[p.level]||!['假設','待驗證','已覆核'].includes(p.status))return '請確認模式名稱、層級和狀態'
  if(!string(p.domain,30)||(p.domain!=='none'&&!Object.hasOwn(KB.life.domains,p.domain))||!string(p.target,60)||!Object.hasOwn(targets(p.domain),p.target)||!string(p.custom,60)||(p.target==='custom'&&!p.custom.trim()))return '請選擇對照事件或填寫自訂名稱'
  if(!string(p.source,150)||!p.source.trim()||!string(p.text,300)||!p.text.trim()||!string(p.question,150)||!p.question.trim())return '請填寫來源、解讀與驗證問題'
  if(!Array.isArray(p.rules)||p.rules.length>16||!p.rules.some(c=>['all','any'].includes(c?.mode)))return '至少一項必要或 OR 條件，最多 16 項'
  for(const c of p.rules){
   if(!c||typeof c.type!=='string'||!Object.hasOwn(kinds,c.type)||typeof c.mode!=='string'||!Object.hasOwn(modes,c.mode)||!Number.isInteger(c.layer)||!layers[c.layer]||((p.level===1||p.level>=4||['instances','force','element','dayStem','prominent','godCount','branchCount','main','ref','month'].includes(c.type))&&c.layer!==0))return '請核對時間層級，本命格局僅用本命'
   if(p.level>=4&&c.type==='ref')return '本命模式不引用跨期模式'
   const [a,b]=choices(c.type,p.level,rows)
   if(!a.includes(c.a)||!b.includes(c.b))return '條件不完整或引用版本不存在'
  }
  return ''
 }
 const label=(c,rows)=>c.type==='ref'?'引用 '+(rows.find(r=>String(r.seq)===c.a)?.body.name||'未知')+' #'+c.a:
  [layers[c.layer],kinds[c.type],c.type==='link'?relations[c.a]:c.a,['link','pair'].includes(c.type)?positions[c.b]:c.b].filter(Boolean).join(' · ')
 function evaluate(p,a,rows,cache=new Map()){
  const where=f=>a.rows.find(r=>r.id===f.row).name+(f.hidden?'藏':'干')+f.g+'（'+f.god+'）'
  const tests=p.rules.map(c=>{
   const layer=c.layer,pass=a.engine.passes.find(r=>r.layer===layer)
   let matches=[],unknown=!pass
   if(pass){
    if(['instances','force'].includes(c.type))return {mode:c.mode,label:label(c,rows),...TenStudy.assess(c,a,pass)}
    if(c.type==='element')matches=Occupation.check(c,a)
    else if(['dayStem','prominent','godCount','branchCount'].includes(c.type))matches=Character.check(c,a)
    else if(c.type==='month'){
     matches=a.facts.filter(f=>f.id==='Mh1'&&groups[c.a].includes(f.god)).map(where)
    }else if(c.type==='ref'){
     const r=rows.find(r=>String(r.seq)===c.a)
     if(!r)unknown=true
     else{
      if(!cache.has(r.seq))cache.set(r.seq,evaluate(r.body,a,rows,cache))
      const v=cache.get(r.seq);unknown=v.result===null
      if(v.result)matches.push('引用版符合')
     }
    }else if(c.type==='stage'){
     const selected=c.a==='日主'?[a.engine.passes.find(r=>r.layer===layer).balance]:pass.gods.filter(g=>groups[c.a].includes(g.god)&&g.positions.length)
     unknown=!selected.length
     matches=selected.filter(t=>stages[c.b].includes(t.anchor.stage)).map(t=>t.g+'見'+t.anchor.z+'為'+t.anchor.stage)
    }else if(['link','pair'].includes(c.type)){
     matches=a.links.filter(k=>k.layer===layer&&(c.type==='link'?k.type===c.a:k.type!=='ARCH'&&k.rule===Ontology.rules.find(r=>r.seq+r.name===c.a)?.id)&&(c.b==='any'||k.pos.includes(c.b))).map(k=>k.label+'（'+k.parts+'）')
    }else if(c.type==='main'){
     if(a.engine.main.title===c.a+'候選')matches=[a.engine.main.title]
     unknown=a.engine.main.title==='主格待定'
    }else if(c.type==='pattern'){
     matches=a.patterns.filter(t=>t.layer===layer&&t.title===c.a&&!t.missing.length).map(t=>t.status)
    }else matches=a.facts.filter(f=>f.layer===layer&&(c.type==='present'||f.hidden===(c.type==='hide'))&&groups[c.a].includes(f.god)).map(where)
   }
   return {mode:c.mode,label:label(c,rows),hit:unknown?null:!!matches.length,why:unknown?'資料不足':matches.join('、')||(c.type==='month'?'實際為'+where(a.facts.find(f=>f.id==='Mh1')):'未見')}
  })
  const any=tests.filter(t=>t.mode==='any'),required=tests.filter(t=>['all','not'].includes(t.mode)).map(t=>t.hit===null?null:t.mode==='not'?!t.hit:t.hit)
  if(any.length)required.push(any.some(t=>t.hit)?true:any.some(t=>t.hit===null)?null:false)
  return {tests,result:required.includes(false)?false:required.includes(null)?null:true}
 }
 function report(a,rows){
  const cache=new Map()
  return active(rows).map(r=>({name:r.body.name,rev:r.rev,seq:r.seq,text:r.body.text,question:r.body.question,status:r.body.status,source:r.body.source,...evaluate(r.body,a,rows,cache)}))
 }
 function observation(p,events,year){
  const hits=events.filter(e=>+e.period.slice(0,4)===year&&(
   p.target==='custom'?((e.domain===p.domain&&e.kind==='custom'&&e.title===p.custom)||(p.domain==='other'&&e.code==='OTHER:'+p.custom)):
   Object.hasOwn(KB.jobs,p.target)?e.code===p.target:e.domain===p.domain&&e.kind===p.target))
  if(hits.some(e=>e.outcome==='有'))return '有'
  if(hits.some(e=>e.period.length===4&&e.outcome==='無'))return '無'
  return hits.length?'未確定':'未回報'
 }
 return {levels,modes,layers,groups,kinds,positions,relations,latest,active,version,choices,targets,validate,label,evaluate,report,observation}
})()
