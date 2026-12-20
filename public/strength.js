const stages=KB.stages
const images12='萌芽，力量開始出現。|初生後洗浴，仍在適應。|衣冠整齊，準備出門。|可以獨當一面，像杯中水足而好端。|水滿到杯沿，力量盛，也要看如何運用。|高峰過後，勢頭稍退。|力量減弱，像步伐放慢。|一段氣勢暫止，並非生命終止。|像收進庫房，先看藏著什麼。|前一輪氣勢告一段落。|新一輪正在孕育。|蓄養待發，接回長生。'.split('|')
const origins=KB.origins, months=KB.months, states='旺相休囚死'
const seasonOf=z=>months.findIndex(m=>m.includes(z))
const phase=(g,z)=>Ontology.phase(g,z)
const gate=(g,z)=>stages[phase(g,z)]
const state=(w,z)=>Ontology.season(w,z)
const timeliness={旺:'得時，當令',相:'得時，受月令生扶',休:'失時，生月令而洩',囚:'失時，尅月令而耗',死:'失時，受月令所尅'}
const sequence=z=>[...states].map(v=>[...W].find(w=>state(w,z)===v)+v).join('、')
const timing=(g,z)=>g+wx(g)+'見'+z+'，為「'+state(wx(g),z)+'」（'+timeliness[state(wx(g),z)]+'），十二宮為'+gate(g,z)+'。'
function assess(){
 const [mg,z]=cols[1],s=state(wx(dm),z),fav='旺相'.includes(s)
 let roots=[],main=[],helps=[],costs=[],clash=[],strongCost=[],support=[],seen=[]
 cols.forEach(([g,bz],i)=>{
  const h=hidden(bz),label=P[i]+'支'+bz
  const add=(v,tag)=>{
   const group=idx(v)>>1,help=group===0||group===4
   ;(help?helps:costs).push(tag+v+god(v))
   if(help) support.push(i)
   else if('旺相'.includes(state(wx(v),z))||[...cols].some(c=>wx(hidden(c[1])[0])===wx(v)))strongCost.push(i)
  }
  if(i!==2)add(g,P[i]+'干')
  add(h[0],label+'主氣')
  ;[...h].forEach((v,j)=>{
   if(wx(v)===wx(dm)){
    roots.push(label+'藏'+v+(j?'（非本氣）':'（本氣）'))
    if(!j)main.push(i)
   }
  })
  const st=gate(dm,bz)
  if(['長生','臨官','帝旺'].includes(st))seen.push(label+'居'+st)
  for(let k=0;k<i;k++)if(Math.abs(Z.indexOf(cols[k][1])-Z.indexOf(bz))===6)clash.push(P[k]+cols[k][1]+'沖'+P[i]+bz)
 })
 const joined=[]
 for(const t of [4,5])sets[t].items.forEach((str,i)=>{if([...str].every(x=>cols.some(v=>v[1]===x)))joined.push(str+sets[t].name+'木火金水'[i])})
 const broad=new Set(support).size>=2,loaded=new Set(strongCost).size>=2
 const anchored=main.length>0||roots.length>=2
 let verdict='強弱待辨',why='生助與尅洩耗的條件交錯，暫不硬分強弱。'
 if(fav&&anchored&&broad&&(!loaded||helps.length>costs.length)){
  verdict='日主偏強';why='月令有助，同類根有支撐，印比又分布在不同柱。'
 }else if(!fav&&main.length>=2&&broad&&helps.length>costs.length&&!loaded){
  verdict='日主偏強';why='雖失時，仍有多處本氣根和分布在不同柱的印比支持。'
 }else if(!fav&&!anchored&&loaded&&costs.length>helps.length&&!seen.some(t=>/臨官|帝旺/.test(t))){
  verdict='日主偏弱';why='失時且根氣有限，另有至少兩柱的尅洩耗得時或有本氣根。'
 }else if(fav&&!anchored&&!broad&&costs.length>=5&&!seen.some(t=>/臨官|帝旺/.test(t))){
  verdict='日主偏弱';why='雖有月令生助，根氣有限，印比集中一柱，其他位置多為尅洩耗。'
 }
 let caution=[...clash,...joined].join('、')
 const sections=[
 ['日主與月令',z+'月以'+W[seasonOf(z)]+'為令。'+sequence(z)+'。日主'+timing(dm,z)],
 ['月干是否得時','月支'+z+'是判準。月干'+timing(mg,z)+'月支藏'+hidden(z)+'，'+(hidden(z).includes(mg)?'可見月干同字根。':'未藏月干同字。')],
 ['日干對四支',cols.map((v,i)=>P[i]+'支'+v[1]+'為'+gate(dm,v[1])).join('、')+'。'+(seen.length?seen.join('、')+'，再對照藏干是否有根。':'仍須另查地支藏干。')],
 ['四支藏干',cols.map(([,bz],i)=>P[i]+'支'+branchText(bz)).join('。')+'。每支第一字為本氣。'],
 ['通根與生助','同五行根｜'+(roots.join('、')||'未見')+'。印比（不含日干）｜'+(helps.join('、')||'天干及主氣未見')+'。'],
 ['尅洩耗與牽動',(costs.join('、')||'天干及主氣未見財、官殺或食傷')+'。'+(caution?'另見'+caution+'，需複核根氣及生助是否改變，不直接扣根或判化。':'')],
 ['原局初判',verdict+'。'+why+'十二宮用來核對氣勢，不重複加分。']
 ]
 return {verdict,why,sections,caution}
}
function strengthText(){let a=assess();return '原局初判 · '+a.verdict+'\n'+a.sections.map(v=>v.join('｜')).join('\n')+'\n旺衰的綜合判準由 Buddy 依課堂原則暫擬。'}
function strengthPanel(){
 let {verdict,sections,why,caution}=assess(),[g,z]=cols[1]
 let tile=(name,v)=>'<div><small>'+name+' · '+v+wx(v)+'</small><b>'+state(wx(v),z)+' · '+timeliness[state(wx(v),z)].slice(0,2)+'</b><span>'+z+'月 · '+gate(v,z)+'</span></div>'
 return '<div class="power"><div class="row"><h3>月令與旺衰</h3><b class="badge">'+verdict+'</b></div><div class="duo">'+tile('日主',dm)+tile('月干',g)+'</div>'+why+(caution?'<p>另見'+caution+'，需複核。</p>':'')+'<details><summary>查看原局判讀依據</summary>'+sections.map(([h,t])=>'<p><b>'+h+'</b><br>'+t+'</p>').join('')+methodNotes()+btn('對照兩張表','studyChart()','soft')+'</details><small>Buddy 暫行判準 · 僅看原局</small></div>'
}
function methodNotes(){return '<p>先看月令，再分通根、得生與尅洩耗。十二宮的「病、死、絕」都是氣勢名稱，不預測疾病或壽命。</p><p>Buddy 暫行判準把旺、相列作得時，另分當令與受生。日主有一處同五行本氣根或至少兩支藏根，才列作根氣有支撐。生助與尅洩耗比較其他三干和四支主氣，並看分布、是否得時及有無本氣根。臨官、帝旺與弱勢訊號相左時保留判斷。</p><p>這是教學初判。季末四月暫按土令，未細分交節後司令日數。合沖僅提示複核，不自動假設合化。歲運另看。</p>'}
let studyG=0,studyZ=0
function studyChart(){studyG=G.indexOf(dm);studyZ=Z.indexOf(cols[1][1]);go(4)}
function queryPower(a,b){studyG=a;studyZ=b;render(4)}
function tables(){
 let g=G[studyG],z=Z[studyZ],j=phase(g,z),m=seasonOf(z)
 const options=(letters,n)=>[...letters].map((x,i)=>'<option value="'+i+'" '+(n===i?'selected':'')+'>'+x+'</option>').join('')
 const table=(head,rows,r,c)=>'<div class="scrolltable"><table><thead><tr>'+head.map((h,i)=>'<th class="'+(i===c+1?'hit':'')+'">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map((row,i)=>'<tr class="'+(i===r?'marked':'')+'">'+row.map((v,k)=>k?'<td class="'+(i===r&&k===c+1?'hit':'')+'">'+v+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>'
 return '<section class="pad full lookup"><div class="row"><h2>旺衰查表</h2>'+btn('回到本盤日主','studyChart()','soft')+'</div><div class="choices"><label>天干 <select onchange="queryPower(+this.value,studyZ)">'+options(G,studyG)+'</select></label><label>月支 <select onchange="queryPower(studyG,+this.value)">'+options(Z,studyZ)+'</select></label>'+btn('查月干','queryPower('+G.indexOf(cols[1][0])+','+Z.indexOf(cols[1][1])+')','outline')+'</div><p class="result">'+timing(g,z)+'</p><h3>五行旺相休囚死</h3><p>以當令五行為中心。同我旺、我生相、生我休、尅我囚、我尅死。先讀月支那一列，再找天干所屬五行。</p>'+
 table(['月支',...W],months.map(v=>[v,...[...W].map(w=>state(w,v[0]))]),m,el(g))+'<p>'+z+'月｜'+sequence(z)+'。</p>'+btn('練習五行旺衰','selectTopic(13);window.scrollTo(0,0)','soft')+
 palaceGrid(g,z)+
 '<p>'+g+'從'+origins[studyG]+'起長生，'+(studyG%2?'逆':'順')+'行至'+z+'為'+stages[j]+'。'+images12[j]+'</p>'+btn('練習十二宮','selectTopic(14);window.scrollTo(0,0)','soft')+
 '<h3>怎麼合看？</h3><p>壬生申月，申金當令，金生水，所以水相。壬在申又是長生。再看申藏庚壬戊，庚生壬是印星支持，藏壬才是同字根。三個概念要分開辨認。</p><p>反例｜乙見午為長生，但午藏丁己，沒有木根。用十二宮查到長生，還不能據此斷身強。</p><details><summary>判準與參考資料</summary>'+methodNotes()+'<p>附表部分字跡模糊，十二宮依通行表重建。補充閱讀</p><ul><li><a href="https://asklingxi.com/zh-tw/wiki/bazi/wangxiangxiuqiusi" target="_blank" rel="noopener">靈犀問道 · 旺相休囚死</a></li><li><a href="https://www.mastersiu.com/blog/bazi-twelve-growth-stages" target="_blank" rel="noopener">蕭始迪 · 十二長生與自坐</a></li><li><a href="https://www.ncc.com.tw/fate/paleo/bg/bg_032.htm" target="_blank" rel="noopener">子平真詮評註 · 得時不旺、失時不弱</a></li></ul></details></section>'
}
function practicePower(i,k){
 let z=cols[1][1]
 if(i===13){
  let group=months[k],w=W[k]
  return {art:tiles(group),question:group+'月何者旺？何者相？',answer:sequence(group[0]),note:'以'+w+'為令。當令為旺，令所生為相，生令為休，尅令為囚，令所尅為死。',match:'本盤日主'+dm+wx(dm)+'在'+group+'月為'+state(wx(dm),group[0])+'。實際月支為'+z+'，請分開看。'}
 }
 let branch=[...Z].find(v=>phase(dm,v)===k)
 return {art:tiles(dm+branch),question:dm+'見'+branch+'，落在哪一宮？',answer:stages[k],note:images12[k]+' '+dm+'長生在'+origins[G.indexOf(dm)]+'，沿地支'+(G.indexOf(dm)%2?'逆':'順')+'行。',match:'本盤以日干對月支，'+dm+'見'+z+'為'+gate(dm,z)+'。'+(hidden(branch).includes(dm)?branch+'中也藏'+dm+'。':branch+'中未藏'+dm+'本字。')}
}

function palaceGrid(g=dm,z=cols[1][1]){
 const key=[3,4,9],current=phase(g,z)
 const branch=(v,k)=>[...Z].find(x=>phase(v,x)===k)
 const cell=(v,k)=>{
  const head=!v,tag=head?'th':'td'
  const style=[key.includes(k)?'ring':'',k===current&&(head||v===g)?'hit':''].join(' ')
  return '<'+tag+(head?' scope="col"':'')+' class="'+style+'">'+(head?stages[k]:branch(v,k))+'</'+tag+'>'
 }
 return '<div class="palaces"><h3>天干寄生十二宮完整對照表</h3>'+
 '<p>陽干順行、陰干逆行，戊隨丙、己隨丁。沿天干那一列橫讀，紅圈標出臨官、帝旺、絕三欄。</p>'+
 '<div class="scrolltable"><table aria-label="十天干寄生十二宮"><thead><tr><th scope="col">天干</th>'+stages.map((_,k)=>cell(null,k)).join('')+'</tr></thead><tbody>'+
 [...G].map(v=>'<tr class="'+(v===g?'marked':'')+'"><th scope="row">'+v+'</th>'+stages.map((_,k)=>cell(v,k)).join('')+'</tr>').join('')+'</tbody></table></div>'+
 '<p><b>'+g+'見'+z+'為'+stages[current]+'</b>。'+g+'的'+key.map(k=>stages[k]+'在'+branch(g,k)).join('、')+'。</p></div>'
}
