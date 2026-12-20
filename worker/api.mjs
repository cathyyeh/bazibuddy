const send=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(v)
const str=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n
const day=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x
const invalid=()=>send({error:'資料格式不符'},400)
export async function journal(req,env){
 const url=new URL(req.url),user=req.headers.get('oai-authenticated-user-id')
 if(!user)return send({error:'請先登入'},401)
 const db=env.DB
 const stmt=(sql,...values)=>db.prepare(sql).bind(user,...values)
 const rows=async(sql,...args)=>(await stmt(sql,...args).all()).results
 try{
  if(req.method==='GET'){
   const readings=await rows('SELECT id,session_id,chart,question,answer,year,version,created FROM readings WHERE owner_id=? ORDER BY created DESC,id DESC')
   const observations=await rows('SELECT reading_id,outcome,occurred,note,created FROM observations WHERE owner_id=? ORDER BY created DESC')
   return send({readings,observations})
  }
  if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')!=='application/json'||req.headers.get('X-Buddy')!=='journal')return send({},403)
  if(Number(req.headers.get('Content-Length'))>65536)return invalid()
  const payload=await req.text()
  if(payload.length>32000)return invalid()
  const data=JSON.parse(payload)
  if(!uuid(data?.id))return invalid()
  const {id,action}=data
  if(action==='record'){
   const {session,chart:c,question,answer,year}=data
   if(!uuid(session)||!day(c?.date)||c.date<'1901-01-01'||c.date>'2099-12-31'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time)||![0,1].includes(c.sex)||!str(c.name,30)||!str(c.pillars,30)||!str(c.luck,40)||!str(question,300)||!str(answer,12000)||!Number.isInteger(year)||year<1901||year>2209)return invalid()
   const chart=JSON.stringify({date:c.date,time:c.time,sex:c.sex,name:c.name,pillars:c.pillars,luck:c.luck})
   await stmt('INSERT INTO readings(owner_id,id,session_id,chart,question,answer,year,version,created) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(owner_id,id) DO NOTHING',id,session,chart,question,answer,year,typeof KB==='undefined'?'legacy_unknown':KB.version,Date.now()).run()
   return send({ok:true})
  }
  if(action==='verify'){
   const {outcome,occurred,note}=data
   if(!['符合','部分符合','不符合','無法判斷','待觀察'].includes(outcome)||!str(note,2000)||(occurred&&!day(occurred)))return invalid()
   const result=await stmt('INSERT INTO observations(owner_id,id,reading_id,outcome,occurred,note,created) SELECT ?,?,id,?,?,?,? FROM readings WHERE owner_id=? AND id=?',crypto.randomUUID(),outcome,occurred||null,note,Date.now(),user,id).run()
   return result.meta.changes?send({ok:true}):send({},404)
  }
  if(action==='delete'){
   await db.batch([stmt('DELETE FROM observations WHERE owner_id=? AND reading_id=?',id),stmt('DELETE FROM readings WHERE owner_id=? AND id=?',id)])
   return send({ok:true})
  }
  return invalid()
 }catch(e){return e instanceof SyntaxError?invalid():send({error:'紀錄暫時無法存取'},503)}
}
