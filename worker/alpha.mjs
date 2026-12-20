export async function alpha(req,env){
 const owner=req.headers.get('oai-authenticated-user-id')
 if(!owner)return send({error:'請先登入'},401)
 const stmt=(sql,...a)=>env.DB.prepare(sql).bind(owner,...a)
 const list=async(sql,...a)=>(await stmt(sql,...a).all()).results
 const first=async(sql,...a)=>(await list(sql,...a))[0]
 const library=async()=>(await list('SELECT seq,pid,rev,enabled,body,created FROM pattern_revisions WHERE owner_id=? ORDER BY seq DESC')).map(r=>({...r,body:JSON.parse(r.body)}))
 const done=()=>send({ok:true})
 const bad=(error='請檢查欄位')=>send({error},400)
 const missing=()=>send({error:'查無此紀錄'},404)
 const today=new Date(Date.now()+28800000).toISOString().slice(0,10)
 try{
  const url=new URL(req.url)
  if(req.method==='GET'){
   if(url.searchParams.has('trial')){
    const admin=!!env.BUDDY_TRIAL_OWNER&&owner===env.BUDDY_TRIAL_OWNER
    const home=await first('SELECT profile FROM trial_preferences WHERE owner_id=?')
    const choices=await list('SELECT event,category,annual,signal,observed,version,accepted FROM trial_choices WHERE owner_id=? ORDER BY annual DESC')
    const stats=admin?(await env.DB.prepare(`SELECT category,COUNT(DISTINCT owner_id) AS participants,
     COUNT(*) AS total,SUM(signal*observed) AS both,SUM(signal*(1-observed)) AS counter,
     SUM((1-signal)*observed) AS missed,SUM((1-signal)*(1-observed)) AS neither,SUM(blind) AS unseen
     FROM trial_choices WHERE version=? GROUP BY category HAVING COUNT(DISTINCT owner_id)>=5`).bind(Trial.version).all()).results:[]
    return send({admin,home:home?.profile||'',choices,stats})
   }
   if(url.searchParams.has('patterns'))return send({library:await library()})
   const profile=url.searchParams.get('profile')
   if(url.searchParams.has('self')&&uuid(profile))return send({notes:await list('SELECT id,topic,statement,verdict,reference,created,updated FROM self_notes WHERE owner_id=? AND profile=? ORDER BY updated DESC',profile)})
   if(url.searchParams.has('test')&&uuid(profile))return send({events:await list('SELECT period,code,domain,kind,subject,title,outcome,seen FROM life_events WHERE owner_id=? AND profile=?',profile)})
   if(!profile)return send({library:url.searchParams.has('charts')?[]:await library(),profiles:await list('SELECT id,chart FROM chart_profiles WHERE owner_id=? ORDER BY created DESC')})
   const summary=url.searchParams.has('summary')||url.searchParams.has('run')
   const book=summary&&url.searchParams.has('book')
   const events=book?await list('SELECT period,code,domain,kind,subject,title,outcome FROM life_events WHERE owner_id=? AND profile=? ORDER BY period DESC,created DESC',profile):summary?[]:await list('SELECT id,code,period,outcome,note,seen,created,domain,kind,subject,title,updated FROM life_events WHERE owner_id=? AND profile=? ORDER BY period DESC,created DESC',profile)
   const runs=await list('SELECT id,year,version,created FROM analysis_runs WHERE owner_id=? AND profile=? ORDER BY year DESC,created DESC',profile)
   const reviews=summary?[]:await list('SELECT r.run,r.code,r.event,r.rating FROM claim_reviews r JOIN analysis_runs a ON a.owner_id=r.owner_id AND a.id=r.run WHERE r.owner_id=? AND a.profile=?',profile)
   const run=url.searchParams.get('run')
   if(run){
    const record=await first('SELECT snapshot FROM analysis_runs WHERE owner_id=? AND profile=? AND id=?',profile,run)
    if(!record)return missing()
    const claims=await list('SELECT body FROM claims WHERE owner_id=? AND run=? ORDER BY rowid',run)
    return send({...JSON.parse(record.snapshot),claims:claims.map(x=>JSON.parse(x.body))})
   }
   return send({events,runs,reviews})
  }
  if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('X-Buddy')!=='alpha'||req.headers.get('Content-Type')!=='application/json')return send({},403)
  const body=await req.text()
  if(body.length>5000)return bad()
  const v=JSON.parse(body)
  if(!uuid(v?.id))return bad()
  const {id,action,profile,year,code,period,outcome,note,seen,run,rating}=v,now=Date.now()
  if(action==='pattern'){
   const rows=await library()
   const old=rows.find(r=>r.pid===id)
   if(!Number.isInteger(v.base)||v.base!==(old?.rev||0))return bad('版本已更新，請重新開啟模式管理。')
   if(!['save','on','off'].includes(v.op)||(!old&&v.op!=='save'))return bad()
   const p=v.op==='save'?v.body:old.body
   const error=PM.validate(p,rows)
   if(error)return bad(error)
   const data=Object.fromEntries(['name','level','status','domain','target','custom','source','text','question'].map(k=>[k,p[k]]))
   data.rules=p.rules.map(({type,layer,a,b,mode})=>({type,layer,a,b,mode}))
   await stmt('INSERT INTO pattern_revisions(owner_id,pid,rev,enabled,body,created) VALUES(?,?,?,?,?,?)',id,v.base+1,v.op==='on'?1:0,JSON.stringify(data),now).run()
   return done()
  }
  const nameKey=name=>name.trim().replace(/[A-Z]/g,ch=>ch.toLowerCase())
  const conflict=()=>bad('同一帳戶已有這個名稱。請載入已存命盤，或換一個名稱，原命盤不會被覆蓋。')
  if(action==='profile'){
   const {name,date,time,sex}=v
   if(!day(date)||date<'1901-01-01'||date>today)return bad('出生日期須介於 1901 年 1 月 1 日與今天之間。')
   if(typeof time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||![0,1].includes(sex))return bad('請確認出生時間與排運方式。')
   if(!str(name,30)||v.consent!==true)return bad('請確認命盤代稱和儲存同意。')
   const chart={name:name.trim(),date,time,sex,consent:'private-1'}
   const byName=()=>first("SELECT id,chart FROM chart_profiles WHERE owner_id=? AND lower(trim(json_extract(chart,'$.name')))=?",nameKey(name))
   const original=row=>{
    const p=JSON.parse(row.chart)
    return p.date===date&&p.time===time&&p.sex===sex?send({ok:true,profile:row,existing:true}):conflict()
   }
   const existing=await byName()
   if(existing)return original(existing)
   const inserted=await stmt('INSERT INTO chart_profiles VALUES(?,?,?,?) ON CONFLICT DO NOTHING',id,JSON.stringify(chart),now).run()
   const saved=await byName()
   if(!saved)return bad('無法確認儲存結果，請重試。')
   if(!inserted.meta.changes||saved.id!==id)return original(saved)
   return send({ok:true,profile:saved})
  }
  if(action==='withdrawAll'){
   await stmt('DELETE FROM trial_choices WHERE owner_id=?').run()
   return done()
  }
  if(action==='withdraw'){
   await stmt('DELETE FROM trial_choices WHERE owner_id=? AND event=?',id).run()
   return done()
  }
  if(action==='forgetHome'){
   await stmt('DELETE FROM trial_preferences WHERE owner_id=?').run()
   return done()
  }
  if(!uuid(profile))return bad()
  const item=await first('SELECT chart FROM chart_profiles WHERE owner_id=? AND id=?',profile)
  if(!item)return missing()
  const c=JSON.parse(item.chart),birth=+c.date.slice(0,4)
  if(['selfAdd','selfEdit','selfDelete'].includes(action)){
   const old=await first('SELECT * FROM self_notes WHERE owner_id=? AND profile=? AND id=?',profile,id)
   if(action!=='selfAdd'&&!old)return missing()
   if(old&&v.updated!==old.updated)return bad('這筆自述已有新版，請重新開啟。')
   if(action==='selfDelete'){
    await stmt('DELETE FROM self_notes WHERE owner_id=? AND profile=? AND id=? AND updated=?',profile,id,old.updated).run()
    return done()
   }
   const {topic,statement,verdict}=v
   if(!Number.isInteger(topic)||!SelfCheck.topics[topic]||!str(statement,500)||!SelfCheck.ratings.includes(verdict))return bad('請核對主題、自述與驗證結果。')
   const reference=old&&topic===old.topic?old.reference:SelfCheck.reference(analyzeCareer(c,birth,Solar,await library()).persona,topic)
   if(reference!==v.reference)return bad('對照內容已變動，請重新載入後核對。')
   if(!reference&&!['尚未判斷','無對應解讀'].includes(verdict))return bad('此主題暫無對應解讀。')
   if(action==='selfAdd'){
    if(old)return bad('已經儲存過這筆資料。')
    await stmt('INSERT INTO self_notes(owner_id,profile,id,topic,statement,verdict,reference,created,updated) VALUES(?,?,?,?,?,?,?,?,?)',profile,id,topic,statement.trim(),verdict,reference,now,now).run()
   }else{
    const changed=await env.DB.prepare('UPDATE self_notes SET topic=?,statement=?,verdict=?,reference=?,updated=? WHERE owner_id=? AND profile=? AND id=? AND updated=?').bind(topic,statement.trim(),verdict,reference,now,owner,profile,id,old.updated).run()
    if(!changed.meta.changes)return bad('紀錄已變更，請重新開啟。')
   }
   return done()
  }
  if(action==='home'){
   await stmt('INSERT INTO trial_preferences(owner_id,profile) VALUES(?,?) ON CONFLICT(owner_id) DO UPDATE SET profile=excluded.profile',profile).run()
   return done()
  }
  if(action==='share'){
   if(v.consent!==true||v.version!==Trial.version)return bad('請重新確認班級統計說明。')
   const e=await first('SELECT code,domain,kind,period,subject,outcome,seen,created,updated FROM life_events WHERE owner_id=? AND profile=? AND id=?',profile,id)
   if(!e)return missing()
   if((e.updated??e.created)!==v.revision||!Trial.eligible(e,+today.slice(0,4)))return bad('事件已更新或不符合統計條件，請重新核對。')
   const yr=+e.period.slice(0,4),domain=Trial.category(e)
   if(yr<birth||yr>birth+110)return bad()
   const signal=Trial.check(analyzeCareer(c,yr,Solar),domain).signal
   const added=await stmt(`INSERT OR IGNORE INTO trial_choices(owner_id,event,category,annual,signal,observed,blind,version,accepted)
    SELECT ?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM life_events WHERE owner_id=? AND profile=? AND id=? AND COALESCE(updated,created)=?)`,
    id,domain,yr,+signal,+(e.outcome==='有'),+(e.seen===0),Trial.version,now,owner,profile,id,v.revision).run()
   if(!added.meta.changes)return bad('每個帳戶同一年度、領域限一筆。請先撤回原本的統計或重新整理。')
   return done()
  }
  if(action==='renameProfile'||action==='removeProfile'){
   if(v.expectedName!==undefined&&v.expectedName!==c.name)return bad('命盤名稱已變動，請重新載入再確認。')
   if(action==='renameProfile'){
    if(!str(v.name,30))return bad('請填寫命盤名稱，最多 30 字。')
    const name=v.name.trim()
    const changed=await env.DB.prepare('UPDATE OR IGNORE chart_profiles SET chart=? WHERE owner_id=? AND id=? AND chart=?').bind(JSON.stringify({...c,name}),owner,profile,item.chart).run()
    if(!changed.meta.changes)return conflict()
   }else{
    const removed=await stmt('DELETE FROM chart_profiles WHERE owner_id=? AND id=? AND chart=?',profile,item.chart).run()
    if(!removed.meta.changes)return bad('命盤已變動，請重新載入。')
   }
   return done()
  }
  if(action==='freeze'){
   if(!Number.isInteger(year)||year<birth||year>birth+110)return bad()
   const rows=await library(),version=PM.version(rows)
   if(v.version&&v.version!==version)return bad('啟用中的模式已變更，請重新載入。')
   const {claims,...snapshot}=analyzeCareer(c,year,Solar)
   Character.apply(snapshot,rows)
   snapshot.personal=PM.report(snapshot,rows)
   snapshot.version=version
   if(await first('SELECT id FROM analysis_runs WHERE owner_id=? AND profile=? AND year=? AND version=?',profile,year,version))return done()
   await env.DB.batch([stmt('INSERT INTO analysis_runs VALUES(?,?,?,?,?,?,?)',id,profile,year,version,JSON.stringify(snapshot),now),...claims.map(q=>stmt('INSERT INTO claims VALUES(?,?,?,?)',id,q.code,JSON.stringify(q)))])
   return done()
  }
  if(action==='removeEvent'){
   await stmt('DELETE FROM life_events WHERE owner_id=? AND profile=? AND id=?',profile,id).run()
   return done()
  }
  const adding=action==='event',editing=action==='editEvent'
  const custom=typeof code==='string'&&code.startsWith('OTHER:')
  const life=code==='LIFE'
  const job=typeof code==='string'&&Object.hasOwn(KB.jobs,code)
  if(adding||editing){
   const domain=job?'work':custom?'other':v.domain,kind=life?v.kind:'',subject=v.subject??'本人',title=v.title??''
   if(life){
    if(typeof domain!=='string'||!Object.hasOwn(KB.life.domains,domain)||typeof kind!=='string'||!(kind==='custom'||Object.hasOwn(KB.life.domains[domain][1],kind)))return bad('請選擇事件領域與種類')
   }else if(custom){
    if(!str(code.slice(6),60)||code.slice(6)!==code.slice(6).trim()||/[\x00-\x1f]/.test(code))return bad('請填寫其他事件名稱，限 60 字。')
   }else if(!job)return bad()
   if(!KB.life.subjects.includes(subject)||(job&&subject!=='本人')||typeof title!=='string'||title.length>60||/[\x00-\x1f]/.test(title)||(kind==='custom'&&!title.trim()))return bad('請確認對象和事件名稱，名稱限 60 字。')
   if(typeof period!=='string'||!/^\d{4}(-\d\d(-\d\d)?)?$/.test(period)||!day((period+'-01-01').slice(0,10))||period<c.date.slice(0,period.length)||period>today.slice(0,period.length))return bad('請填寫出生後至今天的有效日期')
   if(!['有','無','不確定','不適用'].includes(outcome)||typeof note!=='string'||note.length>300||!(life?[0,1,2]:[0,1]).includes(seen))return bad('請核對結果及備註，備註限 300 字。')
   const savedCode=life?'LIFE:'+id:code
   const old=await first('SELECT code,period,outcome,seen FROM life_events WHERE owner_id=? AND profile=? AND id=?',profile,id)
   if(adding&&old)return done()
   if(editing&&!old)return missing()
   if(editing&&(old.code!==savedCode||old.period!==period||old.outcome!==outcome||old.seen!==seen)&&await first('SELECT event FROM claim_reviews WHERE owner_id=? AND event=?',id))return bad('已評價的職涯事件只能修改名稱與備註，避免改變既有核對結果。')
   if(!life){
    const prev=await list('SELECT period FROM life_events WHERE owner_id=? AND profile=? AND code=? AND id<>?',profile,code,id)
    if(prev.some(e=>period.startsWith(e.period)||e.period.startsWith(period)))return bad('同期間已有此類驗證紀錄，請編輯原紀錄。')
   }
   const fields=[savedCode,period,outcome,note,seen,domain,kind,subject,title.trim(),now]
   if(editing)await env.DB.batch([stmt('DELETE FROM trial_choices WHERE owner_id=? AND event=?',id),env.DB.prepare('UPDATE life_events SET code=?,period=?,outcome=?,note=?,seen=?,domain=?,kind=?,subject=?,title=?,updated=? WHERE owner_id=? AND profile=? AND id=?').bind(...fields,owner,profile,id)])
   else await stmt('INSERT INTO life_events(owner_id,id,profile,code,period,outcome,note,seen,domain,kind,subject,title,created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)',id,profile,...fields).run()
   return done()
  }
  if(!job)return bad()
  if(action==='review'){
   if(!uuid(run)||!['有幫助','部分有幫助','無幫助','待觀察'].includes(rating))return bad()
   const match=await first('SELECT e.id FROM life_events e JOIN analysis_runs a ON e.profile=a.profile AND e.owner_id=a.owner_id JOIN claims c ON c.run=a.id AND c.owner_id=a.owner_id AND c.code=e.code WHERE e.owner_id=? AND e.profile=? AND e.id=? AND a.id=? AND e.code=? AND substr(e.period,1,4)=CAST(a.year AS TEXT)',profile,id,run,code)
   if(!match)return missing()
   await stmt('INSERT INTO claim_reviews VALUES(?,?,?,?,?,?) ON CONFLICT(owner_id,run,code,event) DO UPDATE SET rating=excluded.rating,created=excluded.created',run,code,id,rating,now).run()
   return done()
  }
  return bad()
 }catch(e){return e instanceof SyntaxError?bad():send({error:'無法完成，請重新整理後核對紀錄。'},503)}
}
