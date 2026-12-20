const $=id=>document.getElementById(id),G=KB.stems,Z=KB.branches,W=KB.elements,H=KB.hidden,T=KB.gods,P=['年','月','日','時'],field=['祖家與早年','父母與原生家庭','自己與伴侶','子女與後期發展'],colors=['#247957','#bb503c','#976a30','#88703e','#316c9b'],rel=KB.relations,focus=['同伴如何分工','資源怎麼分配','能長期累積的作品','意見如何說出口','如何調動外部資源','怎麼管理固定收入','誰帶來壓力與挑戰','如何面對職責與規範','專門知識怎麼用','誰給予照顧與支持']
const icon='<img src="/paw.svg" alt="" width="100%" height="100%" style="display:block">'
$('logo').innerHTML=icon
$('modal').onclose=()=>{if(!$('modal').open)$('modal').replaceChildren()};let linked=null,date='1992-08-14',time='08:00',sex=0,sample=true,year=2026,b,dm,cols,yun,start,historyList=[],page=0,ci=0,flip=false,last='',cycle
const hidden=z=>H[Z.indexOf(z)],el=g=>Math.floor(G.indexOf(g)/2),wx=g=>W[el(g)],color=g=>colors[el(g)],idx=g=>Ontology.ten(dm,g).index,god=g=>T[idx(g)],stem=t=>[...G].find(g=>god(g)==t),yearPillar=y=>G[(y-4)%10]+Z[(y-4)%12],annual=()=>yearPillar(year),btn=(s,a,c='')=>'<button class="'+c+'" onclick="'+a+'">'+s+'</button>',esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function calculate(paint=true){
 b=Solar.fromYmdHms(...date.split('-').map(Number),...time.split(':').map(Number),0).getLunar().getEightChar();b.setSect(2)
 cols=[b.getYear(),b.getMonth(),b.getDay(),b.getTime()];dm=cols[2][0];yun=b.getYun(sex,2);start=yun.getStartSolar();studyG=G.indexOf(dm);studyZ=Z.indexOf(cols[1][1]);historyList=[];last='';ci=0;flip=false;year=Math.min(+date.slice(0,4)+110,Math.max(+date.slice(0,4),new Date().getFullYear()));if(paint)render(0)
}
function show(html){$('modal').innerHTML='<div class="row"><h2>八字 Buddy</h2>'+btn('✕',"$('modal').close()")+'</div>'+html;$('modal').showModal()}
function edit(old=false){
 const label=old?(linked?.name||caseName):''
 show(`<h3>${old?'編輯':'建立'}命盤</h3>
 ${btn('載入已存命盤','A.savedCharts()','outline')} ${btn('從問答載入',"$('modal').close();go(5)",'outline')}
 <form class="alpha" onsubmit="save(event)">
 <label>西曆出生日期<input type="date" required min="1901-01-01" max="2099-12-31" id="birth" value="${old?date:''}"></label>
 <label>出生時間（東八區標準時間）<input required type="time" id="clock" value="${old?time:''}"></label>
 <label>傳統排運方式<select id="sex" required><option value="">請選擇</option><option value="0" ${old&&!sex?'selected':''}>女命</option><option value="1" ${old&&sex?'selected':''}>男命</option></select></label>
 <input id="alias" value="${esc(label).replaceAll('"','&quot;')}" placeholder="命盤代稱（選填）" maxlength="30">
 <label class="consent"><input type="checkbox" id="keep">另存接下來的問答</label>
 <small>${notice} 僅試算且未勾選時不存檔。同一帳戶每個名稱限一張命盤。出生資料相同可載入原盤，資料不同請使用另一個名稱。</small>
 <p role="status" class="warn" id="readingError"></p>
 <div class="bar"><button type="submit" class="primary" value="store">排盤並儲存</button><button type="submit" class="outline" value="try">僅排盤</button></div></form>`)
}
async function save(e){
 e.preventDefault()
 const input={date:$('birth').value,time:$('clock').value.slice(0,5),sex:+$('sex').value}
 const label=$('alias').value.trim(),keep=$('keep').checked,err=$('readingError')
 const submit=e.submitter
 if(err.dataset.saving)return
 let saved=null
 if(submit?.value==='store'){
  err.dataset.saving='1';err.textContent='正在儲存…';submit.disabled=true
  try{
   saved=await A.storeChart({...input,name:label||'命盤 '+input.date,consent:true})
   if(err!==$('readingError'))return
  }catch(error){err.textContent='未完成存檔。'+error.message;return}
  finally{delete err.dataset.saving;submit.disabled=false}
 }
 linked=saved?.p||null
 date=input.date;time=input.time;sex=input.sex;sample=false
 resetJournal(keep,linked?.name||label)
 $('modal').close();calculate();window.scrollTo(0,0)
 if(saved)$('readingStatus').textContent=(saved.existing?'已載入原有命盤':'命盤已儲存')+' · '+linked.name
}
function bridgeBar(){
 const status=linked?'已存命盤 · '+esc(linked.name):sample?'示範命盤':'此命盤尚未存檔'
 return `<div class="chartBridge"><small role="status" id="readingStatus">${status}</small>
 <div>${!sample&&!linked?btn('儲存命盤','A.profile(false)','primary'):''}
 ${btn('已存命盤','A.savedCharts()','outline')} ${btn('年度分析','A.open()','outline')}</div></div>`
}
function clearAll(){linked=null;resetJournal();date='1992-08-14';time='08:00';sex=0;sample=true;calculate();scrollTo(0,0)}
function sourceNote(){return '<details><summary>資料出處</summary><p>課堂講義整理自駱師傅的上課內容。</p><p>參考書目包括《圖解八字》與《十神組合》。各章節另列相關頁碼與延伸閱讀。</p></details>'}
function info(){show('<p>依西曆與東八區標準時間排盤，立春換年、交節換月、午夜換日。未校正真太陽時、歷史時區或夏令時間。接近交節或子時請另行核盤。</p><p>排運採 lunar-javascript 1.7.9 的分鐘法。年度以當年立春後的干支、年中所在大運為準，交運年請核對日期。</p><p>預設對話採用本機規則與內建知識庫。站主可選擇開啟 OpenAI 對話。曆法計算與課堂取象分開處理。命理僅供文化學習，不能預測確定事件。</p>'+sourceNote()+'<a href="LICENSE">曆法程式授權</a>')}
function luckAt(year){return yun.getDaYun(13).slice(1).filter(d=>d.getStartYear()<year||d.getStartYear()==year&&start.getMonth()<=6).pop()?.getGanZhi()||''}
function navigation(n,tool=null){
 const inside=tool!==null
 const study=inside?[3,4].includes(tool):n>=2&&n!==5
 $('nav').innerHTML=btn('首頁','go(-1)')+btn('論命',inside?'A.reading()':'go(0)',!study&&n!==5?'on':'')+btn('學習','go(3)',study?'on':'')+btn('我的紀錄','go(5)',n===5?'on':'')
 const items=study?
  [['主題筆記',3],['案例命盤',9],['記憶圖卡',2],['藏干總表',6],['旺衰查表',4],['十神六親',7],['知識圖譜',null,3],['模式管理',null,4]]:
  [['本命解讀',0],['大運流年',1],['年度分析',null,0],['人生事件簿',null,1],['逐項驗證',null,2],['個人對照',null,5]]
 $('tabs').innerHTML=n===5?'':items.map(([label,target,index])=>{
  const action=target===null?(inside?'A.tab(':'A.open(')+index+')':'go('+target+')'
  return btn(label,action,(inside?index===tool:target===n)?'current':'')
 }).join('')
 $('action').textContent=study?'圖卡練習':'＋ 新命盤'
 $('action').onclick=()=>study?go(2):inside?A.profile(true):edit()
}
function myReading(){return analyzeCareer({date,time,sex},year,Solar,typeof A==='undefined'?[]:A.patternRows())}
function characterPanel(a){
 const c=a.persona.character
 return `<h2>${c.stem+Ontology.element(c.stem)} · ${KB.attributes.stems[c.stem].image}</h2>
 <p><b>${c.summary}</b></p><small id="characterNote">本命四支按柱計，重複也算。僅供自我觀察。</small>
 ${c.texts.map(t=>'<p>'+esc(t)+'</p>').join('')}
 ${tenBrief(a.persona)}
 ${btn('看人設依據','personProof(0)','explainLink')} ${btn('編修人設模式','A.open(4)','soft')}`
}
function characterProof(a){
 const c=a.persona.character,d=KB.attributes,v=Character.inspect(a),cl=d.climate[c.stem][c.month]
 return `<h3>日干與月令</h3><p>${c.stem} · ${d.stems[c.stem].preferences}</p>
 <p>${c.stem}日、${c.month}月的調候參照　${cl.raw}${cl.valid?'':'（原圖待核）'}。僅供查表。</p>
 <h3>明顯十神 · ${c.top.join('、')}</h3>
 <small>Buddy 排序方式，排除日主自身。天干 3 分，月支本氣 3 分，其他本氣 2 分，其餘藏干 1 分。至少透出或在本氣出現，取前三，平分依十神表順序。分數只排閱讀次序，與藏干百分比、十二星運分開。</small>
 ${v.gods.map(t=>'<p>'+t.g+' · '+t.score+' 分　'+t.hits.map(f=>{const r=a.rows.find(r=>r.id===f.row),h=d.hidden[r.z];return r.name+'柱'+(f.hidden?r.z+'藏'+f.g+' '+h.percent[f.g]+'%'+(h.verified?'':'（全支95%，待核）'):'透'+f.g)}).join('、')+'</p>').join('')}
 <h3>四支分布</h3>${Object.entries(c.counts).map(([k,x])=>'<p>'+k+'（'+d.groups[k]+'）'+x.length+' 個　'+(x.join('、')||'無')+'</p>').join('')}
 <small>${d.countRule} 不由個數推算戀情、搬遷次數或財富。</small>
 <h3>符合的人設模式</h3>${c.proof.map(t=>'<p>'+esc(t)+'</p>').join('')}<small>${d.source}</small>`
}
function jobHighlights(p){
 const hits=p.occupation.hits
 return hits.filter((h,i)=>!h.limits.length&&hits.findIndex(t=>!t.limits.length&&t.kind===h.kind)===i)
}
function jobPanel(p){
 const hits=p.occupation.hits,main=jobHighlights(p),extra=hits.filter(h=>!main.includes(h))
 const line=h=>`<p><b>${h.kind}</b>　${esc(h.text)}${h.limits.length?'<small>條件待核，請展開職業依據比對。</small>':''}</p>`
 return main.map(line).join('')+(extra.length?`<details><summary>其他可比較的方向（${extra.length}）</summary>${extra.map(line).join('')}</details>`:'')+
 `<p>${esc(main[0]?.question||'你最想重做哪一個專案？')}</p><small>傳統取象供探索，請對照實際能力、興趣與工作條件。</small>
 <div>${btn('編修職業模式','A.editJobs()','explainLink')}</div>`
}
function jobProof(p){
 const o=p.occupation
 return `<h3>五行如何連到職業？</h3>
 <p>${Object.entries(o.counts).map(([k,v])=>k+' '+v).join('　')}</p>
 <p>四個天干及四個地支本氣各算一次。預設參考日主五行和次數最多的五行，含並列。數量不代表旺衰。格局與十神組合只列候選，未核定成格。</p>
 <p>${p.main}。${p.main==='主格待定'?'暫不指定主格職務，另看五行和十神線索。':''}</p>
 ${o.hits.map(h=>`<h3>${esc(h.name)}</h3><p>${[...h.why,...h.limits].map(esc).join('<br>')}</p><p>${esc(h.text)}</p><small>${esc(h.source)}</small>`).join('')}`
}
function strengthProof(a,i){
 const pass=a.engine.passes.find(t=>t.layer===0),day=pass.balance
 const focus=a.persona.character.top
 const main=a.engine.main.candidates[0].god
 const line=v=>`<p>${v.g}見月支${v.anchor.z}，十二星運為<b>${v.anchor.stage}</b>（${v.anchor.meaning}），${Ontology.element(v.g)}在本月為「${v.season}」。</p>
 <p>${v.entries.map(e=>{const label='年月日時'['YMDH'.indexOf(e.row)]+e.z+'・'+e.stage;return e.focus?'<b>'+label+'</b>':label}).join('　')}</p>
 <small>同干根　${v.root}<br>生扶　${v.support}</small>
 <p>${v.problems.length?'仍須核對　'+v.problems.join('。')+'。':v.anchor.direction===0?'月支處於過渡階段，先保留強弱判斷。':'其餘三支未出現反向星運，仍須合看全局。'}</p>`
 const gods=pass.gods.filter(t=>t.positions.length).sort((a,b)=>Number(focus.includes(b.god))-Number(focus.includes(a.god)))
 return `<h3>本命強弱 · 日主${day.g+Ontology.element(day.g)}</h3>
 <p><b>${day.verdict}</b>　先以月支為準，再對照其他三支、通根和生扶。</p>${line(day)}
 <details><summary>五行在${day.anchor.z}月的旺衰</summary><p>${[...KB.elements].map(g=>g+' · '+Ontology.season(g,day.anchor.z)).join('　')}</p><small>月令看季節對五行的影響，十二星運看每個天干在各地支的狀態。兩者可能不同。</small></details>
 <h3>十神強弱</h3><small>各取代表該十神的天干查十二星運。點選可看四柱明細。明顯程度和強弱分開判讀。</small>
 ${gods.map(v=>`<details><summary>${v.god}（${v.g}）${v.god===main?' · 月支本氣':''}${focus.includes(v.god)?' · 明顯':''}<br>${v.anchor.stage} · ${v.verdict}</summary><p>出現位置　${v.positions.map(p=>p.name).join('、')}</p>${line(v)}</details>`).join('')}
 ${i===2?'<p>強弱供核對格局條件，不拿來評分職業能力，也不會排除某個行業。</p>':''}`
}
function personProof(i){
 const a=myReading(),p=a.persona,t=p.sections[i]
 show(`<div class="personProof"><small>學習參照 · 只看出生四柱</small><h2>${t.title}</h2>
 ${strengthProof(a,i)}
 ${i===0?characterProof(a)+tenEvidence(p):i===2?jobProof(p):''}
 <p>${t.why}</p><h3>從盤面看</h3>${p.reasons.map(x=>'<p>'+x+'</p>').join('')}
 <h3>用到的性格線索</h3>${t.evidence.map(e=>`<p><b>${e.label}</b><br>${e.trait}</p>`).join('')}
 <small>${Persona.schema.limits}</small>
 ${btn('到學習看十神與六親',`$('modal').close();go(7)`,'soft')}</div>`)
 $('modal').scrollTop=0
}
function portraitView(a){
 const p=a.persona
 return `${chart()}<div class="talkShortcut">${btn('問問 Buddy ↗','buddyToggle()','soft')}</div>${cycles()}
 <section class="portrait pad" id="natalPortrait">
 <div class="personIdentity">本命解讀 · ${sample?'示範命盤':linked?esc(linked.name):'目前命盤'}</div>
 <div id="characterPanel">${characterPanel(a)}</div>
 <h3>${p.headline}</h3>
 <small>從出生資料讀出的性格傾向，請用自己的經驗核對。</small>
 ${p.sections.map((t,i)=>`<article><div class="row"><h3>${t.title}</h3>${btn('查看依據','personProof('+i+')','explainLink')}</div>
 ${i===2?`<div id="jobPanel">${jobPanel(p)}</div><details><summary>從做事方式看職務</summary><p>${t.text}</p><p>${t.more}</p></details>`:`<p>${t.text}</p><p>${t.more}</p>`}</article>`).join('')}
 <div class="row">${btn('接著看大運流年 →','go(1)','primary')}${btn('回到四柱命盤',"$('natalData').scrollIntoView({block:'start'})",'explainLink')}</div>
 </section>`
}
function yearsView(a){
 const born=+date.slice(0,4),now=yun.getDaYun(13).slice(1).find(d=>d.getGanZhi()===cycle)
 const options=Array.from({length:111},(_,k)=>born+k).map(t=>`<option ${t===year?'selected':''}>${t}</option>`).join('')
 return `<section class="portrait pad"><div class="personIdentity">${sample?'示範命盤':linked?esc(linked.name):'目前命盤'} · ${btn('回看本命','go(0)','explainLink')}</div>
 <h2>從個性看這段時間</h2><p>你${a.persona.headline}。</p>
 <label>選擇年份　<select aria-label="選擇年份" onchange="change(+this.value)">${options}</select></label>
 <article><h3>${now?now.getStartYear()+'–'+now.getEndYear()+' 年的重點':'起運前'}</h3><p>${Persona.period(a,1)}</p></article>
 <article><h3>${year} 年的觀察方向</h3><p>${Persona.period(a,2)}</p></article>
 ${a.transition?'<small>這一年適逢交運，摘要按年中情況解讀。</small>':''}
 ${btn('對照年度與人生事件','A.open(0)','primary')}
 <details id="timeProof"><summary>查看大運流年推論與時間表</summary>${cycles()}</details>
 <details><summary>查看四柱命盤</summary>${chart()}</details></section>`
}
function readingLayout(n){
 const a=myReading()
 const events=linked&&!sample?'<section id="lifeReading" class="alpha full pad lifeBlock">讀取人生事件…</section>':'<section class="full pad alpha lifeBlock"><b>我的人生事件</b><small>選擇已存命盤或先儲存自己的命盤，就能逐年記錄與對照。</small>'+btn('選擇已存命盤','A.savedCharts()','outline')+btn(sample?'建立命盤':'儲存此盤',sample?'edit()':'A.profile(false)','primary')+'</section>'
 return '<div class="layout">'+(n?yearsView(a):portraitView(a))+bridgeBar()+'</div>'+chat()+events
}
function personAnswer(q){
 if(!/大運|流年|今年|明年|\d{4}/.test(q)){
  if(/(五行|格局|適合|推薦|建議|方向).*(工作|職業|行業|職涯|教職|建築)|職業方向|職涯方向|工作方向|職業建議/.test(q)&&!/家庭|六親|個性|性格/.test(q)){
   const p=myReading().persona,hits=jobHighlights(p)
   return ['適合的工作',...hits.map(h=>h.kind+' · '+h.text),hits[0]?.question||p.sections[2].text,'請以自己的興趣與經驗核對。'].join('\n')
  }
  if(/十神互動|十神組合|十神交互/.test(q)){
   const p=myReading().persona
   return ['本命十神互動 · 初篩',...TenStudy.picks(p).map(t=>t.name+'　'+t.text+t.context+'　'+t.question),'完整條件請看「十神互動依據」。'].join('\n')
  }
  const match=q.match(/([甲乙丙丁戊己庚辛壬癸])[木火土金水]人?(?:的)?(?:特質|個性|性格)/)
  if(match&&q.includes(match[1]+Ontology.element(match[1]))){const t=KB.attributes.stems[match[1]];return t.image+' · '+t.text}
  if(/我的個性|本命人設|我的人設|明顯十神|幾個桃花|幾個驛馬|幾個庫/.test(q)){
   const c=myReading().persona.character
   return [c.stem+Ontology.element(c.stem),c.summary,'明顯十神 · '+c.top.join('、'),...c.texts].join('\n')
  }
 }
 if(/\d{4}|大運|流年|去年|今年|明年|後年|時運|運勢|十神|日柱|月令|格局|合化|沖|偏印|七殺|食神|正官|正印|財星|劫財|比肩|傷官|正財|偏財/.test(q))return
 const hits=[/個性|性格|怎樣的人|做事方式|優勢|盲點/,/原生家庭|出身|成長環境|家境|家庭背景|出生家庭/,/適合.*(工作|職業|行業|職涯)|職業方向|職涯方向|工作方向|職業建議/,/六親關係|家人.*相處|親子相處|伴侶.*相處|父母.*關係|六親與相處/]
 const pick=hits.flatMap((re,i)=>re.test(q)?[i]:[])
 if(!pick.length&&!/本命解讀|人物輪廓/.test(q))return
 return myReading().persona.sections.filter((_,i)=>!pick.length||pick.includes(i)).map(t=>t.title+'\n'+t.text+t.more).join('\n\n')
}
function render(n){
 if(n>1||n<0)wideBuddy=false
 if(n!==2)readingSpot=null
 page=n
 if((n===0||n===7)&&typeof A!=='undefined')A.refreshPatterns?.()
 if(n!==5)cache=[]
 document.body.classList.toggle('home',n===-1)
 if(n===-1){$('app').innerHTML=welcome();return}
 navigation(n)
 if(n===5){$('tabs').innerHTML='';journalPage();return}
 cycle=luckAt(year)
 $('app').innerHTML=n===9?caseLesson():n==2?cards():n==3?lessons():n==4?tables():n==6?branchTable():n==7?traitsPage(): readingLayout(n)
 if(n<2){
  if(linked&&!sample)A.mountLife()
  messages();buddyViewport();checkDialog()
  if(n===0)document.querySelectorAll?.('.natalCycles .track .selected')?.forEach(b=>{
   const bar=b.parentElement
   bar.scrollLeft=b.offsetLeft-(bar.clientWidth-b.offsetWidth)/2
  })
 }
}
function stemRows(z){
 return Array.from({length:3},(_,i)=>{
  const g=hidden(z)[i]
  return g?'<span class="stemPair"><b style="color:'+color(g)+'">'+g+'</b>'+god(g)+'</span>':'<span aria-hidden="true"></span>'
 }).join('')
}
function branchText(z){
 return z+'藏'+[...hidden(z)].map(g=>g+'（'+god(g)+'）').join('、')
}
function chart(){return '<section id="natalData"><div class="hero"><h2>'+(sample?'示範命盤':'四柱命盤')+(linked&&!sample?'<span class="chartOwner">'+esc(linked.name)+'</span>':'')+'</h2><div class="meta">'+date.replaceAll('-',' / ')+'　'+time+'　'+(sex?'男':'女')+'命</div>'+btn(sample?'排我的命盤':'編輯','edit('+!sample+')','outline')+'</div>'+'<div class="grid"><div class="labels"><b></b>十神<br><b>天干</b><b>地支</b><b style="grid-row:span 3">藏干</b></div>'.replace('十神<br>','<b>十神</b>')+cols.map(([g,z],i)=>btn('<strong>'+P[i]+'柱</strong><em>'+(i==2?'日主':god(g))+'</em><i style="color:'+color(g)+'">'+g+'</i><i style="color:'+color(hidden(z)[0])+'">'+z+'</i>'+stemRows(z)+'',"ask('"+P[i]+"柱怎麼看？')",'pillar')).reverse().join('')+'</div><div class="row" style="padding:0 15px 12px"><small>藏干第一列為本氣，點柱看詳解</small>'+(!sample?btn('清除命盤','clearAll()','soft') :'')+'</div>'+strengthPanel()+'</section>'}
function natalCycles(birth){
 const end=birth+110
 const years=Array.from({length:111},(_,k)=>birth+k)
 const runs=yun.getDaYun(13).slice(1).map(d=>({first:d.getStartYear()+(start.getMonth()>6?1:0),gz:d.getGanZhi()})).filter(d=>d.first<=end)
 const first=runs.find(d=>d.gz===cycle)?.first??birth
 const stop=runs.find(d=>d.first>first)?.first??end+1
 const tile=(y,gz,active)=>`<button type="button" aria-pressed="${active}" class="${active?'selected':''}" onclick="change(${y})">${y}<b>${gz}</b></button>`
 return `<section class="pad natalCycles">
 <div class="row"><h2>大運流年</h2><select aria-label="流年" onchange="change(+this.value)">${years.map(y=>`<option ${year===y?'selected':''}>${y}</option>`).join('')}</select></div>
 <small>${start.toYmd()} 起運 · ${yun.isForward()?'順行':'逆行'} · 按年中取運</small>
 <h3>大運 · ${cycle||'起運前'}</h3>
 <div class="track" aria-label="選擇大運">${runs[0]?.first>birth?tile(birth,'運前',!cycle):''}${runs.map(d=>tile(d.first,d.gz,d.gz===cycle)).join('')}</div>
 <h3>流年 · ${year} ${annual()}</h3>
 <div class="track" aria-label="選擇流年">${years.filter(y=>y>=first&&y<stop).map(y=>tile(y,yearPillar(y),year===y)).join('')}</div>
 <div class="row">${btn('看這一年的解讀','go(1)','primary')}${btn('看本命解讀',"$('natalPortrait').scrollIntoView({block:'start'})",'soft')}</div>
 </section>`
}
function cycles(){let birth=+date.slice(0,4);if(page===0)return natalCycles(birth);return '<section class="pad cycles"><div class="row"><h2>大運流年</h2><select aria-label="流年" onchange="change(+this.value)">'+Array.from({length:111},(_,i)=>'<option '+(birth+i==year?'selected':'')+'>'+(birth+i)+'</option>').join('')+'</select></div><div class="track" id="track" style="position:relative">'+yun.getDaYun(13).slice(1).filter(d=>d.getStartYear()<=birth+110).map(d=>btn(d.getStartYear()+'<b>'+d.getGanZhi()+'</b>','change('+Math.min(birth+110,d.getStartYear()+(start.getMonth()>6?1:0))+')',d.getGanZhi()==cycle?'selected':'')).join('')+'</div><div class="row"><b>'+(cycle?cycle+'大運':'起運前')+' · '+year+' '+annual()+'年</b>'+btn('解讀這一年',"ask('"+year+" 年流年怎麼看？')",'soft')+'</div><small>'+start.toYmd()+' 起運 · '+(yun.isForward()?'順行':'逆行')+' · 按年中取運</small>'+(page==1?'<p>'+reading()+'</p>':'')+coursePanel()+'</section>'}
function change(y){
 const expand=page===1&&$('timeProof')?.open
 year=y;render(page)
 if(expand&&$('timeProof'))$('timeProof').open=true
}
const aiThreads=new WeakMap(),aiDetails=new WeakMap()
function aiBar(){
 const el=$('dialogSwitch')
 if(!el||!el.isConnected)return
 const state=aiThreads.get(historyList)
 el.innerHTML='<button type="button" class="soft" aria-pressed="'+!!state+'" onclick="toggleDialog()">'+(state?'AI 對話已開啟 · 關閉':'開啟 AI 對話')+'</button> <small role="status">'+(state?.pending?'Buddy 正在回覆…':state?'OpenAI · 每日最多 20 次':'僅使用內建推論')+'</small>'
}
async function checkDialog(){
 const el=$('dialogSwitch')
 if(!el?.isConnected)return
 try{
  const res=await fetch('/api/dialog',{cache:'no-store'})
  if(el!==$('dialogSwitch')||res.status===403)return
  if(res.ok&&(await res.json()).ready)aiBar()
  else el.textContent='AI 目前無法啟用，使用內建推論。'
 }catch{}
}
function toggleDialog(){
 const state=aiThreads.get(historyList)
 if(state){state.pending?.abort();aiThreads.delete(historyList);aiBar();return}
 show('<h3>開啟這次的 AI 對話？</h3><p>每次提問會把問題、選定年份、Buddy 判讀摘要及開啟後最近四輪對話傳給 OpenAI，會使用你的 API 額度。請避免輸入可辨識個人的資訊。</p><p>不會自動附上整份事件簿或個人自述。每日最多 20 次，台灣時間午夜重計。可隨時關閉，清畫面或換盤後需重新開啟。</p>'+btn('同意並開啟','enableDialog()','primary')+btn('取消',"$('modal').close()",'soft'))
}
function enableDialog(){
 aiThreads.set(historyList,{past:[]})
 $('modal').close();aiBar()
}
async function aiReply(q,a,state){
 const list=historyList,entry=[q,'正在整理回覆…'],stamp=year,record=recording,sessionId=thread
 const ctrl=new AbortController()
 state.pending=ctrl;list.push(entry);messages();aiBar();buddyEnd()
 const mask=s=>{
  for(const name of [linked?.name,caseName])if(name&&name.length>1)s=s.split(name).join('當事人')
  return s.replace(/[\w.+-]+@[\w.-]+|\d{4}[-/]\d\d?[-/]\d\d?|09\d{8}/g,'〔略〕')
 }
 const timer=setTimeout(()=>ctrl.abort(),28000)
 let reply='',reason=''
 try{
  const res=await fetch('/api/dialog',{method:'POST',headers:{'Content-Type':'application/json','X-Buddy':'dialog'},signal:ctrl.signal,
   body:JSON.stringify({question:mask(q).slice(0,300),basis:mask(a).slice(0,2400),year:stamp,previous:state.past})})
  const data=await res.json()
  if(res.ok&&typeof data.reply==='string')reply=data.reply
  reason=data.reason
 }catch{}finally{clearTimeout(timer);state.pending=null}
 if(aiThreads.get(list)!==state)reply=''
 entry[1]=reply||a
 if(reply){
  state.past.push([mask(q).slice(0,300),mask(reply).slice(0,500)])
  state.past=state.past.slice(-4)
  aiDetails.set(entry,{basis:a})
 }else aiDetails.set(entry,{note:({limit:'今日已達 20 次',auth:'API 驗證失敗',quota:'API 額度或速率受限'})[reason]||'AI 未回覆'})
 if(list!==historyList)return
 if(record&&recording&&thread===sessionId&&year===stamp)track(q,entry[1])
 if(page===0||page===1){messages();aiBar();buddyEnd()}
}
function dialogText(entry){
 const data=aiDetails.get(entry)
 if(data?.basis)return '<small>AI 對話 · OpenAI</small><br>'+esc(entry[1])+'<details><summary>查看 Buddy 原始判讀</summary>'+chatResponse(entry[0],data.basis)+'</details>'
 return (data?'<small>'+data.note+'，顯示內建回答。</small><br>':'')+chatResponse(...entry)
}
function chat(){
 return '<aside id="buddyChat" class="'+(wideBuddy?'wideBuddy':'')+'"><div class="buddyHead"><div class="row"><div class="avatar">'+icon+'</div><div style="flex:1;margin-left:5px"><h2>問問 Buddy</h2><small>依目前命盤回答</small></div>'+'<button class="soft" id="buddyToggle" aria-expanded="'+wideBuddy+'" onclick="buddyToggle()">'+(wideBuddy?'縮回':'全螢幕')+'</button>'+btn('清畫面','clearBuddy()','meta')+'</div><div id="dialogSwitch"></div><div id="journalBar">'+journalBar()+'</div></div>'+
 '<div class="messages" id="msgs" role="log" aria-label="與 Buddy 的對話" aria-live="polite"></div>'+
 '<div class="buddyFoot"><div id="buddyChoices" class="chips"></div><form onsubmit="event.preventDefault();ask(this.elements[0].value)"><textarea rows="1" id="q" aria-label="命盤問題" placeholder="和 Buddy 聊聊…" oninput="buddySize(this)" onkeydown="buddyKey(event)" maxlength="250"></textarea><button class="primary" aria-label="送出">↑</button></form>'+
 '<div class="memoTools">'+btn('＋ 記自述或事件','A.chatOpen()','soft')+btn('我的紀錄',"A.chatOpen('list','')",'soft')+btn('更多提問',"$('moreTalk').open=!$('moreTalk').open",'soft')+'</div>'+
 '<details id="moreTalk" class="studyAsk"><summary>話題與學習參照</summary>'+guideButtons('chatGuide')+'<div class="chips">'+[...(linked&&!sample?['人生事件解讀']:[]),'我的個性','十神互動','原生家庭','適合什麼工作','六親關係','這一年的重點','地支藏干','身強身弱？','月干得時嗎？','七殺有透干嗎？','五面向初判','六親時運','干支影響程度','食神制殺'].map(q=>btn(q,"ask('"+q+"')")).join('')+'</div></details></div></aside>'
}
function chatResponse(q,a){
 const answers=a.split('\n').filter(x=>/^(六親|事業|健康|人緣|財富)｜/.test(x))
 if(!answers.length||!a.includes('依據：'))return esc(a)
 const topics=new Map()
 for(const line of answers){
  const [name,body]=line.split('｜')
  const plain=body.split('。').filter(x=>x&&!/食傷|財星|財與|比劫|印星|印梟|官殺|食神|傷官|透干|日支|月支|年支|時支|原局|十神|七殺|日主|藏干|偏財|正財|合局|沖合|偏印|正印/.test(x)).join('。')
  if(plain)topics.set(name,plain+'。')
 }
 if(!topics.size)return esc(a)
 return esc([...topics].map(([k,v])=>k+' · '+v).join('\n'))+'<br><small>傳統命理研習，不能預測疾病或收益。</small><details><summary>查看完整回答與推論</summary>'+esc(a)+'</details>'
}
// Conversation state belongs to this in-memory transcript, never to another chart.
let wideBuddy=false
const threadsByHistory=new WeakMap()
const conversationLenses={
 work:['工作',1,'你比較在意工作內容、決定權，還是能留給自己的時間？','想像主管請你接新案。可以挑人、排時程，和只能負責交付，雖然職稱相同，感受會很不同。','把最近一項任務分成「我負責的」和「我能決定的」，看看哪一項落差最大。'],
 love:['感情',0,'你想談的是認識新的人，還是和現在的伴侶如何相處？','例如一方換了工作，兩人見面的頻率變少了。這時先談時間怎麼安排，比猜測對方的心意更有用。','想一件希望對方理解的日常小事，用「我希望我們可以…」開頭試試。'],
 family:['家人',0,'你想到的是哪位家人？最近你們之間發生了什麼？','例如父母需要陪伴，一個人負責聯絡，另一個人實際到場。兩種支持都重要，但負擔不同。','分開寫下你主動想做的事，以及家人期待你做的事。'],
 health:['生活與休息',2,'你想回顧的是作息變化、工作負荷，還是照顧安排？','例如換了工作地點後，通勤多出一小時，可以回想原本用這段時間做的事。','可以先對照最近一週的作息。健康問題要由醫療專業人員評估。'],
 people:['人際',3,'你想到的是同事合作，還是朋友相處？','例如開會時你直接指出漏洞，別人卻以為你在否定他的努力。這時可以先確認彼此想解決的問題。','下次討論前，先問對方要一起想辦法，還是希望你先聽他說完。'],
 money:['財務',4,'你想了解的是收入、支出，還是和別人一起管理的資源？','例如專案規模變大，經手預算也增加，個人實際收入卻可能沒變。','把能自己支配的收入和替他人管理的預算分開核對。命盤不能預測收益。'],
 self:['個性',null,'你在熟人面前和在工作場合，哪一面比較像這段描述？','例如平常喜歡安靜，遇到熟悉的難題卻願意帶頭。喜歡哪種相處方式，和能不能帶隊，可以分開看。','回想一件做得好卻很耗力的事，再想一件做完會有精神的事。哪一件更像你？']
}
function chatTopic(q){
 return /感情|婚姻|戀愛|結婚|伴侶|老公|老婆|夫妻|對象|桃花運/.test(q)?'love':
 /家人|爸爸|媽媽|父親|母親|父母|原生家庭|子女|孩子|六親/.test(q)?'family':
 /健康|作息|睡眠|身體/.test(q)?'health':
 /薪水|財富|財運|財務|收入|支出|投資|賺錢/.test(q)?'money':
 /人際|人緣|朋友|同事相處/.test(q)?'people':
 /工作|職場|職涯|職業|事業|轉職|換職|轉調|升遷|退休|創業|主管|帶隊|工時|決定權|授權|換跑道/.test(q)?'work':
 /個性|性格|特質|內向|外向|我是怎樣/.test(q)?'self':''
}
function newTalk(){
 const ctx={topic:'',seed:'',turn:0,choices:[],awaiting:false}
 threadsByHistory.set(historyList,ctx)
 return ctx
}
function talkContext(){
 const known=threadsByHistory.get(historyList)
 if(known)return known
 const c=newTalk()
 for(const [q] of historyList.slice(-8)){
  const topic=chatTopic(q)
  if(topic){c.topic=topic;c.seed=q}
 }
 return c
}
function turnYear(q){
 const abs=q.match(/(?:19|20|21|22)\d\d/)?.[0]
 if(abs)return +abs
 const now=new Date(Date.now()+28800000).getUTCFullYear()
 if(/明年|今年|去年|後年|前年/.test(q))return now+(/明年/.test(q)?1:/去年/.test(q)?-1:/後年/.test(q)?2:/前年/.test(q)?-2:0)
 if(/下一年|隔年|再過一年/.test(q))return year+1
 if(/上一年|前一年/.test(q))return year-1
}
function relationshipTurn(a,key){
 const partner=key==='love',place=partner?'D':'YM'
 const hits=a.links.filter(l=>l.layer===2&&l.pos.some(p=>place.includes(p)))
 const clash=hits.some(l=>l.type==='CLASH')
 const proof=(partner?'日支'+cols[2][1]+'看伴侶相處':'年支'+cols[0][1]+'、月支'+cols[1][1]+'看家庭背景')+'，'+(hits.length?hits.slice(0,2).map(l=>l.label+'（'+l.parts+'）').join('、'):'這一年沒有直接牽動這些位置的新組合')
 const text=partner?(clash?'可以先聊聊作息和相處時間是否有變化。單靠一個沖看不出關係會不會結束。':hits.length?'可以從兩個人如何安排共同生活、各自需要多少空間談起。':'這張盤沒給出足夠線索判斷感情進展。可以把你期待的關係和現在的互動放在一起看。'):(clash?'先回想居住安排、照顧責任或與家人的聯絡是否改變。':'可以先釐清家人對你的期待，和你能提供的時間是否一致。')
 return {proof,text}
}
function reflectReply(q,c){
 const lead=c.topic==='work'?'工作上，':''
 const quote='「'+q.slice(0,68)+(q.length>68?'…':'')+'」'
 c.observation=q
 if(/不是|不對|不太像|不像|說錯|不準|不符合|其實沒有|沒有變/.test(q)){
  c.revised=true
  return '那我先收回剛才不符合的推測。你說的是'+quote+'。\n'+(c.topic==='work'?'如果把職稱和實際負責的事分開，哪個部分一直沒變？':'有沒有一個情境，最能說明你實際會怎麼做？')
 }
 if(/找出問題|動手做|解開|解決問題/.test(q))return '你提到'+quote+'。可以把最近一次解題分成兩步，先找到卡點，再讓做法真的行得通。你最享受哪一步？'
 if(/陌生人|應酬|一直.*回應/.test(q))return '那下次可以試著把連續的會議分開，留一段不用回訊息的時間。你喜歡一對一深聊，還是先寫下想法再討論？'
 if(/工作內容|內容比較/.test(q))return '那先不看頭銜。回想最近做過的案子，哪個環節你會主動接手？找出問題、動手做出成果，還是把不同的人組織起來？'
 if(/轉職|換工作|換跑道|退休|離職/.test(q))return '假如可以保留你喜歡的工作內容，只換主管或調整工時，你還會想離開嗎？這能幫你分辨，想換的是環境還是方向。'
 if(/人選|組織起來|帶團隊|帶人|帶隊/.test(q))return '你提到'+quote+'。帶團隊也有兩種很不同的滿足感，一種是把難題解開，另一種是看到別人能獨當一面。你更享受哪一種？'
 if(/獨當一面|培養人|教會|帶新人/.test(q))return '可以把「帶人」拆成一個短期嘗試。挑一件你很熟的任務，讓同伴主導，你只在兩個關鍵點給回饋。你想試哪件事？'
 if(/伴侶|另一半|相處|認識新的人/.test(q)&&c.topic==='love')return /認識新的人/.test(q)?'你比較希望透過共同興趣慢慢熟悉，還是由朋友介紹？':'彼此最近一次聊得很好的時候，你們在做什麼？從那個時刻，比較容易看出你重視的相處方式。'
 if(/內向|獨處|不喜.*社交|安靜/.test(q))return '你說'+quote+'。喜歡獨處和需要時能站出來，可以同時存在。你覺得最耗力的是跟陌生人聊天、長時間應酬，還是一直需要回應別人？'
 if(/時間|兩三天|幾天|工時|彈性|兼職|生活品質|自由|少一點/.test(q))return '聽起來你更在意時間怎麼用。假設待遇不變，一份工作可以自己排時間，另一份每週固定少上一天，你比較想要哪一個？'
 if(/自己排|自己安排|自己決定|授權|決策|權限|決定權|自主/.test(q))return '你在意的是能自己做主。可以先問對方：「哪些決定我能直接做，哪些一定要先請示？」你目前最想自己決定的是時程、人選，還是工作方向？'
 if(/少上一天|固定少|少工作/.test(q))return '那就先把「固定保留一天」當成條件。那一天你想完全不接工作訊息，還是能接受事先約好的短會議？'
 if(/轉調|調回|外派|換部門|調任/.test(q))return '你提到'+quote+'。這裡值得分清楚的是，變動發生在組織內部，還是換了雇主？工作地點也跟著變了嗎？'
 if(/累|焦慮|難過|煩|擔心|辛苦|害怕|壓力大|委屈/.test(q))return '聽起來這件事讓你很不好受。你想先說說發生了什麼，還是一起想想眼前有哪件事可以少扛一點？'
 if(/^(好|對|是|嗯|沒錯|有|可以|差不多|是的)[。！!]*$/.test(q))return '那就拿最近一次經驗來看。'+(c.topic==='work'?'當時是你自己想接下來，還是有人希望你接手？':'當時發生了什麼，你做了哪個選擇？')
 if(/^(沒有|不|否|不是這樣|不太對)[。！!]*$/.test(q))return '那先把這個方向放下。你比較希望我理解哪一點？'
 return '你提到'+quote+'。'+lead+(c.turn%2?'如果只改變一件事，你最希望先改哪裡？':'這是一直以來的情況，還是最近才開始的？')
}
function converse(raw){
 const q=raw.normalize('NFKC').replaceAll('杀','殺').replaceAll('刹','殺').replaceAll('克','尅').replaceAll('七煞','七殺')
 const c=talkContext(),prior=c.topic,topic=chatTopic(q),yr=turnYear(q)
 const why=/為什麼|為何|怎麼看出|怎麼判|怎麼說|依據|理由|怎麼知道|哪裡看出/.test(q)
 const example=/舉例|例子|白話|聽不懂|看不懂|簡單說|說人話|再說明/.test(q)
 const act=/怎麼做|怎麼辦|下一步|建議呢|怎麼驗證|怎麼調整|怎麼改善/.test(q)
 const tech=/十二宮|十神|身強|身弱|旺衰|月令|藏干|透干|七殺|食神|正官|正印|比肩|劫財|正財|偏財|偏印|傷官|日主|[年月日時]柱|六沖|三合|沖|刑害|合化|影響程度|制殺|格局|得時|星運|天干|地支/.test(q)
 const prev=c.seed
 if(!topic&&prior&&/換個說法|意思是|你是說|再解釋|說簡單|什麼意思/.test(q)&&!tech&&!yr)return converse('舉個例子')
 if(!topic&&prior&&/和去年|跟去年|比去年|跟上一年|和前一年/.test(q)&&!tech){
  const [name,index]=conversationLenses[prior]
  if(index!==null&&year>+date.slice(0,4)){
   const target=year
   const read=()=>['love','family'].includes(prior)?relationshipTurn(myReading(),prior).text:lifeRead(5)[index].text
   const current=read()
   let other
   try{year=target-1;cycle=luckAt(year);other=read()}finally{year=target;cycle=luckAt(year)}
   c.choices=['為什麼這樣看？','我可以怎麼做？'];c.awaiting=true;c.timed=true
   return '接著比較'+name+'。\n'+(target-1)+' 年　'+other+'\n'+target+' 年　'+(current===other?'兩年的提示相近。可以回想同樣的情境下，你做的選擇有沒有變化？':current)
  }
 }
 const wrap=(body,choices=[],awaiting=false)=>{c.choices=choices;c.awaiting=awaiting;c.turn++;return body}
 const next=['為什麼這樣看？','舉個例子','我可以怎麼做？']
 if(/^(你好|哈囉|嗨|hi|hello|在嗎|早安|晚安|嗨buddy)[!！嗎?？。 ]*$/i.test(q))return wrap('嗨！今天想從最近發生的事聊起，還是先看看自己的命盤？',['我的個性','工作方向','這一年的重點'],true)
 if(/^(謝謝|感謝|懂了|知道了|謝啦|先這樣)/.test(q))return wrap('不客氣。'+(prior?'下次想接著聊，可以從'+(conversationLenses[prior]?.[0]||'剛才的問題')+'繼續。':'想聊的時候再來就好。'),['換個話題','我的個性'])
 if(/換個話題|重新開始|換話題/.test(q)){newTalk();return '好，先把剛才的話題放下。這次想談什麼？'}
 if(yr!==undefined&&(yr<+date.slice(0,4)||yr>+date.slice(0,4)+110))return wrap('這張盤可以查 '+date.slice(0,4)+' 到 '+(+date.slice(0,4)+110)+' 年。你想看哪一年？',[],true)
 if(/剛才.*(說了|提到)|我說過什麼|還記得嗎/.test(q))return wrap(c.observation?'剛才你說「'+c.observation+'」。你想接著談這件事嗎？':'這段對話還沒有你補充的經驗。你願意說說看嗎？',[],true)
 if(/並非|不是|不對|說錯|不太像|不準|不符合|其實沒有|沒有變/.test(q)&&!/[?？嗎]|有沒有|為什麼|如何/.test(q)&&!tech&&historyList.length)return wrap(reflectReply(q,c),['怎麼驗證？','換個話題'],true)
 if(!tech&&!topic&&!yr&&!c.technical&&c.timed&&!prior&&(why||example||act)){
  const f=myReading().facts.find(t=>t.id==='Ag')
  return wrap(year+' 年是'+annual()+'年，年干'+f.g+'對你的日主'+dm+'來說是'+f.god+'。'+KB.attributes.gods[f.god].text+'\n想把這一點放到哪個生活情境中看？',['工作','感情','財務'])
 }
 if(/火人|水人|木人|土人|金人/.test(q)&&/個性|性格|特質/.test(q))return wrap(answer(q),['我的個性','適合什麼工作'])
 if(!tech&&!topic&&/為什麼|為何|白話|例子|依據/.test(q)&&!prev&&!prior&&!c.timed)return wrap('你指的是命盤上的哪一句？貼出那一段，或選個方向，我再接著說。',['我的個性','適合什麼工作','這一年的重點'])
 if(tech||(!topic&&prev&&c.technical&&(why||example||act||/然後|繼續|再說/.test(q)))){
  const seed=tech?q:prev
  c.seed=seed;c.technical=true
  if(tech){c.topic=topic;c.timed=!!yr}
  const g=T.find(t=>seed.includes(t))
  if(!tech&&g){
   const a=myReading(),star=a.engine.passes[0].gods.find(t=>t.god===g)
   const pair=a.persona.tenStudy.find(t=>t.name.includes(g)&&t.category==='課堂案例')
   if(why)return wrap(star.positions.length?'我先找'+dm+'日主對應的'+g+'，也就是'+star.g+'。本命出現在'+star.positions.map(x=>x.name).join('、')+'。再看月支'+star.anchor.z+'，十二星運是'+star.anchor.stage+'，所以先讀成「'+star.verdict+'」。'+(star.problems.join('。')||''):'本命四柱沒有直接見到'+g+'。要不要換成看大運或流年？',['用白話說','換個話題'])
   if(act||example)return wrap((pair?.text||TenStudy.traits[g].plus+'。'+TenStudy.traits[g].risk+'。')+'\n'+(pair?.question||'你想到哪一次實際經驗？'),['為什麼這樣看？'],true)
  }
  const result=answer(tech?q:seed+' 白話舉例')
  if(!tech&&result===historyList.at(-1)?.[1])return wrap('你想釐清的是「'+seed+'」的哪個字，還是它跟某件事情的關係？',[],true)
  return wrap(result,next)
 }
 if(/^(那|換成)?(上一年|下一年|前年|去年|今年|明年|後年|隔年|[0-9]{4}年?)(呢|如何|怎麼樣)?[?？]?$/.test(q)&&c.technical&&prev&&/七殺|流年|沖|三合/.test(prev)){
  const seed=prev.replace(/\d{4}年?|今年|去年|明年|後年|前年/g,'')
  return wrap(answer(yr+' 年流年 '+seed),next,true)
 }
 const replyLike=c.awaiting&&!yr&&!why&&!example&&!act&&!/大運|流年|這一年|[?？嗎呢]|怎樣|如何|能否|適合|請問|想問|怎麼|是不是|想知道|^那/.test(q)
 if(replyLike&&(!topic||topic===prior||/我其實|我喜歡|我希望/.test(q))&&!/我的個性|原生家庭|工作方向|換工作|換跑道|退休|離職|轉職/.test(q))return wrap(reflectReply(q,c),['我可以怎麼做？','換個話題'],true)
 if(topic&&topic!==prior){c.observation='';c.revised=false}
 if(topic){c.topic=topic;c.technical=false;c.seed=q}
 const key=topic||c.topic,lens=conversationLenses[key]
 const time=!!yr||/流年|大運|這一年|那一年/.test(q)
 if(yr&&yr!==year)change(yr)
 if(lens&&(topic||time||why||example||act||/然後|繼續|再說|那呢|詳細一點|還有呢|多說/.test(q))){
  const [name,index,prompt,story,step]=lens
  const a=myReading(),p=a.persona
  const annualItem=()=>['love','family'].includes(key)?relationshipTurn(a,key):lifeRead(5)[index]
  if((why||example||act)&&topic&&topic!==prior)c.timed=time
  if(why||example||act||/然後|繼續|再說|還有呢|多說/.test(q)){
   if(example)return wrap(story+'\n這個例子跟你遇到的狀況，哪裡一樣、哪裡不同？',[next[0],next[2]],true)
   if(why){
    if(c.timed&&index!==null){const item=annualItem();return wrap(year+' 年的'+name+'，我看的是「'+item.proof+'」。\n'+item.text+'這是核對方向，不能單憑它認定一件事會發生。',[next[1],next[2]])}
    if(key==='work'&&p.occupation.hits.length){
     const h=jobHighlights(p).find(v=>v.kind!=='產業')||jobHighlights(p)[0]
     if(h)return wrap('我剛才參考的是「'+h.name+'」。'+h.why.join('、')+'。這是用來找工作方向的線索，還要看實際經驗。'+h.question,[next[1],next[2]],true)
    }
    const part=p.sections[{work:2,self:0,family:1,love:3}[key]??3]
    return wrap((index!==null&&!['work','love','family'].includes(key)?lifeRead(3)[index].proof:part.why+'\n'+part.evidence.slice(0,2).map(t=>t.label+' · '+t.trait).join('\n'))+'\n哪一段和你的經驗對得上？',[next[1],next[2]],true)
   }
   return wrap((c.observation?'就你剛提到的「'+c.observation.slice(0,55)+'」，':'')+step+'\n'+prompt,['舉個例子','換個話題'],true)
  }
  c.timed=time||!!(c.timed&&(/^那/.test(q)||['工作','感情','財務'].includes(q)))
  if(c.timed&&index!==null){
   const item=annualItem()
   return wrap(year+' 年談'+name+'，'+item.text+'\n'+prompt,['為什麼這樣看？','那下一年呢？','舉個例子'],true)
  }
  if(key==='work'){
   if(/離職|換工作|轉職|退休|換跑道/.test(q))return wrap(reflectReply(q,c),['工作內容','自己的時間','決定權'],true)
   const main=jobHighlights(p)
   const role=main.find(v=>v.kind!=='產業')||main[0]
   return wrap((/離職|換工作|轉職|退休|換跑道/.test(q)?'先把「不想繼續現在的方式」和「想離開這個領域」分開。':'')+(role?.text||p.sections[2].text)+'\n'+prompt,['工作內容','決定權','自己的時間'],true)
  }
  const lead=key==='self'?(p.character.texts[0]||p.sections[0].text):key==='love'?p.sections[3].text:key==='family'?p.sections[1].text:lifeRead(3)[index].text
  return wrap(lead+'\n'+prompt,next,true)
 }
 if(time){c.timed=true;c.seed=q;c.technical=false;return wrap(answer(/大運|十年/.test(q)?q:year+' 年流年')+'\n你想先看工作、感情，還是財務？',['工作','感情','財務'])}
 if(!topic&&!time&&prior&&!tech&&/^[嗯好是對沒可行想]/.test(q)&&historyList.length)return wrap(reflectReply(q,c),next,true)
 const result=answer(q)
 if(!result.startsWith('這個問題還沒有')){c.seed=q;c.technical=true;c.topic='';return wrap(result,next)}
 if(prior&&historyList.length)return wrap('你說的「'+q.slice(0,45)+'」和剛才的'+conversationLenses[prior][0]+'有關嗎？你可以說一件最近發生的事，我們一起對照。',['換個話題'],true)
 return wrap('我還不確定你想從哪裡談「'+q.slice(0,45)+'」。是想整理一件實際經歷，還是想知道命盤怎麼看？',['我的個性','工作方向','這一年的重點'],true)
}
function buddySize(t){
 t.style.height='auto'
 t.style.height=Math.min(155,Math.max(38,t.scrollHeight))+'px'
}
function clearBuddy(){
 aiThreads.get(historyList)?.pending?.abort();historyList=[];last='';messages();checkDialog()
}
function buddyToggle(){
 wideBuddy=!wideBuddy
 const panel=$('buddyChat')
 panel.classList.toggle('wideBuddy',wideBuddy)
 $('buddyToggle').textContent=wideBuddy?'縮回':'全螢幕'
 $('buddyToggle').setAttribute('aria-expanded',String(wideBuddy))
 buddyEnd()
 if(!wideBuddy)$('q').scrollIntoView({block:'center'})
}
function buddyEnd(){
 const m=$('msgs'),node=m?.lastElementChild
 if(!node)return
 if(wideBuddy){
  m.scrollTop=m.scrollHeight
  if(node.offsetHeight>m.clientHeight)m.scrollTop-=node.offsetHeight-m.clientHeight+10
 }else{
  const box=node.getBoundingClientRect?.()
  if(box){
   const footer=$('buddyChat').querySelector('.buddyFoot')?.offsetHeight||150
   const height=window.visualViewport?.height||innerHeight
   const delta=box.height>height-footer-45?box.top-20:box.bottom+footer+18-height
   if(delta>0||box.top<0)window.scrollBy?.({top:delta,behavior:'smooth'})
  }
 }
}
function messages(){
 const m=$('msgs'),ctx=talkContext()
 const greeting=page===1?'想回顧哪一年？也可以接著問「那隔年呢？」':'最近有什麼事讓你想來看命盤？可以直接說說，也可以從下面選個話題。'
 m.innerHTML='<div class="bubble">'+greeting+'</div>'+historyList.map(([q,a],i)=>'<div class="bubble me">'+esc(q)+'</div><div class="bubble">'+dialogText(historyList[i])+(i===historyList.length-1&&linked&&!sample?btn('把這句話存為自述或事件','A.chatOpen(\'list\',historyList.at(-1)[0])'):'')+'</div>').join('')
 const el=$('buddyChoices')
 if(el)el.innerHTML=(historyList.length?ctx.choices:['我的個性','適合什麼工作','這一年的重點','十神互動']).map(t=>btn(t,"ask('"+t+"')")).join('')
 if(wideBuddy&&m.lastElementChild)m.scrollTop=m.scrollHeight
}
function ask(q){
 const ai=aiThreads.get(historyList)
 if(ai?.pending)return
 q=q.trim()
 if(!q)return
 const c=talkContext()
 const explicit=/^(請|麻煩|幫我|替我|我要|我想)?(幫我)?(記下|記錄|紀錄|記住|登錄|新增|更新|更正|修改|補充|儲存|驗證|自述|事件|個人自述|我的紀錄|查看|persona)|^(我的)?(個人自述|自述紀錄|個人紀錄|人格紀錄)$/i.test(q)
 if(typeof A!=='undefined'){
  if(explicit||!c.awaiting||/\d{4}年.*(轉調|結婚|畢業|升遷|手術)/.test(q)){
   const memo=A.chatIntent(q)
   if(memo)return memo
  }
  if(linked&&!sample&&A.reviewPrompt(q))return
 }
 if($('moreTalk'))$('moreTalk').open=false
 const a=converse(q)
 last=q;if(!ai){historyList.push([q,a]);track(q,a)}
 const t=$('q');t.value='';if(t.style)buddySize(t)
 if(ai)return aiReply(q,a,ai)
 messages()
 if(t.focus&&innerWidth>800)t.focus({preventScroll:true})
 buddyEnd()
}
function buddyKey(e){
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229&&innerWidth>800){e.preventDefault();ask(e.target.value)}
}
function buddyViewport(){
 const v=window.visualViewport,el=$('buddyChat')
 if(!v||!el?.style)return
 el.style.setProperty('--buddyH',v.height+'px')
 el.style.setProperty('--buddyY',v.offsetTop+'px')
}
globalThis.window?.visualViewport?.addEventListener('resize',buddyViewport)
globalThis.window?.visualViewport?.addEventListener('scroll',buddyViewport)
globalThis.document?.addEventListener?.('keydown',e=>{
 if(e.key==='Escape'&&wideBuddy&&!$('modal').open)buddyToggle()
})

function locate(g){let a=[];cols.forEach(([x,z],i)=>{if(x==g&&i!=2)a.push(P[i]+'干');if(hidden(z).includes(g))a.push(P[i]+'支'+z+'藏'+g)});return a.join('、')||'原局未見'}
function explain(g){return dm+wx(dm)+'見'+g+wx(g)+'，'+rel[idx(g)>>1]+'、陰陽'+(idx(g)%2?'相異':'相同')+'，所以是'+god(g)+'。'+g+'的位置為'+locate(g)+'。可觀察「'+focus[idx(g)]+'」。'}
function interactions(z,items=cols){let a=[];items.forEach(([,x],i)=>{for(let [type,s] of [['沖',KB.rules.CLASH[1]],['六合',KB.rules.BIND[1]],['害',KB.rules.HARM[1]]])if(s.includes(z+x)||s.includes(x+z))a.push(z+'與'+(P[i]?P[i]+'支':'運支')+x+type+(P[i]?'（'+field[i]+'）':''));if(z==x)a.push(z+'與'+(P[i]?P[i]+'支':'運支')+'同支')});return a.join('、')||'未見同支、六沖、六合或六害'}
function reading(){let [g,z]=annual();return (cycle?cycle+'大運，運干為'+god(cycle[0])+'，運支'+branchText(cycle[1])+'。'+interactions(cycle[1])+'。':'尚未起運。')+'\n'+year+' 年立春後為'+annual()+'，'+g+'為'+god(g)+'，流年地支'+branchText(z)+'。'+interactions(z,cycle?[...cols,cycle]:cols)+'。\n今年可核對「'+focus[idx(g)]+'」。沖是變動的線索，合還要分合絆與合化。不能據此斷定事件。\n參照第 4、7、9 堂。'}
const pairs=KB.pairs
function pairText(i){let [name,a,b,r,h]=pairs[i],x=stem(T[a]),y=stem(T[b]);return name+'｜'+x+wx(x)+'（'+T[a]+'）'+r+y+wx(y)+'（'+T[b]+'）。\n'+x+'在本盤的線索為'+locate(x)+'。'+y+'則是'+locate(y)+'。\n'+h+'兩字的生尅方向不代表原局已成格。'}
function family(q){return [['父親',[4],1,/父親|爸爸/],['母親',sex?[9]:[9,8],1,/母親|媽媽/],['伴侶',sex?[5,4]:[7,6],2,/婚|夫妻|配偶|伴侶|先生|太太|感情/],['子女',sex?[7,6]:[2,3],3,/孩子|子女/],['手足',[0,1],1,/手足|兄弟|姊妹/]].filter(x=>!(/父親|爸爸|母親|媽媽|婚|夫妻|配偶|伴侶|先生|太太|感情|孩子|子女/.test(q))||x[3].test(q)).map(([s,a,i])=>s+'看'+P[i]+'柱'+cols[i]+'，傳統取象參照'+a.map(j=>T[j]+stem(T[j])+'（'+locate(stem(T[j]))+'）').join('、')+'。').join('\n')+'\n星與宮要分開看。未見某星不能推斷這段關係不存在。實際由誰照顧、誰能調動資源？\n第 1、7、8 堂'}
function answer(q){
 const plain=personAnswer(q)
 if(plain)return plain
 if(/^([0-9]{4}\s*年?\s*流年(怎麼看[？?]?)?|今年的重點|這一年的重點|這十年的重點|大運流年)$/.test(q)){
  const yr=q.startsWith('今年')?new Date().getFullYear():+q.slice(0,4)||year
  if(yr<+date.slice(0,4)||yr>+date.slice(0,4)+110)return '請選命盤可查的年份。'
  if(yr!==year)change(yr)
  const a=myReading()
  return q.includes('十年')?Persona.period(a,1):(q==='大運流年'?Persona.period(a,1)+'\n':'')+year+' 年 · '+Persona.period(a,2)
 }
 if(/影響程度|作用力|力度|增減|蓋頭|截腳|同柱|干支生[剋尅克]|天干.*[剋尅克沖冲生]|四沖|暗合|哪一方較強|誰強誰弱|通關|生[剋尅克]制化/.test(q)){
  const target=q.match(/\d{4}/)?.[0]||(/今年|明年|去年|後年/.test(q)?new Date().getFullYear()+(/明年/.test(q)?1:/去年/.test(q)?-1:/後年/.test(q)?2:0):null)
  if(target&&(+target<+date.slice(0,4)||+target>+date.slice(0,4)+110))return '請選命盤可查的年份。'
  if(target&&year!==+target)change(+target)
  return impactReply(q)
 }
 const extra=query1217(q);if(extra)return extra
 if(/二十五字|25\s*字|２５字|口[訣诀决]/.test(q)&&/十神|比劫|財財|二十五字|25\s*字|２５字/.test(q))return verseReply()

 const askedGods=T.map((name,i)=>q.includes(name)?i:-1).filter(i=>i>=0)
 if(askedGods.length&&/性格|個性|六親|親人|代表誰|母親|父親|兄弟|姊妹|子女|伴侶/.test(q))return askedGods.map(portraitText).join('\n\n')
 if(/兄弟|姊妹|姐妹|手足/.test(q)&&!askedGods.length)return [0,1].map(portraitText).join('\n\n')
 if(/性格|個性|性情/.test(q)&&!askedGods.length)return personalTraits()

 if(/藏[干幹]|藏了?(什麼|哪些|哪幾|甚麼|天干)|藏有/.test(q)&&!/大運|流年|透干|身強|身弱/.test(q)){
  const branch=q.match(/([子丑寅卯辰巳午未申酉戌亥])(?:支|中|裡|的|支的)?藏/)
  const selected=cols.flatMap(([,z],i)=>q.includes(P[i]+'柱')||q.includes(P[i]+'支')||i===1&&q.includes('月令')?[i]:[])
  const lines=branch?[branchText(branch[1])]:(selected.length?selected:[0,1,2,3]).map(i=>P[i]+'支'+branchText(cols[i][1]))
  return '以'+dm+wx(dm)+'為日主，每支第一個藏干為本氣。\n'+lines.join('\n')
 }
 const subject=q.match(/([甲乙丙丁戊己庚辛壬癸])[木火土金水]?(?:生於|生在|生|見|坐|在|逢|對|於)?([子丑寅卯辰巳午未申酉戌亥])/)
 if(subject&&/十二|長生|得時|氣勢|旺衰|旺相/.test(q)&&!/身強|身弱/.test(q))return timing(subject[1],subject[2])+'若以'+subject[2]+'為月支，'+sequence(subject[2])+'。該支藏'+hidden(subject[2])+'。單一位置不能定全局。'
 
 if(/身強|身弱|強弱|旺衰|得時|失時|得令|旺相|休囚|十二宮|十二長生|寄生十二|長生|帝旺|臨官|十二星運|身旺|身衰|日干強|日主強|月柱旺|月干旺|十二宫|寄生|月柱力量|月令力量|日主怎麼看|日主力量|日主旺|日主弱|通根|月干有力|月令怎麼看/.test(q))return strengthText()
 
 let y=q.match(/\d{4}/);if(y||/流年|大運|工作|職涯|今年|明年|去年|後年|換職|轉職/.test(q)){let a=y?+y[0]:/今年|明年|去年|後年/.test(q)?new Date().getFullYear()+(/明年/.test(q)?1:/去年/.test(q)?-1:/後年/.test(q)?2:0):year;if(a<+date.slice(0,4)||a>+date.slice(0,4)+110)return '請選出生年到出生後 110 年之間的年份。';change(a);return reading()+'\n\n'+lifeReply()}
 let i=pairs.findIndex(x=>q.includes(x[0]));if(i>=0)return pairText(i)
 if(/六親|父|母|爸|媽|婚|夫妻|配偶|伴侶|先生|太太|感情|子女|孩子/.test(q))return family(q)
 if(/透|格|月令|提綱/.test(q)){let z=cols[1][1],h=hidden(z),s=stem(T[6]),a=cols.flatMap(([x],i)=>x==s?[P[i]+'干']:[]);return '月令為'+z+'，本氣'+h[0]+'是'+god(h[0])+'。\n'+[...h].map(g=>g+god(g)+'｜'+locate(g)).join('\n')+'\n七殺為'+s+'，'+(a.length?'在'+a.join('、')+'透出':'天干未見')+'。月干見七殺與月令本氣為七殺是兩個問題。定格還要看月令、透干、根氣與制化。\n第 8、9 堂'}
 i=P.findIndex(p=>q.includes(p+'柱')||q.includes(p+'支')||q.includes(p+'干'));if(i>=0){let [g,z]=cols[i];return P[i]+'柱'+cols[i]+'，取象為'+field[i]+'，屬於課堂說的「'+(i<2?'人家':'我家')+'」。\n'+(i==2?'日干是本盤的判讀基準。':explain(g))+'\n'+z+'藏'+[...hidden(z)].map(x=>x+'（'+god(x)+'）').join('、')+'。第一位是本氣。'+(i===1?'月干'+timing(g,z)+'日主'+timing(dm,z):'日主'+dm+'見'+z+'為'+gate(dm,z)+'。')+'\n第 1、6、7 堂'}
 if(/三會|合絆|五合/.test(q))return units[ q.includes('三會')?6:3 ][1];if(/合|沖|冲|地支/.test(q)){let zs=cols.map(x=>x[1]),a=[];zs.forEach((z,i)=>{if(i){let r=interactions(z,cols.slice(0,i));if(!r.startsWith('未見'))a.push(P[i]+'支'+r)}});for(let t of '申子辰水 亥卯未木 寅午戌火 巳酉丑金 寅卯辰木 巳午未火 申酉戌金 亥子丑水'.split(' '))if([...t.slice(0,3)].every(x=>zs.includes(x)))a.push(t.slice(0,3)+('申亥寅巳'.includes(t[0])&&'子卯午酉'.includes(t[1])&&['申子辰','亥卯未','寅午戌','巳酉丑'].includes(t.slice(0,3))?'三合':'三會')+t[3]+'齊支');return (a.join('\n')||'原局未見同支、六合、沖、害或完整三合三會。')+'\n齊支還要看季節與全局力量，不能直接論化。第 4～7 堂'}
 let t=T.find(x=>q.includes(x));if(t)return portraitText(T.indexOf(t))
 if(/十神|生剋|生尅|日主|五行/.test(q))return '日柱'+cols[2]+'的天干'+dm+'是日主，屬'+(G.indexOf(dm)%2?'陰':'陽')+wx(dm)+'。由它出發，先辨生尅，再分陰陽。\n'+rel.map((r,i)=>r+'｜'+(i==2?'財財 · ':'')+T.slice(i*2,i*2+2).map(t=>stem(t)+t).join('、')).join('\n')+'\n每列左邊與日主同陰陽，右邊相異。第 6～8 堂'
 let l=units.find(x=>x[2].split(' ').some(k=>q.includes(k)));return l?l[1]:'這個問題還沒有對應的課堂規則。可以試問「月令藏什麼」、「伴侶看哪一柱」或「2027 年流年」，也可以到主題筆記查找。'
}

const units=[
['四柱與宮位','年、月看祖家及原生家庭，日、時看自己、伴侶與子女。課堂用「人家、我家」區分哪些資源能直接動用。','宮位 我家 人家'],
['陰陽與天干','甲丙戊庚壬為陽，乙丁己辛癸為陰。先把十干兩兩配成木火土金水，再練習辨認同異。','陰陽 天干'],
['五行與取象','木生火、火生土、土生金、金生水、水生木。木尅土、土尅水、水尅火、火尅金、金尅木。先說方向，再用生活案例核對。','取象 相生 相尅'],
['五合與節氣','甲己合土、乙庚合金、丙辛合水、丁壬合木、戊癸合火。先看是否相合，再分有沒有化的條件，或彼此受牽制。','五合 合絆 節氣'],
['長生、帝旺、墓庫','依長生、帝旺、墓庫的順序，水為申子辰，木為亥卯未，火為寅午戌，金為巳酉丑。別把同季三會和三合混在一起。','長生 帝旺 墓庫'],
['藏干與十神','辰藏戊乙癸，先辨本氣，再看其他藏干。課堂口訣「我尅為財財」涵蓋正財、偏財。','藏干 本氣 財財'],
['地支做功','同季三會依春夏秋冬為寅卯辰、巳午未、申酉戌、亥子丑。先找哪些字互動，再問牽動了哪一柱。','做功 三會'],
['十神生尅','比劫生食傷，食傷生財才，財才生官殺，官殺生印梟，印梟生比劫。再看食神能否制殺、印能否制傷官。','比劫 食傷 財才 官殺 印梟'],
['月令與調候','先找月支的本氣與透干，再看根與生助。調候另外問季節的寒暖燥濕，例如冬天的丙火是否得到足夠支持。','調候 旺衰 用神']]
const studyGroups=[
 ['四柱與干支','宮位、陰陽、天干與藏干'],
 ['五行與干支互動','生尅、會合化、刑沖破害'],
 ['十二宮星運與旺衰','臨官、帝旺、絕與七殺'],
 ['十神與六親','比劫、食傷、財才、官殺、印梟']
]
let studyGroup=0,readingSpot=null
function openStudy(i){
 studyGroup=i
 go(3)
}
function studyLink(i,label,anchor=''){
 const jump=anchor?";$('"+anchor+"').scrollIntoView({block:'start'})":''
 return btn(label+' →','openStudy('+i+')'+jump,'soft')
}
function practiceFromNote(id,set,index){
 readingSpot={id,group:studyGroup}
 topic=set;stemMode=0;pick(index)
 window.scrollTo(0,0)
}
function returnToNote(){
 const spot=readingSpot
 if(!spot)return
 openStudy(spot.group)
 $(spot.id)?.scrollIntoView({block:'start'})
}
function impactGuide(){
 return `<div class="impactNotes">
 <b>先分清楚兩種力度</b>
 <p>同柱看天干與坐支本氣。以壬申為例，申的本氣庚金生壬水。依書中單柱估法，壬約增三成，申約減三成。若申又被寅沖，還要另看月令、根與透干，不能直接從三成扣分。</p>
 <p>跨柱看作用條件。書中以三會、三合、六合與半合比較力量，並考慮是否貼近、中神是否受沖。天干相合仍要分辨合絆與合化。相沖看雙方，相刑看規範，相害看間接牽制，相破看內部失調。</p>
 <p><b>Buddy 如何分級</b>　較強、中等、較弱、待核表示關係作用的相對力度。三會、三合及相鄰的五合、六合、六沖從較強看。歲運沖從中等看，三合成員被沖降至中等，中神受沖降至較弱。刑從中等看，害、破、拱合從較弱看。隔柱的害先待核。天干生剋另看距離、陰陽及制化。</p>
 <p>分級是 Buddy 的研習方法。書中第 99、100、102 頁的倍數與半合比較有不同表述，因此保留相對次序，不作固定倍數換算。作用強不代表吉或凶。</p>
 <small>參考 ${Impact.reference}</small></div>`
}
function lessons(){
 const notes=lesson1217()
 function entry(id,title,body,links=[],extra=''){
  const buttons=links.map(v=>{
   const [set,n,label]=Array.isArray(v)?v:[v,0,sets[v].name]
   return btn(label+' ↗',"practiceFromNote('"+id+"',"+set+","+n+")")
  }).join('')
  return '<article id="'+id+'"><h3>'+title+'</h3><p>'+body+'</p>'+
   (buttons?'<div class="chips"><b>記憶圖卡</b>'+buttons+'</div>':'')+extra+'</article>'
 }
 const basic=entry('pillars',...units[0].slice(0,2),[], '<div class="studySample">'+cols.map((v,i)=>'<span>'+P[i]+'柱 <b>'+v+'</b></span>').join('')+'</div>')+
  entry('stems',...units[1].slice(0,2),[0])+
  entry('hiddenStems','地支與藏干','一個地支可能藏一至三個天干，先看本氣，再看其餘藏干。以本盤月支'+cols[1][1]+'為例，藏'+[...hidden(cols[1][1])].join('、')+'，第一個字是本氣。',[1],btn('查看藏干總表','go(6)','soft')+studyLink(3,'從藏干找十神','kin'))
 const relations=entry('forceGuide','干支作用與影響程度','先看同柱，再看相鄰與隔柱，最後加入大運、流年。',[],impactGuide()+btn('看三合與中神案例','caseStudy(1)','soft')+btn('查本盤作用力','A.open(0)','soft'))+'<div class="harmShortcut">'+btn('看六害口訣與十二生肖 ↓',"$('zodiacHarm').scrollIntoView()",'soft')+'</div>'+entry('elements','五行相生與相尅',units[2][1],[3])+
  entry('combine','天干五合與合化',units[3][1],[2])+
  entry('gather','三會、三合與半合',units[6][1]+'<br>'+units[4][1]+'</p><p>'+notes[0][1],[4,5,6])+
  entry('clash','六合、合絆與六沖','六合先找成對地支，例如子丑合、午未合。六沖則看相對的位置，例如子午沖、寅申沖。'+notes[1][1],[7,8])+
  entry('harm',...notes[2],[9,10,11],studyLink(2,'用月令辨力量'))+harmGallery()
 const fortune=entry('season',...units[8].slice(0,2),[13],btn('用本盤查旺衰','studyChart()','soft'))+
  entry('palace','十二宮星運怎麼查？','先找日干，再對照地支。依序為'+stages.join('、')+'。本盤日干為'+dm+'，月支為'+cols[1][1]+'，所以月支落在'+gate(dm,cols[1][1])+'。星運名稱描述氣勢，不用來預測疾病或壽命。',[14,[14,3,'臨官'],[14,4,'帝旺'],[14,9,'絕']],palaceGrid())+
  entry('blade',...notes[3],[[12,2,'食神制殺'],[12,7,'殺印相生']],studyLink(3,'看七殺與食神、印星的關係','office'))+
  entry('kinTime','十二宮與六親時運',notes[4][1],[],kinExercise())
 const gods=entry('gods','十神與五組生尅',units[7][1],[],versePanel()+btn('查看十神特性、互動與六親','go(7)','soft'))+
  entry('peer','比劫、食傷與財才','比肩、劫財可看同儕與合作。食神、傷官看如何表達和產出，正財、偏財再看所得與分配。例如一起做戒指，誰出工、誰銷售、收入歸誰？',[[12,0,'比肩生食神'],[12,1,'食神生財'],[12,4,'財壞印']])+
  entry('food',...notes[5],[[12,3,'傷官配印'],[12,5,'梟神奪食']])+
  entry('office','官殺與印梟','正官、七殺代表不同形式的約束。食神制殺可比喻用方法解決難題，殺印相生則可比喻透過專業與授權承擔挑戰。也要看正印、偏印是否同時牽制食傷。',[[12,2,'食神制殺'],[12,7,'殺印相生']],studyLink(2,'對照臨官、帝旺與七殺','blade'))+
  entry('career',...notes[6],[[12,6,'官印相生']])+
  entry('kin','從藏干找十神與六親',units[5][1]+'例如壬日主見申，庚為偏印、壬為比肩、戊為七殺。判讀六親時，再對照各柱代表的家庭角色。',[1],studyLink(2,'練習十二支與六親時運','kinTime'))
 return '<section class="pad full studyNotes"><h2>主題筆記</h2>'+btn('案例命盤 · 逐步練習 →','caseStudy('+[0,1,0,2][studyGroup]+')','soft')+'<div class="studyMenu">'+studyGroups.map(([title,hint],i)=>
  '<button aria-pressed="'+(i===studyGroup)+'" onclick="openStudy('+i+')"><strong>'+title+'</strong><small>'+hint+'</small></button>').join('')+'</div>'+
 [basic,relations,fortune,gods].map((html,i)=>'<div class="studyChapter" '+(i===studyGroup?'':'hidden')+'>'+html+'</div>').join('')+sourceNote()+'</section>'
}
function go(n){render(n);window.scrollTo(0,0)}
function welcome(){
 const entrance=(learn,title,caption,action,label)=>btn(
  '<span class="bookArt"><img alt="" fetchpriority="high" src="stems/0-'+(learn?3:8)+'.png">'+
  '<span class="bookTitle"><i aria-hidden="true">✦</i><strong>'+title+'</strong></span>'+
  '</span>'+
  '<span class="bookFoot"><span>'+caption+'</span><b>'+label+'</b></span>',action,'door')
 return '<div class="welcome"><h1>今天，想從哪裡開始？</h1></div><div class="doors">'+
  entrance(false,'論命','個性、家庭與職涯<br>大運流年與人生事件','go(0);if(sample)edit()',sample?'開始排盤':'回到命盤')+
  entrance(true,'學習','主題筆記・記憶圖卡<br>用案例命盤練習推論','go(3)','開始學習')+'</div>'+`
  <section class="myShelf" aria-label="個人命盤與紀錄">
   <button class="myPath" onclick="A.open(5)">回首來時路看我的原廠設定<span aria-hidden="true"> →</span></button>
   <p>建立自己的命盤，記下人生事件，逐年對照，僅限個人參考。</p>
   <div>${btn('已存命盤','A.savedCharts()')}${btn('我的紀錄與驗證','go(5)')}</div>
  </section>`
}
calculate()
go(-1)

function guideButtons(position){
 return '<div class="guideButtons '+position+'">'+btn('用生活例子說明','showLifeExample()')+btn('查看參考資料','showGuideSources()')+'</div>'
}
function showLifeExample(){
 const q=historyList.at(-1)?.[0]||''
 const topic=lifeTests.findIndex(re=>re.test(q))
 const examples=[
 '家中長輩需要陪同外出時，誰負責接送，誰能調整工作時間？可從實際分工分辨關心和能提供的支持。',
 '主管要求提前交付，你提出新流程來縮短工期，這是用專業回應壓力。若靠主管調派人手才完成，關鍵則是授權與資源。',
 '工作地點改變後，每天通勤多了半小時。可以用一週的作息紀錄，看看哪一段活動或休息時間受到影響。',
 '兩個人一起接案，一位找客戶，一位負責交付。若兩人對修改次數想法不同，可以先把承諾和分工寫下來。',
 '獎金已經談妥，款項卻要等驗收後才能入帳。回看當年的合約、驗收和收款日期，就能區分談成與收到。'
 ]
 const focus=/七殺|制殺|化殺|三合|六沖|沖|冲|三會/.test(q)?q:'合化沖刑害破'
 const body=topic>=0?lifeNames[topic]+'｜'+examples[topic]+'\n\n'+[3,4,5].map(l=>{const item=lifeRead(l)[topic];return item?lifeTitle(l)+'\n'+item.proof+'\n'+item.text:''}).filter(Boolean).join('\n\n'):guidedReply(focus+' 白話舉例')
 show('<div class="exampleGuide"><h3>用生活例子說明</h3><small>'+(sample?'示範命盤':'目前命盤')+' · '+year+' 年</small><p>'+esc(body)+'</p></div>')
 $('modal').scrollTop=0
}

const caseLibrary=[
 {name:'轉調與六沖',date:'1990-04-15',time:'10:00',sex:0,yr:2022,
  q:'月支辰與日支戌的沖，最早在哪一層出現？',choices:['本命','丁丑大運','壬寅流年'],answer:0,
  why:'月柱庚辰、日柱庚戌，兩支在本命已經相沖。2022 年新增的是寅，與原有的午、戌湊齊三合。庚見寅為絕，只是日主在這一支的星運，不能單憑它判失業。',
  story:'命主在原公司轉換部門，職等不變。若要解釋轉調的時間，先比較前一年同樣存在的辰戌沖，再核對調令日期與本人意願。',group:1,anchor:'clash'},
 {name:'合局與財星',date:'1996-05-12',time:'14:00',sex:1,yr:2024,
  q:'申子辰三合水局，哪一支是 2024 年才補上的？',choices:['申','子','辰'],answer:2,
  why:'年支子、大運申先形成半合，歲支辰到才湊齊。己土剋水，水為財，月干癸是偏財。原局生在巳月，還要看季節、透干及其他牽制，三支齊全不能直接判化水。',
  story:'命主談成新案，但款項隔年才入帳。把簽約與收款分開登錄，才能檢查「當年收入增加」是否真的發生。',group:1,anchor:'gather'},
 {name:'食神與七殺',date:'1988-11-08',time:'11:00',sex:0,yr:2023,
  q:'丁火日主見月干、歲干兩個癸，哪個透干能從五行上制癸？',choices:['時干丙','運干己','歲干癸'],answer:1,
  why:'癸水剋丁火，同陰為七殺。丁火生己土，同陰為食神，己土又剋癸水，所以可查食神制殺。運支未與原局亥、卯三合木，也要考慮印星對食神的牽制。',
  story:'命主接手急件，靠拆解流程及前輩支援如期交付。哪些結果來自自己的方法？哪些仰賴他人授權？分別對照食神和印星，保留兩種解釋。',group:3,anchor:'office'}
]
let caseIndex=0
function caseStudy(i){caseIndex=i;go(9)}
function caseAnswer(i){
 const c=caseLibrary[caseIndex]
 if(!c)return
 $('caseFeedback').textContent=i===c.answer?'答對了。展開下方推論，核對每一層。':'再看一次各柱的位置。可以重選，或展開下方推論。'
 if(i===c.answer)$('caseProof').open=true
}
function caseLesson(){
 if(caseIndex<0&&sample)caseIndex=0
 const c=caseLibrary[caseIndex],yr=c?c.yr:year,a=analyzeCareer(c||{date,time,sex},yr)
 const row=id=>a.rows.find(r=>r.id===id)
 const cell=r=>`<div><small>${r.name}柱</small><b>${r.g}${r.z}</b>${a.facts.find(f=>f.row===r.id&&!f.hidden).god}<small>藏 ${[...r.h].join('')}</small><small>${r.stage}</small></div>`
 const level=(title,i)=>`<p><strong>${title} · ${a.layers[i]}</strong><br>${a.facts.filter(f=>f.layer===i&&!f.hidden).map(f=>row(f.row).name+'干'+f.g+'為'+f.god).join('，')}<br>${a.links.filter(l=>l.layer===i).map(l=>l.label+'（'+l.parts+'）').join('、')||'這一層未新增配對。'}</p>`
 return `<section class="alpha full pad caseLesson"><h2>案例命盤</h2>
 <div class="bar">${caseLibrary.map((v,i)=>btn(v.name,'caseStudy('+i+')',i===caseIndex?'primary':'outline')).join('')}${sample?'':btn('目前命盤','caseStudy(-1)',c?'outline':'primary')}</div>
 <h3>${yr} 年 · ${c?c.name:'我的練習'}</h3>
 <small>${c?'虛構教學案例，不會存入個人事件簿。':'使用論命頁選定的命盤與年份，僅在本頁試讀。'}${(c||{sex}).sex?'男命':'女命'} · 日主 ${a.dm}</small>
 <div class="caseGrid">${[...a.rows.slice(0,4)].reverse().map(cell).join('')}</div>
 <small>末列以日干 ${a.dm} 對各支查十二星運。${a.transition?'交運年採年中大運，請另核交運日。':''}</small>
 <p>大運　${a.layers[1]}　／　流年　${a.layers[2]}</p>
 ${c?`<h3>${c.q}</h3><div class="bar">${c.choices.map((v,i)=>btn(v,'caseAnswer('+i+')','outline')).join('')}</div><div role="status" id="caseFeedback"></div>`:'<p>先找月令和日主，再看哪些關係原本就有，哪些由大運或流年帶入。</p>'}
 <details id="caseProof" ${c?'':'open'}><summary>展開三層推論與事件對照</summary>
 ${level('一',0)}${level('二',1)}${level('三',2)}${impactPanel(a)}
 ${c?`<div class="tile"><b>答案 · ${c.choices[c.answer]}</b><p>${c.why}</p><b>案例回顧</b><p>${c.story}</p></div>`:'<p>回到論命核對當年實況，也可選沒有發生變化的年份比較。配對不等於合化，星運不能單獨判吉凶。</p>'}
 </details><div class="bar">${c?studyLink(c.group,'回讀相關筆記',c.anchor):btn('回論命對照 '+year+' 年事件','go(0)','primary')}${btn('查十二星運','go(4)','outline')}${btn('查十神六親','go(7)','outline')}</div></section>`
}

function impactPanel(a){
 const r=a.engine?.impact
 if(!r)return ''
 const body=x=>`<details><summary><span class="force f${x.power}">${x.level}</span> ${x.label} · ${x.parts}</summary>
 <p>${[x.loc,...x.why,...x.caution].filter(Boolean).join('。')}</p>
 ${x.checks.length?'<p><b>'+x.checks.join('、')+'</b><br>'+x.proof.join('<br>')+'</p>':''}
 <p>${x.focus}${x.angles.join('')}</p></details>`
 return `<div class="impactBox"><h3>干支作用與影響程度</h3>
 <p>${Impact.summary(a,r)}</p>
 <small>分級由 Buddy 整理，表示盤面作用力，不代表事件發生率。展開各層查看理由。</small>
 ${r.tracks.map((t,i)=>`<details ${i===r.tracks.length-1?'open':''}><summary>${a.layers[t.layer]} · ${t.items.length} 組關係</summary>${t.items.map(body).join('')||'未見完整配對。'}</details>`).join('')}
 <details><summary>同柱干支增減 · 書中約值</summary><p>${Impact.unit} 暗合指同柱天干和藏干有五合配對，僅列線索。</p>${r.pillars.map(t=>'<p>'+t+'</p>').join('')}</details>
 <details><summary>天干生剋、四沖與制化</summary>${r.stems.map(t=>`<p><b>${t.label}</b> · ${t.loc} · ${t.level}<br>${t.msg}</p>`).join('')}</details>
 <details><summary>分級方法與出處</summary>${impactGuide()}</details>
 <small>參考 ${Impact.source}，第 91–95、99–102、104–107、110–112、114–117 頁。</small></div>`
}
function impactReply(q,brief=false){
 const a=analyzeCareer({date,time,sex},year),r=a.engine.impact
 const specific=[...Ontology.rules].filter(t=>!(/六破|相破/.test(q)&&t.code!=='BREAK')&&!(/六合/.test(q)&&t.code!=='BIND')).sort((a,b)=>b.seq.length-a.seq.length).find(t=>q.includes(t.seq)||t.seq.length===2&&q.includes([...t.seq].reverse().join('')))
 const group=q.match(/三會|三合|半合|六合|六沖|六害|六破|相刑|五合/)?.[0]
 const same=Object.keys(Impact.table).find(g=>q.includes(g))
 const stem=/天干.*[沖冲剋尅生]|四沖|制化|生剋|生尅|反制|通關/.test(q)&&!/天干五合/.test(q)
 const lines=[]
 if(same||/同柱|坐支|增減|蓋頭|截腳|暗合|干支影響程度/.test(q)){
  const v=Impact.table[same]
  lines.push(Impact.unit,...(v?[Impact.describe({g:same[0],z:same[1]})]:r.pillars))
 }
 if(stem){
  const hits=r.stems.filter(t=>/四沖|天干.*[沖冲]/.test(q)?t.msg.includes('天干相沖'):/反制|制化|通關/.test(q)?/通關|反制/.test(t.msg):!brief||/通關|反制|天干相沖/.test(t.msg))
  lines.push(...hits.map(t=>t.label+' · '+t.loc+' · '+t.level+'。'+t.msg))
  if(!hits.length&&!brief)lines.push('所選年份未見符合條件的天干配對。')
 }
 if(!specific&&!group&&!same&&!stem&&!/同柱|坐支|增減|蓋頭|截腳|暗合/.test(q))lines.unshift(Impact.summary(a,r))
 if((!brief&&!same&&!stem&&!/同柱|坐支|增減|蓋頭|截腳|暗合/.test(q))||specific||group){
  const chosen=r.tracks.at(-1).items.filter(x=>specific?x.label.startsWith(specific.seq):group?x.label.includes(group):true)
  if(!chosen.length)lines.push('當前命盤與歲運未見這組作用。')
  for(const x of chosen.slice(0,brief?1:8)){
   const path=r.tracks.map(t=>{const item=t.items.find(i=>i.label===x.label);return item?a.layers[t.layer]+' '+item.level:''}).filter(Boolean)
   lines.push(x.label+'（'+x.parts+'）'+path.join(' → ')+'。'+[x.loc,...x.why,...x.caution,...x.checks,x.focus,...x.angles].filter(Boolean).join('。'))
  }
 }
 return lines.length?'作用力研習 · '+year+' 年\n'+lines.join('\n')+'\n'+Impact.reference:''
}
