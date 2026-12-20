// Observations are compared with a snapshot. They never enter the chart engine.
const SelfCheck=(()=>{
 const topics=['個性與做事方式','原生家庭與成長','工作偏好與專長','六親與相處','興趣與價值觀','其他個人特質']
 const ratings=['尚未判斷','符合','部分符合','不符合','無對應解讀']
 function reference(p,i){
  const t=p.sections[i]
  if(!t)return ''
  const extra=i===0?[...p.character.texts,...TenStudy.picks(p).map(v=>v.text)]:i===2?p.occupation.hits.slice(0,2).map(v=>v.text):[]
  return [t.text,t.more,...extra].join('\n')
 }
 return {topics,ratings,reference}
})()
