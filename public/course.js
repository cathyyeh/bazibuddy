// 12/17 教材。每層只列本次新增或重見的組合，保留原局柱位。
function rows1217(){
 return [...cols,cycle,annual()].flatMap((gz,i)=>gz?[{
  i,name:i<4?P[i]+'柱':i===4?'大運':year+'流年',gz,g:gz[0],z:gz[1]
 }]:[])
}
function links1217(rows,level){
 const a=rows.filter(r=>r.i<=level), out=[], has=z=>a.some(r=>r.z===z)

 function support(e){
  const stems=a.filter(r=>wx(r.g)===e).map(r=>r.name+r.g)
  const z=cols[1][1],season=W[seasonOf(z)],phase=state(e,z)
  const reason={旺:'與月令同氣',相:season+'生'+e,休:e+'生'+season+'，力量往外洩',囚:e+'剋'+season+'，需要耗力',死:season+'剋'+e}[phase]
  return z+'月'+season+'旺，'+reason+'，所以'+e+'為「'+phase+'」。'+(stems.length?stems.join('、')+'在天干可見':'天干未見'+e)+'。'+('旺相'.includes(phase)?'季節有助，仍須看有無沖剋':'季節助力有限，需再看根氣與生扶')
 }
 function add(title,rs,note,key='z'){
  if(level>3&&!rs.some(r=>r.i>=level))return
  const names=rs.map(r=>r.name+r[key]).join('、')
  const areas=rs.filter(r=>r.i<4).map(r=>field[r.i])
  if(title.includes('六沖')){
   const prior=out.find(item=>item[0]===title)
   if(prior){
    prior[3]=a.filter(r=>prior[3].includes(r)||rs.includes(r))
    prior[1]=prior[3].map(r=>r.name+r.z).join('、')
    prior[2]=clashGuide(prior[3],a,level)
   }else out.push([title,names,clashGuide(rs,a,level),rs,key])
   return
  }
  if(/三合|三會/.test(title)){
   const t=title.slice(0,3),e=title.at(-2)
   const how=title.includes('三合')?t[0]+'是'+e+'的長生，'+t[1]+'是帝旺，'+t[2]+'是墓庫。':'三支同屬一季。'
   const relation=['與日主同類，可看自主決策和同儕分工','由日主所生，可看表達和成果','受日主所剋，可看收入和資源運用','剋日主，可看責任與職權','生日主，可看學習與外部支援'][(W.indexOf(e)-el(dm)+5)%5]
   const dup=[...t].find(z=>rs.filter(r=>r.z===z).length>1)
   out.push([title,names,how+(dup?dup+'重見，仍按一組判讀。':'')+note+'。'+e+relation+'。'+(level===3?assess().verdict+'。':'')+'三支齊全不等於其他五行都化成'+e+'。',rs,key])
   return
  }
  out.push([title,names,note+(areas.length?'。可核對'+areas.join('、')+'的變化。':'。'),rs,key])
 }
 for(const k of [4,5,9])sets[k].items.forEach((s,j)=>{
  if(s.length!==3)return
  const rs=a.filter(r=>s.includes(r.z)),e='木火金水'[j]
  if([...s].every(has)){
   const old=level>3&&[...s].every(z=>rs.some(r=>r.i<level&&r.z===z))
   const mid=hidden(s[1])[0]
   const fills=level>3&&!rs.some(r=>r.i<level&&r.z===s[1])
   const seen=cols.some(([g,z])=>g===mid||hidden(z).includes(mid))
   add(s+(k===9?'三刑':sets[k].name+e+'局'),rs,(old?'前一層已齊，這次重見。':level>3?'本期補齊。':'')+
    (k===9?'留意反覆摩擦，另查是否有一支被合走':'中神'+s[1]+(fills?'本期到位，原局干與藏干'+(seen?'已有':'未見')+mid:'')+'。'+support(e)))
  }
 })
 for(const k of [8,2,7,9,10,11,5])sets[k].items.forEach((s,j)=>{
  if(k===9&&s.length===3||k===5&&[...s].every(has))return
  const key=k===2?'g':'z'
  for(const [i,x] of a.entries())for(const y of a.slice(i+1)){
   const pair=x[key]+y[key],gap=y.i-x.i, natal=y.i<4
   if(k===5){
    if(pair[0]===pair[1]||![...pair].every(z=>s.includes(z)))continue
    const half=pair.includes(s[1])
    const missing=[...s].find(z=>!pair.includes(z))
    add(pair+(half?'半合':natal&&gap===1?'拱合':'兩端待引'),[x,y],
     (!half&&(!natal||gap!==1)?'未確認相鄰，不取拱合。':'')+'待'+missing+'補齊'+s+'，中神為'+s[1])
    continue
   }
   if(pair!==s&&pair!==s[1]+s[0])continue
   const distance=natal?['','相鄰，作用較直接。','隔一柱，作用較弱。','隔兩柱，宜保守看。'][gap]:''
   const e=k===2?'土金水木火'[j]:['土','木','火','金','水','火土'][j]
   const note={

    9:j===2?'無禮之刑，留意關心是否成了干涉':'自刑，核對同一件事是否反覆牽掛',
    10:['雙方都可能有感','先觀察午方的負擔','先觀察巳方的負擔','核對彼此目標是否不同','先核對相處距離','拆戌中戊辛丁，留意丁火剋酉中辛金'][j],
    11:'留意小幅損耗或計畫被打亂'
   }[k]
   add(s+sets[k].name,[x,y],distance+(note||'候選化氣為'+e+'。'+[...e].map(support).join('。')+'。再查沖剋與合絆'),key)
  }
 })
 return out
}
function clashGuide(rs,a,level){
 const m=cols[1][1], natal=rs.filter(r=>r.i<4)
 const [x,y]=[...new Set(rs.map(r=>r.z))]
 const side=z=>z+'中'+hidden(z)[0]+wx(hidden(z)[0])+'（'+god(hidden(z)[0])+'）'
 const season=z=>state(wx(hidden(z)[0]),m)
 const text=[m+'月，'+[x,y].map(z=>side(z)+'為'+({旺:'旺，當令',相:'相，得月令生扶',休:'休，生助月令',囚:'囚，剋月令而耗力',死:'死，受月令所剋，僅指季節力量'})[season(z)]).join('，')+'。']
 const home=[x,y].find(z=>z===m)
 if(home)text.push(home+'正值月令，原局有季節支持。'+(level>3?'新來的'+rs.find(r=>r.i===level).z+'也有歲運的力量，不能直接說哪一方被沖掉。':''))
 else if(season(x)!==season(y))text.push('單看出生季節，'+(states.indexOf(season(x))<states.indexOf(season(y))?x:y)+'較得時。')
 const trios=sets[5].items.filter(s=>[...s].every(z=>a.some(r=>r.z===z)))
 for(const s of trios){
  const z=[x,y].find(z=>s.includes(z))
  if(z)text.push(z+'是'+s+'三合局的'+['長生位','中神（力量最集中的位置）','墓庫'][s.indexOf(z)]+'。合、沖同時存在，不能直接判斷已解沖或已破局。')
 }
 if(level>3){
  const r=rs.find(v=>v.i===level),h=hidden(r.z)[0],g=r.g
  text.push(r.gz+'的'+g+'是'+god(g)+'，'+r.z+'以'+h+god(h)+'為主。')
  if([4,5].includes(idx(g))&&[4,5].includes(idx(h)))text.push('財星在干支都出現，先對照報酬如何談、何時入帳、收入如何分配。')
  if(idx(h)===2)text.push('食神代表產出，可核對新方案是否碰到既有規範，或需要換一種做法。')
  if(level===5&&a.some(v=>v.i===4)){
   const d=a.find(v=>v.i===4).z
   const pair=sets[5].items.find(s=>s.includes(d)&&s.includes(r.z)&&d!==r.z&&[d,r.z].includes(s[1])&&!trios.includes(s))
   if(pair)text.push('另有'+d+r.z+'半合'+('木火金水'[sets[5].items.indexOf(pair)])+'，'+r.z+'也有大運呼應，不能只憑出生季節判輸贏。')
  }
 }
 const questions=['年柱看早年形成的家庭安排和外部人脈。可回想長輩分工、舊識合作或家用分攤有無改變。','月柱先看工作環境與原生家庭。主管、匯報對象或家中分工換了嗎？','日支看日常生活與伴侶。工作時間、通勤或兩人相處的節奏有沒有跟著改變？','時柱看子女及後續計畫。照顧時間、帶人方式或專案交付有沒有調整？']
 text.push(...natal.map(r=>questions[r.i]))
 if(natal.some(r=>r.i===1)&&natal.some(r=>r.i===2))text.push('例如內部轉調改變了通勤，一件事就能同時對應兩柱，不能據此預告離職或感情生變。')
 if(!natal.length)text.push('這是流年與大運之間的拉扯。可比較今年的臨時要求與長期計畫有何衝突。')
 return text.join('')
}
function sha1217(rows,level){
 const a=rows.filter(r=>r.i<=level), kill=stem(T[6]),food=stem(T[2]),month=cols[1][1]
 const find=g=>a.filter(r=>r.g===g||hidden(r.z).includes(g))
 const place=g=>a.flatMap(r=>[r.g===g?r.name+'透'+g:'',hidden(r.z).includes(g)?r.name+r.z+'藏'+g:''].filter(Boolean)).join('、')
 const k=find(kill),f=find(food),prints=[stem(T[8]),stem(T[9])].filter(g=>find(g).length)
 if(!k.length)return level===3?'原局未見七殺'+kill+'，不按食神制殺解讀。':''
 if(level>3&&![kill,food,...prints].some(g=>find(g).some(r=>r.i===level)))return ''
 const out=['七殺｜'+(level===3?(cols[1][0]===kill?'月干透七殺，':'')+kill+wx(kill)+'剋日主'+dm+wx(dm)+'。先看誰訂目標、誰有決定權。':'這一期新增'+[kill,food,...prints].filter(g=>find(g).some(r=>r.i===level)).map(g=>g+god(g)).join('、')+'的落點。')]
 if(level===3){
  out.push(place(kill)+'。'+(hidden(month)[0]!==kill&&cols[1][0]===kill?'月支本氣是'+hidden(month)[0]+god(hidden(month)[0])+'，單憑月干不能定七殺格。':''))
  const m=gate(dm,month)
  if(m==='臨官')out.push('月令建祿，仍須看七殺是否受制。')
  if(m==='帝旺'&&G.indexOf(dm)%2===0)out.push('月令羊刃，仍須看七殺有無力量制刃。')
 }
 if(f.length){
  const roots=a.filter(r=>hidden(r.z).includes(food)), old=roots.some(r=>r.i<level)
  const branch=roots.find(r=>r.i===level)
  out.push('食神制殺｜'+food+wx(food)+'剋'+kill+wx(kill)+'，像用專業方案回應嚴格要求。'+place(food)+'。'+
   (!roots.length?'地支未藏同字'+food+'，'+food+'在'+month+'月為「'+state(wx(food),month)+'」（'+timeliness[state(wx(food),month)]+'），是否能制殺還要看生扶。':
    level>3&&branch&&!old?'原先地支沒有'+food+'，現在有了同字根，方案多了落實的條件。'+(a.some(r=>Math.abs(Z.indexOf(r.z)-Z.indexOf(branch.z))===6)?'但這個根也逢沖，需看執行權與人手是否穩定。':''):
    '有同字根，還要比較食神和七殺的力量。'))
 }
 for(const p of prints){
  if(level>3&&!find(p).some(r=>r.i===level)&&k.some(r=>r.i<level))continue
  out.push(god(p)+'化殺｜'+kill+wx(kill)+'生'+p+wx(p)+'，'+p+wx(p)+'再生日主'+dm+wx(dm)+'。'+place(p)+'。'+(find(p).some(r=>r.g===p)?'印星透出，':'印星藏支，')+'可核對是否取得授權、制度或專業支援。'+(f.length?'同時'+p+'也剋'+food+'，制度可能限制自主發揮，兩種作用不能直接相加。':''))
 }
 return out.join('\n')
}
const kinPrompts=['誰開始提供協助？','相處方式有何改變？','誰開始承擔新角色？','能獨立決定或支援哪些事？','誰主導決策，如何分工？','哪些責任逐漸交接？','哪一項負擔需要分擔？','哪些往來暫停了？','哪些資源暫時用不上？','原有支持中斷時，誰能接手？','正在醞釀什麼安排？','需要哪些準備與陪伴？']
function kin1217(i){return KB.roles[sex][i]}
function relatives1217(r,filter=[]){
 const st=gate(dm,r.z)
 const items=[...(r.i===2?[]:[r.g]),...hidden(r.z)].map((g,j)=>{
  const i=idx(g)
  if(filter.length&&!filter.includes(i))return ''
  return (j===0&&r.i!==2?'透':'藏')+g+'・'+T[i]+'（'+kin1217(i)+'）'
 }).filter(Boolean)
 if(!items.length)return ''
 return [r.name+' '+r.gz+' · '+st,items.join('、'),kinPrompts[phase(dm,r.z)]]
}
function courseBody(level,plain=false,filter=[],kind='all'){
 const rows=rows1217(), subset=rows.filter(r=>level===3?r.i<4:r.i===level)
 if(!subset.length)return '尚未起運。'
 const links=links1217(rows,level),sha=sha1217(rows,level)
 const kin=subset.map(r=>relatives1217(r,filter)).filter(Boolean)
 const line=([title,where,note])=>plain?title+'｜'+where+'。'+note:'<div class="trace"><strong>'+title+'</strong><br>'+where+'<br><small>'+note+'</small></div>'
 const parts=[]
 if(kind!=='kin')parts.push(links.map(line).join(plain?'\n\n':'')||'本層未見新增會合、沖刑害破。',plain?sha:sha?'<div class="trace" style="white-space:pre-line">'+sha+'</div>':'')
 if(kind!=='links')parts.push(kin.map(line).join(plain?'\n':'')||'本層未見所查十神。')
 return parts.filter(Boolean).join(plain?'\n':'')
}
function coursePanel(){
 return lifePanel()+'<div class="course"><h3>合化沖刑害破與七殺</h3><p>三會、三合、六沖依序先看。其餘關係並列，合化只列候選，須再辨合絆與喜忌。逐層加入歲運，保留原局作用。</p>'+
 '<h3>六親時運 · '+dm+'日主</h3><p>每柱以'+dm+'查地支星運，再對照透干和藏干。六親為傳統取象，病、死、絕不指健康或生死。</p>'+
 [3,4,5].map((l,i)=>'<details '+((page===1?l===5:l===3)?'open':'')+'><summary>'+['四柱原局',cycle?'大運 · '+cycle:'起運前',year+' 流年 · '+annual()][i]+'</summary>'+courseBody(l)+'</details>').join('')+
 kinPicker()+studyLink(1,'看干支互動')+studyLink(2,'看六親時運','kinTime')+'</div>'
}
function lesson1217(){
 const lessons=[
 ['會合先找中神','春寅卯辰、夏巳午未、秋申酉戌、冬亥子丑，三會須三支全。三合依長生、帝旺、墓庫排列，中間一支是中神。申子或子辰是半合，申辰相鄰才取拱子。若歲運補子，回查原局是否已有癸。原局已齊就像水庫已滿，再添一盆水，落差通常較小。'],
 ['合化、合絆與沖','合作有成果可比合化，只談未動像合而不化，互相牽制則像兩人三腳。午、丑、未隔柱，子來可能合走丑，也同時有子午沖。先看三會、三合、六沖，再查月令、透干與喜忌。寅申沖像斧頭砍樹，若寅當令，樹硬也可能傷了斧刃。'],
 ['刑、害、破怎麼分？','丑未戌三刑看長期磨合，寅巳申先找寅申沖。子卯刑可像關心被當成干涉，辰午酉亥各自重見可查自刑。丑午害落日、時支，例如母子同住，媽媽天天追問作業，孩子一回家就想躲開。試問分開生活後摩擦有無減少。破先看小損耗，寅亥、巳申也兼六合。四庫遇合像鎖門、遇沖像開門、遇刑像開門受干擾。'],
 ['臨官、帝旺與七殺','日干在月支臨官取建祿，遇七殺要問是否直接剋祿。陽干在月支帝旺取羊刃，有力的七殺才談制刃。丙午日柱則是夫妻宮逢帝旺，午藏丁劫財、己傷官。配偶星另查男命財星、女命官殺，再問家中大事由誰決定。'],
 ['六親怎麼看時運？','先找臨官、帝旺、絕，再看長生、沐浴。壬見申為長生，申藏庚壬戊，故課堂說偏印坐長生。若單問庚見申，才查庚的臨官。壬以偏財丙取父親，丙的正印乙取祖母，乙的正官庚取祖父。偏財遇臨官問家業承接，遇墓問資源受何限制，遇絕問有多少實際支持，遇死問陪伴是否中斷。星運不預測壽命。'],
 ['一碗麵看食傷與印','麵上桌後，快遞要簽收、路人來問路。食神可能笑著應好，心裡只想吃麵，傷官則可能直接說出口。媽媽陪著仍能吃，像正印照顧；不停被打斷，像偏印奪食。能解決問題，大家都來找，也可用來理解食神制殺。'],
 ['官印與職業','官生印、印生身，從職位追問專業與授權。正偏印同透可核對跨行經驗，偏印藏支可問同一行裡有何特殊做法。戊土像高樓，己土像農舍，配印再問土地或產權。這些是取象練習，無法單憑一字指定職業。']
 ]
 return lessons
}
function kinExercise(){
 return '<div class="course">'+
 '<details><summary>隨盤練習 · '+dm+'日主十二支與六親</summary><p>依本盤性別與日干列出藏干。巳的藏干在本盤依丙、庚、戊排列。挑一支，試著分辨家人的能力、能給的支持和相處距離。</p>'+
 [...Z].map(z=>'<div class="trace"><strong>'+z+' · '+gate(dm,z)+'</strong> '+[...hidden(z)].map(g=>g+god(g)+'（'+kin1217(idx(g))+'）').join('、')+'<br><small>'+kinPrompts[phase(dm,z)]+'</small></div>').join('')+'</details>'+
 btn('回本盤看大運流年','go(1)','soft')+'</div>'
}
function query1217(q){
 const who=[/父親|爸爸/,/母親|媽媽/,/子女|孩子|兒子|女兒/,/手足|兄弟|姊妹/,/配偶|伴侶|丈夫|妻子/,/祖父/,/祖母/].findIndex(re=>re.test(q))
 const kin=/六親/.test(q)||who>=0||(/星運|時運/.test(q)&&T.some(t=>q.includes(t)))
 const links=/如何判定|判斷依據|合會|合化|半合|拱合|三合|三會|六合|五合|六沖|沖|冲|三刑|自刑|相刑|六害|相害|六破|相破|刑害|合絆|七殺分析|七殺.*白話|制殺.*白話|制殺有力|殺印相生|七殺格|化殺|七殺怎麼看|七殺.*(?:流年|大運)|(?:流年|大運).*七殺/.test(q)
 const topics=lifeTests.flatMap((test,i)=>test.test(q)?[i]:[])
 const all=/五面向|綜合初判|整體運勢|^大運流年$/.test(q)&&!topics.length&&who<0
 const focused=topics.some(i=>i>0)&&!(/性格|個性|口訣/.test(q))||topics.includes(0)&&/初判|合會|沖|分析/.test(q)
 if(!all&&!focused&&!links&&!(kin&&/時運|星運|十二|大運|流年|今年|明年|去年|後年|\d{4}|長生|帝旺|臨官/.test(q)))return
 const y=q.match(/\d{4}/)
 if(y||/今年|明年|去年|後年/.test(q)){
  const n=y?+y[0]:new Date().getFullYear()+(/明年/.test(q)?1:/去年/.test(q)?-1:/後年/.test(q)?2:0)
  if(n<+date.slice(0,4)||n>+date.slice(0,4)+110)return '請選出生年到出生後 110 年之間的年份。'
  if(year!==n)change(n)
 }
 if(links&&!kin)return guidedReply(q)+(focused?'\n\n'+lifeReply(topics):'')
 if(all||focused)return lifeReply(topics)
 const filter=[[4,5],sex?[9]:[9,8],q.includes("兒子")?[sex?6:3]:q.includes("女兒")?[sex?7:2]:sex?[6,7]:[2,3],[0,1],sex?[4,5]:[6,7],[8],[3]][who]||T.flatMap((t,i)=>q.includes(t)?[i]:[])
 return (kin?'依日主'+dm+'查各支，六親為候選，星運不指生死。':'先查三會、三合、六沖。合化需再核對全局。')+'\n'+[3,4,5].map((l,i)=>['四柱',cycle+'大運',year+'流年'][i]+'\n'+courseBody(l,true,filter,kin?links?'all':'kin':'links')).join('\n')
}
let kinChoice=4
function kinTimeline(i){
 const g=stem(T[i]),list=[]
 function push(name,gz,skip=false){
  const hits=[!skip&&gz[0]===g?'透'+g:'',hidden(gz[1]).includes(g)?'藏'+g:''].filter(Boolean)
  if(!hits.length)return
  const st=gate(dm,gz[1])
  const special=i===4&&({臨官:'父親能調度哪些資源？家業由誰承接？',墓:'家庭責任或環境是否限制父親發揮？',絕:'父親能給多少實際支持？還可向誰求助？',死:'哪一段時間與父親接觸較少？由誰陪伴？'})[st]
  list.push('<div class="trace"><strong>'+name+' '+gz+' · '+st+'</strong>　'+hits.join('、')+'<br><small>'+(special||kinPrompts[phase(dm,gz[1])])+'</small></div>')
 }
 cols.forEach((gz,j)=>push(P[j]+'柱',gz,j===2))
 const end=Math.min(year+9,+date.slice(0,4)+110)
 let prev=''
 for(let y=year;y<=end;y++){
  const luck=luckAt(y)
  if(luck&&luck!==prev)push((y===year?'所選年大運':y+'年中起看此運'),luck)
  prev=luck
  push(y+'年',yearPillar(y))
 }
 return '<p>'+dm+'日主見'+g+'為'+T[i]+'。列出四柱與 '+year+'–'+end+' 年大運、流年中透出或藏有'+g+'的位置。未見該星也可能有往來。</p>'+(list.join('')||'這段期間與原局未見此星。')
}
function kinPicker(){
 return '<details><summary>依六親追蹤十年</summary><select aria-label="選擇十神與六親" onchange="kinChoice=+this.value;document.getElementById(\'kinTrack\').innerHTML=kinTimeline(kinChoice)">'+T.map((t,i)=>'<option value="'+i+'" '+(i===kinChoice?'selected':'')+'>'+t+' · '+kin1217(i)+'</option>').join('')+'</select><div id="kinTrack">'+kinTimeline(kinChoice)+'</div></details>'
}

// 五面向共用原局、大運、流年的實際配對。干合只查天干，支會合沖刑害破逐一拆藏干。
const lifeNames=['六親','事業','健康','人緣','財富']
const lifeTests=[/六親|親人|家庭/,/事業|工作|職涯|轉職|升遷|職場|換職/,/健康|身體|作息|疾病/,/人緣|人際|朋友|同事|社交/,/財富|財運|收入|金錢|賺錢|財庫/]
const lifeGroups=[
 [9,4,7,5,6,2,3,0,1,8],[6,7,9,8,2,3,4,5],[6,7,8,2,3,9,0,1,4,5],[0,1,3,2,7,6],[4,5,2,3,1,0]
]
const lifeModes={
 meet:['共同安排逐漸成形，先看誰能提供持續支持。','跨部門資源有整合的線索，能否推進要看誰有決定權。','密集合作時，可先在行程裡留出活動時間。','不同圈子可能因共同目標走近，留意誰負責串聯。','資源有集中使用的跡象，宜分清共同預算與個人所得。'],
 bind:['有共同責任，也可能互相牽制。先談誰負責哪一段。','合作可能帶來新任務，尚需確認交付內容與授權。','若配合他人行程，核對休息時間有沒有被壓縮。','有結伴的機會，留意人情往來是否變成長期義務。','款項可能與合作條件相連，核對驗收與付款時間。'],
 move:['相處方式或距離值得重看，先分辨住處、時間和照顧安排的改變。','先看職責、主管或工作地點的變動，也可能是內部調動。','若通勤或班表改變，可核對活動量和休息是否受到影響。','原有分工容易被重新討論，意見不同時先釐清各自目標。','先看資金調度或收付時間的變化，單憑沖不能判斷盈虧。'],
 friction:['容易反覆卡在同一件事，可從照顧界線與期待落差核對。','先排查交接與覆核環節，尤其是權責不清造成的返工。','若同一件事反覆占用時間，可記錄哪些日子最難按時休息。','留意善意提醒是否被聽成干涉，先問對方需要什麼。','反覆協調可能增加額外成本，核對分攤和代墊紀錄。'],
 break:['原有約定可能需要微調，先問家中誰要臨時補位。','先看小幅延期、重做或交付缺漏，核對備援安排。','若臨時任務打斷日常節奏，可留意久坐與活動間隔。','留意臨時取消或訊息遺漏，及早重訂約定。','先核對退款、維修或零星支出，並無破財定論。'],
 partial:['互動條件尚未齊備，先看誰能協調。','合作還缺推進條件，先釐清缺的是人、時間或授權。','若行程未定，可先保留固定的活動時段。','有接觸線索，能否長期往來還要看後續投入。','計畫尚待條件補齊，預期款項與實收分開記錄。'],
 base:['從實際照顧與支持辨別關係。','先核對日常職責與可調動的資源。','可回顧平常活動與久坐習慣。','先看平時如何建立信任與分工。','可從收入來源、成本與留存分別核對。']
}
function lifeMode(t){
 return /三會|三合/.test(t)?'meet':/六沖/.test(t)?'move':/五合|六合/.test(t)?'bind':/刑|害/.test(t)?'friction':/破/.test(t)?'break':t?'partial':'base'
}
function lifeStars(rs,key){
 return rs.flatMap(r=>[...(key==='g'?(r.i===2?'':r.g):hidden(r.z))].map((g,j)=>({
  r,g,i:idx(g),j,label:r.name+(key==='g'?'透':r.z+'藏')+g+god(g)
 })))
}
function lifeRead(level,rows=rows1217()){
 const active=rows.filter(r=>level===3?r.i<4:r.i===level)
 if(!active.length)return []
 const links=links1217(rows,level)

 const choices=links.map(([title,names,note,rs,key])=>({title,names,rs,key,mode:lifeMode(title),stars:lifeStars(rs,key)}))
 const pool=[...lifeStars(active,'g'),...lifeStars(active,'z')]
 return lifeNames.map((name,d)=>{
  const groups=lifeGroups[d]
  const preferred=s=>d===0&&[[8,3],[9,4],sex?[5,4]:[7,6],sex?[6,7]:[2,3]][s.r.i]?.includes(s.i)
  function pick(stars){
   return stars.filter(s=>groups.includes(s.i)).sort((a,b)=>Number(preferred(b))-Number(preferred(a))||groups.indexOf(a.i)-groups.indexOf(b.i)||a.j-b.j)[0]
  }
  const direct=[null,[6,7,8,9],null,[0,1,2,3],[4,5]][d]
  const best=(direct&&choices.find(c=>c.stars.some(s=>direct.includes(s.i))))||choices.find(c=>pick(c.stars))||choices[0]
  const star=best?pick(best.stars):pick(pool)
  const mode=best?.mode||'base'
  const proof=best?best.title+'（'+best.names+'）':'本層未見新增組合'
  let text=lifeModes[mode][d], detail=star?star.label:''
  const stars=best?best.stars:pool
  const has=(...ids)=>stars.some(s=>ids.includes(s.i))
  if(d===0&&star){
   detail+='，'+dm+'見'+star.r.z+'為'+gate(dm,star.r.z)
   text='可先對照'+kin1217(star.i)+'。'+text+kinPrompts[phase(dm,star.r.z)]
  }
  if(d===1&&star){
   const role=has(6,7)&&has(8,9)?'官殺與印同見，先比對職稱和實際授權。':has(6)&&has(2)?'食神與七殺同見，可觀察專業能否化解任務壓力。':has(6)?'七殺牽動，重點在臨時挑戰與決策權。':has(7)?'正官牽動，重點在正式職責與考核。':has(8,9)?'印星牽動，重點在進修與主管支持。':has(2,3)?'食傷牽動，先看作品與提案。':'財星牽動，先看客戶與業績。'
   text=role+text
  }
  if(d===2){detail='生活自查';text+='命盤無法判斷疾病或健康風險。'}
  if(d===3&&star)text=(has(0,1)?'先看同儕與夥伴。':has(2,3)?'先看說話方式與意見回饋。':'先看與主管或主事者的互動。')+text
  if(d===4){
   const store=best?.key==='z'&&best.rs.find(r=>'辰戌丑未'.includes(r.z)&&[4,5].includes(idx(hidden(r.z).at(-1))))
   if(store)detail+='，'+store.z+'庫藏'+hidden(store.z).at(-1)+god(hidden(store.z).at(-1))
   text=(has(4,5)?has(2,3)?'食傷與財同見，核對作品能否轉成實收。':has(0,1)?'財與比劫同見，先看共同出資和分潤。':'財星在此，先看款項歸屬。':'此處未直接見財星，僅作間接提示。')+text
  }
  const partner=d===1&&has(6,7)?(has(8,9)?[8,9]:has(6)&&has(2)?[2]:[]):d===4&&has(4,5)?(has(2,3)?[2,3]:[0,1]):[]
  const second=stars.find(s=>partner.includes(s.i))
  if(second)detail+='、'+second.label
  return {name,proof:proof+(detail?' · '+detail:''),text}
 })
}
function lifeTitle(l){
 return l===3?'四柱原局':l===4?(cycle?cycle+'大運':'尚未起運'):year+' '+annual()+'流年'
}
function lifePanel(){
 const selected=page===1?5:3
 const data=[3,4,5].map(l=>lifeRead(l))
 return '<div class="course outlook"><h3>五面向初判</h3><p>從原局看平時的互動，再看大運帶來的長期變化與流年的觸發點。切換上方年份可重新比對。</p>'+
 '<div class="periods">'+[3,4,5].map(l=>'<button type="button" aria-pressed="'+(l===selected)+'" '+(l===4&&!cycle?'disabled':'')+' onclick="selectLife('+l+')">'+lifeTitle(l)+'</button>').join('')+'</div>'+
 data.map((list,j)=>'<div id="life'+(j+3)+'" '+(selected===j+3?'':'hidden')+'><p>'+lifeSummary(j+3)+'</p>'+list.map(({name,proof,text})=>'<div class="trace"><strong>'+name+'</strong><p>'+text+'</p><small>'+proof+'</small></div>').join('')+'</div>').join('')+
 '<details><summary>判讀方式與參考資料</summary><p>事業先找官殺印，人緣先找比劫食傷，財富先找財星。各項挑出一組主要線索，依三會、三合、六沖順序先看，其餘並列詳見下方。天干五合看透干，地支關係看藏干。沒有相應組合時，改看該層干支。健康只提供日常提醒。</p>'+
 '<p>合未必能解沖，古籍也有會合解沖的例子，因此保留兩條線索。六親依課堂取象，現代生活情境為延伸解讀，沒有吉凶評分或醫療、投資預測。</p>'+
 sourceNote()+[['《三命通會》論支元三合','https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/027/'],['《子平真詮》論偏官','https://donglishuzhai.net/chapter/3752.html'],['《滴天髓輯要》地支論','https://www.shidianguji.com/book/7654517725435265075/chapter/1m5zgml2zaqkp'],['《子平真詮》論刑沖會合解法','https://www.kaucim.ai/bazi/ziping-zhenquan/lun-xing-chong-hui-he-xie-fa'],['《子平真詮》論行運','https://www.kaucim.ai/bazi/ziping-zhenquan/lun-xing-yun'],['《三命通會》卷七・論六親','https://zh.wikisource.org/zh-hant/三命通會/卷七'],['世界衛生組織・身體活動','https://www.who.int/zh/news-room/fact-sheets/detail/physical-activity']].map(([n,u])=>'<a target="_blank" rel="noopener noreferrer" href="'+u+'">'+n+' ↗</a>').join('')+'</details></div>'
}
function selectLife(l){
 document.querySelectorAll('.periods button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(l===i+3));$('life'+(i+3)).hidden=l!==i+3})
}
function lifeReply(ids=[]){
 return [3,4,5].map(l=>lifeTitle(l)+'\n'+lifeSummary(l)+'\n'+lifeRead(l).filter((v,i)=>!ids.length||ids.includes(i)).map(v=>v.name+'｜'+v.text+'\n依據：'+v.proof).join('\n')).join('\n\n')+'\n傳統取象供核對，無法據以預測疾病或收益。'
}
function lifeSummary(l){
 const rows=rows1217(),r=rows.find(v=>v.i===l)
 if(!r)return '起運前先看原局與流年。'
 const lead=l===3?'日主'+dm+'，月令'+cols[1][1]+'。':(l===4?'運干':'年干')+r.g+god(r.g)+'，可留意'+focus[idx(r.g)]+'。'
 const links=links1217(rows,l)
 const main=links.filter(([t])=>/三會|三合|六沖/.test(t))
 const line=(main.length?main:links.slice(0,2)).map(([t,n,note])=>t+'（'+n+'）'+(note.startsWith('前一層')?'重見':note.startsWith('本期補齊')?'本期補齊':''))
 const prior=[3,4].filter(k=>k<l).flatMap(k=>links1217(rows,k))
 const mixed=new Set()
 for(const [t,,,rs,key] of links){
  if(key!=='z')continue
  for(const [u,,,vs,other] of [...links,...prior]){
   if(other!=='z'||!rs.some(v=>vs.includes(v)))continue
   if((/三會|三合|六合/.test(t)&&/沖|刑|害|破/.test(u))||(/沖|刑|害|破/.test(t)&&/三會|三合|六合/.test(u)))mixed.add([t,u].sort().join('與'))
  }
 }
 return lead+(line.length?line.join('、')+'。':'本層未見新增組合，先看干支。')+(mixed.size?[...mixed].slice(0,2).join('、')+'涉及相同地支，需並看。':'')
}
function guidedReply(q){
 const rows=rows1217(), sections=[]
 const specific=sets[8].items.find(s=>q.includes(s)||q.includes(s[1]+s[0]))
 const onlySha=/七殺|化殺|制殺|殺印/.test(q)&&!/合化|三合|六合|合會|沖|冲|刑|害|破/.test(q)
 const onlyGroup=/三合|三會/.test(q)&&!/沖|冲|七殺/.test(q)
 const onlyClash=/沖|冲/.test(q)&&!/合|會|害|刑|破|殺/.test(q)
 const examples=/舉例|白話|怎麼驗證|看不懂|為什麼|再說明|為何/.test(q)
 for(const l of [3,4,5]){
  if(l===4&&!cycle)continue
  const links=links1217(rows,l).filter(([t])=>onlySha?false:onlyGroup?t.includes(q.includes('三合')?'三合':'三會'):onlyClash?t.includes('六沖')&&(!specific||t.includes(specific)):true)
  const sha=onlyGroup||onlyClash?'':sha1217(rows,l)
  const body=links.map(([title,names,note,rs])=>{
   if(examples&&title.includes('六沖')){
    const scopes=rs.filter(r=>r.i<4).map(r=>['年柱可比對舊人脈和家庭承諾，例如多年合作的對象改變了付款方式。','月柱可比對組織調整，例如職稱沒變，改向另一位主管報告。','日支可比對日常相處，例如改到外地工作，與伴侶共處的時間跟著改變。','時柱可比對長期安排，例如帶新人或照顧子女改變了下班時間。'][r.i])
    if(scopes.length)return title+'｜'+names+'。'+scopes.join('')+'如果沒有這些變化，可以記為未符合。'
   }
   if(examples&&/三合|三會/.test(title))return title+'｜'+names+'。\n'+note+'例如先分辨一次合作裡，誰給資源、誰決定方向、誰交付成果，再與十神對照。'
   return title+'｜'+names+'。\n'+note
  })
  if(sha)body.push(examples?'例如主管要求提前交付（七殺）。'+(sha.includes('食神制殺')?'自己設計新流程縮短工期，是食神制殺的比喻。':'')+(sha.includes('化殺')?'主管給預算和人手，讓你完成任務，是印星化殺的比喻。':'')+'回想最近一次，真正幫上忙的是哪一項？':sha)
  if(body.length)sections.push(lifeTitle(l)+'\n'+body.join('\n\n'))
 }
 if(!sections.length)return '目前四柱、'+(cycle?cycle+'大運及':'')+year+'流年未見所問的完整組合。可換年份，或問「合化沖刑害破」看全部配對。'
 const intro=onlySha?'先分清七殺出現在哪裡，再看食神或印星有多少支持。':onlyGroup?'先確認三支是否齊全，再看月令能否支持這個五行。':onlyClash?'沖提示原有安排可能改變。先看沖到哪一柱，再核對生活中改變了什麼。':'原局看已有條件，大運看十年內多了什麼，流年看當年牽動哪裡。'
 const lead=onlyClash||onlyGroup||onlySha||examples?'':guideLead(rows)
 return (lead||intro)+'\n\n'+(typeof analyzeCareer==='function'&&!onlySha&&!examples?impactReply(q,true)+'\n\n':'')+sections.join('\n\n')+'\n\n以上是傳統命理取象，例子供核對。參考《三命通會》論支元三合、《滴天髓》地支論、《子平真詮》論偏官及論刑沖會合解法。'
}
function guideLead(rows){
 const lines=[],m=cols[1][1],month=hidden(m)[0],food=stem(T[2])
 const group=links1217(rows,3).find(([t])=>/三合|三會/.test(t))
 if(group){
  const e=group[0].at(-2),s=state(e,m)
  lines.push('原局｜'+group[0]+'三支齊全，'+('旺相'.includes(s)?e+'有季節支持':e+'的季節支持較少')+'。'+assess().verdict+'。')
 }
 if(cols[1][0]===stem(T[6])&&[8,9].includes(idx(month))&&cols.some(([g])=>g===food)&&!cols.some(([,z])=>hidden(z).includes(food))){
  lines.push('七殺｜原局先看印星如何承接壓力。'+month+god(month)+'當令，'+food+'食神雖透，地支卻未見同字根。先問有無制度或授權支持，再看能否靠自己的方法解題。')
 }
 for(const l of [4,5]){
  const r=rows.find(v=>v.i===l)
  if(!r)continue
  const clash=links1217(rows,l).find(([t])=>t.includes('六沖'))
  if(!clash)continue
  const bits=clash[3].filter(v=>v.i<4).map(v=>['原有家庭安排與人脈','工作環境','生活節奏與伴侶分工','子女或長期計畫'][v.i])
  const rooted=hidden(r.z).includes(food)&&cols.some(([g])=>g===food)&&!rows.some(v=>v.i<l&&hidden(v.z).includes(food))
  const money=[4,5].includes(idx(r.g))&&[4,5].includes(idx(hidden(r.z)[0]))
  lines.push(lifeTitle(l)+'｜'+(rooted?food+'食神得根又逢沖，先看提出方案後是否有權執行。':money?'先核對報酬條件與分配，不能直接斷進財或破財。':'')+(bits.length?'這次沖動的是'+bits.join('、')+'。':'先看年度要求如何影響長期安排。'))
 }
 return lines.length?'先看重點\n'+lines.join('\n')+'\n\n判斷依據':''
}

function showGuideSources(){
 const refs=document.querySelector('.outlook details')
 if(refs){show('<div class="outlook"><details open>'+refs.innerHTML+'</details></div>');$("modal").scrollTop=0}
}
