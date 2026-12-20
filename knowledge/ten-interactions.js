// Stable keys are independent of menu order. The shared catalogue never contains personal data.
const TenStudy=(()=>{
 const templates=[],traits={},links=[],groups={},channels=[]
 const book='上傳教材《十神組合》卷四 ',lesson='課堂講義〈十神互動〉',balance='《圖解八字》扶抑與從化，頁148–151'
 const rule=(a,type='present',b='',mode='all')=>({a,type,b,mode,layer:0})
 function add(key,category,name,text,source,rules,question='最近哪件事符合這個描述？有沒有相反的例子？'){
  const pid='10a010a0-6600-4000-8000-'+String(key).padStart(12,'0')
  templates.push({pid,category,body:{name,level:6,text,source,question,status:'假設',domain:'none',target:'none',custom:'',rules}})
  return pid
 }
 const singles=[
 ['比肩','有主見，遇到挫折願意再試','凡事親力親為，可能忘了問同伴的意見'],
 ['劫財','願意為夥伴出面，反應快','容易先答應再想分工，宜先談界線'],
 ['食神','待人寬厚，擅長慢慢磨出好作品','顧及氣氛時，可能把不同意見留在心裡'],
 ['傷官','能迅速發現不合理處，敢於表達','若急著證明自己，對方可能只聽見批評'],
 ['偏財','善於連結人脈、抓住新機會','興趣廣時，留意承諾是否超出資源'],
 ['正財','重視踏實累積與交付','過度看重可預期的回報，有時會放棄小規模試驗'],
 ['七殺','遇到急事能果斷承擔','壓力一大，可能把自己的節奏強加給團隊'],
 ['正官','重視公平、責任與秩序','太依循慣例時，容易錯過調整規則的時機'],
 ['偏印','能由小線索想到新解法','獨自推演太久，可能忽略別人需要的說明'],
 ['正印','願意學習、照顧人，能耐心傳授經驗','若太在意周全，準備可能取代行動']]
 singles.forEach(([g,plus,risk],i)=>{
  const pid=add(10+i,'單星兩面',g+'的長處與提醒',plus+'。'+risk+'。',lesson+'、'+book+'頁330',[rule(g,'prominent')])
  traits[g]={plus,risk,pid}
 })
 const pairs=[
 ['比劫','比肩','劫財','自主與同伴','幼年到少年','以實作並肩合作','重視私下認同與人情','能獨立也願意分工','容易處處比較','容易讓別人替自己作主'],
 ['食傷','食神','傷官','學習與表達','少年到青年','在安靜練習中深化技藝','以快速試驗與公開表達學習','能細做也能說清楚','想法跑得比實作快','有想法卻很少開口'],
 ['財星','正財','偏財','生活與資源','青年到中年','偏好穩定收入和細緻管理','願意跨團隊找機會','能兼顧累積與開拓','得失容易主導選擇','資源與成本常未說清'],
 ['官殺','正官','七殺','責任與權限','中年到壯年','按制度安排長期目標','遇到急事快速定奪','能守原則也能應變','容易把責任都扛下來','容易迴避必要的決定'],
 ['印星','偏印','正印','信念與傳承','壯年到晚年','先自己消化再間接協助','透過教導和具體服務幫人','既能反思也願意分享','可能過度倚賴既有方法','可能急於獨自摸索']]
 pairs.forEach(([k,a,b,theme,period,x,y,even,strong,weak],i)=>{
  const pid=add(30+i,'同組相助',a+'與'+b,'一方面'+x+'，另一方面'+y+'。兩者能配合時，'+even+'。',book+'頁331–335',[rule(a),rule(b)])
  groups[k]={a,b,theme,period,x,y,even,strong,weak,pid}
  links.push({from:a,to:b,type:'相助',pid})
 })
 const moves=[
 ['比劫','食傷','把夥伴的支持變成可見的作品','人手多，作品卻還沒完成','構想很多，時間和人手跟不上','比肩傷官 劫財食神'],
 ['食傷','財星','把知識或技藝轉成有人需要的服務','投入創作，卻未談定價格或交付','先答應訂單，技術準備跟不上','食神正財 傷官偏財'],
 ['財星','官殺','把預算和資源用來承擔職責','資源充足，決策權責仍不明','責任增加，預算或授權不足','正財七殺 偏財正官'],
 ['官殺','印星','把工作壓力轉成可傳承的做法與信任','責任很重，少了支持和學習時間','方法齊全，缺少實際承擔的機會','正官偏印 七殺正印'],
 ['印星','比劫','把學到的方法用來獨立做事、協助同伴','準備充分，仍遲遲不肯自己決定','很快接手，卻忽略查證和請教','正印比肩 偏印劫財'],
 ['比劫','財星','在合作中談清資源分配與使用權','分工競爭可能擠壓可用資源','支出或承諾容易超過能掌握的範圍','劫財正財 比肩偏財'],
 ['食傷','官殺','用專業和提問檢驗規則','指出太多缺點，卻忘了協調責任','過度服從讓好建議說不出口','傷官正官 食神七殺'],
 ['財星','印星','用實際成本檢驗理想和承諾','短期效益可能犧牲長期學習或信用','太重視名聲，忽略所需成本','正財正印 偏財偏印'],
 ['官殺','比劫','讓責任和制度約束個人競爭','規範太緊，團隊不敢提出主張','競爭過頭，大家難守共同約定','七殺比肩 正官劫財'],
 ['印星','食傷','用知識與查證修整表達','反覆查證，反而交不出成果','表達很快，依據卻尚未查清','偏印食神 正印傷官']]
 moves.forEach(([a,b,even,left,right,examples],i)=>{
  const type=i<5?'生':'剋',category=i<5?'生洩':'剋耗',name=a+type+b,source=book+(i<5?'頁335–337':'頁338–340')
  const pid=add(40+i,category,name,even+'。先分清兩邊哪一方有力，再核對實際經驗。',source,[rule(a),rule(b)])
  links.push({from:a,to:b,type,pid,even,left,right,examples})
  examples.split(' ').forEach((pair,j)=>{
   const x=pair.slice(0,2),y=pair.slice(2)
   add(100+i*2+j,'制化參照',x+type+y+' · '+(i<5?'洩力':'制衡'),even+'。'+(i<5?'先看前者是否有餘力，後者能否承接。':'先看後者是否過強，前者是否有力制衡。'),source+'，化解辦法',[rule(x),rule(y),rule(i<5?x:y,'force','偏強')])
  })
 })
 const combos=[
 ['傷官 正財','表達與成果','想把看得見的成果和報酬連在一起，先談妥評量方式。'],
 ['正印 食神','教學與照護','你可能享受把所學慢慢教會別人，可用教學、陪伴或志工經驗來對照。'],
 ['傷官 劫財','直言與義氣','替朋友出頭前，先問對方想要協助，還是只想被聽見。'],
 ['七殺 傷官','判斷與辯說','壓力下反應快，也能說出立場。可從簡報、談判或辯論經驗觀察。'],
 ['正官 正印','規範與服務','習慣先了解規則，再協助別人把事情辦妥。'],
 ['食神 正官 正印','溫和而守信','既在意對方感受，也想守住承諾。看看自己如何兼顧照顧和原則。'],
 ['傷官 七殺 劫財','衝突中的反應','在競爭或趕時間時，先分清事實與情緒，再決定是否立即回應。']]
 combos.forEach(([gs,n,t],i)=>add(60+i,'複合性格',gs.replaceAll(' ','＋')+' · '+n,t,book+'頁330',gs.split(' ').map(g=>rule(g))))
 const lessons=[
 ['比肩生食神','比肩 食神','像工藝師親手做戒指，先看投入的心力如何變成具體的作品。'],
 ['兩比肩生食神','比肩 食神','幾份支持集中到同一個產出。回想誰出手幫忙，最後完成了什麼？'],
 ['兩食神生偏財','食神 偏財','多種作品可能帶出同一個市場機會。要再看收入能否留下、由誰支配。'],
 ['食神制殺','食神 七殺','面對壓力，能否靠技術或流程解決？像一份食物要餵幾隻老虎，還要看支援夠不夠。'],
 ['偏印化殺','七殺 偏印','先把壓力轉為理解、方法或資源，再看能否回頭支持自己。'],
 ['傷官配印','傷官 正印','對規則有意見時，你能否提出資料和替代做法，讓別人聽得進去？'],
 ['財壞印的條件','財星 印星','先問原有授權、信譽或學習時間，是否因短期利益被犧牲。只見兩者不能說已受損。'],
 ['偏財制梟','偏財 偏印','少人理解的作品遇到看得懂它的人，才有機會落實價值。先看這份資源在幫忙還是干擾。'],
 ['梟神奪食的條件','偏印 食神','先確認原本是否仰賴創作或服務，再查研究、準備是否真的排擠了產出。'],
 ['傷官見官另看財','傷官 正官 財星','對規則的質疑能否改為一項具體服務，讓成果成為協商依據？'],
 ['食傷俱現','食神 傷官','語氣可以溫和，觀點也可以犀利。想想你何時會保留意見，何時會直接指出問題。']]
 lessons.forEach(([name,gs,t],i)=>{
  const rules=gs.split(' ').map(g=>rule(g))
  if(i===1||i===2){rules[0]=rule(rules[0].a,'instances','恰好2處');rules[1]=rule(rules[1].a,'instances','恰好1處')}
  add(70+i,'課堂案例',name,t,lesson+'、〈十神與六親〉',rules)
 })
 const routes=[
 ['財星','收入',['投入勞力與時間換取報酬','用教學、創作或技術提供服務','運用既有資產產生收入','透過職務取得報酬','靠品質與信譽取得委託']],
 ['官殺','責任',['憑現場投入取得帶隊機會','以考試或專業能力承擔職務','用資源組織團隊','從既有職責擴大管理範圍','因公信力而受託']],
 ['食傷','技能',['在反覆練習中發現自己的能力','從既有技能延伸新技術','投入學費、設備與研發','從工作歷練學會解題','用理念帶動學習與創新']],
 ['印星','信譽',['藉實際服務建立信任','傳授知識或技術回饋社群','投入物資支持公益','在職責內維護公平','以長期信用帶動他人參與']],
 ['比劫','自我成長',['透過實作與訓練挑戰自己','透過琴棋書畫或研究得到滿足','使用工具與資源改善生活','用職務要求磨練自律','透過信念與價值觀穩定自己']]]
 routes.forEach(([target,theme,items],i)=>items.forEach((text,j)=>{
  const from=Object.keys(groups)[j]
  const pid=add(200+5*i+j,'事象途徑',from+' → '+target+' · '+theme,'可回想是否曾'+text+'。',book+'頁340–342'+(target==='食傷'?'，按表內食傷欄歸類，頁341標題作印星':''),from===target?[rule(from,'godCount','至少2柱')]:[rule(from),rule(target)])
  channels.push({from,target,theme,text,pid})
 }))
 const support=[
 ['偏弱','官殺','先查印能否承接壓力並生身，再看比劫能否分擔。'],
 ['偏弱','財星','先查比劫能否分擔資源管理，次查印能否生身。'],
 ['偏弱','食傷','先看印能否節制過度投入並生身，再看比劫有無支援。'],
 ['偏強','印星','先看財能否制印，再查食傷能否洩秀。官殺若轉而生印，須另評估。'],
 ['偏強','比劫','先查官殺能否制約，再看食傷與財有無承接。']]
 support.forEach(([state,g,t],i)=>add(90+i,'扶抑',state+' · '+g+'偏強','先核實是否為主因。'+t,balance,[rule('日主','force',state),rule(g,'force','偏強')]))
 const directions={木:['火金','木水'],火:['金水','木火'],土:['木金水','火'],金:['木火水','金'],水:['木火','金水']}
 function power(x){return x.verdict==='此處偏強'?'偏強':x.verdict==='此處偏弱'?'偏弱':'待核'}
 function assess(c,a,pass){
  const names=PM.groups[c.a]
  if(c.type==='instances'){
   const f=a.facts.filter(v=>v.layer===0&&v.id!=='Dg'&&names.includes(v.god))
   const ok=c.b.startsWith('至少')?f.length>=+c.b[2]:f.length===+c.b[2]
   return {hit:ok,why:f.length+'處 '+f.map(v=>a.rows.find(r=>r.id===v.row).name+(v.hidden?'藏':'透')+v.g).join('、')}
  }
  const items=c.a==='日主'?[pass.balance]:pass.gods.filter(g=>names.includes(g.god)&&g.positions.length)
  if(!items.length)return {hit:null,why:'本命未見，不能當作偏弱'}
  const states=[...new Set(items.map(power))]
  const value=states.length===1?states[0]:'待核'
  return {hit:value==='待核'&&c.b!=='待核'?null:value===c.b,why:items.map(g=>(g.god||'日主')+g.g+'見'+g.anchor.z+'為'+g.anchor.stage+'，'+g.verdict).join('、')}
 }
 const defaults=new Map(templates.map(t=>[t.pid,t]))
 function list(rows){
  const recent=PM.latest(rows),byId=new Map(recent.map(t=>[t.pid,t]))
  return [...templates.map((t,index)=>({...t,index,...byId.get(t.pid)})),...recent.filter(r=>r.body.level===6&&!defaults.has(r.pid)).map(t=>({...t,category:'自訂'}))]
 }
 function apply(a,rows){
  const pass=a.engine.passes[0],primary=a.persona.character.top
  const hits=[]
  for(const r of list(rows)){
   if(r.body.level!==6||r.enabled===0||r.enabled===false)continue
   const p=r.body,v=PM.evaluate(p,a,rows)
   if(!v.result)continue
   const related=pass.gods.filter(g=>g.positions.length&&p.rules.some(c=>c.mode!=='not'&&PM.groups[c.a]?.includes?.(g.god)))
   const notes=related.map(g=>g.god+'（'+g.g+'）'+g.verdict+' · '+g.positions.map(t=>t.name).join('、'))
   const link=links.find(l=>l.pid===r.pid)
   let context=''
   if(link&&!r.rev&&link.type!=='相助'){
    const state=k=>assess(rule(k,'force','偏強'),a,pass).hit
    const x=state(link.from),y=state(link.to)
    context=x===true&&y===false?link.left:x===false&&y===true?link.right:'兩方是否平衡，仍需核對位置與生扶。'
   }
   const priority=r.rev?0:['複合性格','課堂案例','制化參照','扶抑'].includes(r.category)?1:2
   hits.push({pid:r.pid,category:r.category,name:p.name,text:p.text,question:p.question,source:p.source,context,notes,priority,main:related.filter(g=>primary.includes(g.god)).length,visible:related.filter(g=>g.positions.some(t=>t.id.endsWith('g'))).length,why:v.tests.map(t=>PM.modes[t.mode]+' '+t.label+' · '+t.why)})
  }
  a.persona.tenStudy=hits.sort((x,y)=>x.priority-y.priority||y.main-x.main||y.visible-x.visible)
  return a
 }
 function picks(p){
  const selected=[]
  for(const h of p.tenStudy){
   if(h.priority!==0&&(h.category==='事象途徑'||h.category==='單星兩面'||!h.main||!h.visible))continue
   if(selected.some(s=>s.category===h.category||s.text===h.text))continue
   selected.push(h)
   if(selected.length===2)break
  }
  return selected
 }
 return {groups,links,traits,templates,channels,directions,list,apply,assess,picks}
})()
