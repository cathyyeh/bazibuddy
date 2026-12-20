const A=(()=>{
 let profiles=[],id='',tab=0,y,other,records={},run='',snapshot,nonce=0
 const safe=v=>esc(String(v)).replaceAll('"','&quot;'),uid=()=>crypto.randomUUID()
 const current=()=>profiles.find(p=>p.id===id)||{name:sample?'範例命盤':'目前命盤',date,time,sex}
 const sameChart=(a,b)=>a.date===b.date&&a.time===b.time&&a.sex===b.sex
 const unpack=r=>({...JSON.parse(r.chart),id:r.id})
 const birthLimit=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
 const savedLabel=p=>p.name+' · '+p.date+' '+p.time+' · '+(p.sex?'男':'女')+'命'
 function syncReading(p,yr){
  const changed=sample||!sameChart(p,{date,time,sex})||(linked&&linked.id!==p.id)
  linked=p
  if(changed){
   date=p.date;time=p.time;sex=p.sex;sample=false
   resetJournal(false,p.name);calculate(false)
  }else if(!recording)caseName=p.name
  year=Math.max(+date.slice(0,4),Math.min(+date.slice(0,4)+110,yr||year))
  cycle=luckAt(year)
 }
 function reading(){
  if(busy)return
  if(id&&profiles.some(p=>p.id===id))syncReading(current(),y)
  else if(!sample)year=y
  go(0)
 }
 function savedList(ps){
  return ps.length?list(ps,p=>box(`<b>${safe(p.name)}</b><small>${p.date}　${p.time}　${p.sex?'男':'女'}命</small><div class="bar">`+btn('載入論命',`A.restore('${p.id}',false)`,'primary')+btn('自述與事件',`A.openMemos('${p.id}')`,'outline')+btn('年度分析',`A.restore('${p.id}',true)`,'outline')+btn('改名',`A.shelfAction('${p.id}')`,'outline')+btn('刪除命盤',`A.shelfAction('${p.id}',true)`,'chartDanger')+'</div>')):'<p>尚無已存命盤。可以先排盤，再按「儲存命盤」。舊問答請從「我的紀錄」載入。</p>'
 }
 async function savedCharts(listOnly=false){
  if(!listOnly){
   if($('modal').open)$('modal').close()
   show('<section class="alpha"><h3>已存命盤</h3><div id="chartShelf">讀取中…</div></section>')
  }
  const el=$('chartShelf')
  if(!el)return
  try{
   const data=await api('?charts=1')
   if(el!==$('chartShelf'))return
   shelf=data.profiles.map(unpack)
   el.innerHTML=savedList(shelf)
  }catch(e){el.innerHTML=safe(e.message)+btn('重試','A.savedCharts(true)','outline')}
 }
 function shelfAction(key,remove=false){
  const p=shelf.find(r=>r.id===key)
  if(!p||busy)return
  const panel=$('chartShelf')
  panel.innerHTML=`<form class="alpha" onsubmit="event.preventDefault();A.commitShelf(this,'${key}',${remove})">
   <h3>${remove?'確認刪除命盤':'更改命盤名稱'}</h3><p>${safe(savedLabel(p))}</p>
   ${remove?'<p>這張命盤的個人自述、人生事件、年度分析、評價和統計參與紀錄也會一併刪除，無法復原。另存的問答請到「我的紀錄與驗證」另行刪除。</p>':`<label>新名稱<input required name="newName" maxlength="30" value="${safe(p.name)}"></label><small>只改名稱，保留原有分析與事件。另存問答的歷史名稱不變。</small>`}
   <p class="warn" role="status"></p>
   <div class="bar"><button type="button" class="outline" onclick="A.savedCharts(true)">取消</button><button type="submit" class="${remove?'chartDanger':'primary'}">${remove?'永久刪除這張命盤':'儲存名稱'}</button></div></form>`
  panel.scrollIntoView?.({block:'nearest'})
 }
 async function commitShelf(f,key,remove){
  const p=shelf.find(r=>r.id===key)
  if(!p||busy)return
  const name=remove?'':f.newName.value.trim()
  const status=f.querySelector('[role=status]')
  if(!remove&&!name){status.textContent='請輸入名稱。';return}
  busy=true;f.inert=true;status.textContent='處理中…'
  try{
   const result=await api('',{action:remove?'removeProfile':'renameProfile',profile:key,id:key,name,expectedName:p.name})
   if(!result.ok)throw Error('請重新整理後核對命盤。')
   if(remove){
    profiles=profiles.filter(r=>r.id!==key);shelf=shelf.filter(r=>r.id!==key)
    if(id===key){id='';records={runs:[],events:[],reviews:[]};snapshot=null;run='';other=null}
    if(session?.profile===key)session=null
    if(linked?.id===key){
     linked=null;resetJournal();sample=true;date='1992-08-14';time='08:00';sex=0;calculate(false)
     if(page<2)render(page)
    }
   }else{
    for(const item of [...shelf,...profiles,linked])if(item?.id===key)item.name=name
    if(linked?.id===key){if(!recording)caseName=name;if(page<2)render(page)}
   }
   const panel=$('chartShelf')
   if(panel){panel.innerHTML='<p role="status">'+(remove?'已刪除「'+safe(p.name)+'」':'已改名為「'+safe(name)+'」')+'</p>'+savedList(shelf)}
  }catch(e){status.textContent=e.message}
  finally{busy=false;f.inert=false}
 }
 let shelf=[]
 function restore(key,toAlpha){
  const p=shelf.find(r=>r.id===key)
  if(!p)return
  if($('modal').open)$('modal').close()
  syncReading(p,new Date().getFullYear())
  if(toAlpha)return open()
  go(0)
 }
 async function storeChart(values){
  const v={action:'profile',id:uid(),...values}
  const data=await api('',v)
  if(!data.ok||!data.profile)throw Error('未確認命盤存檔，請重新整理再查看已存命盤。')
  const p=unpack(data.profile)
  if(!sameChart(p,v)||p.name.replace(/[A-Z]/g,ch=>ch.toLowerCase())!==v.name.trim().replace(/[A-Z]/g,ch=>ch.toLowerCase()))throw Error('讀回的命盤有差異，請檢查已存命盤。')
  return {p,existing:data.existing}
 }
 async function saveProfile(f){
  if(busy)return
  const status=$('chartSaveStatus')
  busy=true
  const button=f.querySelector('button[type=submit]')
  button.disabled=true;status.textContent='儲存中…'
  try{
   const {p,existing}=await storeChart({name:f.alias.value.trim()||'命盤 '+f.birth.value,date:f.birth.value,time:f.clock.value.slice(0,5),sex:+f.gender.value,consent:true})
   if(status!==$('chartSaveStatus'))return
   $('modal').close()
   const msg=(existing?'已載入原有命盤':'命盤已儲存')+' · '+p.name
   if(page===8){
    profiles=[p,...profiles.filter(r=>r.id!==p.id)]
    id=p.id;other=null;run='';syncReading(p,y);y=year
    await load(msg)
   }else{
    syncReading(p,year);go(0)
    if($('readingStatus'))$('readingStatus').textContent=msg
   }
  }catch(e){status.textContent='未完成存檔。'+e.message}
  finally{button.disabled=false;busy=false}
 }
 const opt=(v,t,s)=>`<option value="${safe(v)}" ${v===s?'selected':''}>${safe(t)}</option>`
 const list=(xs,f)=>xs.map(f).join('')
 const box=t=>`<div class="tile">${t}</div>`
 const detail=(t,s)=>`<details><summary>${t}</summary>${s}</details>`
 const stamp=t=>new Date(t).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei'})
 async function api(path='',v){
  const res=await fetch('/api/alpha'+path,v?{method:'POST',headers:{'Content-Type':'application/json','X-Buddy':'alpha'},body:JSON.stringify(v)}:{cache:'no-store'})
  if(res.status===401)throw Error('請登入同一個 ChatGPT 帳號再試。')
  if(res.status===403)throw Error('無法確認此頁的登入狀態，請重新開啟八字 Buddy 的私人連結。')
  const data=await res.json().catch(()=>{throw Error('連線中斷或登入逾時，請重新開啟八字 Buddy。')})
  if(!res.ok)throw Error(data.error||'無法存取私人資料')
  return data
 }
 async function load(msg='',enter=false){
  const seq=++nonce
  if(page===8)$('app').inert=true
  try{
   const data=await api()
   const p=data.profiles.map(r=>({...JSON.parse(r.chart),id:r.id}))
   if(seq!==nonce)return
   library=data.library||[];loaded=true
   profiles=p
   if(tab===5){
    const dashboard=await api('?trial=1')
    if(seq!==nonce)return
    trial=dashboard
   }
   if(enter){
    const matches=sample?[]:p.filter(r=>sameChart(r,{date,time,sex})&&r.name===caseName)
    id=p.find(r=>r.id===linked?.id&&sameChart(r,{date,time,sex}))?.id||(matches.length===1?matches[0].id:'')
   }
   if(enter&&tab===5&&!id&&sample&&trial.home)id=trial.home
   if(!p.some(x=>x.id===id))id=''
   if(!id&&page===8)linked=null
   if(id){
    const first=+current().date.slice(0,4)
    y=Math.max(first,Math.min(y,[1,5].includes(tab)?todayYear():first+110))
   }
   const rec=id?await api('?profile='+id+([1,2,5].includes(tab)?'':tab===0?'&summary=1&book=1':'&summary=1')):{events:[],runs:[],reviews:[]}
   if(seq!==nonce)return
   records=rec
   if(tab===5&&enter&&rec.events.length&&!annualEvents().length)y=+rec.events[0].period.slice(0,4)
   if(!rec.runs.some(r=>r.id===run&&r.year===y))run=rec.runs.find(r=>r.year===y)?.id||''
   const snap=tab===2&&run?await api('?profile='+id+'&run='+run):null
   if(seq!==nonce)return
   snapshot=snap
   if(page!==8)return
   if(id)syncReading(current(),y)
   else year=y
   draw(msg)
  }catch(e){if(seq===nonce){trial={home:'',choices:[],stats:[]};id='';profiles=[];library=[];records={runs:[],events:[],reviews:[]};snapshot=null;draw((msg?msg+'。':'')+'暫時無法顯示完整資料，請重試。'+e.message)}}
  finally{if(seq===nonce)$('app').inert=false}
 }
 let trial={home:'',choices:[],stats:[]}
 const privacyText='資料按登入帳戶分開，同學看不到彼此的命盤、事件或問答。網站管理者能存取底層資料庫，請使用代稱，避免填寫姓名、公司、病歷或其他可識別資料。個人紀錄保存至你刪除為止。'
 function trialHome(p){
  const selected=!!id,events=records.events
  const dates=[...new Set(events.map(e=>+e.period.slice(0,4)))]
  const picked=trial.choices
  const title=selected?`<b>${safe(p.name)} · ${events.length} 筆事件</b>`:'<b>從自己的命盤開始</b>'
  const welcome=`<div class="trialStart">${title}
   <p>${selected?'可先填寫真實經歷，再看同一年的盤面線索。':'選上方已存命盤，或以西曆出生日期、東八區時間及代稱建立自己的命盤。'}</p>
   <div class="bar">${selected?btn('＋ 記一件事','A.editor()','primary')+btn('人生事件簿','A.tab(1)','outline')+btn('年度分析','A.tab(0)','outline'):btn('建立我的命盤','A.profile(true)','primary')+btn('先用範例試算','A.tab(0)','outline')}</div>
   ${selected?(trial.home===id?btn('已設為我的命盤 · 取消預設','A.homeChart(false)'):btn('設為我的命盤，下次開啟個人對照時自動載入','A.homeChart(true)','outline')):''}</div>`
  const personal=selected?`<h3>我的年度對照</h3>${dates.length?yearPicker()+`<div class="bar">${list(dates,n=>btn(n+' 年','A.selectYear('+n+')',n===y?'primary':'outline'))}</div>`:'<p>可先記一個有變動的年份，也記下沒有發生同類事件的年份。只記得年份就略過月、日。</p>'}
   ${dates.length&&!annualEvents().length?'<small>本年沒有事件，請從上方選擇有紀錄的年份。</small>':''}`:''
  const analysis=selected&&annualEvents().length?analyzeCareer(p,y,Solar,library):null
  const cards=analysis?list(annualEvents(),e=>{
   const entry=LifeReview.review(analysis,e)
   const d=Trial.category(e),chosen=picked.find(t=>t.event===e.id)
   const eligible=Trial.eligible(e,todayYear()),check=eligible?Trial.check(analysis,d):null
   const same=picked.some(t=>t.category===d&&t.annual===y)
   const buttons=chosen?btn('已加入 · 撤回',`A.unshare('${e.id}')`,'outline'):same?'<small>這一年此領域已有一筆參與統計。</small>':btn('自願加入班級統計',`A.shareEvent('${e.id}')`,'outline')
   return box(`<small>${e.period} · ${safe(e.subject)} · ${domains[d][0]} · 回報「${safe(e.outcome)}」</small>
    <b>${eventName(e)}</b>${detail('查看推論依據',safe(entry.finding)+(entry.interpretation?safe(entry.interpretation):''))}
    <p>${safe(entry.question)}</p>
    ${btn('查看三層解讀','A.at('+y+','+Object.keys(domains).indexOf(d)+')','outline')}
    ${check?`<hr><b>班級假設 · ${Trial.rules[d][1]}</b><small>${check.evidence}</small>
    <p>${check.signal?'有線索':'未見線索'}，${e.outcome==='有'?(check.signal?'事件也有發生':'事件仍有發生，可檢查漏列原因'):(check.signal?'該項全年未發生，保留為反例':'該項全年未發生')}。</p>${buttons}`:'<small>僅供個人回顧，未納入班級統計。</small>'}`)
  }):''
  const management=`<h3>班級統計 · 已選 ${picked.length} 筆</h3><small>所有命盤合計。只有你主動選擇的本人標準事件才參與。每個帳戶每年每個領域限一筆。編輯或刪除事件會自動撤回；撤回不會刪除原始事件。</small>
    ${list(picked,t=>`<div class="bar">${t.annual} · ${Trial.rules[t.category][0]}　${t.observed?'有':'無'} ${btn('撤回',`A.unshare('${t.event}')`,'outline')}</div>`)}
    ${picked.length?btn('撤回全部統計','A.unshare()','outline'):''}`
  const admin=trial.admin?`<h3>班級驗證 · 管理者</h3><small>只顯示本版每領域至少 5 個不同帳戶的彙總。計算單位為自選事件。「無」只指該項全年未發生，不能代表該領域完全沒變化。此為探索性對照，受自選與回憶影響，不是準確率。</small>
   ${list(trial.stats,t=>box(`<b>${Trial.rules[t.category][0]} · ${t.participants} 個帳戶，${t.total} 筆</b><p>${Trial.rules[t.category][1]}</p>
    有線索且發生 ${t.both}　有線索未發生 ${t.counter}<br>無線索但發生 ${t.missed}　無線索且未發生 ${t.neither}<small>其中填寫前未看分析 ${t.unseen} 筆</small>`))||box('目前還沒有達到顯示門檻的領域。')}
   ${btn('更新統計','A.tab(5)','outline')}`:''
  return welcome+`<small>${privacyText}</small>`+personal+cards+management+admin+
   detail('對照範圍與資料管理',`<p>十個領域皆可自行回顧。班級暫只比較工作、求學、創業、興趣四類的固定假設。非本人、自訂事件、不確定及不適用不納入。「無」必須是已結束的全年紀錄。</p>
    <p>切換命盤旁的「管理」可刪除命盤、事件與驗證。問答請在「我的紀錄」另行刪除。共用裝置使用後請登出。</p><a target="_top" href="/signout-with-chatgpt?return_to=/">登出</a>`)
 }
 function shareEvent(key){
  const e=records.events.find(t=>t.id===key)
  if(!e||!Trial.eligible(e,todayYear()))return
  const d=Trial.category(e),check=Trial.check(analyzeCareer(current(),+e.period.slice(0,4)),d)
  show(`<div class="alpha"><h3>這一筆要加入班級統計嗎？</h3>
   <p>${e.period} · ${eventName(e)}</p>
   ${box(`${Trial.rules[d][0]} · ${check.signal?'有線索':'無線索'} · 回報「${e.outcome}」<br>${Trial.rules[d][1]}`)}
   <p>用於比較班級假設與實際經歷。系統保存帳戶及事件識別碼、年度、領域、線索、是否發生、填寫前是否未看過分析、版本和同意時間，直到撤回或刪除。</p>
   <small>僅管理者可看每領域滿 5 人的統計頁，不列代稱、出生資料、日期、事件名稱或備註。管理者可讀取底層資料。不同意也能使用所有個人功能。</small>
   <div class="bar">${btn('僅供自己回顧',"$('modal').close()",'outline')}${btn('確認為本人紀錄並同意加入',`A.contribute('${key}')`,'primary')}</div></div>`)
 }
 function open(start=0){
  page=8;document.body.classList.remove('home')
  navigation(8,start)
  $('app').innerHTML='<section class="full pad">載入個人工作區…</section>'
  y=year;id=linked?.id||'';other=null;tab=start;filter='';across=false;run='';window.scrollTo(0,0);return load('',true)
 }
 function draw(msg=''){
  if(page!==8)return
  const p=current(),birth=+p.date.slice(0,4)
  y=Math.max(birth,Math.min(y,birth+110))
  navigation(8,tab)
  $('app').innerHTML=`<section class="full pad alpha"><h2>${tab===5?'我的人生事件對照':tab===4?'模式管理':tab===3?'八字知識圖譜':tab===1?'人生事件簿':tab===2?'逐項驗證':'人生事件與年度分析'}</h2>
  <div class="bar"><select aria-label="切換個案" onchange="A.pick(this.value)">${opt('',id?'切回範例命盤':sample?'範例命盤（試算）':'論命中的命盤（試算）',id)}${list(profiles,r=>opt(r.id,savedLabel(r),id))}</select>${btn('用此盤論命','A.reading()','primary')}${id?detail('管理',btn('刪除個案','A.manage()','outline')):btn('儲存命盤','A.profile(false)','outline')}</div>
  ${[3,4].includes(tab)?'':'<details class="learnMore"><summary>查看四柱與出生資料</summary>'}<div class="bar">${list(cols,(gz,i)=>`<b>${P[i]}柱 ${gz}</b>`)}</div><small>${p.date}　${p.time}　${p.sex?'男':'女'}命 · 東八區　${id?'已存命盤 · 與論命共用':'尚未保存'}</small>${[3,4].includes(tab)?'':'</details>'}<p role="status" class="warn">${safe(msg)}</p>
  ${tab===5?trialHome(p):tab===4?pmHome():tab===0?annual(p,birth):tab===3?explorer(p):!id?box('請先選擇已存命盤，或儲存目前命盤。'+btn('新增私人個案','A.profile(true)','primary')):tab===1?timeline():verify()}</section>`
 }
 let loaded=false,loading=false
 async function refreshPatterns(){
  if(loaded||loading||typeof fetch!=='function')return
  loading=true
  const before=library
  try{
   const data=await api('?patterns=1')
   if(before!==library)return
   library=data.library||[];loaded=true
   if(page===7&&$('tenLibrary'))$('tenLibrary').innerHTML=tenCatalogue(myReading(),library)
   if(page===0&&library.some(r=>r.body.level>=4)) {
    const box=document.getElementById('characterPanel')
    const a=myReading()
    if(box)box.innerHTML=characterPanel(a)
    const jobs=document.getElementById('jobPanel')
    if(jobs)jobs.innerHTML=jobPanel(a.persona)
   }
  }catch{const note=document.getElementById('characterNote');if(note)note.textContent='個人模式尚未載入，目前使用預設。請重新整理。'}
  finally{loading=false}
 }
 let library=[],draft=null,baseRow=null
 const pmResult=v=>v===null?'待核':v?'符合初篩':'未符合'
 const pmTests=v=>list(v.tests,c=>`<p>${PM.modes[c.mode]} · ${safe(c.label)}<small>${c.hit===null?'？':c.hit?'✓':'✕'} ${safe(c.why)}</small></p>`)
 const pmReport=items=>!items?.length?'':`<h3>已啟用的私人模式</h3><small>依自訂條件篩選，與職涯驗證分開。</small>`+list(items,r=>detail(safe(r.name)+' · v'+r.rev+' · '+pmResult(r.result),
  (r.result?`<p>${safe(r.text)}</p><p>${safe(r.question)}</p>`:'')+pmTests(r)+`<small>${safe(r.source)} · ${safe(r.status)}</small>`))
 const pmButtons=(r)=>btn('編輯',`A.pmEdit(${r.seq})`,'outline')+btn('試算與回測',`A.pmEdit(${r.seq},true)`,'outline')+btn(r.enabled?'停用':'啟用',`A.pmSwitch(${r.seq})`,r.enabled?'':'primary')
 function pmHome(){
  const a=analyzeCareer(current(),y),top=PM.latest(library)
  const cards=Classics.map((c,i)=>({...c,i,res:PM.evaluate(c.body,a,library)})).sort((a,b)=>Number(b.res.result===true)-Number(a.res.result===true))
  return `<div class="bar">${btn('＋ 新增模式','A.pmEdit()','primary')}${btn('權責失衡範例','A.pmEdit(0)','outline')}</div>
  <details id="tenManager"><summary>十神互動 · ${TenStudy.templates.length} 組預設</summary>${tenCatalogue(a,library,true)}</details>
  <h3>職業初判 · ${Occupation.templates.length} 組預設</h3>
  <p>本盤符合　${a.persona.occupation.hits.map(h=>safe(h.name)).join('、')||'暫無'}</p>
  <small>只用本命。可調整五行條件、格局、職業和核對問題。儲存草稿會暫停原規則，請在「我的模式」啟用新版。</small>
  ${btn('＋ 新增職業模式','A.pmEdit(-300)','primary')}
  <details id="jobRules"><summary>五行、格局與職業 · 展開編修</summary>
  ${list(Occupation.templates,(t,i)=>{
   const r=top.find(v=>v.pid===t.pid),p=r?.body||t.body
   return box(`<b>${safe(p.name)}</b> · ${r&&!r.enabled?'暫停':pmResult(PM.evaluate(p,a,library).result)}<small>${safe(p.rules.map(c=>PM.modes[c.mode]+' '+PM.label(c,library)).join('、'))}</small><p>${safe(p.text)}</p>`+btn('編修','A.pmEdit('+(r?.seq??(-301-i))+')','outline')+(r?btn(r.enabled?'停用':'啟用','A.pmSwitch('+r.seq+')'):btn('停用預設','A.stopJob('+i+')')))
  })}</details>
  <h3>本命人設 · ${Character.templates.length} 組預設</h3>
  <p>只讀出生四柱。編修預設並儲存草稿後，這條預設會暫停。啟用新版後，會套用到你帳戶內的命盤。可再停用或回到舊版編輯。</p>
  ${btn('＋ 新增人設','A.pmEdit(-100)','primary')}
  <details><summary>日干、十神與地支模式 · 展開編修</summary>
  ${list(Character.templates,(t,i)=>{
   const r=top.find(v=>v.pid===t.pid),p=r?.body||t.body
   return box(`<b>${safe(p.name)}</b> · ${r&&!r.enabled?'暫停':pmResult(PM.evaluate(p,a,library).result)}<small>${safe(p.rules.map(c=>PM.label(c,library)).join('、'))}</small><p>${safe(p.text)}</p>`+btn('編修','A.pmEdit('+(r?.seq??(-101-i))+')','outline')+(r?btn(r.enabled?'停用':'啟用','A.pmSwitch('+r.seq+')'):btn('停用預設','A.stopDefault('+i+')')))
  })}</details>
  <h3>經典模式庫 · ${cards.length} 組</h3><p>符合初篩　${cards.filter(c=>c.res.result).map(c=>c.body.name).join('、')||'暫無'}</p>
  <p>${a.rows.slice(0,4).map(r=>r.g+r.z).join('　')}　月支本氣 ${a.engine.main.candidates[0].god}</p>
  <small>《子平真詮》以月令辨別用法。Buddy 暫以月支本氣或祿刃初篩，符合的排在前面。尚須看透干、喜忌及救應。格局比單純的十神作用多查月令，未通過格局初篩仍可能有相應作用。切換命盤可重新比對。</small>
  <div class="pmCards">${list(cards,c=>`<details><summary><small>${c.key} · ${pmResult(c.res.result)}</small>${c.body.name}</summary>
  <p>${c.body.text}</p>${pmTests(c.res)}<p>待核　${c.body.question}</p>
  <a target="_blank" rel="noopener noreferrer" href="${c.url}">${c.body.source} ↗</a><br>${btn('複製並試算','A.pmEdit('+(-c.i-1)+')','outline')}</details>`)}</div>
  <h3>我的模式 · ${top.length} 組</h3>
  <small>啟用後套用到本帳戶所有個案的新版年度分析。停用保留歷史。複製經典或新增後，先存草稿。</small>`+
  list(top,r=>box(`<b>${safe(r.body.name)}</b> · ${r.enabled?'啟用中':'未啟用'} · v${r.rev}
  <small>L${r.body.level+1} ${PM.levels[r.body.level]} · ${r.body.status} · ${safe(r.body.source)}</small>`+
  pmButtons(r)+detail('版本紀錄',list(library.filter(t=>t.pid===r.pid),t=>`<p>v${t.rev} · ${stamp(t.created)} · ${t.enabled?'啟用':'未啟用'} · ${safe(t.body.name)}</p>
  <small>${safe(t.body.text)}　${safe(t.body.question)}</small>`+list(t.body.rules,c=>`<small>${PM.modes[c.mode]} · ${safe(PM.label(c,library))}</small>`)+btn('載入此版編輯','A.pmEdit('+t.seq+')','outline')))))
 }
 const pmMenu=(obj,sel)=>list(Object.entries(obj),([k,v])=>opt(k,v,String(sel)))
 const pmNames=xs=>Object.fromEntries(xs.map(x=>[x,x]))
 const pmRule=()=>({mode:'all',layer:0,type:'present',a:'七殺',b:''})
 function pmEdit(seq,preview=false){
  const old=library.find(r=>r.seq===seq)
  baseRow=old?PM.latest(library).find(r=>r.pid===old.pid):null
  const template=seq<=-501?TenStudy.templates[-501-seq]:seq<=-301?Occupation.templates[-301-seq]:seq<=-101?Character.templates[-101-seq]:null
  if(template)baseRow=PM.latest(library).find(r=>r.pid===template.pid)||{pid:template.pid,rev:0}
  draft=JSON.parse(JSON.stringify(template?template.body:seq===-500?{...TenStudy.templates[0].body,name:'',text:'',source:'個人觀察',rules:[pmRule(),{...pmRule(),a:'食神'}]}:seq===-300?{...Occupation.templates[0].body,name:'',text:'',source:'個人職業觀察',rules:[{mode:'all',layer:0,type:'element',a:'土',b:'日主五行'}]}:seq===-100?{...Character.templates[0].body,name:'',text:'',source:'個人觀察',rules:[pmRule()]}:old?old.body:seq<0?Classics[-seq-1].body:{
   level:2,name:seq===0?'權責失衡':'',status:'假設',source:seq===0?'Buddy 職涯假設，待覆核':'',text:seq===0?'核對新增責任是否有配套授權與資源。':'',
   question:seq===0?'決策範圍或團隊人力有什麼改變？':'',domain:seq===0?'work':'none',target:seq===0?'custom':'none',custom:seq===0?'權責失衡':'',
   rules:seq===0?[{mode:'all',type:'stage',layer:2,a:'官殺',b:'臨官或帝旺'},{mode:'all',type:'stage',layer:1,a:'印星',b:'病、死或絕'},{mode:'plus',type:'link',layer:1,a:'CLASH',b:'M'}]:[pmRule()]}))
  const p=draft
  show(`<div class="alpha pmEditor" id="pmEditor"><h3>${old?'編輯 v'+old.rev:'建立私人模式'}</h3>
  <label>模式名稱<input id="pmName" maxlength="48" value="${safe(p.name)}"></label>
  <div class="pmGrid"><label>層級<select id="pmLevel" onchange="A.pmLevel(+this.value)">${pmMenu(PM.levels.map((t,i)=>'L'+(i+1)+' '+t),p.level)}</select></label>
  <label>覆核狀態<select id="pmStatus">${pmMenu(pmNames(['假設','待驗證','已覆核']),p.status)}</select></label></div>
  <h3>條件編輯器</h3><small>AND 全部成立，OR 組至少一項成立，NOT 任一成立就排除。加強項只補充證據。沒有資料時保留待核。引用固定版本，停用原模式不會移除引用。</small>
  <div id="pmRows"></div>${btn('＋ 新增條件','A.pmChange(-1)','outline')}
  <small>本命星運看月支，運、年各看落支。十神組擇一符合即可。透藏與干支配對只看指定層新增或重見，十神模式則累計到該層。L2 僅限本命。</small>
  <label>來源或筆記<input id="pmSource" maxlength="150" value="${safe(p.source)}"></label>
  <label>符合時的解讀<textarea maxlength="300" id="pmText">${safe(p.text)}</textarea></label>
  <label>驗證問題<input id="pmQ" maxlength="150" value="${safe(p.question)}"></label>
  <h3>人生事件簿對照</h3><label>領域<select id="pmDomain" onchange="A.pmDomain(this.value)">${opt('none','不指定事件',p.domain)+domainsMenu(p.domain)}</select></label>
  <div id="pmTarget"></div>
  <div class="bar">${btn('儲存草稿','A.pmSave()','primary')}${btn('試算與回測 ↓',"$('pmTry').scrollIntoView()",'outline')}</div>
  <small>每次儲存都保留舊版。新草稿取代目前啟用版前會請妳確認。</small>
  <hr><div id="pmTry"><h3>${safe(current().name)} · 單盤試算</h3>
  <div class="bar"><input aria-label="試算年" type="number" id="pmYear" value="${y}">${btn('試算','A.pmTest(false)','primary')}</div>
  <h3>跨年與多個案回測</h3>
  <div class="bar"><input aria-label="起年" type="number" id="pmStart" value="${Math.max(+current().date.slice(0,4),y-9)}">至<input aria-label="迄年" type="number" id="pmEnd" value="${y}"></div>
  ${list(profiles,p=>`<label><input type="checkbox" class="pmPick" value="${p.id}" ${p.id===id?'checked':''}> ${safe(p.name)}</label>`)}
  <small>未勾選時試跑目前命盤。只對照選定個案的本人事件，每年一筆。請勿在規則內填寫個案身分。未填不算沒有，只有全年明確填無才列反例。回測不寫入事件簿。</small>
  ${btn('開始回測','A.pmTest(true)','outline')}<div aria-live="polite" id="pmResults"></div></div></div>`)
  pmRows();pmTarget()
  $('modal').scrollTop=0
  $('pmEditor').oninput=()=>{testToken++;$('pmResults').textContent=''}
  if(preview)$('pmTry').scrollIntoView()
 }
 function pmRows(){
  $('pmRows').innerHTML=list(draft.rules,(c,i)=>{
   const [a,b]=PM.choices(c.type,draft.level,library)
   const select=(k,obj)=>`<select aria-label="條件 ${i+1} ${k}" onchange="A.pmChange(${i},'${k}',this.value)">${pmMenu(obj,c[k])}</select>`
   return box(`<div class="pmGrid">${select('mode',PM.modes)}${select('type',draft.level>=4?Object.fromEntries(Object.entries(PM.kinds).filter(([k])=>k!=='ref')):PM.kinds)}
   ${draft.level===1||draft.level>=4||['force','instances','element','dayStem','branchCount','prominent','godCount','month','main','ref'].includes(c.type)?'':select('layer',PM.layers)}
   ${a.length?select('a',c.type==='link'?PM.relations:c.type==='ref'?Object.fromEntries(a.map(k=>[k,library.find(t=>String(t.seq)===k).body.name+' #'+k])):pmNames(a)):'<small>請先儲存較低層的模式。</small>'}
   ${b[0]?select('b',['link','pair'].includes(c.type)?PM.positions:pmNames(b)):''}</div>`+btn('移除此條件','A.pmChange('+i+')'))
  })
 }
 function pmChange(i,key,v){
  const c=draft.rules[i]
  if(i<0){if(draft.rules.length>=16)return alert('最多 16 項');draft.rules.push(pmRule())}
  else if(!key)draft.rules.splice(i,1)
  else{
   c[key]=key==='layer'?+v:v
   if(key==='type'){
    const [a,b]=PM.choices(v,draft.level,library)
    c.a=a[0]||'';c.b=b[0]
    if(['force','instances','element','dayStem','branchCount','prominent','godCount','month','main','ref'].includes(v))c.layer=0
   }
  }
  testToken++;$('pmResults').textContent='';pmRows()
 }
 function pmTarget(){
  $('pmTarget').innerHTML=`<label>事件種類<select onchange="A.pmTargetSet(this.value)">${pmMenu(PM.targets(draft.domain),draft.target)}</select></label>`+
   (draft.target==='custom'?`<input aria-label="自訂事件名稱" maxlength="60" placeholder="與事件簿自訂名稱完全相同" value="${safe(draft.custom)}" oninput="A.pmCustom(this.value)">`:'')
 }
 function readDraft(){
  Object.assign(draft,{name:$('pmName').value.trim(),source:$('pmSource').value.trim(),status:$('pmStatus').value,text:$('pmText').value.trim(),question:$('pmQ').value.trim()})
  return PM.validate(draft,library)
 }
 async function pmTest(batch){
  const error=readDraft()
  if(error)return alert(error)
  const p=JSON.parse(JSON.stringify(draft)),out=$('pmResults')
  const first=+$(batch?'pmStart':'pmYear').value,last=batch?+$('pmEnd').value:first
  if(!Number.isInteger(first)||!Number.isInteger(last)||first<1901||last<first||last>2209)return alert('請核對西曆年份')
  const charts=batch?[...document.querySelectorAll('.pmPick:checked')].map(x=>profiles.find(r=>r.id===x.value)):[]
  if(!charts.length)charts.push(current())
  if((last-first+1)*charts.length>500)return alert('每次最多 500 個案年，請縮短範圍。')
  const token=++testToken
  out.textContent='逐年試算中…'
  out.scrollIntoView()
  try{
   const results=[]
   for(const chart of charts){
    const birth=+chart.date.slice(0,4)
    const observations=batch&&p.domain!=='none'&&chart.id?(await api('?test=1&profile='+chart.id)).events.filter(e=>e.subject==='本人'||jobCode(e.code)):[]
    for(let yr=Math.max(birth,first);yr<=Math.min(last,birth+110);yr++){
     if(token!==testToken||out!==$('pmResults'))return
     const a=analyzeCareer(chart,yr),v=PM.evaluate(p,a,library)
     const obs=batch&&p.domain!=='none'?PM.observation(p,observations,yr):''
     const status=v.result===true&&obs==='無'?'反例':v.result===false&&obs==='有'?'漏列':v.result===true&&obs==='有'?'同時出現':''
     results.push({v,status,obs,title:chart.name+' · '+a.layers.slice(1).join(' · ')})
     if(results.length%10===0){out.textContent='已試算 '+results.length+' 筆';await new Promise(resolve=>setTimeout(resolve,0))}
    }
   }
   if(token!==testToken||out!==$('pmResults'))return
   const count=k=>results.filter(r=>r.status===k).length
   const skipped=charts.length*(last-first+1)-results.length
   out.innerHTML=`<h3>${safe(p.name)} · ${results.length} 筆</h3><p>符合 ${results.filter(r=>r.v.result===true).length}　待核 ${results.filter(r=>r.v.result===null).length}　超出出生至 110 歲範圍 ${skipped}</p>`+
    (batch&&p.rules.every(c=>c.layer===0)?'<p>這組只用本命條件或固定引用。同一命盤的本命條件不隨年份改變。要比較年份，可加入大運或流年條件。</p>':'')+
    (batch&&p.domain!=='none'?`<small>同時出現 ${count('同時出現')} · 反例 ${count('反例')} · 漏列 ${count('漏列')} · 未回報或未確定 ${results.filter(r=>!['有','無'].includes(r.obs)).length}。西曆年配對，立春前事件需另核。回顧結果不能證明預測效力。</small>`:'')+
    list(results.sort((a,b)=>Number(['反例','漏列'].includes(b.status))-Number(['反例','漏列'].includes(a.status))),r=>`<details ${batch?'':'open'}><summary>${safe(r.title)}<small>${pmResult(r.v.result)} ${r.obs?' · 事件 '+r.obs:''} ${r.status}</small></summary>${pmTests(r.v)}${r.v.result?box(safe(p.text)+'<br>'+safe(p.question)):''}</details>`)
  }catch{out.textContent='無法完成回測，請確認帳戶連線與年份。'}
 }
 let testToken=0
 function pmSave(){
  const error=readDraft()
  if(error)return alert(error)
  if(baseRow?.enabled&&!confirm('儲存新版草稿會停用目前版本，仍可從版本紀錄取回。確定儲存？'))return
  return write('pattern',{op:'save',id:baseRow?.pid||uid(),base:baseRow?.rev||0,body:draft},()=>{$('modal').close();window.scrollTo(0,0)})
 }
 function pmSwitch(seq){
  const r=library.find(r=>r.seq===seq)
  return write('pattern',{id:r.pid,op:r.enabled?'off':'on',base:r.rev})
 }
 function explorer(p){
  const a=analyzeCareer(p,y,Solar,library)
  const O=Ontology
  const stems=list([...G],g=>opt(g,g+' · '+O.ten(a.dm,g).god,g===a.rows[1].h[0]?g:''))
  const branches=list([...Z],z=>opt(z,z,a.rows[1].z))
  const options=list(O.rules,r=>opt(r.id,r.seq+' · '+r.name,a.links[0]?.rule))
  return `<div class="bar"><b>${a.dm}日主 · ${a.layers.slice(1).join(' · ')}</b>${btn('切換年度','A.tab(0)','outline')}</div>
  ${detail('本命人物輪廓 · 查看判斷來源',box('<b>'+a.persona.character.summary+'</b><p>'+a.persona.character.texts.map(safe).join('</p><p>')+'</p>')+a.persona.sections.map(t=>box('<b>'+t.title+'</b><p>'+t.text+t.more+'</p><small>'+t.why+' '+t.evidence.map(v=>v.label).join('、')+'</small>')).join('')+'<small>'+Persona.schema.limits+'</small>')}
  <p>從月支本氣開始。選一個天干與落支，查看十神、六親和十二星運的推導。</p>
  <div class="bar"><select id="oStem" aria-label="查詢天干" onchange="A.inspect()">${stems}</select><select id="oZ" aria-label="落支" onchange="A.inspect()">${branches}</select></div>
  <div class="bar">${list(a.rows,r=>btn(r.name+' '+r.g+r.z,`A.locate('${r.g}','${r.z}')`,'outline'))}</div>
  <div id="oFact" aria-live="polite">${factView(a,p,a.rows[1].h[0],a.rows[1].z)}</div>
  ${impactPanel(a)}<h3>會合沖刑害破</h3><select id="oRule" aria-label="選擇作用規則" onchange="A.inspect()">${options}</select>
  <div id="oInteraction" aria-live="polite">${ruleView(a,a.links[0]?.rule||O.rules[0].id)}</div>
  <h3>十神作用模式</h3>${list(KB.pairs,([name,i,j,v,example])=>{
   const hits=k=>a.facts.filter(f=>f.god===T[k]).map(f=>position(a,f)).join('、')||'未見'
   return detail(name+' · '+T[i]+v+T[j],`<p>${T[i]}　${hits(i)}<br>${T[j]}　${hits(j)}</p>${example}`+list(a.patterns.filter(q=>q.title===name),q=>`<p>${a.layers[q.layer]} · ${q.status}　${q.limit}</p>`))
  })}
  <small>圖卡為教學示例。八組作用依各層分開篩選，未定格。</small>
  <hr><small>${O.graph.nodes.length} 個概念，${O.graph.edges.length} 條關聯。${KB.sources.school}，取象與職涯規則待覆核。</small>
  ${btn('匯出知識圖譜 JSON','A.exportGraph()','outline')}<small>只含共用知識，排除個案、命盤與事件。</small>`
 }
 function position(a,f){return a.rows.find(r=>r.id===f.row).name+(f.hidden?'藏':'干')+f.g}
 function factView(a,p,g,z){
  const O=Ontology,r=O.ten(a.dm,g),w=O.element(g),m=a.rows[1].z
  const related=O.out('god:'+r.god).filter(e=>e.type==='生'||e.type==='尅')
  const kin=KB.roles[p.sex][r.index]
  const found=a.facts.filter(f=>f.g===g&&f.id!=='Dg')
  const now=a.rows.filter(v=>v.z===z).map(v=>v.name+'支').join('、')
  return box(`<b>${a.dm}${O.element(a.dm)} → ${g}${w} → ${r.god}</b>
  <p>${r.relation}，陰陽${r.samePolarity?'相同':'相異'}，所以取${r.god}。${a.dm===g?'日干本位仍稱日主。':''}</p>
  <small>${found.length?found.map(f=>position(a,f)).join('、'):'原局與所選歲運未見此十神，以下為查表。'}</small>
  <p>${p.sex?'男':'女'}命六親取象　${kin}<br>${KB.traits[r.index][1]}</p>
  <small>${KB.sources.role}。請依實際關係核對。</small>`)+
  `<div class="pair">${box(`<b>日主 ${a.dm} 見 ${z} · ${O.stage(a.dm,z)}</b><p>${now||'此支未入盤，僅供查表'}　藏${hidden(z)}</p>`)}
  ${box(`<b>${r.god} ${g} 見 ${z} · ${O.stage(g,z)}</b><p>依原局${m}月，${w}為${O.season(w,m)}。月令與寄生分開看。</p>`)}</div>
  <p>${g}對各支的十二星運</p><div class="bar">${list(a.rows,v=>btn(v.name+v.z+' · '+O.stage(g,v.z),`A.locate('${g}','${v.z}')`,z===v.z?'primary':'outline'))}</div>
  <p>點選十神繼續查詢</p><div class="bar">${list(related,e=>{
    const t=O.get(e.to).label,to=[...G].find(h=>O.ten(a.dm,h).god===t)
    return btn(r.god+e.type+t,`A.locate('${to}','${z}')`,'outline')
  })}</div><small>${KB.sources.ten} · ${KB.sources.strength}。星運不直接代表六親會發生的事。</small>`
 }
 function ruleView(a,id){
  const r=Ontology.rules.find(x=>x.id===id)
  const matched=a.links.filter(l=>l.rule===id)
  const missing=[...r.seq].filter((x,i,arr)=>arr.slice(0,i+1).filter(t=>t===x).length>a.rows.filter(row=>row[r.key]===x).length)
  const t=matched.map(l=>{
   const h=l.transformation
   const shared=l.overlap.map(k=>a.links.find(u=>u.id===k).label).join('、')
   const visible=h?.visible.map(k=>position(a,a.facts.find(f=>f.id===k))).join('、')
   const explained=a.claims.flatMap(q=>q.support.filter(s=>s.ids.includes(l.id)).map(s=>s.rule+' · '+q.name+'　'+s.limit))
   return box(`<b>${a.layers[l.layer]} · ${l.status}</b><p>${l.parts}　${l.label}</p>`+
   (h?`<p>${h.target?'候選五行為'+h.target+'，在'+h.month+'月為'+h.inSeason+'。透干見'+(visible||'無')+'。':'六合配對。'}${h.status}。</p>`:'')+
   (shared?'同位置另見 '+shared+'。':'')+list(explained,v=>`<small>${v}</small>`))
  }).join('')
  return `<p>需要${r.key==='g'?'天干':'地支'} ${[...r.seq].join('、')}。${missing.length?'尚缺 '+missing.join('、'):!matched.length?'完整三合優先，半合不另計。':''}</p>${t}<small>${r.id} · ${KB.sources.interaction}。配對與合化分開，職涯取象待覆核。</small>`
 }
 function inspect(){
  const p=current(),a=analyzeCareer(p,y,Solar,library)
  $('oFact').innerHTML=factView(a,p,$('oStem').value,$('oZ').value)
  $('oInteraction').innerHTML=ruleView(a,$('oRule').value)
 }
 function annual(p,b){
  const a=analyzeCareer(p,y,Solar,library)
  const input=(v,t)=>`<input aria-label="${t}" type="number" min="${b}" max="${b+110}" placeholder="選填" value="${v||''}">`
  const compare=()=>{
   if(!other)return ''
   const labels=t=>t.links.filter(u=>u.layer>0).map(u=>u.label+'（'+u.parts+'）')
   const left=labels(a),right=labels(analyzeCareer(p,other))
   const only=(x,z)=>x.filter(v=>!z.includes(v)).join('、')||'無'
   return box(`<b>歲運比較</b><p>兩年都有　${left.filter(v=>right.includes(v)).join('、')||'無'}</p>只在 ${y}　${only(left,right)}<p>只在 ${other}　${only(right,left)}</p>相同配對不代表發生同一件事。`)
  }
  const fmt=x=>box(`<b>${x.layers.slice(1).join(' · ')}</b>${x.engine?`<p>${x.dm}見${x.engine.passes.at(-1).balance.anchor.z} · ${x.engine.passes.at(-1).balance.anchor.stage}　${x.engine.passes.at(-1).balance.verdict}</p>`:""}${x.transition?'<p class="warn">交運年，請核對實際交運日。</p>':''}`+list([1,2],l=>`<p>${l===1?'運':'年'}　${x.links.filter(k=>k.layer===l).map(k=>k.label+'（'+k.parts+'）').join('、')||'無新增配對'}</p>`))
  return `<form onsubmit="event.preventDefault();A.years(this)"><div class="bar">年度 ${input(y,'年度')} 對照 ${input(other,'比較年度')}<button class="primary">分析</button></div></form>
  ${id?btn("儲存 "+y+" 年分析","A.freeze()","outline"):""}<small>以下以 ${y} 年為主。</small>
  <h3>${y} 年的觀察方向</h3><p>${Persona.period(a,1)}</p><p>${Persona.period(a,2)}</p>
  ${other?box('<b>對照 '+other+' 年</b><p>'+Persona.period(analyzeCareer(p,other),2)+'</p>'):''}
  ${id?`<div id="lifeAnnual"  class="lifeBlock">${lifePanel(a,records.events,'annual')}</div>`:''}
  <details class="learnMore"><summary>查看年度分析依據與歲運比較</summary><small>${a.calendar}</small><div class="pair">${fmt(a)}${other?fmt(analyzeCareer(p,other)):''}</div>
  ${impactPanel(a)}${compare()}${pmReport(PM.report(a,library))}${btn('經典模式庫','A.tab(4)','outline')}${btn('查看十二宮強弱與規則', "document.querySelector('.enginePanel').scrollIntoView()", 'primary')}${btn('查知識圖譜 · 十神、六親與歲運','A.tab(3)','outline')}${trace(a)}</details><h3>職涯與工作變動 · ${y} 年</h3>
  <p>可逐項核對當年的實際經歷。以下問題由命盤產生，沒有讀取你的事件紀錄。</p>
  ${list(a.claims,q=>question(a,q))}
  ${id?btn('保存 '+y+' 年分析並驗證','A.freeze()','primary'):btn('先存為私人個案','A.profile(false)','primary')}
  <small>同一命盤、年度與規則組合只保留一份分析。</small>`
 }
 function rulesPanel(a){
  const e=a.engine
  if(!e)return '<small>這是舊版分析，保留當時的判斷。切換至年度分析可查看新版結果。</small>'
  const mark=t=>t.focus?`<span class="focusStage">${t.stage}</span>`:t.stage
  const track=t=>`<div class="track">${list(t.entries,x=>`<div>${a.rows.find(r=>r.id===x.row).name}${x.z}<br>${mark(x)}</div>`)}</div>`
  const reading=t=>`<b>${t.g}見${t.anchor.z} · ${mark(t.anchor)}　${t.anchor.meaning}</b><p>${t.verdict}${t.problems.length?'。'+t.problems.join('；')+'。':''}</p>
   <small>原局月令　${t.season}<br>同干根　${t.root}<br>生我　${t.support}</small>`
  const effect=x=>`<p><b>${x.priority?'順序 '+x.priority+' · ':''}${x.label}</b>　${x.parts}</p>
   <small>${a.layers[x.layer]} · ${x.rule}${x.shared.length?' · 共用位置 '+x.shared.map(id=>a.links.find(k=>k.id===id).label).join('、'):''}</small>`+
   list(x.evidence,v=>`<p>${v}</p>`)+list(x.checks,c=>`<p>${c.w} · ${c.status}<br>${c.text}</p><small>${[...c.missing,...c.blockers].join('。')}</small>`)+
   (x.limits.length?`<small>${x.limits.filter(v=>!x.checks.some(c=>c.blockers.includes(v))).join('。')}</small>`:'')
  const final=e.passes.at(-1)
  return `<div class="enginePanel"><small>論命規則與判斷依據</small>
   <h3>${a.dm}日主的十二宮星運</h3>${track(final.balance)}
   <small>圈選臨官、帝旺、絕。原局看月支，進入大運、流年後各看該層落支。各宮不相加，也不直接定全盤強弱。</small>`+
   list(e.passes,p=>box(`<small>${a.layers[p.layer]} · ${p.layer?'加入歲運後':'原局月支'}</small>${reading(p.balance)}`))+
   detail('十神與六親 · 分別查十二宮',`<p>先看日主在十神所在支的星運，再換成該十神的天干查各支。兩種查法可有不同答案。未見的十神只供查表。</p>`+
    list(final.gods,t=>detail(`${t.g} ${t.god} · ${t.role}　${t.positions.length?'流年見'+t.anchor.stage:'未見'}`,
     list(t.positions,v=>`<p>${v.name}　日主${a.dm}見${v.day}，${t.g}本身見${v.own}</p>`)+track(t)+
     (t.positions.length?list(e.passes,p=>{
      const g=p.gods.find(v=>v.god===t.god)
      return g.positions.length?box(`<small>${a.layers[p.layer]}</small>`+reading(g)):''
     }):'本盤及所選歲運未見，不據此推論六親。'))))+
   detail('月令取格 · '+e.main.title,`<p>${e.main.reason}</p>`+list(e.main.candidates,c=>`<p>${c.text}</p>`)+'<small>限原局同字對照，日主不算另透。歲運不改寫原局主格。</small>')+
   detail('作用先後與合化條件',`<p>三會 → 三合 → 六沖 → 六合 → 半三合。共用同一位置時先查順序在前者。天干五合、刑害破與拱合另列。</p><small>每層含前層仍有效的作用。以月令旺相、另透、同五行根和牽制篩選，僅列候選。</small>`+
    list(e.passes,p=>detail(a.layers[p.layer]+' · '+p.effects.length+' 組',list(p.effects,x=>box(effect(x)))||'未見配對'))) +
   detail('八組十神作用 · 逐層核對',list(e.passes,p=>detail(a.layers[p.layer],list(a.patterns.filter(q=>q.layer===p.layer),q=>`<p><b>${q.title}</b>　${q.status}<small>${q.ids.map(i=>position(a,a.facts.find(f=>f.id===i))).join('、')}　${q.limit}</small></p>`))))+
   detail('判讀依據與暫定條件',list(Object.entries(e.sources),([key,s])=>`<p>${key} · ${s}</p>`)+'<small>星運描述氣勢起伏。病、死、絕等術語不代表疾病、死亡或六親遭遇。</small>')+'</div>'
 }
 function trace(a){
  const facts=ids=>ids.map(i=>{const f=a.facts.find(v=>v.id===i);return a.rows.find(r=>r.id===f.row).name+(f.hidden?'藏':'干')+f.g+f.god+(f.ownStage?'（'+f.ownStage+'）':'')}).join('、')||'未見'
  const month=a.facts.find(f=>f.id==='Mg'),base=a.facts.find(f=>f.id==='Mh1')
  return rulesPanel(a)+box(`月干透${month.g}（${month.god}），月支本氣${base.g}（${base.god}）。透干只是取格線索，仍須核對月令與制化。`)+detail('四柱與歲運 · '+a.dm+'日主的十二星運','<small>粗體看日主對各支，括號看每個天干對所在支。</small>'+list(a.rows,r=>`<p><b>${r.name}　${r.g+r.z}　${r.stage}</b><small>${facts(a.facts.filter(f=>f.row===r.id).map(f=>f.id))}</small></p>`)+KB.sources.strength)+
  detail('原局、運、年的合會沖刑害破',list(a.links,k=>`<p>${a.layers[k.layer]} · ${k.label}　${k.parts}　${k.status}</p>`)+'<small>'+KB.sources.interaction+'。配對不代表已合化。</small>')+
  detail(a.engine?'生扶與尅洩耗清單':'強弱依據與格局候選',list(a.strength,s=>box(`<b>${a.layers[s.layer]} · 日主月令${s.season}</b><p>同干根　${facts(s.roots)}</p>生扶　${facts(s.help)}<p>尅洩耗　${facts(s.cost)}</p>`+list(a.engine?[]:a.patterns.filter(k=>k.layer===s.layer),k=>`<p>${k.title} · ${k.status}<small>${facts(k.ids)}。${k.limit}</small></p>`)))+'各層累計，十二星運不直接換算成分數。')
 }
 function question(a,q){
  const refs=ids=>a.links.filter(k=>ids.includes(k.id)).map(k=>k.label+'（'+k.parts+'）').join('、')
  return box(`<b>${q.name}</b>　${q.support.length?'有核對線索':'依據不足'}<small>${q.definition}</small>${q.question}`+(q.support.length?detail('為什麼列出這一項？',list(q.support,s=>`<p>${s.rule} · ${refs(s.ids)}<br>${s.text}<small>${s.checks?.join('<br>')||''}</small><small>${s.limit}</small></p>`)+(q.constraints.length?'同柱還有 '+refs(q.constraints)+'，須合看。':'')):''))
 }
 function profile(empty){
  const p=page===8?current():{date,time,sex}
  const alias=empty||sample||caseName==='未命名命盤'?'':caseName
  show(`<form class="alpha" onsubmit="event.preventDefault();A.saveProfile(this)"><h3>${empty?'新增並儲存命盤':'儲存命盤'}</h3>
  <label>命盤代稱（選填）<input name="alias" value="${safe(alias)}" maxlength="30" placeholder="留空以出生日期命名"></label>
  <label>西曆出生日期<input type="date" name="birth" required min="1901-01-01" max="${birthLimit()}" value="${empty?'':p.date}"></label>
  <label>出生時間（東八區）<input type="time" name="clock" required value="${empty?'':p.time}"></label>
  <label>排運方式<select name="gender">${opt(0,'女命',p.sex)+opt(1,'男命',p.sex)}</select></label>
  <small>命盤會出現在「論命」和「已存命盤」。同一帳戶每個名稱只限一張命盤。同名且出生資料相同時載入原盤，資料不同請改用其他名稱。對話紀錄另行選擇。${notice}</small>
  <p role="status" class="warn" id="chartSaveStatus"></p>
  <button class="primary" type="submit">同意並儲存命盤</button></form>`)
 }
 const todayYear=()=>new Date(Date.now()+28800000).getUTCFullYear()
 const annualEvents=()=>records.events.filter(e=>Number(e.period.slice(0,4))===y)
 let readingRequest=0
 function lifePanel(a,entries,mode){
  const selected=entries.filter(e=>Number(e.period.slice(0,4))===a.year)
  const dates=[...new Set(entries.map(e=>+e.period.slice(0,4)))].sort((a,b)=>b-a)
  const groups=[...new Set(selected.map(LifeReview.domain))]
  const years=dates.length?`<label>有紀錄的年份<select aria-label="有紀錄的年份" onchange="A.reviewYear(+this.value,'${mode}')">${dates.includes(a.year)?'':'<option selected disabled>切換年份</option>'}${list(dates,t=>opt(t,t+' 年 · '+entries.filter(e=>+e.period.slice(0,4)===t).length+' 筆',a.year))}</select></label>`:''
  const title=`${mode==="reading"?"<small>"+safe(linked.name)+" · 私人紀錄</small>":""}<div class="lifeHead"><h3>${a.year} 年人生事件解讀</h3>${years}</div>`
  const edit=mode==='reading'?`<details><summary>本年干支作用與影響程度</summary>${impactPanel(a)}</details><div class="bar">${btn('＋ 新增人生事件','A.recordHere()','primary')}${btn('人生事件簿','A.open(1)','outline')}${btn('逐項驗證','A.open(2)','outline')}${btn('用此盤練習','caseStudy(-1)','outline')}</div>`:btn('開啟人生事件簿','A.tab(1)','outline')
  if(!selected.length)return title+'<small>這一年尚無事件紀錄。'+(dates.length?'可切換到有紀錄的年份。':'先在事件簿登錄，就能逐項回顧。')+'</small>'+edit
  return title+`<small>共 ${selected.length} 筆。請選擇想回顧的領域。${a.transition?'交運年採年中大運，請另核交運日。':''}</small>`+
   list(groups,d=>`<details class="lifeGroup" data-area="${safe(d)}"><summary>${domains[d][0]}　${selected.filter(e=>LifeReview.domain(e)===d).length} 筆</summary>`+
     list(selected.filter(e=>LifeReview.domain(e)===d),e=>{
      const v=LifeReview.review(a,e)
      const dateCaution=e.period.length===4?'只記年份，無法判斷立春前後。':e.period.slice(5,7)<='02'?'年初可能跨立春，請另核年柱。':''
      return box(`<small>${safe(e.period)} · ${safe(e.subject||'未註記')} · ${safe(e.outcome==='有'?'已發生':e.outcome==='無'?'未發生':e.outcome)}</small>
       <b>${eventName(e)}</b><details><summary>查看這筆事件的推論依據</summary><p>${safe(v.finding)}</p>
       <p>${safe(v.why)}。${safe(v.primary)}。</p>
       ${v.interpretation?`<p>${safe(v.interpretation)}</p>`:''}
       ${detail('查看三層依據與十二星運',
        list(v.evidence,t=>`<p><b>${safe(t.label)}</b><br>${safe([...t.facts,...t.changes].join('、')||'這一層未見相關透藏或配對')}<small>${safe(t.stage)}</small></p>`)+
        (v.transitions.length?'<small>各十神以自己的天干查月支、運支、歲支，列出查表位置，不代表每層都出現此星。</small>':'')+
        list(v.transitions,t=>`<p>${safe(t)}</p>`)+(v.missing.length?'未見 '+v.missing.join('、')+'，不據此推論現實中的缺失。':'')+
        '<small>傳統命理取象 · 配對不等於合化。'+dateCaution+'</small>')}
       </details><p><b>回顧問題</b>　${safe(v.question)}</p><small>${safe(v.limit)}</small>`)
     })+'</details>')+
   `<small>依事件簿最新紀錄回顧，按西曆年分組，流年以立春為界。解讀不讀取備註，也不寫入問答或已存分析。</small>`+edit
 }
 async function attachLife(focus){
  const el=$('lifeReading'),p=linked,yr=year,seq=++readingRequest
  if(!el||sample||!p)return
  try{
   const result=await api('?profile='+p.id+'&book=1&summary=1')
   if(seq!==readingRequest||linked?.id!==p.id||yr!==year||el!==$('lifeReading')||page>1)return
   el.innerHTML=lifePanel(analyzeCareer(p,yr),result.events,'reading')
   if(focus){
    const hit=el.querySelector(focus==='all'?'.lifeGroup':'.lifeGroup[data-area="'+focus+'"]')
    if(hit)hit.open=true
    else if(focus!=='all')el.insertAdjacentHTML('afterbegin','<p>這年沒有「'+domains[focus][0]+'」紀錄。可切換年份或到事件簿補登。</p>')
    el.scrollIntoView?.({behavior:'smooth'})
   }
  }catch{
   if(seq===readingRequest&&el===$('lifeReading'))el.innerHTML='暫時無法載入事件。'+btn('重試','A.attachLife()','outline')
  }
 }
 function reviewYear(v,mode){
  if(!Number.isInteger(v)||v<+date.slice(0,4)||v>+date.slice(0,4)+110)return
  if(mode==='reading'){year=v;yearFocus='all';go(0)}
  else{y=v;year=v;other=null;run='';tab=0;draw();$('lifeAnnual')?.scrollIntoView?.()}
 }
 let yearFocus=''
 function reviewPrompt(q){
  if(!linked||sample||page>1)return false
  const match=[['health',/健康|就醫|手術|住院/],['marriage',/婚姻|結婚|感情|離婚/],['school',/求學|進修|留學|升學/],['business',/創業/],['wealth',/財富|資產|買房|獎金/],['hobby',/興趣|琴棋書畫|練琴|繪畫|書法/],['family',/原生家庭/],['kin',/六親|父親|母親|子女/],['work',/工作|升遷|轉調/]].find(([,re])=>re.test(q))
  if(!/人生事件|事件簿|事件解讀/.test(q)&&!(match&&/回顧|紀錄|登錄|對照/.test(q)))return false
  const asked=Number(q.match(/\d{4}/)?.[0]||(/去年/.test(q)?todayYear()-1:/今年/.test(q)?todayYear():year))
  if(asked<+date.slice(0,4)||asked>+date.slice(0,4)+110)return false
  year=asked;yearFocus=match?.[0]||'all';go(0)
  return true
 }
 function mountLife(){
  const focus=yearFocus;yearFocus=''
  return attachLife(focus)
 }
 function yearPicker(){
  const birth=+current().date.slice(0,4)
  const top=[1,5].includes(tab)?todayYear():Math.max(todayYear(),y,...records.runs.map(r=>r.year))
  const counts={}
  for(const e of records.events){const k=e.period.slice(0,4);counts[k]=(counts[k]||0)+1}
  return `<label>${[1,5].includes(tab)?'事件':'驗證'}年度<select id="eventYear" onchange="A.selectYear(+this.value)">${tab===1&&across?'<option selected disabled>所有年度</option>':''}${list(Array.from({length:top-birth+1},(_,i)=>top-i),v=>opt(v,v+' 年'+(counts[v]?' · '+counts[v]+' 筆':'')+(records.runs.some(r=>r.year===v)?' · 已存分析':''),tab===1&&across?null:y))}</select></label>`
 }
 const {domains,subjects}=KB.life
 let filter='',across=false
 const jobCode=k=>Object.hasOwn(KB.jobs,k)
 const category=e=>e.domain||(jobCode(e.code)?'work':'other')
 const eventName=e=>{
  const kind=jobCode(e.code)?KB.jobs[e.code][0]:e.code.startsWith('OTHER:')?'其他 · '+e.code.slice(6):domains[category(e)]?.[1][e.kind]||''
  return safe([kind,e.title].filter(Boolean).join(' · ')||'其他事件')
 }
 const domainsMenu=selected=>list(Object.entries(domains),([key,[name]])=>opt(key,name,selected))
 const dates=(n,v,suffix)=>list(Array.from({length:n},(_,i)=>i+1),j=>opt(String(j).padStart(2,'0'),j+suffix,v))
 function kindMenu(d,k){
  return '<option value="">請選擇事件</option>'+list(Object.entries(domains[d][1]),([key,v])=>opt(key,v,k))+
   (d==='work'?'<optgroup label="本人職涯驗證">'+list(Object.entries(KB.jobs),([key,[v]])=>opt(key,v,k))+'</optgroup>':'')+opt('custom','其他（自行輸入）',k)
 }
 const chatForms=new WeakMap()
 let session=null
 function activeChat(s){return !!s&&s===session&&!sample&&linked?.id===s.profile&&[0,1].includes(page)}
 function reply(q,a){
  historyList.push([q,a]);$('q').value='';messages()
 }
 function parseMemo(raw){
  const q=raw.normalize('NFKC')
  const dateMatch=q.match(/(19\d{2}|20\d{2})(?:\s*(?:年|[.\/-])\s*(\d{1,2})(?:\s*(?:月|[.\/-])\s*(\d{1,2}))?)?/)
  const yy=dateMatch?+dateMatch[1]:/前年/.test(q)?todayYear()-2:/去年/.test(q)?todayYear()-1:/今年/.test(q)?todayYear():null
  const mm=dateMatch?.[2]||q.match(/(\d{1,2})月/)?.[1],dd=dateMatch?.[3]||q.match(/(\d{1,2})[日號]/)?.[1]
  const period=yy?[yy,mm,mm&&dd].filter(Boolean).map(v=>String(v).padStart(2,'0')).join('-'):''
  const event=[
   [/收到.*(資遣|裁員|裁撤)|資遣通知/,'work','JOB_NOTICE'],[/轉調|調回|內調|調職/,'work','JOB_TRANSFER'],[/被裁|資遣|裁員/,'work','JOB_EXIT'],[/升遷|晉升|升職|升任/,'work','promotion'],[/換工作|跳槽/,'work','JOB_NEW_EMPLOYER'],[/離職|辭職/,'work','resign'],[/退休/,'work','retire'],[/入職|到職/,'work','start'],[/創業/,'business','start'],[/再婚/,'marriage','remarry'],[/結婚/,'marriage','marry'],[/離婚/,'marriage','divorce'],[/畢業/,'school','degree'],[/留學/,'school','abroad'],[/開刀|手術/,'health','surgery'],[/住院/,'health','stay'],[/買房|買屋/,'wealth','purchase'],[/搬家|移居/,'other','move'],[/生了|生小孩|添丁/,'kin','birth'],[/練琴|學琴/,'hobby','music']
  ].find(([r])=>r.test(q))
  const exact=Object.entries(domains).flatMap(([d,[,ks]])=>Object.entries(ks).map(([k,t])=>[t,d,k])).find(([t])=>t.split('／').some(w=>q.includes(w)))
  const [,domain,kind]=event||exact||[null,'other','custom']
  const topic=/原生家庭|小時候|童年/.test(q)?1:/工作|職業|職涯|擅長|帶團隊/.test(q)?2:/夫妻|家人|父母|伴侶/.test(q)?3:/興趣|嗜好|價值觀/.test(q)?4:0
  return {period,domain,kind,topic,event:!!(event||exact),outcome:/沒有|沒被|並未|未曾/.test(q)?'無':/不確定|可能/.test(q)?'不確定':'有'}
 }
 function chatIntent(q){
  if(page>1||!q||/^(我的個性|我的興趣|我的專長|我的個性如何|我的個性特質|我適合什麼工作)$/.test(q))return false
  if(/^(查看|查詢|看|編輯|修改)?(我的)?(個人自述|自述紀錄|個人紀錄|人格紀錄|persona紀錄|自述|個人資料)$/i.test(q))return chatOpen('list','')
  if(/^(請)?(不要|取消|別)/.test(q))return false
  if(/^(查看|看)?我的紀錄$/.test(q))return chatOpen('list','')
  if(/^(新增|記下|記錄|紀錄|補充)(我的)?(個人自述|自述|人生事件|事件)$/.test(q))return chatOpen(q.includes('事件')?'life':'self','')
  const m=parseMemo(q)
  const update=/^(請|麻煩)?(幫我|替我|我要|我想)?(記下|紀錄|記錄|記住|登錄|補充|新增|更新|更正|修改|改成|儲存|驗證|記一筆|記一下)|^(我的)?(個人自述|個人特質|自述|人生事件|事件|persona)\s*[:：]/i.test(q)
  if(!update&&/[？?嗎呢]$|如何|怎麼|是否|會不會|能不能|適合|預測|想知道|明年|後年/.test(q))return false
  const self=/我(不喜|不愛|不善|向來|常常|是[EI][NS][TF][JP]|其實|平常|平時|個性|比較|很|不太|不喜歡|喜歡|習慣|擅長|傾向|通常|偏好|是個|是一個|內向|外向|的個性|的專長|的興趣)|說得很準|不符合我的|我的MBTI|我的人格|我的性格|我不是|我屬於/i.test(q)
  if(!update&&!self&&!(m.event&&(m.period||/我.*(了|過)/.test(q))))return false
  if(!update&&/回顧|對照|解讀|分析|我的紀錄/.test(q))return false
  const mode=/自述|個性|特質|persona/i.test(q)?'self':m.period||/事件/.test(q)||m.event&&!self?'life':'self'
  return chatOpen(/更正|修改|更新|改成/.test(q)?'list':mode,q)
 }
 async function chatOpen(mode='list',q=$('q').value.trim()){
  if(busy)return
  if(!linked||sample){
   show(`<div class="alpha"><h3>先選擇自己的命盤</h3><p>示範盤和未儲存的命盤不會寫入資料。選好後再輸入要記錄的內容。</p>${btn('選擇已存命盤',"$('modal').close();A.savedCharts()",'primary')}${btn(sample?'建立命盤':'儲存此盤',sample?"$('modal').close();edit()":"$('modal').close();A.profile(false)",'soft')}</div>`)
   return
  }
  const s=session={profile:linked.id,q,m:parseMemo(q)}
  show('<p>正在讀取此命盤的私人紀錄…</p>')
  try{
   const [own,book]=await Promise.all([api('?profile='+s.profile+'&self=1'),api('?profile='+s.profile)])
   if(!activeChat(s)||!$('modal').open)return
   s.notes=own.notes;s.events=book.events
   if(mode==='self')return memoForm()
   if(mode==='life'&&!s.events.some(e=>s.m.period&&e.period.slice(0,4)===s.m.period.slice(0,4)))return memoEvent()
   memoList()
  }catch(e){if(activeChat(s)&&$('modal').open)show('<p>'+safe(e.message)+'</p>')}
 }
 function memoList(){
  const s=session
  if(!activeChat(s))return
  const row=(e,i)=>`<details><summary>${e.period} · ${eventName(e)} · ${safe(e.outcome)}</summary><p>${safe(e.note)}</p>${btn('更正這筆事件','A.memoEvent('+i+')','soft')}</details>`
  show(`<div class="alpha bookForm"><h3>${safe(linked.name)} · 我的紀錄與驗證</h3>
   ${s.q?`<p>${safe(s.q)}</p><small>要新增，或選下方一筆紀錄更正？送出前可編修。</small>`:''}
   <div class="bar">${btn('＋ 個人自述','A.memoForm()','primary')}${btn('＋ 人生事件','A.memoEvent()','outline')}</div>
   <h3>個人自述 · ${s.notes.length}</h3>
   ${list(s.notes,(n,i)=>box(`<b>${SelfCheck.topics[n.topic]} · ${n.verdict}</b><p>${safe(n.statement)}</p><small>${stamp(n.updated)}</small>
    ${n.reference?`<details><summary>當時的 Buddy 解讀</summary><p style="white-space:pre-line">${safe(n.reference)}</p></details>`:''}
    ${btn('更正／驗證','A.memoForm('+i+')','outline')}${btn('刪除','A.eraseMemo('+i+')','soft')}`))||'<p>可記下自己的個性、工作偏好、家庭互動或與解讀不符之處。</p>'}
   <h3>人生事件 · ${s.events.length}</h3>
   ${list(s.events.map((e,i)=>({e,i})).sort((a,b)=>Number(b.e.period.slice(0,4)===s.m.period.slice(0,4))-Number(a.e.period.slice(0,4)===s.m.period.slice(0,4))),({e,i})=>row(e,i))}
   <small>個人自述不參與班級統計，不影響原始命盤推論。</small></div>`)
  $('modal').scrollTop=0
 }
 function memoEvent(i){
  const s=session
  if(!activeChat(s))return
  const old=s.events[i],m=s.m
  const seed=old||{code:jobCode(m.kind)?m.kind:'LIFE',domain:m.domain,kind:m.kind,note:s.q,title:m.kind==='custom'?s.q.slice(0,60):'',period:m.period||String(Math.min(year,todayYear())),outcome:m.outcome}
  editor(old?.id||'',true,seed,s)
 }
 function memoForm(i){
  const s=session
  if(!activeChat(s))return
  const old=s.notes[i],topic=old?.topic??s.m.topic
  s.old=old;s.id=old?.id||uid()
  s.persona=myReading().persona
  show(`<form class="alpha bookForm" autocomplete="off" id="selfForm" onsubmit="event.preventDefault();A.saveMemo(this)">
   <h3>${safe(linked.name)} · ${old?'更正':'新增'}個人自述</h3>
   <small>這筆自述會存至目前命盤，不參與統計。請避免填寫可辨識他人的資料。網站管理者可存取底層資料。</small>
   ${old&&s.q?`<p>原自述　${safe(old.statement)}</p><small>已帶入這次的文字，請確認完整內容後再儲存。</small>`:''}
   <label>主題<select name="topic" onchange="A.memoRef(+this.value)">${list(SelfCheck.topics,(t,j)=>opt(j,t,topic))}</select></label>
   <label>我的描述或實際例子<textarea name="statement" maxlength="500" required rows="4" placeholder="例如，我偏內向，但遇到團隊卡關時會主動帶頭。">${safe(s.q||old?.statement||'')}</textarea></label>
   <div id="memoRef"></div>
   <button class="primary">確認儲存自述</button>
   <button type="button" onclick="A.memoList()">返回紀錄／改記事件</button>
   <button type="button" onclick="$('modal').close()">取消</button></form>`)
  s.form=$('selfForm')
  memoRef(topic);$('modal').scrollTop=0
 }
 function memoRef(i){
  const s=session
  if(!activeChat(s))return
  const same=s.old?.topic===i
  s.reference=same?s.old.reference:SelfCheck.reference(s.persona,i)
  $('memoRef').innerHTML=`${s.reference?`<details open><summary>${same?'當時':'目前'}的 Buddy 解讀</summary><p style="white-space:pre-line">${safe(s.reference)}</p></details>`:'<small>此主題可先保留自述，暫無對應解讀。</small>'}
  <label>和我的經驗相符嗎？<select name="verdict">${list(s.reference?SelfCheck.ratings:['無對應解讀','尚未判斷'],r=>opt(r,r,same?s.old.verdict:s.reference?'尚未判斷':'無對應解讀'))}</select></label>`
 }
 async function saveMemo(f){
  const s=session
  if(!activeChat(s)||s.form!==f||busy)return
  const statement=f.statement.value.trim(),topic=+f.topic.value,verdict=f.verdict.value
  if(!statement)return alert('請先填入自述。')
  busy=true;f.inert=true
  try{
   await api('',{action:s.old?'selfEdit':'selfAdd',profile:s.profile,id:s.id,updated:s.old?.updated,topic,statement,verdict,reference:s.reference})
   if(activeChat(s)){
    $('modal').close()
    reply(s.old?'更正個人自述':'新增個人自述',linked.name+' · '+SelfCheck.topics[topic]+' 已儲存（'+verdict+'）。可在「我的紀錄」查看與更正。')
    session=null
   }
  }catch(e){alert(e.message)}finally{busy=false;f.inert=false}
 }
 async function eraseMemo(i){
  const s=session
  if(!activeChat(s)||busy||!confirm('刪除此筆自述和對照結果？'))return
  const n=s.notes[i]
  busy=true
  try{
   await api('',{action:'selfDelete',id:n.id,updated:n.updated,profile:s.profile})
   if(activeChat(s)){s.notes.splice(i,1);memoList()}
  }catch(e){alert(e.message)}finally{busy=false}
 }
 function editor(key='',direct=false,seed=null,chat=null){
  const e=direct?seed:records.events.find(t=>t.id===key)
  const d=e?category(e):direct?'work':filter||'health',k=e?(jobCode(e.code)?e.code:e.kind||'custom'):''
  const [yy,mm,dd]=(e?.period||String(direct?Math.min(year,todayYear()):y)).split('-')
  const birth=+(direct?linked:current()).date.slice(0,4)
  const title=e?.code.startsWith('OTHER:')?e.code.slice(6):e?.title||''
  show(`<form class="alpha bookForm" id="lifeForm" autocomplete="off" onsubmit="event.preventDefault();A.saveLife(this,'${key}')">
   <h3>${key?'編輯':'新增'}人生事件</h3>
   ${chat?`<p>${safe(chat.q)}</p><small>${key?'請修改下方原有資料。':'請核對日期、類別與對象，一次儲存一件事。'}</small><button type="button" onclick="A.memoList()">返回紀錄／改存自述</button>`:''}
   ${direct?`<p>${safe(linked.name)} · ${year>todayYear()?'只能登錄已過或當年度的事件，請確認年份。':'儲存後會切換至事件年份。'}</p>`:''}
   <small>僅供此帳戶回顧。請用稱謂，避免填寫姓名、病歷號或帳戶資料。編輯已參與統計的事件將自動撤回該筆統計。</small>
   <label>事件年份<select name="yr" required onchange="A.dateOptions(this.form)">${chat&&!key&&(!chat.m.period||+yy<birth||+yy>todayYear())?'<option value="" selected>請確認年份</option>':''}${list(Array.from({length:todayYear()-birth+1},(_,i)=>todayYear()-i),n=>opt(n,n+' 年',+yy))}</select></label>
   <div class="bar"><select name="month" aria-label="月份" onchange="A.dateOptions(this.form)"><option value="">月（選填）</option>${dates(12,mm,' 月')}</select>
   <select name="datePart" aria-label="日" ${mm?'':'disabled'}><option value="">日（選填）</option>${mm?dates(new Date(+yy,+mm,0).getDate(),dd,' 日'):''}</select></div>
   <label>領域<select name="domain" onchange="A.categoryChanged(this.form)">${domainsMenu(d)}</select></label>
   <label>事件種類<select name="kind" required onchange="A.configure(this.form)">${kindMenu(d,k)}</select></label>
   <small id="lifeHint"></small>
   <label><span id="titleLabel">事件名稱（選填）</span><input name="caption" maxlength="60" value="${safe(title)}" placeholder="例如 第一次鋼琴獨奏會"></label>
   <label>事件對象<select name="subject">${list(subjects,v=>opt(v,v,e?.subject||(d==='family'?'全家':'本人')))}</select></label>
   <label>發生情形<select name="outcome">${list(['有','無','不確定','不適用'],v=>opt(v,v,e?.outcome||'有'))}</select></label>
   <label>備註（選填）<textarea name="note" rows="3" maxlength="300" placeholder="當時發生了什麼？對自己有什麼影響？">${safe(e?.note||'')}</textarea></label>
   <label>填寫前看過當年分析嗎？<select name="seen">${opt('','未註記',e?.seen==null||e.seen===2?'':null)}${opt(0,'沒看過',e?.seen)}${opt(1,'看過',e?.seen)}</select></label>
   <button class="primary">${key?'儲存修改':'儲存事件'}</button>
   <button type="button" onclick="$('modal').close()">取消</button></form>`)
  if(chat)chatForms.set($('lifeForm'),{chat,key,id:key||uid()})
  if(direct)directForms.set($('lifeForm'),linked.id)
  configure($('lifeForm'))
  $('modal').scrollTop=0
 }
 function configure(f){
  const k=f.kind.value,job=jobCode(k)
  f.caption.required=k==='custom'
  $('titleLabel').textContent=k==='custom'?'事件名稱（必填）':'事件名稱（選填）'
  f.subject.disabled=job
  if(job)f.subject.value='本人'
  f.seen.required=job
  f.seen.options[0].textContent=job?'請選擇（必填）':'未註記'
  $('lifeHint').textContent=job?KB.jobs[k][1]+' 此項供本人職涯驗證，同期間限一次。':''
 }
 function timeline(){
  const entries=(across?records.events:annualEvents()).filter(e=>!filter||category(e)===filter)
  const years=[...new Set(records.events.map(e=>+e.period.slice(0,4)))]
  return `<div class="bar">${btn('＋ 新增人生事件','A.editor()','primary')+btn('個人對照與班級統計','A.tab(5)','outline')}<small>歷年共 ${records.events.length} 筆</small></div>
   <small>只記得年份也能登錄。可從事件領域選擇種類，或自行命名。</small>`+
   yearPicker()+`<div class="bar">${btn('所有年度','A.allYears()',across?'primary':'outline')}${list(years,v=>btn(v+' 年','A.selectYear('+v+')',!across&&v===y?'primary':'outline'))}</div>
   <label>篩選領域<select onchange="A.filterBy(this.value)">${opt('','全部領域',filter)}${domainsMenu(filter)}</select></label>
   <h3>${across?'歷年':y+' 年'}紀錄 · ${entries.length} 筆</h3>`+
   (list(entries,e=>box(`<small>${e.period}　${domains[category(e)][0]}　·　${safe(e.subject||'本人')}</small>
    <b>${eventName(e)}</b>　${e.outcome==='有'?'已發生':e.outcome==='無'?'未發生':e.outcome}
    ${e.note?`<p class="lifeNote">${safe(e.note)}</p>`:''}
    <small>${e.seen===2?'':e.seen?'填寫前已看過分析':'填寫前未看分析'}</small>
    <div class="bar">${btn('編輯',`A.editor('${e.id}')`,'outline')}${btn('事件解讀','A.at('+e.period.slice(0,4)+','+Object.keys(domains).indexOf(category(e))+')')}${btn('刪除',`A.del('${e.id}')`)}</div>`))||'<small>尚無符合的事件。點「新增人生事件」開始記錄。</small>')+
   (across?'':btn('核對 '+y+' 年職涯事件','A.tab(2)','outline'))
 }
 function verify(){
  const extras=annualEvents().filter(e=>!jobCode(e.code))
  const header=yearPicker()+btn('查看 '+y+' 年各領域解讀','A.at('+y+')','outline')+(extras.length?'<details><summary>人生事件簿 · '+extras.length+' 筆</summary><small>供年度回顧，獨立於六項職涯分析。</small>'+list(extras,e=>box(`<b>${e.period} · ${safe(e.subject)} · ${eventName(e)} · ${e.outcome}</b><small>${safe(e.note)}</small>`))+'</details>':'')
  if(!snapshot)return header+box(y+' 年已有 '+annualEvents().length+' 筆事件，尚未保存年度分析。')+btn('保存 '+y+' 年分析並核對','A.freeze()','primary')+btn('查看人生事件簿','A.tab(1)','outline')
  const a=snapshot,r=records.runs.find(k=>k.id===run)
  return header+`<h3>已保存的分析</h3><select aria-label="分析紀錄" onchange="A.run(this.value)">${list(records.runs.filter(k=>k.year===y),k=>opt(k.id,k.year+' · 保存於 '+stamp(k.created),run))}</select>
  <p>${a.year} 年　${new Date(r.created+28800000).getUTCFullYear()>=a.year?'回顧或當年分析':'年初前已保存'}</p>
  <small>以西曆年及事件類別配對。立春前需另核年柱。未填不代表沒有發生，評價只反映解說是否有幫助。</small>${detail('查看保存的推論依據',pmReport(a.personal)+trace(a))}${btn('新增事件','A.tab(1)','outline')}`+
  list(a.claims,q=>{
   const events=records.events.filter(e=>e.code===q.code&&+e.period.slice(0,4)===a.year)
   return question(a,q)+(list(events,e=>{
    const rating=records.reviews.find(v=>v.run===run&&v.event===e.id)?.rating
    return `<label>${e.period} · ${e.outcome}　${safe(e.title)} ${safe(e.note)}<small>${e.seen?'填寫前已看過分析':'填寫前未看分析'}</small><select onchange="A.rate('${e.id}','${q.code}',this.value)"><option disabled ${rating?'':'selected'}>評價這項解說</option>${list(['有幫助','部分有幫助','無幫助','待觀察'],v=>opt(v,v,rating))}</select></label>`
   })||(a.year>=new Date(Date.now()+28800000).getUTCFullYear()?'<small>年度尚未結束 · 待觀察</small>':'<small>尚未回報</small>'))
  })
 }
 const directForms=new WeakMap()
 let busy=false
 async function write(action,data,after=()=>{}){
  if(busy)return
  busy=true
  $('app').inert=true
  try{
   await api('',{action,id:uid(),profile:id,...data})
   after();await load(['event','editEvent'].includes(action)?'已儲存至 '+data.period.slice(0,4)+' 年。':'已更新私人紀錄。');if(['event','editEvent'].includes(action))window.scrollTo(0,0)
  }catch(e){alert(e.message);if(action==='review')await load()}
  finally{busy=false;$('app').inert=false}
 }
 return {shelfAction,commitShelf,openMemos(key){if(!shelf.some(p=>p.id===key))return;restore(key,false);return chatOpen('list','')},chatIntent,chatOpen,memoForm,memoRef,memoList,memoEvent,saveMemo,eraseMemo,refreshPatterns,patternRows:()=>library,open,profile,reading,shareEvent,
 recordHere(){if(!busy&&linked&&!sample&&page<2)editor('',true)},
 homeChart(on){return write(on?'home':'forgetHome',{})},
 contribute(key){
  const e=records.events.find(t=>t.id===key)
  if(e)return write('share',{id:key,version:Trial.version,revision:e.updated??e.created,consent:true},()=>{$('modal').close()})
 },
 unshare(key){if(key||confirm('撤回所有命盤已加入的班級統計？個人事件會保留。'))return write(key?'withdraw':'withdrawAll',key?{id:key}:{})},
attachLife,reviewYear,reviewPrompt,mountLife,savedCharts,restore,storeChart,saveProfile,inspect,pmEdit,pmTest,pmChange,pmSave,pmSwitch,
 async editJobs(){
  await open(4)
  if(page===8&&tab===4&&$('jobRules')){$('jobRules').open=true;$('jobRules').scrollIntoView?.()}
 },
 async editTen(seq){
  await open(4)
  if(page!==8||tab!==4||!$('tenManager'))return
  $('tenManager').open=true
  $('tenManager').scrollIntoView?.()
  if(seq!==undefined)pmEdit(seq)
 },
 stopTen(i){
  const t=TenStudy.templates[i]
  return write('pattern',{op:'save',id:t.pid,body:t.body,base:0})
 },
 stopJob(i){
  const t=Occupation.templates[i]
  return write('pattern',{op:'save',id:t.pid,body:t.body,base:0})
 },
 stopDefault(i){
  const t=Character.templates[i]
  return write('pattern',{op:'save',id:t.pid,body:t.body,base:0})
 },
 pmLevel(level){
  draft.level=level
  for(const c of draft.rules){
   if(level===1||level>=4)c.layer=0
   if(level>=4&&c.type==='ref')Object.assign(c,pmRule())
   if(c.type==='ref'){
    const [ids]=PM.choices('ref',level,library)
    if(!ids.includes(c.a))c.a=ids[0]||''
   }
  }
  pmRows()
 },
 pmDomain(d){draft.domain=d;draft.target=Object.keys(PM.targets(d))[0];pmTarget()},
 pmTargetSet(v){draft.target=v;pmTarget()},pmCustom(v){draft.custom=v.trim()},locate(g,z){$('oStem').value=g;$('oZ').value=z;inspect()},
 exportGraph(){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(Ontology.graph,null,2)],{type:'application/json'}))
  link.download='Buddy-Ontology.json';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 },
 tab(i){if(busy)return;tab=i;across=false;filter='';load();window.scrollTo(0,0)},pick(v){if(busy)return;filter='';across=false;id=v;run='';other=null;if(!v){linked=null;resetJournal();date='1992-08-14';time='08:00';sex=0;sample=true;calculate(false);y=year}return load()},
 years(f){const [v,w]=f.querySelectorAll('input');if(!v.value)return v.focus();y=+v.value;year=y;other=+w.value||null;draw()},
 async at(v,index){
  if(busy)return
  y=v;other=null;run='';tab=0;across=false;filter=''
  await load()
  if(page!==8||tab!==0||y!==v)return
  const area=Object.keys(domains)[index],panel=$('lifeAnnual')
  const item=area&&panel?.querySelector('.lifeGroup[data-area="'+area+'"]')
  if(item)item.open=true
  ;(item||panel)?.scrollIntoView?.({behavior:'smooth'})
 },editor,configure,
 filterBy(v){filter=v;draw()},allYears(){across=true;draw()},
 categoryChanged(f){
  f.kind.innerHTML=kindMenu(f.domain.value,'')
  f.subject.value=f.domain.value==='family'?'全家':'本人'
  configure(f)
 },
 dateOptions(f){
  const m=+f.month.value,d=f.datePart
  d.disabled=!m
  d.innerHTML='<option value="">日（選填）</option>'+(m?dates(new Date(+f.yr.value,m,0).getDate(),d.value,' 日'):'')
 },
 saveLife(f,key){
  const job=jobCode(f.kind.value),period=[f.yr.value,f.month.value,f.datePart.value].filter(Boolean).join('-')
  const data={code:job?f.kind.value:'LIFE',domain:f.domain.value,kind:f.kind.value,title:f.caption.value.trim(),subject:job?'本人':f.subject.value,
   period,outcome:f.outcome.value,note:f.note.value.trim(),seen:f.seen.value===''?2:+f.seen.value}
  if(directForms.has(f)){
   const profile=directForms.get(f)
   if(busy||sample||linked?.id!==profile||page>1)return
   busy=true;f.inert=true
   const entry=chatForms.get(f)
   if(entry&&(!activeChat(entry.chat)||entry.key!==key)){busy=false;f.inert=false;return}
   return api('',{action:key?'editEvent':'event',id:entry?.id||uid(),profile,...data}).then(()=>{
    directForms.delete(f)
    if(linked?.id!==profile||page>1)return
    if($('lifeForm')===f)$('modal').close()
    year=+period.slice(0,4)
    if(entry){
     session=null
     render(page)
     reply(key?'更正人生事件':'新增人生事件',linked.name+' · '+period+' '+domains[data.domain][0]+'已儲存。輸入「'+year+' 年人生事件解讀」可逐年核對。')
     document.querySelector?.('aside')?.scrollIntoView?.({block:'center'})
     return
    }
    yearFocus=data.domain;go(0)
    $('readingStatus').textContent=year+' 年事件已儲存 · '+linked.name
   }).catch(err=>alert(err.message)).finally(()=>{busy=false;f.inert=false})
  }
  if(key)data.id=key
  return write(key?'editEvent':'event',data,()=>{$('modal').close();y=+period.slice(0,4);other=null;run='';filter='';across=false})
 },
 selectYear(v){if(busy)return;across=false;y=v;year=y;run='';other=null;if([1,5].includes(tab))draw();else return load()},
 event(f){
  const code=f.job.value==='OTHER'?'OTHER:'+f.custom.value.trim():f.job.value
  const period=[y,f.month.value,f.datePart.value].filter(Boolean).join('-')
  return write('event',{code,period,outcome:f.outcome.value,note:f.note.value.trim(),seen:+f.seen.value},()=>{run=''})
 },
 freeze(){write('freeze',{year:y,version:PM.version(library)},()=>{tab=2;run=records.runs.find(k=>k.version===PM.version(library)&&k.year===y)?.id||'';window.scrollTo(0,0)})},
 run(v){run=v;load()},rate(key,code,rating){write('review',{id:key,code,rating,run})},
 del(key){if(confirm('刪除此事件及其評價？'))write('removeEvent',{id:key})},
 manage(){if(confirm('永久刪除「'+current().name+'」的命盤、全部分析、自述、事件、評價和統計參與紀錄？另存的問答會保留。'))write('removeProfile',{id,expectedName:current().name},()=>{id='';linked=null;tab=0;resetJournal();sample=true;date='1992-08-14';time='08:00';sex=0;calculate(false);y=year})}}
})()
