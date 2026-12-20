// Pure annual snapshots. No DOM, history or observed outcomes as inputs.
function analyzeCareer(profile,year,solar=Solar,customRows=[]){
 const {stems:G,branches:Z,elements:W,gods:T,hidden:H}=KB
 const [birth,mo,d]=profile.date.split('-').map(Number)
 const chart=solar.fromYmdHms(birth,mo,d,...profile.time.split(':').map(Number),0).getLunar().getEightChar()
 chart.setSect(2)
 const yun=chart.getYun(profile.sex,2), start=yun.getStartSolar()
 const luck=yun.getDaYun(13).slice(1).filter(v=>v.getStartYear()<year||v.getStartYear()===year&&start.getMonth()<=6).pop()
 const raw=[chart.getYear(),chart.getMonth(),chart.getDay(),chart.getTime(),luck?.getGanZhi(),G[(year-4)%10]+Z[(year-4)%12]]
 const dm=raw[2][0],O=Ontology
 const rows=[],facts=[],links=[],claims=[]
 const layers=['原局',raw[4]?raw[4]+'大運':'起運前',year+' '+raw[5]+'年']
 for(const [i,gz] of raw.entries()){
  if(!gz)continue
  const id='YMDHLA'[i],layer=Math.max(0,i-3),name=['年','月','日','時','運','歲'][i]
  const [g,z]=gz,h=H[Z.indexOf(z)],stage=O.stage(dm,z)
  rows.push({id,layer,g,z,name,h,stage})
  for(const [n,v] of [...g+h].entries()){
   const rel=O.ten(dm,v),element=O.element(v),isDay=id==='D'&&!n
   const roleEdges=isDay?[]:O.out('god:'+rel.god).filter(e=>e.type==='取象'&&e.sex===profile.sex)
   facts.push({id:id+(n?'h'+n:'g'),row:id,layer,g:v,element,ref:dm,relation:rel.relation,god:isDay?'日主':rel.god,
    season:O.season(element,raw[1][1]),hidden:!!n,ownStage:O.stage(v,z),rank:n,concept:'stem:'+v,
    roles:roleEdges.map(e=>O.get(e.to).label+(e.alternative?'另象':''))})
  }
 }
 const contexts=layers.map((label,i)=>({id:'ctx'+i,parent:i?('ctx'+(i===2&&raw[4]?1:0)):null,label,
  kind:['原局','大運','流年'][i],precision:'年度',year:i?year:null,active:rows.some(r=>r.layer===i)}))
 const occurrences=[...facts.map(f=>({id:f.id,context:'ctx'+f.layer,pillar:f.row,slot:f.hidden?'藏干':'天干',rank:f.rank,concept:f.concept,ref:'Dg'})),
  ...rows.map(r=>({id:r.id+'z',context:'ctx'+r.layer,pillar:r.id,slot:'地支',concept:'branch:'+r.z,ref:'Dg'}))]
 for(let l=0;l<=2;l++){
  const active=rows.filter(r=>r.layer<=l)
  if(!active.some(r=>r.layer===l))continue
  for(const {code,key,id:rule,seq,n,target,name:title} of O.rules){
    const touched=active.filter(r=>seq.includes(r[key]))
    if(!touched.some(r=>r.layer===l))continue
    const complete=[...seq].every(x=>touched.filter(r=>r[key]===x).length>=[...seq].filter(v=>v===x).length)
    const add=(type,label,rs,status)=>{
     const pos=rs.map(r=>r.id)
     links.push({id:[l,type,seq,...pos].join('-'),layer:l,type,label,pos,status,rule,
      participants:pos.map(p=>p+key),triggers:rs.filter(r=>r.layer===l).map(r=>r.id+key),
      transformation:target||code==='BIND'?{target,status:type==='ARCH'?'缺中神':'未判化',month:raw[1][1],
       visible:active.filter(r=>O.element(r.g)===target).map(r=>r.id+'g'),
       inSeason:target?O.season(target,raw[1][1]):null}:null,parts:rs.map(r=>r.name+r[key]).join('、'),source:KB.sources.interaction})
    }
    if(!complete){
     if(code==='TRINE'&&!active.some(r=>r.z===seq[1])){
      for(let k=1;k<touched.length;k++){
       const a=touched[k-1],b=touched[k]
       if(l===0&&a.z!==b.z&&active.indexOf(b)-active.indexOf(a)===1)add('ARCH',a.z+b.z+'拱'+seq[1],[a,b],'待中神')
      }
     }
     continue
    }
    if(code==='HALF'&&[...KB.rules.TRINE[1].split(' ')[Math.floor(n/2)]].every(z=>active.some(r=>r.z===z)))continue
    const repeat=l>0&&[...seq].every(x=>touched.filter(r=>r.layer<l&&r[key]===x).length>=[...seq].filter(v=>v===x).length)
    add(code,seq+title+(target||''),touched,l===0?'原有':repeat?'重見':seq.length===3?'補齊':'新增')
  }
 }
 for(const link of links)link.overlap=links.filter(k=>k!==link&&k.layer<=link.layer&&k.participants.some(p=>link.participants.includes(p))).map(k=>k.id)
 const {patterns,...engine}=evaluateRules({dm,rows,facts,links,sex:profile.sex})
 engine.impact=Impact.report({rows,links,engine})
 const strength=[]
 const decisions=engine.passes.at(-1).effects
 for(const x of links){
  const check=engine.passes.find(p=>p.layer===x.layer).effects.find(t=>t.id===x.id)
  if(x.transformation&&check)x.transformation.status=check.checks.map(t=>t.w+' · '+t.status).join('、')
 }

 for(let l=0;l<3;l++){
  if(!rows.some(r=>r.layer===l))continue
  const fs=facts.filter(f=>f.layer<=l)
  strength.push({layer:l,season:fs.find(f=>f.id==='Dg').season,roots:fs.filter(f=>f.hidden&&f.g===dm).map(f=>f.id),help:fs.filter(f=>f.god!=='日主'&&['同我','生我'].includes(f.relation)).map(f=>f.id),cost:fs.filter(f=>!['同我','生我'].includes(f.relation)).map(f=>f.id)})
 }
 for(const [code,[name,definition,question]] of Object.entries(KB.jobs)){
  const support=[]
  for(const rule of KB.career.filter(r=>r.targets.includes(code))){
   const found=decisions.map(d=>links.find(x=>x.id===d.id)).filter(x=>x.layer>0&&rule.kind.includes(x.type)&&x.pos.includes(rule.position))
   if(found.length)support.push({rule:rule.id,text:rule.text,limit:rule.limit,ids:found.map(x=>x.id),checks:decisions.filter(d=>found.some(x=>x.id===d.id)).map(d=>[d.label,...d.limits,...d.checks.map(c=>c.w+c.status),...d.evidence].join('。'))})
  }
  const involved=new Set(support.flatMap(s=>s.ids).flatMap(id=>links.find(x=>x.id===id).pos))
  const constraints=links.filter(x=>x.pos.some(p=>involved.has(p))&&!support.some(s=>s.ids.includes(x.id))).map(x=>x.id)
  claims.push({id:year+'-'+code,domain:'職涯',version:KB.version,year,code,name,definition,question,support,constraints,verdict:'abstain',source:KB.sources.career})
 }
 const persona=Persona.build({rows,facts,patterns,engine})
 return Character.apply({persona,version:KB.version,calendar:KB.calendar,year,dm,layers,contexts,occurrences,rows,facts,links,strength,patterns,engine,claims,transition:yun.getDaYun(13).slice(1).some(v=>v.getStartYear()===year)},customRows)
}
