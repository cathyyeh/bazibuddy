// Shared interpretive vocabulary. Only natal occurrences are admitted to build().
const Persona=(()=>{
 const nature=[
 ['先定方向，再一步步推進','碰到反對時，先問對方擔心什麼，再決定哪些原則要守住。'],
 ['先觀察人與環境，再找可行的路','如果顧慮太多，可以先說出自己最希望保留的選擇。'],
 ['喜歡把想法說清楚，讓大家一起行動','別人還在消化時，留一點時間讓他們提問。'],
 ['容易注意到別人忽略的感受和細節','花時間照顧別人的同時，也要說明自己的需要。'],
 ['習慣先穩住局面，讓大家有個依靠','遇到臨時變動，可以先試一小步，再調整原有計畫。'],
 ['擅長把零散的需求整理成日常可行的安排','開始幫忙之前，先談好自己能負責到哪裡。'],
 ['碰到難題時，傾向先排除障礙，做出決定','做決定之前，邀請持不同意見的人說明理由。'],
 ['對品質和分寸很敏感，願意反覆打磨','先約好什麼程度就能交付，避免把時間都花在小地方。'],
 ['習慣先看全局，從不同線索找出可行的路','選項太多時，先決定用哪一件小事驗證方向。'],
 ['傾向先聽、再想，常從細節發現事情的轉折','重要的觀察可以早一點說，讓別人有機會接住。']]
 // habitual response, early environment, professional task, examples, relationship, period prompt
 const lenses=[
 ['自己先試一次，再和別人交換做法','自己拿主意、自己收尾','獨立負責一項成果','專案負責人、獨立顧問','保留各自的決定空間','哪些事適合自己決定，哪些要先取得共識'],
 ['找同伴分工，遇到競爭也願意爭取','和手足或同輩分享、爭取資源','整合人手、協商分工','通路開發、團隊營運','先談好時間和費用怎麼分','合作條件或資源分配有沒有改變'],
 ['把複雜的事拆成可練習的步驟','靠一項手藝或興趣得到肯定','把經驗變成別人能用的方法','課程設計、產品開發','用陪伴與一起做事表達心意','哪一項長期練習可以整理成作品'],
 ['追問舊做法的理由，提出新方案','在遵守家規與表達想法之間找平衡','發現流程問題並提出改善','流程顧問、內容策劃','說明自己的觀察，也留時間聽對方','哪些做法值得改善，誰會受到影響'],
 ['從不同的人和需求之間看見合作機會','接觸不同人群，學會調度有限的資源','發掘機會並串連合作夥伴','商務開發、策略合作','把答應的幫忙和能負擔的範圍說清楚','新合作的條件和實際回報是否相符'],
 ['先算清楚時間、成本和可以交付的成果','透過分擔家務或管理零用錢學習責任','規劃預算、追蹤交付品質','採購管理、營運規劃','用具體安排讓彼此安心','預算、收入或固定支出有沒有變動'],
 ['在期限緊迫時排出優先順序，扛起難題','在要求高或時間緊的情況下學會應變','在壓力下做取捨、帶隊處理難題','危機應變、轉型專案管理','先問對方想要傾聽還是一起解決問題','新增的責任有沒有相應的人手和決定權'],
 ['先釐清責任、標準與誰有決定權','按家中規矩完成分內的事','建立制度、協調權責','品質管理、專案治理','先釐清彼此的期待，再約定分工','職責和別人對你的期待是否一致'],
 ['先研究背後的原理，找出不同的解法','自己查資料，或向有專長的長輩請教','研究陌生問題，找出關鍵假設','研究分析、技術顧問','在給建議前先問對方的想法','哪個新問題值得深入研究'],
 ['先找可信的經驗或前輩，再整理成自己的理解','從長輩的照顧、閱讀或求學得到支持','整理知識、培養他人','教育培訓、知識管理','接受關心時也說明想自己嘗試的部分','誰提供了支持，你又希望學會什麼']]
 const patterns={
 食神制殺:'面對急件時，你可能會把壓力轉成步驟，讓團隊知道先做什麼。可試試帶隊改善流程或協調跨部門專案。',
 殺印相生:'遇到陌生挑戰時，你可能先找專業支援，再接下責任。可留意需要技術判斷的管理職。',
 比肩生食神:'你可能喜歡和同伴交換實作心得，再把經驗整理成教材或作品。',
 食神生財:'你可能在把一項技能做成可交付、有人願意付費的服務時最有成就感。',
 傷官配印:'你可能擅長把質疑整理成有根據的提案，適合研究、審查與制度改善。',
 財壞印:'遇到交付壓力時，你可能先處理眼前成果。可在排程裡保留學習與查證的時間。',
 梟神奪食:'你可能因反覆研究而推遲交付。先做小型原型，再按回饋修正，較容易發揮專長。',
 官印相生:'你可能善於把規定解釋成大家能採用的做法，可探索訓練、政策執行或內部顧問。'}
 const fields=['個性與做事方式','原生家庭與成長','適合的工作','六親與相處']
 const schema={fields,scope:'僅出生四柱。流年、大運與事件均不回填本命。',method:'日干看取向，日支本氣看內在反應。年月看成長，月令與透干看職涯。格局保留候選，六親以宮位及性別取象交叉核對。',limits:'Buddy 編寫的傳統命理假設，不能確定家境、親屬狀況或職業能力。'}
 function install(node,edge){
  for(const [i,t] of [...KB.stems].entries())edge('stem:'+t,'性格線索',node('persona','stem-'+t,'日干'+t,{nature:nature[i]}),'persona')
  for(const [i,t] of KB.gods.entries())edge('god:'+t,'性格線索',node('persona','god-'+t,t+'行為',{response:lenses[i][0],family:lenses[i][1],work:lenses[i][2],examples:lenses[i][3],kin:lenses[i][4]}),'persona')
  for(const p of KB.patterns)edge('pattern:'+p.id,'性格線索',node('persona','pattern-'+p.id,p.title+'應用',{work:patterns[p.title]}),'persona')
 }
 function build({rows,facts,patterns:matches,engine}){
  const rs=rows.filter(r=>r.layer===0),fs=facts.filter(f=>f.layer===0)
  const get=id=>fs.find(f=>f.id===id),lens=f=>lenses[KB.gods.indexOf(f.god)]
  const pos=f=>rs.find(r=>r.id===f.row).name+(f.hidden?'支藏':'干')+f.g+'（'+f.god+'）'
  const day=get('Dg'),seat=get('Dh1'),month=get('Mh1'),year=get('Yg'),office=get('Mg'),hour=get('Hg')
  const [style,tip]=nature[KB.stems.indexOf(day.g)]
  const origins=[year,month],visible=[office,hour,year]
  const action=visible.find(f=>f.god!==month.god)||office
  const choices=matches.filter(p=>p.layer===0&&!p.missing.length)
  const visibleCount=p=>p.required.filter(group=>visible.some(f=>group.includes(f.god))).length
  const monthFit=p=>p.required.some(group=>group.includes(office.god))
  choices.sort((a,b)=>visibleCount(b)-visibleCount(a)||Number(monthFit(b))-Number(monthFit(a))||a.problems.length-b.problems.length)
  const lead=choices.find(p=>visibleCount(p)===2)
  const role=(re)=>fs.filter(f=>f.roles.some(v=>re.test(v))).sort((a,b)=>Number(a.hidden)-Number(b.hidden)||a.rank-b.rank)[0]
  const parents=role(/母親|父親/),partner=role(/丈夫|妻子|伴侶/),next=role(/子女|兒子|女兒|晚輩/),peer=role(/手足/)
  const roleText=(r,f,alt)=>r+'，'+lens(f||alt)[4]+'。'
  const homeLink=engine.passes[0].effects.find(e=>e.parts.includes('年'+rs[0].z)&&e.parts.includes('月'+rs[1].z)&&/六沖|六合|三合|六害|相刑/.test(e.label))
  const familyPrompt=homeLink?(/六沖/.test(homeLink.label)?'家裡的期待和你自己想走的方向曾有落差嗎？你如何爭取自己做決定的空間？':/六害|相刑/.test(homeLink.label)?'遇到家裡沒說出口的規矩時，你習慣照做，還是提出自己的想法？':'回想第一次面臨重大選擇，哪位長輩曾經幫你找到資源或引薦機會？'):''
  const main=engine.main
  const active=main.special?get('Mh1'):main.title.endsWith('格候選')&&main.candidates[0].seen.length?get(main.candidates[0].seen[0]):null
  const profession=active||month
  const other=visible.find(f=>f.god!==profession.god)
  const reasons=[day.g+rs[2].z+'日柱，日干'+day.g+'，'+pos(seat)+'取本氣。', '月令'+rs[1].z+'，'+pos(month)+'取本氣。日干在月支為'+rs[1].stage+'。',main.title+'。'+main.reason]
  const sections=[
   ['你可能'+style+'。遇到不熟悉的事，往往會'+lens(seat)[0]+'。', '別人容易看到你'+lens(action)[0]+'的一面。'+tip,[day,seat,action]],
   ['回想成長經驗，家裡是否常鼓勵你'+lens(year)[1]+'？',familyPrompt||(year.god===month.god?'這份期待是讓你更自在，還是讓你覺得必須一直做到？':'另一條可核對的線索是，你是否曾經'+lens(month)[1]+'？哪一種經驗更影響今天的你？'),origins],
   ['你可以優先探索需要'+lens(profession)[2]+'的工作，例如'+lens(profession)[3]+'。'+(other?'如果也喜歡'+lens(other)[2]+'，可再比較'+lens(other)[3]+'。':''),lead?patterns[lead.title]:main.special?'可以觀察自己在有決定權、能自主安排進度的團隊裡，是否發揮得更好。':'可以從做過的專案回想，哪些任務你會主動接手，完成後還想再做一次？',[profession,other,month,...(lead?lead.ids.map(get):[])]],
   ['與父母或照顧者相處時，你可能傾向'+lens(parents||office)[0]+'。'+roleText('面對手足或同輩時',peer,year),'在親密關係裡，你可能希望彼此能'+lens(partner||seat)[4]+'。'+roleText('陪伴子女或晚輩時',next,hour),[parents||office,peer||year,partner||seat,next||hour]]
  ]
  const notes=['日干與日支分開看，再對照外顯的十神。','年柱與月令提供回顧方向，不能據此判定家庭經濟或父母職業。'+(homeLink?'另見'+homeLink.label+'（'+homeLink.parts+'），只作家庭互動提問。':''),
   (lead?'兩組十神皆透時先看與月干相符者，取候選「'+lead.title+'」。':'沒有兩組都透出的作用模式，先從月令和透干找工作線索。')+choices.map(p=>p.title+' · '+p.status+'，'+p.limit).join('。'),
   [parents,peer,partner,next].map((f,i)=>['父母','同輩','伴侶','晚輩'][i]+(f?'參考'+pos(f)+'，取象含'+f.roles.join('、'):'未見對應十神，借'+['月','年','日','時'][i]+'柱作提問')).join('。')+'。未見對應十神不能推斷親屬缺席。']
  return {headline:style,reasons,main:main.title,candidates:choices.map(p=>p.rule),sections:sections.map(([text,more,used],i)=>{
   const unique=[...new Set(used.filter(Boolean))]
   return {title:fields[i],text,more,why:notes[i],evidence:unique.map(f=>({id:f.id,label:pos(f),symbol:f.god==='日主'?'stem:'+f.g:'god:'+f.god,trait:f.god==='日主'?style:KB.traits[KB.gods.indexOf(f.god)][0]}))}
  })}
 }
 function period(a,i){
  const f=a.facts.find(f=>f.layer===i&&!f.hidden)
  if(!f)return '這一年還在起運前，先從成長環境與當年的實際安排回顧。'
  const l=lenses[KB.gods.indexOf(f.god)]
  const moved=new Set(a.links.filter(v=>v.layer===i&&v.type==='CLASH').flatMap(v=>v.pos))
  const areas=['長輩與家庭安排','工作分工或家庭責任','自己與伴侶的日常','子女或長期計畫'].filter((_,k)=>moved.has('YMDH'[k]))
  return (i===1?'這段時間，可留意':'這一年，可特別觀察')+l[5]+'？'+(areas.length?'回想'+areas.join('、')+'是否曾經調整，哪些部分其實維持原樣？':i===2?'可以找一件實際經歷來對照，也記下沒有改變的部分。':'')
 }
 return {schema,install,build,period}
})()
