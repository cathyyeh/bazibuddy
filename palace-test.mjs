import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const app=['kb','strength','deck','kin','course','app'].map(n=>readFileSync('public/'+n+'.js','utf8')).join('\n').split('\ncalculate()')[0]
vm.runInNewContext(app+`
dm='壬';cols=['壬子','戊申','壬申','甲辰'];studyG=8;studyZ=8;topic=14
const grid=palaceGrid()
for(const view of [lessons(),cards(),tables()])assert(view.includes(grid))
assert.equal(grid.match(/<td /g).length,120)
assert.equal(grid.match(/class="ring/g).length,33)
assert(grid.includes('臨官在亥、帝旺在子、絕在巳'))
const expected=['寅卯申','卯寅酉','巳午亥','午巳子','巳午亥','午巳子','申酉寅','酉申卯','亥子巳','子亥午']
grid.split('<tbody>')[1].split('</tr>').slice(0,10).forEach((row,i)=>{
 assert.equal([...row.matchAll(/<td class="ring[^"]*">(.)</g)].map(m=>m[1]).join(''),expected[i])
 assert.equal(new Set([...row.matchAll(/<td [^>]+>(.)</g)].map(m=>m[1])).size,12)
})
`,{assert,document:{getElementById:()=>({})}})
