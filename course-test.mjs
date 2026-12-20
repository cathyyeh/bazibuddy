import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const elements={}
const app=['lunar','kb','engine','strength','deck','journal','kin','course','app'].map(n=>readFileSync('public/'+n+'.js','utf8')).join('\n')
vm.runInNewContext(app+`
render(1)
assert($('app').innerHTML.includes('依六親追蹤十年'))
change(2030)
assert($('app').innerHTML.includes('2030 流年'))
assert(lessons().includes('五行與干支互動'))
assert.equal(sets[12].items.length,pairs.length)
const chapters=lessons().split('<div class="studyChapter"').slice(1)
assert.equal(chapters.length,4)
assert.match(chapters[1],/五行相生與相尅.*天干五合.*三會.*六合.*六沖.*六破/s)
assert.match(chapters[2],/十二宮星運.*臨官、帝旺與七殺.*六親時運/s)
assert.match(chapters[3],/食傷與印.*官殺與印梟.*官印與職業/s)
for(const [,set,n] of lessons().matchAll(/practiceFromNote[(]'[^']+',([0-9]+),([0-9]+)[)]/g)){
 assert(sets[set].items[n])
 topic=+set;ci=+n;flip=true
 assert(cards().includes(sets[topic].name))
}
topic=ci=0;flip=false
assert.equal(new Set(harmVerses.map(r=>r[0]).join('')).size,12)
assert.equal(new Set(harmVerses.map(r=>harmIndex(r[0]))).size,6)
assert(harmGallery().includes('自古白馬怕青牛'))
assert(harmGallery().includes('蛇遇猛虎如刀截'))
topic=10
for(const [pair,verse] of harmVerses){
 ci=harmIndex(pair)
 assert(ci>=0)
 flip=false
 assert(lesson().art.includes(zodiacName(pair[0])))
 assert(!lesson().art.includes(zodiacName(pair[1])))
 flip=true
 assert(lesson().art.includes(zodiacName(pair[1])))
 assert.equal(lesson().answer,verse)
}
topic=ci=0;flip=false
const views=[welcome(),lessons(),branchTable(),tables(),traitsPage()]
flip=true
for(topic=0;topic<sets.length;topic++)for(ci=0;ci<sets[topic].items.length;ci++)views.push(cards())
for(const html of views)assert.doesNotMatch(html,/[0-9]+[/][0-9]+|第[^<]{1,14}堂|[一二三四五六七八九十]堂/)
topic=ci=0;flip=false
for(dm of G)for(const sexVal of [0,1]){
 sex=sexVal
 for(const z of Z)assert(!relatives1217({i:0,name:'年柱',g:'甲',z,gz:'甲'+z}).join('').includes('undefined'))
 for(let i=0;i<10;i++)assert(!kinTimeline(i).includes('undefined'))
}
sex=0;dm='壬';cols=['甲申','壬辰','壬寅','甲午'];cycle='庚子';year=2025
assert.match(courseBody(3,true),/申辰拱合/)
assert.match(courseBody(4,true),/申子辰三合水局.*中神子本期到位/)
assert.match(courseBody(5,true),/寅巳申三刑/)
assert.match(courseBody(5,true),/巳申六合/)
assert.match(courseBody(5,true),/巳申六破/)
assert.match(answer('父親時運'),/偏財（父親）/)
assert.match(answer('六親十二星運'),/甲申 · 長生.*庚・偏印/)
assert.match(answer('六親十二星運'),/乙巳 · 絕/)
cols=['甲辰','甲午','壬申','甲申'];cycle=''
assert(!courseBody(3,true).includes('拱合｜'))
assert(!courseBody(3,true).includes('申酉戌三會'))
assert.equal(courseBody(4,true),'尚未起運。')
cols=['甲辰','甲辰','壬申','甲子']
assert.match(courseBody(3,true),/辰辰相刑/)
assert.match(courseBody(3,true),/申子辰三合水局/)
assert(!courseBody(3,true).includes('半合'))
cols=['甲子','戊申','壬申','甲辰'];cycle='壬寅';year=2026
assert.match(lifeSummary(4),/月柱申.*日柱申/)
assert.match(lifeSummary(5),/子午六沖.*申子辰三合水局/)
assert.match(answer('2026年事業和財運'),/事業｜.*財富｜/s)
assert(!answer('2026人緣').includes('事業｜'))
assert.match(answer('健康'),/命盤無法判斷疾病/)
assert.match(lifePanel(),/年干丙偏財/)
assert.match(lifeRead(4)[1].proof,/七殺.*偏印/)
for(dm of G)for(sex of [0,1])for(year=2026;year<2038;year++){
 const out=lifeReply()
 assert(!out.includes('undefined'))
 assert.equal(out.split('健康｜').length,4)
}
cycle=''
assert.deepEqual(lifeRead(4).length,0)
assert.match(lifeSummary(4),/起運前/)
dm='壬';cols=['壬子','戊申','壬申','甲辰'];cycle='壬寅';year=2026
const originalSolar=Solar.fromYmdHms
Solar.fromYmdHms=()=>({getLunar:()=>({getEightChar:()=>({setSect(){},getYear:()=>cols[0],getMonth:()=>cols[1],getDay:()=>cols[2],getTime:()=>cols[3],getYun:()=>({getStartSolar:()=>({getMonth:()=>1}),getDaYun:()=>[{}, {getStartYear:()=>2020,getGanZhi:()=>cycle}]})})})})
const impactText=answer('2026 干支影響程度')
assert.match(impactText,/申子辰三合水.*較強.*中等.*較弱/)
assert.match(impactText,/《圖解八字》/)
assert.match(lessons(),/資料出處.*駱師傅的上課內容/)
assert.equal(lessons().split('駱師傅').length,2)
assert.doesNotMatch([lessons(),traitsPage(),impactText,JSON.stringify(KB)].join(''),/京東|《圖解八字》線上版/)
assert.match(answer('甲辰同柱增減'),/持平.*−7/)
assert.match(answer('寅申沖影響程度'),/申較得月令/)
assert.match(impactPanel(analyzeCareer({date,time,sex},year)),/分級方法與出處/)
const guide=answer('合化沖刑害破')
assert(guide.startsWith('先看重點'))
assert.equal(guide.split('寅申六沖｜').length,2)
for(const key of ['金生水','水為「相」','月柱申、日柱申、大運寅','甲食神得根又逢沖','內部轉調','丙是偏財','午以丁正財','寅午半合火','月干不能定七殺格'])assert(guide.includes(key),key)
assert(!guide.includes('undefined'))
assert(!answer('子午沖').includes('寅申六沖'))
assert(answer('七殺分析').includes('甲木剋戊土'))
assert(answer('合化沖刑害破 白話舉例').includes('新流程'))
assert(answer('2026子午沖').includes('中神'))
`,{assert,crypto,innerWidth:1100,window:{scrollTo(){}},document:{body:{classList:{toggle(){}}},getElementById:id=>elements[id]??={querySelector:()=>null}}})
