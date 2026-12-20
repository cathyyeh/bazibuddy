// Only chart facts are used for the evidence. Observations select a lens and a question.
const LifeReview=(()=>{
 const lenses={
  marriage:['D','伴侶','日支看兩人的日常，伴侶星另看關係角色','這一年變的是關係承諾、共同生活，還是兩人的分工？'],
  school:['M','正印 偏印 食神','印星看學習與師長，食神看知識的實作','關鍵在取得資源、轉換學習方向，還是完成作品？'],
  work:['M','正官 七殺 正印','官殺看職責，印星看組織支持','職稱、決策權和可用資源，哪一項真的改變？'],
  business:['MH','食神 傷官 偏財','食傷看產品或服務，財星看客戶與收入','從構想到推出，再到有客戶付款，當年走到哪一步？'],
  wealth:['M','正財 偏財','正偏財是資源與收入的兩種取象','這筆變動屬於固定收入、一次性收入，還是資產移轉？'],
  hobby:['H','食神 傷官','食神看投入與練習，傷官看創作與表達','這年是開始接觸、持續練習，還是第一次公開呈現？'],
  family:['YM','正印 偏印 偏財','年、月柱看成長環境與家庭分工','是居住安排、家庭資源，還是照顧責任有改變？'],
  kin:['YM','','先辨認親屬與相應宮位','這件事改變了彼此的相處、分工或支持方式嗎？'],
  health:['D','','只回顧生活調整與照顧安排','當時工作、休息或照顧安排有何改變？誰提供了支持？'],
  other:['YMDH','','目前只作四柱背景對照，沒有專屬判定規則','這件事對日常、家庭或工作的哪個部分影響最大？']
 }
 const questions={
  'school:exam':'準備、應試、收到結果是否在同一年？分別有哪些人或資源提供協助？',
  'school:abroad':'決定出國、取得錄取和實際搬遷，分別在哪一年？',
  'work:promotion':'升職之後，管理範圍、薪資、決策權是否一起改變？',
  'work:raise':'是固定薪資調整，還是一次性獎金？',
  'business:partner':'誰負責投入資金、做決策、找客戶？分工是否改變？',
  'wealth:purchase':'是簽約、付款還是交屋的年份？居住和資金安排有何改變？',
  'wealth:investment':'這年記的是投入、資產估值變動，還是已實現的結果？',
  'hobby:music':'開始學樂器、固定練習和上台演出，哪一項是今年的新進展？',
  'hobby:chess':'這年主要是自學棋理、固定對弈，還是參加比賽？',
  'hobby:writing':'從臨帖、日常練字到獨立創作，有哪個轉折？',
  'hobby:painting':'這年是嘗試新媒材、形成固定創作習慣，還是開始展出？',
  'family:move':'誰決定搬遷？實際搬家與家庭分工的改變是否同時發生？',
  'marriage:marry':'承諾、登記和開始共同生活的時間是否一致？',
  'kin:loss':'這段時間有哪些家人或朋友陪伴你？有哪些支持仍然需要？',
  'other:growth':'看事情的角度或日常選擇，有哪些具體改變？'
 }
 const domain=e=>e.domain||(Object.hasOwn(KB.jobs,e.code)?'work':'other')
 function review(a,e){
  const d=domain(e),who=e.subject||'未註記',key=d+':'+e.kind
  const sensitive=d==='health'||d==='kin'&&['health','loss'].includes(e.kind)||key==='marriage:loss'
  const layers=a.engine.passes,tracks=layers.at(-1).gods
  const aliases={'配偶／伴侶':'伴侶','兄弟':'手足','姊妹':'手足','父母':'父親 母親','子女':'兒子 女兒'}
  const role=d==='marriage'?'伴侶':aliases[who]||who
  const match=tracks.filter(t=>role.split(' ').some(v=>t.role.replaceAll('另象','').replaceAll('丈夫','伴侶').replaceAll('妻子','伴侶').split('／').includes(v))).map(g=>g.god)
  let [palace,stars,why,q]=lenses[d]||lenses.other
  const bonus=d==='other'&&/績效獎金|年終獎金|分紅/.test(e.title||e.code.slice(6))
  if(bonus){
   palace='M';stars='正財 偏財';why='自訂名稱提到獎金或分紅，借用財星對照，原分類不變'
   q='獎金是前一年度的績效結算，還是當年新職務帶來的收入？'
  }
  if(d==='kin'||d==='family'&&match.length){
   palace=role==='伴侶'?'D':/兒子|女兒/.test(role)?'H':/祖/.test(role)?'Y':/父|母|手足/.test(role)?'M':'YM'
   stars=match.join(' ')
   why=match.length?who+'在這套六親表中參照'+match.join('、'):'此對象沒有單一對應十神，只列宮位背景'
  }
  if(stars==='伴侶')stars=match.join(' ')
  const places=a.rows.filter(r=>palace.includes(r.id))
  const selected=tracks.filter(t=>stars.split(' ').includes(t.god))
  const relevant=k=>k.pos.some(x=>palace.includes(x))
  const evidence=layers.map(p=>{
   const r=a.rows.find(x=>x.layer===p.layer)
   const changes=a.links.filter(k=>k.layer===p.layer&&relevant(k))
   const seen=a.facts.filter(f=>f.layer===p.layer&&selected.some(t=>t.god===f.god))
   const facts=seen.map(f=>a.rows.find(x=>x.id===f.row).name+(f.hidden?'藏':'干')+f.g+f.god)
   return {layer:p.layer,label:a.layers[p.layer],facts,changes:changes.map(k=>k.label+'（'+k.parts+'）'),stage:p.layer&&r?a.dm+'見'+r.z+'為'+r.stage:''}
  })
  const annual=evidence.at(-1),luck=evidence.find(t=>t.layer===1)
  const annualFocus=annual.changes[0]||annual.facts[0],luckFocus=luck?.changes[0]||luck?.facts[0]
  const actual=selected.filter(t=>t.positions.length)
  const transitions=actual.map(t=>{
   const points=layers.map(p=>p.gods.find(g=>g.god===t.god).anchor)
   return t.g+t.god+'　'+points.map((x,i)=>(['月','運','歲'][layers[i].layer])+x.z+'・'+x.stage).join(' → ')
  })
  if(sensitive)why='以本人經歷為準，回顧當時可用的支持與分工'
  const primary=places.map(r=>r.name+'柱'+r.g+r.z).join('、')
  let finding=annualFocus?'流年可查'+annualFocus+'。'+(luckFocus?'大運另有'+luckFocus+'。':''):
   luckFocus?'只見大運背景「'+luckFocus+'」，缺少能單獨指出這一年的線索。':'指定宮位與十神未見新的歲運線索，年度依據不足。'
  if(sensitive)finding='這筆紀錄只回顧生活與照顧安排，不從星運推斷健康狀況或事件成因。'
  else if(d==='other'&&!bonus)finding='自訂事件缺少專屬規則，以下只列年度背景。'
  else if(!annual.changes.length&&annual.facts.length&&annual.facts.every(v=>v.startsWith('歲藏')))finding+='流年只見藏干，依據較弱。'
  let interpretation=''
  if(!sensitive&&e.outcome==='有'&&(d!=='other'||bonus)){
   const lens=bonus?'wealth':d
   const topics={
    marriage:['共同生活的安排是否改變','兩人如何分擔承諾與責任','伴侶在這段關係中的角色'],
    school:['學校、老師或學習方向是否更換','是否得到師長或同儕的支持','取得知識或展示成果的機會'],
    work:['職權、主管或工作環境的變化','合作對象與責任如何重新分配','新增的責任是否有相應授權'],
    business:['產品方向或客戶群是否調整','合作、渠道或客戶如何促成推出','投入的心力如何變成產品與收入'],
    wealth:['固定與一次性收入的組成是否改變','款項是否與合約、合作或家庭分配有關','收入認列與實際到帳的時間差'],
    hobby:['練習節奏或創作方向的改變','合作、師友或展演帶來的影響','從持續練習到公開呈現的過程'],
    family:['家庭成員分工與居住安排的改變','家人間的支持與責任如何重新分配','誰實際提供時間或資源'],
    kin:['彼此相處的頻率與分工是否改變','誰需要陪伴，誰能提供支援','這段關係中命主承擔的角色']
   }[lens]
   const changed=a.links.filter(k=>k.layer===2&&relevant(k))
   const clash=changed.some(t=>t.type==='CLASH')
   const join=changed.some(t=>['STEM','TRINE','MEET','BIND','HALF'].includes(t.type))
   const friction=changed.some(t=>['BREAK','PENALTY','HARM'].includes(t.type))
   if(clash||join||friction)interpretation=clash&&join?'同一年度有沖也有合，可分開核對'+topics[0]+'，以及'+topics[1]+'。':
    clash?'流年沖到相關宮位，先核對'+topics[0]+'。':
    join?'流年有會合線索，先核對'+topics[1]+'。合作與牽制兩種可能都要保留。':'刑、害或破提供磨合的線索，可回顧'+topics[0]+'。'
   else if(annual.facts.length)interpretation='流年見相關十神，可再核對'+topics[2]+'。'
   if(lens==='wealth'&&annual.facts.length)interpretation+='財星只提示資源議題，無法據此判斷獎金金額或投資盈虧。'
   const keyStars=actual.filter(t=>t.anchor.focus&&t.positions.some(v=>v.id.startsWith('A')))
   if(keyStars.length)interpretation+='歲柱所見的'+keyStars.map(t=>t.g+t.god+'遇'+t.anchor.z+'為'+t.anchor.stage).join('、')+'，僅代表該干在此支的星運。'
  }
  const question=KB.jobs[e.code]?.[2]||questions[key]||(sensitive?'當時的作息如何調整？身邊有哪些人提供支持？':q)
  const limit=e.outcome==='無'?'已明確記為未發生，不能把盤面線索當成事實。':e.outcome==='不確定'?'事件仍待確認，暫不比對結果。':e.outcome==='不適用'?'不適用，略過結果比對。':
   sensitive?'僅依本人紀錄回顧，星運不作健康評估。':who!=='本人'&&who!=='未註記'?'只看命主與事件的關係，不能代替當事人的命盤。':'這是事後對照，不能證明事件可由命盤預測。'
  return {d,why,primary,finding,interpretation,question,limit,evidence,transitions:sensitive?[]:transitions,
   missing:sensitive?[]:selected.filter(t=>!t.positions.length).map(t=>t.god),sensitive}
 }
 return {domain,review}
})()
