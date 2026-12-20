let recording=false,caseName='',thread='',cache=[],viewNo=0,activeFilter='全部',pending=new Map(),failed=new Map(),loadSeq=0
const stamp=t=>new Date(t).toLocaleString('zh-TW',{hour12:false,timeZone:'Asia/Taipei'})
function resetJournal(enabled=false,label=''){
 recording=enabled;caseName=label.trim()||'未命名命盤';thread=enabled?crypto.randomUUID():''
}
function journalBar(){
 const state=failed.size?'有 '+failed.size+' 則未儲存':pending.size?'正在儲存…':recording?'已開啟紀錄 · '+esc(caseName):'本次問答未開啟紀錄'
 return '<div class="row"><small role="status">'+state+'</small>'+btn(failed.size?'重試':recording?'停止記錄':'開啟紀錄',failed.size?'retrySaves()':'switchJournal()','soft')+'</div>'
}
function refreshBar(){if($('journalBar'))$('journalBar').innerHTML=journalBar()}
const notice='選擇保存後，會將出生資料、命盤和問答存入此帳號的網站資料庫，直到你刪除。其他一般使用者無法查看，網站管理者可存取資料庫。請用代稱，避免填入可辨識他人的資訊。'
function switchJournal(){
 if(recording){recording=false;refreshBar();return}
 show('<h3>開啟對話紀錄</h3><p>'+notice+'</p><label>命盤代稱（選填）<input id="nickname" maxlength="30" placeholder="例如：命例 A"></label><p>只保存接下來的新問答。</p>'+btn('同意並開始記錄','enableLog()','primary'))
}
function enableLog(){resetJournal(true,$('nickname').value);$('modal').close();refreshBar()}
async function callJournal(data){
 let r=await fetch('/api/journal',data?{method:'POST',headers:{'Content-Type':'application/json','X-Buddy':'journal'},body:JSON.stringify(data)}:{cache:'no-store'})
 if(!r.ok)throw new Error(r.status===401?'請先登入':'無法存取紀錄')
 return r.json()
}
function track(q,a){
 if(!recording)return
 const payload={action:'record',id:crypto.randomUUID(),session:thread,chart:{date,time,sex,name:caseName,pillars:cols.join(' '),luck:(cycle||'起運前')+' · '+annual()+'年'},question:q,answer:a,year}
 persist(payload)
}
function persist(data){
 failed.delete(data.id)
 let p=callJournal(data).then(r=>{if(!r.ok)throw Error()}).catch(()=>failed.set(data.id,data)).finally(()=>{pending.delete(data.id);refreshBar()})
 pending.set(data.id,p);refreshBar()
}
function retrySaves(){for(let v of [...failed.values()])persist(v)}
function journalPage(){
 $('app').innerHTML='<section class="pad full archive"><div class="row"><h2>我的紀錄與驗證</h2>'+btn('回到命盤','go(0)','outline')+'</div><p class="meta">依登入帳號分開保存 · 台北時間</p><h3>已存命盤</h3><div id="chartShelf" class="alpha">讀取中…</div><h3>人生事件</h3>'+btn('人生事件簿','A.open(1)','outline')+btn('個人對照','A.open(5)','outline')+btn('逐項驗證','A.open(2)','outline')+'<h3>問答與驗證</h3><div id="entryList" aria-live="polite">讀取中…</div></section>'
 A.savedCharts(true)
 loadLog()
}
async function loadLog(){
 let seq=++loadSeq
 try{
  await Promise.all([...pending.values()])
  const data=await callJournal()
  if(seq!==loadSeq||!$('entryList'))return
  cache=data.readings.map(r=>({...r,profile:JSON.parse(r.chart),checks:data.observations.filter(c=>c.reading_id===r.id)}))
  listLog()
 }catch(e){if(seq===loadSeq&&$('entryList'))$('entryList').innerHTML='<p>未能讀取，請確認已登入再試。</p><a target="_top" href="/signin-with-chatgpt?return_to=/">登入</a> '+btn('重新讀取','loadLog()','outline')}
}
function listLog(){
 const filters=['全部','待驗證','符合','部分符合','不符合','無法判斷']
 let rows=cache.map((r,i)=>{
  const c=r.profile,status=r.checks[0]?.outcome||'待觀察'
  if(activeFilter!=='全部'&&(activeFilter==='待驗證'?status!=='待觀察':status!==activeFilter))return ''
  return '<article><div class="row"><b>'+esc(c.name)+' · '+r.year+' 年</b><span class="badge">'+status+'</span></div><small>'+stamp(r.created)+' · '+esc(c.pillars)+'</small><p>'+esc(r.question)+'</p>'+btn('查看與驗證','openLog('+i+')','primary')+' '+btn('載入命盤並接續對話','resumeLog('+i+')','outline')+'</article>'
 }).join('')
 $('entryList').innerHTML=(failed.size?'<p>有未儲存的問答，請回到命盤重試。</p>':'')+'<div class="chips">'+filters.map((x,i)=>btn(x,"filterLog("+i+")",x===activeFilter?'selected':'')).join('')+'</div>'+(rows||'<p>'+(cache.length?'這個分類還沒有紀錄。':'還沒有儲存的問答。建立命盤時勾選「保存本次問答」，或在對話框上方開啟紀錄。')+'</p>')+'<p class="meta">驗證標記由使用者自行填寫，只供回顧。可在單則紀錄內刪除問答與其驗證。</p>'
}
function filterLog(i){activeFilter=['全部','待驗證','符合','部分符合','不符合','無法判斷'][i];listLog()}
function openLog(i){
 viewNo=i
 let r=cache[i],c=r.profile
 $('entryList').innerHTML=btn('返回列表','listLog()','outline')+'<article><h3>'+esc(c.name)+'</h3><small>'+stamp(r.created)+'</small><p>'+esc(c.date)+' '+esc(c.time)+' · '+(c.sex?'男':'女')+'命<br>年月日時　'+esc(c.pillars)+'<br>'+r.year+' 年 · '+esc(c.luck)+'</p><b>當時的問題</b><p>'+esc(r.question)+'</p><b>當時的回答</b><p class="original">'+esc(r.answer)+'</p></article><h3>驗證歷程</h3>'+r.checks.map(v=>'<article><b>'+v.outcome+'</b> '+esc(v.occurred||'未指定事件日期')+'<p>'+esc(v.note)+'</p><small>記錄於 '+stamp(v.created)+'</small></article>').join('')+'<form id="checkForm" onsubmit="saveCheck(event)"><label>事件日期（選填）<input id="happened" type="date"></label><label>核對結果<select id="resultType">'+['待觀察','符合','部分符合','不符合','無法判斷'].map(s=>'<option>'+s+'</option>').join('')+'</select></label><label>實際發生的事<textarea required id="what" maxlength="2000" rows="4" placeholder="哪部分符合？有哪些差異？"></textarea></label><button class="primary">新增驗證</button><small id="feedback" role="status"></small></form>'+btn('刪除此則問答及驗證','removeLog()','danger')
 window.scrollTo(0,0)
}
async function saveCheck(e){
 e.preventDefault()
 const r=cache[viewNo],note=$('what').value.trim(),form=e.target,feedback=$('feedback')
 if(!note){feedback.textContent='請填寫實際情況';return}
 const data={action:'verify',id:r.id,note,occurred:$('happened').value,outcome:$('resultType').value}
 form.querySelector('button').disabled=true
 try{await callJournal(data);r.checks.unshift({...data,created:Date.now()});if(form.isConnected)openLog(viewNo)}
 catch{feedback.textContent='尚未儲存，請重試。';form.querySelector('button').disabled=false}
}
async function removeLog(){
 let r=cache[viewNo]
 if(!confirm('永久刪除此則問答及全部驗證？刪除後無法復原。'))return
 try{await callJournal({action:'delete',id:r.id});if(thread===r.session_id){historyList=[];last=''}if(page===5)await loadLog()}
 catch{alert('刪除失敗，請重試。')}
}
function resumeLog(i){
 let r=cache[i],c=r.profile
 const saved=cache.filter(x=>x.session_id===r.session_id).reverse().map(x=>[x.question,x.answer])
 linked=null;date=c.date;time=c.time;sex=c.sex;sample=false;calculate()
 resetJournal(true,c.name);thread=r.session_id
 historyList=saved;last=historyList.at(-1)?.[0]||''
 year=r.year;go(0)
}
