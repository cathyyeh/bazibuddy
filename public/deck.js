let topic=0
const sets=[
 ['十天干意象','甲 乙 丙 丁 戊 己 庚 辛 壬 癸','1、2'],
 ['地支藏干','寅 卯 辰 巳 午 未 申 酉 戌 亥 子 丑','4～6'],
 ['天干五合',KB.rules.STEM[1],'4'],
 ['五行生尅',KB.rules.ELEMENT[1],'1～3'],
 ['三會',KB.rules.MEET[1],'4～6'],
 ['三合',KB.rules.TRINE[1],'5、6'],
 ['半合',KB.rules.HALF[1],'6'],
 ['六合',KB.rules.BIND[1],'6、7'],
 ['六沖',KB.rules.CLASH[1],'6～8'],
 ['相刑',KB.rules.PENALTY[1],'6～9'],
 ['六害',KB.rules.HARM[1],'6～8'],
 ['六破',KB.rules.BREAK[1],'6～8'],
 ['十神生尅',KB.pairs.map(p=>p[0]).join(' '),'8、9'],
 ['五行旺相休囚死',months.join(' '),'3、5'],
 ['天干寄生十二宮',stages.join(' '),'10']
].map(([name,items,ref])=>({name,items:items.split(' '),ref}))
const scenes=[
 ['大樹','樹幹挺直，向上伸展。與乙木攀附彎曲的枝蔓對照。','M50 87V45M50 65L30 49M50 54L69 36M32 85H68M23 59C-2 54 7 27 22 28C26 4 60 0 68 23C97 19 101 58 75 61Z'],
 ['藤蔓','藤蔓順著支架轉彎，靠柔韌的枝條往上攀。','M22 89Q87 64 48 43T66 10M50 72Q17 72 14 45Q49 44 50 72M56 54Q58 24 88 27Q85 55 56 54M40 37Q16 38 13 17Q37 14 40 37'],
 ['太陽','日光向四方照射，以自然光記陽火。','M50 25A25 25 0 1 1 49.9 25M50 5V15M50 85V95M5 50H15M85 50H95M19 19L26 26M74 74L81 81M19 81L26 74M74 26L81 19'],
 ['燭光','燈芯上的小火，照亮桌面。拿它與丙火的日光比較。','M50 41C20 36 52 14 50 5Q76 38 50 41M50 49V37M34 49H66V85H34ZM23 87H77M34 59Q43 51 50 60T66 60'],
 ['高山','高山、城牆都有厚實的輪廓，用高度記住戊土。','M4 80L44 14L66 55L76 38L96 80ZM30 37L40 43L50 34L58 40M44 14L44 45L27 80M66 55L52 80'],
 ['田園','田埂圍出一畦畦可耕作的土地，低而平展。','M5 47Q22 26 43 45Q65 20 95 45M7 51H93L67 86H31ZM37 51L43 86M63 51L57 86M15 63H84M24 76H74M51 38V17Q71 17 51 30Q33 30 31 17Q51 14 51 29'],
 ['金屬塊','用厚重的金屬塊記陽金，再與辛金的精細加工相比。','M9 50L24 24L72 13L91 38L76 67L28 81ZM9 50L58 39L72 13M58 39L76 67M24 24L40 47L28 81'],
 ['珠寶','寶石切磨後才有細緻的光澤，用精巧的形象記陰金。','M8 38L26 17H74L92 38L50 85ZM8 38H92M26 17L33 38L50 85L67 38L74 17M33 38L50 17L67 38'],
 ['江海','想像大江匯入海洋，記住水量與流動的氣勢。','M5 44Q44 -4 72 32Q39 21 49 49T95 51M5 60Q26 45 48 61T95 63M5 74Q26 59 48 75T95 77'],
 ['雨露','雲霧凝成細雨，葉面留下露珠。以細小的水滴記陰水。','M24 47C4 47 4 20 27 23Q49 -7 69 22C94 18 98 47 76 47ZM26 57L19 70M48 54Q28 82 48 84Q68 82 48 54M77 57L70 70']
]
function wheel(chars,base){
 let points=Array.from({length:12},(_,i)=>[110-77*Math.sin(Math.PI*i/6),110+77*Math.cos(Math.PI*i/6)])
 let chain=[...chars].map(x=>points[base.indexOf(x)]).join(' ')
 let path=chars.length===3?'<polygon points="'+chain+'" fill="#cce7d9" stroke="#216c59" stroke-width="2"/>':chars[0]===chars[1]?'<circle cx="'+points[base.indexOf(chars[0])][0]+'" cy="'+points[base.indexOf(chars[0])][1]+'" r="21" fill="none" stroke="#a76b36"/>':'<polyline points="'+chain+'" fill="none" stroke="#216c59" stroke-width="2.5"/>'
 return '<svg class="wheel" viewBox="0 0 220 220" aria-label="位置圖 '+chars+'"><circle cx="110" cy="110" r="77" fill="#ffffff99" stroke="#a8c8b8"/>'+path+[...base].map((x,i)=>{let hit=chars.includes(x);return '<g transform="translate('+points[i]+')"><circle r="16" fill="'+(hit?'#175b50':'white')+'"/><text y="6" font-size="17" text-anchor="middle" fill="'+(hit?'white':'#536960')+'">'+x+'</text></g>'}).join('')+'</svg>'
}
function inChart(s,isStem){
 let list=cols.map(v=>v[isStem?0:1]),lack=[],found=[]
 for(let x of s){let i=list.indexOf(x);if(i<0)lack.push(x);else{found.push(P[i]+(isStem?'干':'支')+x);list[i]=''}}
 return '本盤'+(found.length?'見'+found.join('、'):'未見這組字')+'。'+(lack.length?'還缺'+lack.join('、')+'。':'字已齊，仍要核對位置、月令和力量。')
}
function tiles(chars){return '<div class="tokens">'+[...chars].map(x=>'<b style="color:'+(G.includes(x)?color(x):W.includes(x)?colors[W.indexOf(x)]:'#215d50')+'">'+x+'</b>').join('')+'</div>'}
function lesson(){
 if(topic===10)return harmPractice(ci)
 if(topic>=13)return practicePower(topic,ci)
 let {name,items}=sets[topic],s=items[ci],x=s[0],y=s[1],question,answer,note,match,art
 if(topic===0){
  let [scene,hint,path]=scenes[ci]
  art='<div class="scene" style="color:'+color(x)+'"><svg viewBox="0 0 100 100" fill="currentColor" fill-opacity=".09" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">'+ '<path d="'+path+'"/></svg><strong>'+x+'</strong></div>'
  question='這個天干屬什麼陰陽、五行？'
  answer=x+' · '+(ci%2?'陰':'陽')+wx(x)+' · '+scene
  note=hint;match=dm===x?'這是本盤日主。其他同干取比肩。':dm+'日主見'+x+'為'+god(x)+'。'
  match+=' '+locate(x)+'。'
 }else if(topic===1){
  let h=hidden(x)
  art=tiles(x)+'<div class="sprout"></div>'+tiles(flip?h:'？'.repeat(h.length))
  question=x+'藏哪些天干？誰是本氣？';answer=x+'藏'+h+' · 本氣為'+h[0]
  note='春夏秋冬'[Math.floor(ci/3)]+'季，屬'+['四生','四正','四庫'][ci%3]+'。'+[...h].map(g=>g+wx(g)+'為'+god(g)).join('、')+'。'
  if(x==='巳')note+='巳藏干也可列為丙戊庚，本盤採丙庚戊。'
  match='本盤'+(cols.some(v=>v[1]===x)?'的'+cols.flatMap((v,i)=>v[1]===x?[P[i]+'支']:[]).join('、')+'見'+x:'地支未見'+x)+'。'
 }else if(topic===2){
  art=tiles(x+'合'+(flip?y:'？'));question=x+'與誰合？合化五行為何？'
  answer=s+'合'+'土金水木火'[ci];note='兩干相隔五位。先認相合，再看有沒有條件合化，或只是彼此牽絆。';match=inChart(s,true)
 }else if(topic===3){
  art=tiles(x+y+(flip?s[2]:'？'));question=x+'所'+y+'的是哪一行？';answer=s
  note='以木、火、土、金、水循環排列，順行一位為生，順行兩位為尅。'
  match='換成天干來看，'+G.slice(W.indexOf(x)*2,W.indexOf(x)*2+2)+y+G.slice(W.indexOf(s[2])*2,W.indexOf(s[2])*2+2)+'。本盤日主屬'+wx(dm)+'。'
 }else if(topic===12){
  let [title,a,b,r,h]=pairs[ci]
  art=tiles(stem(T[a])+r+(flip?stem(T[b]):'？'));question=T[a]+r+'哪個十神？';answer=title;note=h
  match=pairText(ci).split('\n').slice(0,2).join(' ')
 }else{
  let f='木火金水'[ci],trio=sets[5].items[Math.floor(ci/2)]
  let prompt=topic===4||topic===5||topic===6
  art=wheel(flip||prompt?s:s.slice(0,-1),Z)
  question=prompt?s+'對應哪一行？':s.slice(0,-1)+'還要哪一支才構成'+name+'？'
  if(topic===4){answer=s+'三會'+f;note='春夏秋冬'[ci]+'季三支相鄰，依序是生、旺、庫。'}
  if(topic===5){answer=s+'三合'+f+'局';note=x+'為長生、'+y+'為帝旺、'+s[2]+'為墓庫。圓盤上每隔四位取一支。'}
  if(topic===6){answer=s+'半合'+'木火金水'[Math.floor(ci/2)];note='中神'+trio[1]+'在場。再見'+[...trio].find(c=>!s.includes(c))+'才齊'+trio+'三合，稱為填實。'}
  if(topic===7){answer=s+'六合';note='在子丑之間畫一條對稱軸，另一端穿過午未之間。兩側互相對應。合而不化也可能形成牽絆。'}
  if(topic===8){answer=s+'相沖';note='圓盤上相隔六位，正好面對面。'+('子午卯酉'.includes(x)?'四正沖，課堂用人際互動的改變來記。':'辰戌丑未'.includes(x)?'四庫沖，先問庫中藏著哪些資源。':'四生沖，課堂用移動或工作地點變化來記。')}
  if(topic===9){if(ci>=3)question=x+'的自刑，需要再見哪一支？';answer=s+' · '+(['無恩之刑','恃勢之刑','無禮之刑'][ci]||'自刑');note=['用付出被視為理所當然來記。原局未齊時，再看歲運有沒有補入。','用買完玉米又折返核對數量，記住對細節反覆掛心。','用家人相處久了，說話少了客氣來記。'][ci]||'同一地支要出現兩次。以反覆思索來記，不憑一個字判斷性格。'}
  if(topic===11){answer=s+'相破';note='以打翻一杯水、原本安排被打亂來記。'+(ci>3?'這一對也在六合中，讀盤時要把兩種關係都列出來。':'先辨認兩支，再核對所在宮位。')}
  match=inChart(s,false);if(topic===6&&[...trio].every(z=>cols.some(c=>c[1]===z)))match+=' 本盤三支已齊，請連同三合一起看。'
 }
 return {art,question,answer,note,match}
}
function selectTopic(i){topic=i;stemMode=0;pick(0)}
function pick(i){ci=i;flip=false;render(2)}
function cards(){
 let {name,items}=sets[topic],n=items.length,{art,question,answer,note,match}=lesson()
 let options=sets.map((t,i)=>'<option value="'+i+'" '+(i===topic?'selected':'')+'>'+t.name+'（'+t.items.length+' 張）</option>').join('')
 return '<section class="full pad deck">'+(topic===10?btn('看六害生肖口訣總表',"openStudy(1);$('zodiacHarm').scrollIntoView()",'soft'):'')+(readingSpot?btn('← 回到'+studyGroups[readingSpot.group][0],'returnToNote()','soft'):'')+'<div class="row"><h2>記憶圖卡</h2><select aria-label="圖卡分類" onchange="selectTopic(+this.value)">'+options+'</select></div><div class="deckbody"><div class="shelf"><h3>圖卡分類</h3>'+sets.map((t,i)=>btn(t.name+'<small>'+t.items.length+'</small>','selectTopic('+i+')',i===topic?'selected':'')).join('')+'</div><div class="study"><div class="row"><strong>'+name+'</strong><small>'+dm+wx(dm)+'日主　'+(ci+1)+' / '+n+'</small></div>'+(topic===1?btn('查看地支藏干總表','go(6)','soft'):'')+(topic===0?atlas():'')+((topic===0&&stemMode!==3)?'':'<div class="flash"  aria-live="polite">'+art+'<h2>'+(flip?answer:question)+'</h2>'+(flip?'<p>'+note+'</p><p class="linkage">'+match+'</p>':'')+'</div><div class="row controls">'+btn('上一張','pick('+(ci+n-1)%n+')','outline')+btn(flip?'回到題目':'翻卡看答案','flip=!flip;render(2)','primary')+btn('下一張','pick('+(ci+1)%n+')','outline')+'</div><details><summary>選擇指定圖卡</summary><div class="chips">'+items.map((t,i)=>btn(t,'pick('+i+')',ci===i?'selected':'')).join('')+'</div></details>')+'</div></div>'+(topic===14?palaceGrid():'')+'</section>'
}
let stemMode=0
const stemViews=['人物意象','知識詳解','五行生剋','自我測驗']
function changeView(m){stemMode=m;flip=false;render(2)}
function stemPhoto(m){
 return '<span class="paper '+(m?'verso':'')+'"><img width="1536" height="1024" src="stems/'+(m===2?1:0)+'-'+ci+'.png" alt="'+G[ci]+wx(G[ci])+' · '+stemViews[m]+'"></span>'
}
function bigPhoto(m){
 let d=$('reader')
 d.innerHTML='<div class="row"><b>'+G[ci]+wx(G[ci])+' · '+stemViews[m]+'</b>'+btn('放大','zoomCard(this)','soft')+btn('關閉',"$(&quot;reader&quot;).close()",'outline')+'</div><div class="lens">'+stemPhoto(m)+'</div>'
 d.showModal()
}
function zoomCard(button){
 let box=$('reader').querySelector('.lens')
 button.textContent=box.classList.toggle('enlarged')?'縮小':'放大'
 box.scrollTop=box.scrollLeft=0
}
function atlas(){
 let x=G[ci],i=el(x),partner=G[(ci+5)%10],{note,match}=lesson()
 const tabs='<div class="stemTabs">'+stemViews.map((v,k)=>btn(v,'changeView('+k+')',k===stemMode?'selected':'')).join('')+'</div>'
 let index='<div class="stemKeys">'+[...G].map((s,k)=>btn(s,'pick('+k+')',ci===k?'selected':'')).join('')+'</div>'
 let caption=[note,'本盤日主為'+dm+wx(dm)+'。'+match,'生我為'+W[(i+4)%5]+'，我生為'+W[(i+1)%5]+'。尅我為'+W[(i+3)%5]+'，我尅為'+W[(i+2)%5]+'。'+x+'與'+partner+'合，是否化仍須看全局。'][stemMode]
 let display='<div class="plate">'+btn(stemPhoto(stemMode),'bigPhoto('+stemMode+')','photo')+'</div><div class="row controls">'+btn('上一張','pick('+(ci+9)%10+')','outline')+btn('放大閱讀','bigPhoto('+stemMode+')','primary')+btn('下一張','pick('+(ci+1)%10+')','outline')+'</div><p class="context">'+caption+'</p><small>圖中文字依原卡呈現。身體部位與喜忌為傳統取象，不能用於健康判斷。</small>'
 return tabs+index+(stemMode===3?'':display)
}

function branchTable(){
 const rows=[...'春夏秋冬'].map((season,r)=>{
  const cells=sets[1].items.slice(3*r,3*r+3).map((z,j)=>{
   const h=hidden(z),pos=cols.flatMap((p,i)=>p[1]===z?[P[i]]:[]).join('、')
   const glyphs=[...h].map((g,i)=>'<span class="'+(i===0?'rootStem':'')+'" style="color:'+color(g)+'">'+g+'</span>').join('')
   return '<td><button onclick="topic=1;pick('+(3*r+j)+');window.scrollTo(0,0)" aria-label="'+z+'藏'+h+'，開啟圖卡"><strong>'+z+'</strong><span class="stemLine">'+glyphs+'</span>'+(pos?'<small>'+pos+'支</small>':'')+'</button></td>'
  }).join('')
  return '<tr><th scope="row">'+season+'</th>'+cells+'</tr>'
 }).join('')
 return '<section class="full pad branchSheet"><h2>十二地支藏干總表</h2><p>橫讀四季三會，直讀四生、四正、四庫。每格第一個有底線的天干是本氣。</p><table><thead><tr><th scope="col">季</th><th scope="col">四生</th><th scope="col">四正</th><th scope="col">四庫</th></tr></thead><tbody>'+rows+'</tbody></table><p class="meta">年、月、日、時標示'+(sample?'示範命盤':'目前命盤')+'的地支。點選任一格，翻卡查看各藏干對應的十神。</p><details><summary>巳的藏干順序</summary><p>本表將巳的藏干列為丙、庚、戊，也有丙、戊、庚的排列，兩種寫法都以丙火為本氣。排列不代表固定力量比例。</p></details></section>'
}

// 配對依歌訣的語序排列，圖卡與論命仍沿用原地支索引。
const zodiacNames='鼠牛虎兔龍蛇馬羊猴雞狗豬'
const harmVerses=[
 ['午丑','白馬怕青牛','想像白馬遇到青牛，停下腳步。例如母子同住，媽媽天天追問作業，孩子一回家就想躲開。','自古白馬怕青牛'],
 ['卯辰','玉兔見龍雲裡去','兔在地上，龍在雲裡。一個人談生活費，另一個卻想著去哪裡讀書，兩人關心的事不同。'],
 ['亥申','豬見猿猴似箭頭','把猴子從樹上飛快躍過的身影想成一支箭。豬是亥，猴是申，箭頭提醒你把這兩支連起來。'],
 ['未子','羊鼠相逢一旦休','想像羊低頭吃草，鼠從草中鑽出，兩隻都停了一下。「休」記作暫停，提醒自己看雙方如何互相影響。'],
 ['巳寅','蛇遇猛虎如刀剪','把蜿蜒的蛇想成一條線，虎爪像剪刀。例如在工地，一人弄翻水泥後離開，另一人留下收拾。','蛇遇猛虎如刀截'],
 ['酉戌','金雞遇犬淚雙流','想像金雞遇見狗，眼下掛著兩滴淚。酉藏辛，戌藏戊、辛、丁，課堂用丁火剋辛金來說明干擾。']
]
function harmIndex(pair){
 return sets[10].items.findIndex(s=>s===pair||s===pair[1]+pair[0])
}
function zodiacName(z){return z+zodiacNames[Z.indexOf(z)]}
function zodiacFigure(z){
 return z?'<span class="animal"><span class="animalArt animal'+Z.indexOf(z)+'" aria-hidden="true"></span><b>'+zodiacName(z)+'</b></span>':'<span class="animal"><span class="animalArt mystery">？</span><b>猜一猜</b></span>'
}
function harmAnimals(pair,reveal=true){
 return '<div class="harmAnimals">'+zodiacFigure(pair[0])+'<span class="harmJoin">害</span>'+zodiacFigure(reveal?pair[1]:'')+'</div>'
}
function harmGallery(){
 return '<article id="zodiacHarm"><h3>六害口訣與十二生肖</h3><p>六害又稱「穿」。先看生肖念口訣，再把動物換回地支。午丑和丑午是同一組，順序跟著口訣讀即可。</p>'+
 '<div class="harmGrid">'+harmVerses.map(([pair,verse,hint,alt])=>{
  const i=harmIndex(pair)
  return '<div class="harmTile" id="harmPair'+i+'"><h4>'+verse+'</h4>'+harmAnimals(pair)+
   (alt?'<small>另一念法　'+alt+'</small>':'')+'<p>'+hint+'</p>'+
   btn('練習這一組 ↗',"practiceFromNote('harmPair"+i+"',10,"+i+")")+'</div>'
 }).join('')+'</div><p>讀盤時先看兩支相隔多遠、哪一支得月令，再看各自落在哪一柱。歌訣用來記配對，不能只靠生肖判斷兩人是否合得來。</p></article>'
}
function harmPractice(i){
 const [pair,verse,hint,alt]=harmVerses.find(([p])=>harmIndex(p)===i)
 const [x,y]=pair,partner=sets[7].items.find(v=>v.includes(x)).replace(x,'')
 return {art:harmAnimals(pair,flip),question:zodiacName(x)+'和哪個生肖相害？',answer:verse,
  note:(alt?'也可念「'+alt+'」。':'')+hint,
  match:pair+'相害。'+x+'與'+partner+'六合，'+partner+'又與'+y+'相沖。'+inChart(sets[10].items[i],false)}
}
