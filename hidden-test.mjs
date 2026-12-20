import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>readFileSync('public/'+name+'.js','utf8')
vm.runInNewContext(read('kb')+'\n'+read('strength')+'\n'+read('deck')+'\n'+read('course')+'\n'+read('app').split('\ncalculate()')[0]+`
cols=['壬子','戊申','壬申','甲辰'];dm='壬'
assert.match(answer('地支藏干'),/月支申藏庚（偏印）、壬（比肩）、戊（七殺）/)
assert.match(answer('七殺有透干嗎？'),/月支申藏戊/)
assert.match(answer('身強身弱'),/時支辰藏戊/)
assert.match(chart(),/庚<\\/b>偏印/)
assert.match(answer('月支藏干'),/申藏庚/)
assert(!answer('月支藏干').includes('時支'))
for(dm of G) for(const z of Z){
 const html=stemRows(z),reply=answer(z+'藏什麼')
 for(const g of hidden(z)){
  assert(html.includes(g+'</b>'+god(g)))
  assert(reply.includes(g+'（'+god(g)+'）'))
 }
}
`,{assert,document:{getElementById:()=>({})}})
