import {journal} from './worker/api.mjs'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_journal.sql','utf8'))
const DB={prepare:q=>({bind:(...args)=>({all:()=>({results:db.prepare(q).all(...args)}),run:()=>({meta:db.prepare(q).run(...args)})})}),batch:qs=>qs.map(q=>q.run())}
const call=(user,v)=>journal(new Request('https://example.test/api/journal',{headers:{Origin:'https://example.test','Content-Type':'application/json','X-Buddy':'journal','oai-authenticated-user-id':user},method:v?'POST':'GET',body:JSON.stringify(v)}),{DB})
const read=async u=>(await call(u)).json()
const id=crypto.randomUUID(),session=crypto.randomUUID(),row={id,session,action:'record',chart:{date:'1992-08-14',sex:0,time:'08:00',name:'例',pillars:'甲',luck:'乙'},question:'a',answer:'b',year:2026}
assert.equal((await call('',row)).status,401)
assert.equal((await call('A',row)).status,200)
await call('A',{...row,answer:'overwrite'})
assert.equal((await read('A')).readings[0].answer,'b')
assert.equal((await read('B')).readings.length,0)
const check={id,action:'verify',note:'事件',outcome:'部分符合',occurred:'2026-07-05'}
assert.equal((await call('B',check)).status,404)
await call('A',check);await call('A',{...check,outcome:'符合'})
await call('B',{id,action:'delete'})
assert.equal((await read('A')).observations.length,2)
assert.equal((await read('B')).observations.length,0)
await call('A',{...row,id:crypto.randomUUID()})
await call('A',{id,action:'delete'})
assert.equal((await read('A')).observations.length,0)
assert.equal((await read('A')).readings.length,1)
console.log('Database tests passed')
