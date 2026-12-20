// Educational baselines. These are not probabilities, additive weights or event outcomes.
const Impact=(()=>{
 const source='《圖解八字》第二章'
 const pages='天干 91–95、會合 99–102、沖 104–107、害與破 110–112、柱位 114、同柱 115–117 頁'
 const {stems:G,branches:Z,hidden:H,elements:W}=KB
 const elem=g=>W[G.indexOf(g)>>1],base=z=>H[Z.indexOf(z)][0]
 const kind=(g,h)=>['比和','生','剋','受剋','受生'][(W.indexOf(elem(h))-W.indexOf(elem(g))+5)%5]
 const table={}
 function set(keys,d,b,hint=''){
  for(const gz of keys.split(' ')){
   const type=['干支比和','干生支','干剋支','支剋干','支生干'][['比和','生','剋','受剋','受生'].indexOf(kind(gz[0],base(gz[1])))]
   table[gz]={type,d,b,hint}
  }
 }
 set('甲寅 乙卯 丙午 丁巳 戊辰 戊戌 己丑 己未 庚申 辛酉 壬子 癸亥','+5','+5','同氣通根，仍須核對根是否逢沖。')
 set('甲辰','持平','−7','辰藏乙，木有餘根，不能照一般蓋頭估算。')
 set('甲戌 乙丑 乙未','−3','−5','土勢過強時，回看木是否還有根。')
 set('丙申 丁酉 戊子 己亥 庚寅 辛卯 壬午 癸巳','−3','−4～5')
 set('甲申 乙酉 丙子 丁亥 戊寅 己卯 庚午 辛巳 癸未','−5','−2～3','截腳先查天干是否另得生扶。')
 set('壬辰 癸丑','−4','−3','支內藏癸，需再看全局水土勢。')
 set('壬戌','受制','耗力','截圖未單列此柱的可靠數值，保留方向。')
 set('甲午 乙巳 丙辰 丁丑 戊申 己酉 庚子 辛亥 壬寅 癸卯','−3','+3')
 set('丙戌','−2～3','+3','另查戌中丁火及火勢。')
 set('丁未','持平','+3','未藏丁，火得根。')
 set('甲子 丁卯 庚辰 辛未 癸酉','+2','−2')
 set('乙亥 丙寅 戊午 己巳 辛丑 壬申','+3','−3')
 set('庚戌','+3','減力','戌藏辛，支的數值未另明列。')
 const context={
 YM:['長輩或上司給了哪些資源','與上司的方向是否改變','與長輩是否有沒說出口的期待','上司與自己的規範是否相抵'],
 YD:['伴侶或自己的選擇受誰支持','家中長輩和自己的決定有何不同','兩代之間需要哪些界線','哪些家庭慣例讓伴侶感到為難'],
 YH:['長輩的經驗如何幫助長期計畫','長期計畫是否偏離家族期待','長輩與晚輩間有何落差','跨代照顧責任是否清楚'],
 MD:['工作安排和伴侶如何相互配合','職務更動如何影響相處時間','工作需求有沒有壓縮溝通','伴侶與自己的責任標準是否一致'],
 MH:['團隊如何支持下一階段計畫','團隊分工或帶人方式是否變動','有沒有被忽略的交接需求','帶人時彼此標準是否不同'],
 DH:['伴侶如何支持創作或育兒','相處時間與長期目標如何調整','照顧或創業的期待是否說清楚','家人對分工是否各有標準']
 }
 const bind={子丑:'子、丑皆減',巳申:'巳、申皆減',寅亥:'寅增、亥減',辰酉:'酉增、辰減',午未:'未增、午減',卯戌:'戌增、卯減'}
 const named=r=>!r.id?"":['年柱','月柱','日柱','時柱','大運','流年']['YMDHLA'.indexOf(r.id)]
 const pair=(xs)=>xs.flatMap((r,i)=>xs.slice(i+1).map(t=>[r,t]))
 const spacing=(r,t)=>t.layer?'歲運引動':['相鄰','隔一柱','年時遙隔']['YMDH'.indexOf(t.id)-'YMDH'.indexOf(r.id)-1]
 const grade=['待核','較弱','中等','較強']
 const reference='依'+source+'，'+pages+'。強弱分級與提問由 Buddy 整理，僅供傳統命理研習。'
 function describe(r){
  const v=table[r.g+r.z],h=base(r.z)
  if(!v)return named(r)+r.g+r.z+' · 待核干支'
  const mate=[...H[Z.indexOf(r.z)]].find(g=>Math.abs(G.indexOf(r.g)-G.indexOf(g))===5)
  return named(r)+r.g+r.z+' · '+v.type+'（'+r.z+'本氣'+h+elem(h)+'），干'+v.d+'、支'+v.b+(v.hint?'。'+v.hint:'')+(mate?' 同柱暗合候選，'+r.g+'與'+r.z+'藏'+mate+'相合，未判化。':'')
 }
 function stems(rows){
  return pair(rows).map(([r,t])=>{
   let [x,y]=[r,t],k=kind(r.g,t.g)
   if(k.startsWith('受')){x=t;y=r;k=k.slice(1)}
   const both=x.g+y.g,clash=['甲庚','乙辛','丙壬','丁癸'].some(p=>[...p].every(g=>both.includes(g)))
   const join=KB.rules.STEM[1].split(' ').some(p=>[...p].every(g=>both.includes(g)))
   const yin=(G.indexOf(x.g)%2===G.indexOf(y.g)%2)
   const loc=spacing(r,t)
   const power=loc==='年時遙隔'?1:loc==='隔一柱'?1:t.layer?2:k==='剋'&&!yin?2:3
   let msg=clash?'天干相沖，同時有剋，按一組看。':join?'五合先查是否合絆，勿再疊算相剋。':k==='剋'?(yin?'同陰陽，相剋較直接。':'異陰陽，查有無合或通關。'):k==='生'?'生方洩氣，受生方有根才較能承接。':'同氣相扶，仍要查根。'
   if(k==='剋'&&!join){
    const med=rows.filter(u=>kind(x.g,u.g)==='生'&&kind(u.g,y.g)==='生')
    const curb=rows.filter(u=>kind(u.g,x.g)==='剋')
    if(med.length)msg+='可查通關，'+x.g+'生'+med[0].g+'、'+med[0].g+'生'+y.g+'，看中介是否有根。'
    if(curb.length)msg+='可查反制，'+named(curb[0])+curb[0].g+'剋'+x.g+'，可能牽制原來的剋力。'
   }
   return {label:named(x)+x.g+k+named(y)+y.g,level:grade[power],loc,msg}
  })
 }
 function measure(a,pass){
  const rows=a.rows.filter(r=>r.layer<=pass.layer),lookup=id=>rows.find(r=>r.id===id)
  return pass.effects.map(e=>{
   const link=a.links.find(l=>l.id===e.id),rs=link.pos.map(lookup),type=link.type
   const rule=Ontology.rules.find(v=>v.id===link.rule),seq=rule?.seq||''
   const options=pair(rs).filter(([r,t])=>!rule||r[rule.key]!==t[rule.key]||seq[0]===seq[1])
   const natal=options.filter(([r,t])=>!t.layer)
   const near=natal.some(([r,t])=>spacing(r,t)==='相鄰')
   const gap=rs.every(r=>!r.layer)&&!near
   const loc=[...new Set(options.map(([r,t])=>spacing(r,t)))].join('、')
   const collective=['MEET','TRINE'].includes(type)
   let power=collective?3:['HARM','BREAK','ARCH'].includes(type)?1:2
   const why=[],caution=[]
   if(near&&!collective&&['STEM','BIND','CLASH'].includes(type)){power=3;why.push('鄰柱直接作用')}
   if(gap&&!collective){power=1;caution.push('隔柱減力')}
   if(gap&&type==='HARM'){power=0;caution.push('依書中隔支不取害，僅保留配對')}
   if(type==='STEM'&&rs.length>2){power=1;caution.push('多干爭合，先查誰貼近')}
   if(type==='STEM'&&rs.length===2&&!near&&gap)caution.push('隔柱先查中間有無通關')
   if(type==='BIND')why.push('書中六合增減示意為'+bind[seq])
   if(type==='TRINE'||type==='HALF'){
    const mid=KB.rules.TRINE[1].split(' ').find(x=>[...seq].every(z=>x.includes(z)))?.[1]
    why.push('中神'+mid+'在場')
    if(pass.effects.some(o=>o.rule.includes('CLASH-')&&o.parts.includes(mid))){power=1;caution.push('中神'+mid+'逢沖，先保留合象')}
   }
   if(type==='MEET')why.push('三支齊全，以方氣為先')
   if(type==='CLASH'){
    why.push(/辰戌|丑未/.test(seq)?'土庫相沖，核對藏干與餘氣':'先比本氣，再看藏干交戰')
    for(const r of rs){
     const w=elem(base(r.z))
     const god=Ontology.ten(rows[2].g,base(r.z)).god
     why.push(named(r)+r.z+'本氣'+base(r.z)+w+'（'+god+'），在'+rows[1].z+'月為'+Ontology.season(w,rows[1].z))
    }
    const support=rs.filter(r=>'旺相'.includes(Ontology.season(elem(base(r.z)),rows[1].z)))
    if(support.length&&support.length<rs.length)why.push([...new Set(support.map(r=>r.z))].join('、')+'較得月令，仍要核對另一方通根及透干')
    else caution.push('僅靠月令不能分出強弱')
    if(rs.length>2)caution.push('同支重見，分柱核對，不按數量倍增')
   }
   if(type==='BREAK')why.push(/寅亥|巳申/.test(seq)?'合中有破，先查合作細節':/辰丑|未戌/.test(seq)?'庫中餘氣互擾，先查隱性落差':'生助受擾，先查資源有沒有送達')
   if(type==='HARM')why.push('留意間接牽制，先核對未明說的需求')
   if(type==='PENALTY')why.push('檢查反覆摩擦或規範衝突')
   const others=e.shared.map(k=>pass.effects.find(v=>v.id===k)).filter(Boolean)
   if(others.length)caution.push('與'+others.map(x=>x.label).join('、')+'共用位置')
   if(others.some(o=>o.rule.includes('CLASH-'))&&['TRINE','STEM','BIND','HALF'].includes(type))power=Math.min(power,2)
   if(type==='HARM'&&others.some(o=>o.rule.includes('BIND-')&&o.layer===0&&pair(a.links.find(t=>t.id===o.id).pos.map(lookup)).some(([r,t])=>spacing(r,t)==='相鄰'))){power=0;caution.push('另有貼鄰六合，依合優先，暫不取害')}
   if(type==='STEM'&&gap)caution.push('隔位合先看牽絆，暫不判化')
   if(type==='TRINE'&&power===2)caution.push('參與支逢沖，按牽制下調一級')
   if(type==='TRINE'&&power===3)why.push('三支齊備，未見沖及參與支')
   if(type==='CLASH'&&power===2)why.push('歲運引動按中等起看，另核雙方根氣')
   if(type==='CLASH'&&others.some(o=>o.rule.includes('BIND-')))caution.push('合沖並見，須分開看牽絆和變動')
   if(type==='STEM'&&power===1&&rs.length>2)caution.push('不因爭合就判化')
   if(type==='ARCH')why.push('缺中神，不按完整三合看')
   if(type==='HALF'&&gap&&e.checks.some(c=>c.stem.length===0)){power=0;caution.push('隔支且無化神另透')}
   const ix=type==='CLASH'?1:type==='HARM'?2:type==='PENALTY'?3:0
   const prompts=Object.keys(context).filter(k=>['BIND','TRINE','CLASH','HARM','PENALTY'].includes(type)&&natal.some(([r,t])=>r.id+t.id===k)).map(k=>context[k][ix])
   if(!prompts.length)for(const r of rs.filter(r=>!r.layer))prompts.push(({Y:'長輩或原有資源有何變化',M:'工作分工或原生家庭有哪些調整',D:'自己與伴侶的安排有何改變',H:'子女或長期計畫需要什麼支持'})[r.id])
   const angles=[]
   if(power&&rs.some(r=>r.id==='M'))angles.push('工作上把主管變更、轉調與離職分開記，核對哪項真的發生。')
   if(power&&rs.some(r=>r.id==='D'))angles.push('關係上先看相處時間與共同決策，別由日支受動推斷分合。')
   if(power&&rs.some(r=>/財/.test(Ontology.ten(rows[2].g,base(r.z)).god)))angles.push('涉及財星時，分辨承諾、簽約與實際收付款。')
   const focus=prompts.length?prompts.join('？')+'？':'大運背景和當年安排有何不同？'
   return {angles,label:e.label,parts:e.parts,layer:e.layer,loc,why,caution,power,level:grade[power],focus:power?focus:'先不據此推論事件。',checks:e.checks.map(v=>v.w+' · '+(power<2&&v.status==='具備合化候選條件'?'基礎條件齊，位置或牽制仍待核':v.status)),proof:e.checks.map(v=>[v.text,...v.missing,...v.blockers].join('。'))}
  })
 }
 function report(a){
  const tracks=a.engine.passes.map(p=>({layer:p.layer,items:measure(a,p)}))
  return {tracks,stems:stems(a.rows),pillars:a.rows.map(describe)}
 }
 const unit='同柱以成為單位，干、支各自增減，僅為未計外力的書中約值。不可加總，也不代表事件機率。'
 function summary(a,report){
  const stages=report.tracks,final=stages.at(-1).items
  const affected=final.find(t=>t.checks.length&&t.caution.some(x=>x.includes('沖')))
  const focus=affected||final.find(t=>t.layer===2&&t.power)||final.find(t=>t.power)
  if(!focus)return '這一層沒有足以優先解讀的配對，先核對各柱生剋。'
  const path=stages.map(t=>{const i=t.items.find(x=>x.label===focus.label);return i?a.layers[t.layer]+' '+i.level:''}).filter(Boolean)
  const linked=final.filter(t=>t.layer&&t!==focus&&focus.caution.some(x=>x.includes(t.label)))
  const actions=linked.map(t=>a.layers[t.layer]+'的'+t.label+'（'+t.parts+'）').join('、')
  const ask=linked.filter(t=>t.power).at(-1)||focus
  return focus.label+'（'+focus.parts+'）'+path.join(' → ')+'。'+(actions?'一起看'+actions+'。':'')+
   [...focus.why,...focus.caution,...focus.checks].join('。')+'。回顧時可問，'+ask.focus+[...new Set((linked.length?linked:[focus]).flatMap(t=>t.angles))].slice(0,2).join('')
 }
 return {source,pages,reference,table,report,kind,base,elem,summary,unit,describe}
})()
