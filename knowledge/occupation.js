// Industry and role are separate hypotheses. Never use a luck pillar as natal evidence.
const Occupation=(()=>{
 const templates=[],options=['日主五行','月支本氣','年、月或時干透出','地支本氣可見','至少2處','至少3處','至少4處','出現最多（含並列）']
 function add(id,name,text,question,conditions,source='Buddy 依格局取象延伸的職業假設'){
  templates.push({pid:'bad10000-5555-4000-8000-'+String(id).padStart(12,'0'),body:{name,text,question,source,status:'假設',level:5,domain:'none',target:'none',custom:'',rules:conditions.map(([type,a,b='',mode='all'])=>({mode,type,layer:0,a,b}))}})
 }
 const industry=[
 ['木','出版、林業與園藝','可以從編輯出版、林業或園藝找方向。想想你喜歡的是培育、整理，還是把成果介紹給別人？'],
 ['火','教育、媒體與電子','可比較教育、媒體、電子與電力產業。你更想傳達知識、製作內容，還是處理訊號與設備？'],
 ['土','建築、房地產與倉儲','可從建築、房地產或倉儲物流探索。喜歡規劃空間，可以了解建築設計與開發；喜歡把人和物安排妥當，可以試試工程管理或倉儲營運。'],
 ['金','精密製造、珠寶與金融','可探索精密製造、珠寶加工或金融。先比較檢查工藝品質與審核數字風險，哪種工作更能讓你專注？'],
 ['水','水利、水產與餐飲','可從水利工程、水產、飲料或餐飲切入。你更喜歡解決供應與調度問題，還是開發產品、接觸顧客？']]
 industry.forEach(([g,n,t],i)=>add(i,g+' · '+n,t,'這類產業的日常工作，哪一件你願意持續做？',['日主五行','出現最多（含並列）'].map(b=>['element',g,b,'any']),'課堂講義〈五行職業、財官與象法〉，篩選條件及職務為 Buddy 延伸'))
 add(10,'木火通明候選 · 教職','可優先試試教職、企業培訓或課程設計。把複雜概念整理成有順序的說明，再用例子帶人理解，是這幾種工作的共通點。','試教十分鐘後，你最享受備課、講解，還是回答問題？',[['element','木','日主五行'],['element','木','地支本氣可見'],['element','火','年、月或時干透出']],'使用者示例，Buddy 簡化初篩，尚未核定成格')
 const roles={
 正印格:'把方法教給別人，可比較教師、培訓師與教材編輯。',偏印格:'從不同資料找出新解法，可比較研究員、策略顧問與產品研發。',正官格:'把規範變成團隊能執行的流程，可探索法遵、行政或營運管理。',七殺格:'遇到時程緊迫的問題時，試試專案負責人、現場主管或危機應變工作。',正財格:'如果喜歡逐筆核對成本與進度，可探索會計、採購或預算管理。',偏財格:'把外部資源組合成合作機會，可試商務開發、通路經營或業務。',食神格:'把專長做成別人能使用的成品，可比較產品設計、教學與內容製作。',傷官格:'找出舊方法的問題並提出改法，可試創意企劃、產品改良或評論寫作。',建祿:'想獨立決定工作節奏，可探索專業顧問、技術負責人或自主經營。',羊刃:'喜歡在現場快速決策，可探索工程領班、營運調度或應變管理。',陰刃:'善於在限制下持續推進時，可探索專案執行、技術督導或流程改善。'}
 Object.entries(roles).forEach(([g,t],i)=>add(20+i,g+' · 職務取向',t,'回想一次類似任務，你享受過程還是只想完成它？',[['main',g]]))
 ;[['食神制殺','將壓力拆成可解的步驟，可試技術專案管理、工程改善或問題排除。'],['殺印相生','把高壓任務整理成團隊能用的方法，可探索風險管理、營運督導或技術培訓。'],['官印相生','把制度講清楚並帶人上手，可試教務、公共行政或內部培訓。'],['傷官配印','把新提案寫成有根據、能教人的內容，可探索研究、課程開發或專業講師。'],['食神生財','把專長轉成有人願意付費的產品，可試產品企劃、品牌經營或專業服務。']].forEach(([g,t],i)=>add(40+i,g+' · 工作方式',t,'哪次經驗能支持或推翻這個方向？',[['pattern',g]]))
 function inspect(a){
  const slots=a.facts.filter(f=>f.layer===0&&f.rank<=1)
  return Object.fromEntries([...KB.elements].map(g=>[g,slots.filter(f=>f.element===g)]))
 }
 function check(c,a){
  const map=inspect(a),fs=map[c.a],i=options.indexOf(c.b)
  const tests=[f=>f.id==='Dg',f=>f.id==='Mh1',f=>!f.hidden&&f.id!=='Dg',f=>f.hidden]
  const hits=i<4?fs.filter(tests[i]):fs.length>=(i===7?Math.max(...Object.values(map).map(x=>x.length)):i-2)?fs:[]
  return hits.map(f=>a.rows.find(r=>r.id===f.row).name+'柱'+(f.hidden?'本氣':'天干')+f.g)
 }
 function apply(a,rows){
  const top=PM.latest(rows),map=inspect(a)
  const hits=[...templates.filter(t=>!top.some(r=>r.pid===t.pid)),...top.filter(r=>r.enabled&&r.body.level===5)].flatMap(r=>{
   const p=r.body,v=PM.evaluate(p,a,rows)
   if(!v.result)return []
   const id=Number(r.pid.slice(-12)),builtin=templates.some(t=>t.pid===r.pid)
   const kind=builtin&&id<5?'產業':builtin&&id===10?'教學方向':builtin&&id>=40?'工作方式':'職務'
   const signals=p.rules.filter(c=>c.type==='pattern'&&c.mode!=='not').map(c=>a.patterns.find(t=>!t.layer&&t.title===c.a&&!t.missing.length)).filter(Boolean)
   const limits=signals.filter(t=>t.problems.length).map(t=>t.title+' · '+t.limit)
   const own=kind==='產業'&&p.rules.some(c=>c.type==='element'&&c.a===Ontology.element(a.dm))
   return [{kind,limits,name:p.name,text:p.text,question:p.question,source:p.source,why:v.tests.map(t=>PM.modes[t.mode]+' '+t.label+'（'+t.why+'）'),priority:r.rev?0:id===10?1:id<5?(own?3:4):limits.length?5:2}]
  }).sort((a,b)=>a.priority-b.priority)
  const selected=hits.filter((h,i)=>!hits.slice(0,i).some(t=>t.text===h.text))
  a.persona.occupation={counts:Object.fromEntries(Object.entries(map).map(([g,fs])=>[g,fs.length])),hits:selected}
  return a
 }
 return {templates,options,check,apply}
})()
