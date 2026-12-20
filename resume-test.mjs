import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const elements={}
const app=['lunar','kb','engine','strength','deck','journal','kin','course','app'].map(n=>readFileSync('public/'+n+'.js','utf8')).join('\n')
vm.runInNewContext(app+`
const profile={date:'1991-03-04',time:'14:20',sex:1,name:'測試'}
cache=['a','b','a'].map((session_id,i)=>({profile,session_id,year:2028,question:'問題'+i,answer:'答案'+i}))
resumeLog(0)
assert.equal(date+' '+time,'1991-03-04 14:20')
assert.equal(sex,1)
assert.equal(year,2028)
assert.equal(caseName,'測試')
assert.equal(thread,'a')
assert(recording&&!sample)
assert.equal(last,'問題0')
assert.equal(historyList.length,2)
assert.match($('msgs').innerHTML,/問題2.*答案2.*問題0.*答案0/s)
assert(!$('msgs').innerHTML.includes('答案1'))
assert($('app').innerHTML.includes('1991 / 03 / 04'))
`,{assert,crypto,window:{scrollTo(){}},document:{body:{classList:{toggle(){}}},getElementById:id=>elements[id]??={querySelector:()=>null}}})
