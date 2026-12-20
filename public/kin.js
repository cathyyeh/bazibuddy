// 駱師傅 11/12、11/19、11/26、12/03 課堂摘要。順序同十神表 T。
const traits=KB.traits
function portraitText(i){
 const [trait,kin,example]=traits[i], g=stem(T[i])
 return T[i]+'｜'+dm+'日主見'+g+'。'+locate(g)+'。\n性格取象｜'+trait+'\n六親取象｜'+kin+'\n課堂例子｜'+example
}
function personalTraits(){
 const visible=cols.flatMap(([g],i)=>i===2?[]:[idx(g)])
 const primary=idx(hidden(cols[1][1])[0])
 return [...new Set([...visible,primary])].map(i=>T[i]+'（'+locate(stem(T[i]))+'）｜'+traits[i][0]).join('\n')+'\n這裡選取年月時干與月支本氣。可用實際決策、表達及相處經驗逐項核對。'
}
function attributeGuide(){
 const d=KB.attributes
 return `<details><summary>日干取象、喜忌與調候用神</summary><small>${d.source} 喜忌須看條件，調候依月支查原表，不直接判定喜用。</small>
 ${Object.entries(d.stems).map(([g,v])=>`<details><summary>${g+Ontology.element(g)} · ${v.image}</summary><p>${v.text}</p><p>${v.preferences}</p><p>${Object.entries(d.climate[g]).map(([z,t])=>z+'月 '+t.raw+(t.valid?'':'（待核）')).join('　')}</p></details>`).join('')}</details>
 <details><summary>地支藏干力量百分比</summary>${Object.entries(d.hidden).map(([z,h])=>'<p>'+z+'　'+Object.entries(h.percent).map(([g,n])=>g+' '+n+'%').join('　')+(h.verified?'':'（原圖合計 95%，待核）')+'</p>').join('')}<small>《圖解八字》。僅供參照，未按比例推算個性。</small></details>`
}
function traitsPage(){
 return '<section class="full pad"><h2>十神性格與六親</h2>'+tenNotes()+'<div id="tenLibrary">'+tenCatalogue(myReading(),typeof A==='undefined'?[]:A.patternRows())+'</div>'+attributeGuide()+versePanel()+'<p>同一個人可以是家中的父親，也可以是職場主管。先問正在談哪段關係，再用日主認十神、用宮位找情境。</p>'+T.map((t,i)=>'<details '+(!i?'open':'')+'><summary>'+t+' · '+stem(t)+wx(stem(t))+'</summary><p><b>性格取象</b>　'+traits[i][0]+'</p><p>'+[KB.attributes.gods[t].orientation,KB.attributes.gods[t].style,KB.attributes.gods[t].focus,KB.attributes.gods[t].source].filter(Boolean).join(' · ')+'</p><p><b>六親取象</b>　'+traits[i][1]+'</p><p><b>課堂例子</b>　'+traits[i][2]+'</p><small>本盤以'+dm+'為日主，'+stem(t)+'的位置為'+locate(stem(t))+'。</small></details>').join('')+'<p>親屬稱謂沿用課堂取法，實際照顧與家庭分工請向本人核對。</p><p>外部對照：<a href="https://api.fatecho.app/zh-Hant/learn/knowledge/ch02/" target="_blank" rel="noopener">八字四柱命理・十神與六親</a></p></section>'
}

const tenGodVerse = ['同我為比劫', '我生為食傷', '我尅為財財', '尅我為官殺', '生我為印梟']

function verseExamples(group) {
 return T.slice(group * 2, group * 2 + 2).map(name => stem(name) + '為' + name).join('、')
}

function verseReply() {
 return tenGodVerse.join('，') + '。\n\n「我」指出生日的天干。「財財」指正財、偏財。\n以本盤' + dm + wx(dm) + '日主為例：\n' +
  tenGodVerse.map((line, i) => line + '｜' + verseExamples(i)).join('\n')
}

function versePanel() {
 const rows = tenGodVerse.map((line, i) => '<li><strong>' + line + '</strong><span>' + verseExamples(i) + '</span></li>').join('')
 return '<section class="verse"><h3>十神二十五字口訣</h3><p>「我」指出生日的天干。跟著左欄念五句，再看右欄如何套用到本盤的' + dm + wx(dm) + '日主。</p><ul>' + rows + '</ul><small>「財財」指正財、偏財，「梟」讀作ㄒㄧㄠ，指偏印。</small></section>'
}

function tenEvidence(p){
 const hits=p.tenStudy
 if(!hits.length)return '<p>尚無符合的十神模式。</p>'
 return `<h3>十神互動 · 本命初篩</h3>
 <small>同見只表示可以一起觀察。先看透藏與強弱，再核對是否真的產生作用。處數含透干和藏干，不含日主自身。</small>
 ${[...new Set(hits.map(t=>t.category))].map(k=>{
  const rows=hits.filter(t=>t.category===k)
  return `<details><summary>${k} · ${rows.length}</summary>${rows.map(t=>`<h4>${esc(t.name)}</h4><p>${esc(t.text)} ${esc(t.context)}</p>
  <small>${[...t.why,...t.notes].map(esc).join('<br>')}</small><p>${esc(t.question)}</p><small>${esc(t.source)}</small>`).join('')}</details>`
 }).join('')}`
}
function tenBrief(p){
 const picks=TenStudy.picks(p)
 return `<div class="tenBrief"><h3>幾種特質放在一起看</h3>
 ${picks.map(t=>`<p>${esc(t.text)} ${esc(t.context)}</p>`).join('')}
 ${picks.length?'<small>回想一次相符的經驗，也找一個反例。</small>':''}
 <div>${btn('看十神互動依據','showTenStudy()','explainLink')} ${btn('編修十神模式','A.editTen()','explainLink')}</div></div>`
}
function showTenStudy(){
 show('<div class="personProof">'+tenEvidence(myReading().persona)+btn('到學習查完整關係',"$('modal').close();go(7)",'soft')+'</div>')
 $('modal').scrollTop=0
}
function filterTen(input){
 const q=input.value.trim().replaceAll('杀','殺').replaceAll('偏官','七殺')
 const root=input.closest('.tenCatalogue')
 let count=0
 for(const group of root.querySelectorAll('.tenGroup')){
  let shown=0
  for(const card of group.querySelectorAll('.tenCard')){
   card.hidden=!!q&&!card.textContent.includes(q)
   if(!card.hidden)shown++
  }
  group.hidden=!shown
  group.open=!!q&&!!shown
  count+=shown
 }
 root.querySelector('.tenResult').textContent=q?'找到 '+count+' 組':''
}
function tenCatalogue(a,rows,manage=false){
 const library=TenStudy.list(rows),matched=new Set(a.persona.tenStudy.map(t=>t.pid))
 const entry=r=>{
  const p=r.body,seq=r.seq??-501-r.index,original=TenStudy.templates[r.index]
  const active=r.enabled===undefined||!!r.enabled
  const result=!active?'已停用':matched.has(r.pid)?'本盤符合初篩':PM.evaluate(p,a,rows).result===null?'待核':'未符合'
  return `<details class="tenCard"><summary>${esc(p.name)}　<small>${result}</small></summary>
  <p>${esc(p.text)}</p><small>${p.rules.map(c=>PM.modes[c.mode]+' · '+esc(PM.label(c,rows))).join('<br>')}</small>
  <p>${esc(p.question)}</p><small>${esc(p.source)}</small>
  ${r.rev&&original?`<details><summary>原始版本</summary><p>${esc(original.body.name)}　${esc(original.body.text)}</p><small>${original.body.rules.map(c=>esc(PM.label(c,rows))).join('<br>')}<br>${esc(original.body.source)}</small>${btn('載入原版編修',manage?'A.pmEdit('+(-501-r.index)+')':'A.editTen('+(-501-r.index)+')','soft')}</details>`:''}
  <div>${btn('編修',manage?'A.pmEdit('+seq+')':'A.editTen('+seq+')','soft')}
  ${manage?(r.seq?btn(active?'停用':'啟用','A.pmSwitch('+seq+')','outline'):btn('停用預設','A.stopTen('+r.index+')','outline')):''}</div></details>`
 }
 return `<div class="tenCatalogue"><h3>十神特性與交互關係</h3>
 <p>${a.rows.slice(0,4).map(t=>t.g+t.z).join('　')} · ${matched.size} 組符合初篩</p>
 <small>日主不計入次數。每個透干或藏干算一處，同柱可有多處。強弱依本命月支十二星運、月令、根與生扶判讀，未見不當作弱，組內不一致則待核。</small>
 ${manage?`<p>儲存草稿會暫停這條原規則。啟用後只套用於自己的帳戶，舊版保留在「我的模式」。</p>${btn('＋ 新增十神模式','A.pmEdit(-500)','primary')}`:btn('管理十神模式','A.editTen()','soft')}
 <label>查找模式<input type="search" placeholder="例如 食神、七殺、傷官配印" oninput="filterTen(this)"></label><small class="tenResult" aria-live="polite"></small>
 ${[...new Set(library.map(r=>r.category))].map(k=>{
  const entries=library.filter(r=>r.category===k).sort((x,y)=>Number(matched.has(y.pid))-Number(matched.has(x.pid)))
  return `<details class="tenGroup"><summary>${k} · ${entries.length} 組</summary>${entries.map(entry).join('')}</details>`
 }).join('')}</div>`
}
function tenNotes(){
 return `<details><summary>五組十神 · 比較兩面與強弱</summary>
 <p>先問哪一種表現常出現，再看是否過度或欠缺。人生階段是書中的觀察主題，不限定發生年齡。</p>
 ${Object.entries(TenStudy.groups).map(([k,v])=>`<details><summary>${k} · ${v.theme}</summary>
 <p>${v.period}　${v.a}偏向${v.x}，${v.b}偏向${v.y}。</p>
 <p>適中時，${v.even}。偏強時，${v.strong}。偏弱時，${v.weak}。</p></details>`).join('')}
 <small>上傳教材《十神組合》卷四，頁330–335。偏官也稱七殺。</small></details>
 <details><summary>生洩與剋耗 · 兩邊力量不同會怎樣？</summary>
 <p>生的一方付出，受生的一方得到支援。剋的一方施加約束，也會耗力。能否制住、能否承接，要回到各自的力量和位置。</p>
 ${TenStudy.links.filter(t=>t.examples).map(t=>`<details><summary>${t.from}${t.type}${t.to}</summary><p>配合時，${t.even}。</p>
 <p>${t.from}強、${t.to}弱　${t.left}。</p><p>${t.from}弱、${t.to}強　${t.right}。</p>
 <small>書中制化參照　${t.examples.split(' ').map(s=>s.slice(0,2)+t.type+s.slice(2)).join('、')}</small></details>`).join('')}
 <p>課堂用「比肩生食神、食神生偏財」談作品與收入。書中列「比肩生傷官、食神生正財」談過旺時的洩力。兩種用途分開查。</p><small>課堂講義與《十神組合》卷四，頁335–340。</small></details>
 <details><summary>扶抑、從化與調候 · 分開看</summary>
 <p>偏弱先找使日主受耗的原因，偏強先分印多或比劫多。從強或從弱須氣勢集中，若官殺與食傷相持，即使日主無根也先不判從。天干有合仍須另查化的條件。</p>
 <p>五行看生剋能否流通，陰陽看是否偏在一側，寒暖燥濕另看季節。扶抑調整強弱，調候看寒暖燥濕，通關看有無居中承接的五行。</p>
 <p>扶抑格行運參照　木為寅卯辰、火為巳午未、金為申酉戌、水為亥子丑。</p>
 ${Object.entries(TenStudy.directions).map(([g,[s,w]])=>`<p>${g}日主　偏強看${s}運，偏弱看${w}運</p>`).join('')}
 <small>《圖解八字》扶抑與從化、格局的平衡點，頁148–151。原表只供查閱，不直接推定吉凶、財富或人生結果。</small></details>`
}
