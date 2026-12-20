// Predefined annual checks. Event labels and outcomes never enter analyzeCareer.
const Trial=(()=>{
 const rules={
  work:['工作與升遷','流年沖月支，或流年透官殺',['七殺','正官']],
  school:['求學與進修','流年透印星',['正印','偏印']],
  business:['創業','流年透食傷或財星',['食神','傷官','正財','偏財']],
  hobby:['興趣與創作','流年透食傷',['食神','傷官']]
 }
 const category=e=>e.domain||(Object.hasOwn(KB.jobs,e.code)?'work':'other')
 const version=KB.version+'-class1'
 function eligible(e,current){
  return Object.hasOwn(rules,category(e))&&e.subject==='本人'&&e.kind!=='custom'&&
    (e.outcome==='有'||(e.outcome==='無'&&e.period.length===4&&+e.period<current))
 }
 function check(a,d){
  const stem=a.facts.find(f=>f.id==='Ag')
  const clash=d==='work'&&a.links.find(k=>k.layer===2&&k.type==='CLASH'&&k.pos.includes('M'))
  const signal=rules[d][2].includes(stem.god)||!!clash
  return {signal,evidence:'歲干'+stem.g+'（'+stem.god+'）'+(clash?'，'+clash.label+'涉及月支':d==='work'?'，流年未沖月支':'')}
 }
 return {rules,version,category,eligible,check}
})()
