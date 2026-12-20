// Stable concept IDs are shared across charts. Occurrence IDs are local to one snapshot.
const Ontology=(()=>{
 const {stems:G,branches:Z,elements:W,gods:T,stages:S}=KB
 const nodes=[],edges=[],index=new Map(),tenMap=new Map(),stageMap=new Map(),rules=[]
 function node(type,key,label,attrs={}){
  const id=type+':'+key
  if(index.has(id))throw Error('Duplicate concept '+id)
  const n={id,type,label,...attrs}
  nodes.push(n);index.set(id,n);return id
 }
 function edge(from,type,to,source,attrs={}){
  if(!index.has(from)||!index.has(to)||!KB.sources[source])throw Error('Unknown reference '+from+' '+to)
  edges.push({from,type,to,source,...attrs})
 }
 const each=(xs,f)=>[...xs].forEach(f)
 const element=g=>W[Math.floor(G.indexOf(g)/2)]
 const polarity=i=>i%2?'陰':'陽'
 const season=(w,z)=>'旺相死囚休'[(W.indexOf(w)-KB.months.findIndex(x=>x.includes(z))+5)%5]
 each(W,w=>node('element',w,w))
 each(KB.rules.ELEMENT[1].split(' '),([a,r,b])=>edge('element:'+a,r,'element:'+b,'ten'))
 each(S,s=>node('stage',s,s))
 each(T,(t,i)=>node('god',t,t,{relation:KB.relations[i>>1],samePolarity:i%2===0,portrait:KB.traits[i],twoSides:TenStudy.traits[t],attributes:KB.attributes.gods[t]}))
 each(G,(g,i)=>{
  node('stem',g,g,{attributes:KB.attributes.stems[g],climate:KB.attributes.climate[g],polarity:polarity(i)})
  edge('stem:'+g,'屬','element:'+element(g),'ten')
 })
 each(Z,(z,i)=>{
  node('branch',z,z,{hiddenRatio:KB.attributes.hidden[z],group:Object.keys(KB.attributes.groups).find(k=>KB.attributes.groups[k].includes(z)),polarity:polarity(i)})
  edge('branch:'+z,'屬','element:'+element(KB.hidden[i][0]),'strength')
  each(KB.hidden[i],(g,j)=>edge('branch:'+z,'藏','stem:'+g,'interaction',{rank:j+1,rawPercent:KB.attributes.hidden[z].percent[g],totalValid:KB.attributes.hidden[z].verified}))
 })
 each(G,(g,i)=>{
  each(G,(h,j)=>{
   const delta=((j>>1)-(i>>1)+5)%5,k=2*delta+Math.abs(i%2-j%2)
   const data={index:k,god:T[k],relation:KB.relations[delta],samePolarity:i%2===j%2}
   tenMap.set(g+h,data)
   edge('stem:'+g,'視為','god:'+T[k],'ten',{target:'stem:'+h,...data})
  })
  each(Z,z=>{
   const k=(12+(i%2?-1:1)*(Z.indexOf(z)-Z.indexOf(KB.origins[i])))%12
   stageMap.set(g+z,k)
   edge('stem:'+g,'寄生','stage:'+S[k],'strength',{at:'branch:'+z})
  })
 })
 each(T,(a,i)=>{
  each(T,(b,j)=>{
   const d=((j>>1)-(i>>1)+5)%5
   if(d===1||d===2)edge('god:'+a,d===1?'生':'尅','god:'+b,'ten')
  })
  KB.roles.forEach((xs,sex)=>xs[i].split('／').forEach(label=>{
   const role=label.replace('另象','')
   if(!index.has('role:'+role))node('role',role,role)
   edge('god:'+a,'取象','role:'+role,'role',{sex,alternative:label!==role})
  }))
 })
 KB.pairs.forEach(([title,i,j,verb,example])=>{
  const id=node('example',title,title,{example,verb})
  edge(id,'起點','god:'+T[i],'pair');edge(id,'終點','god:'+T[j],'pair')
 })
 for(const [code,[name,rows,targets]] of Object.entries(KB.rules)){
  if(code==='ELEMENT')continue
  const key=code==='STEM'?'g':'z'
  rows.split(' ').forEach((seq,n)=>{
   const target=targets?.[n]||null
   const id=node('rule',code+'-'+seq,seq+name,{code,target,source:'interaction',review:'待覆核'})
   each(seq,(x,order)=>edge(id,'需要',(key==='g'?'stem:':'branch:')+x,'interaction',{order}))
   if(target)edge(id,'候選五行','element:'+target,'interaction')
   rules.push({code,key,id,seq,n,target,name})
  })
 }
 for(const p of KB.patterns){
  const id=node('pattern',p.id,p.title,{source:'pattern',review:'待覆核'})
  p.required.forEach((xs,group)=>xs.forEach(x=>edge(id,'必要條件','god:'+x,'pattern',{group})))
 }
 for(const [k,[name,definition]] of Object.entries(KB.jobs))node('event',k,name,{definition})
 for(const r of KB.career){
  const id=node('hypothesis',r.id,r.text,{limit:r.limit,position:r.position,source:'career',review:'待覆核'})
  rules.filter(v=>r.kind.includes(v.code)).forEach(v=>edge(id,'檢查',v.id,'career'))
  r.targets.forEach(t=>edge(id,'核對','event:'+t,'career'))
 }
 const phase=(g,z)=>stageMap.get(g+z)
 const stage=(g,z)=>S[phase(g,z)]
 const ten=(g,h)=>tenMap.get(g+h)
 each('旺相休囚死',s=>node('season',s,s))
 each(W,w=>each(Z,z=>edge('element:'+w,'月令','season:'+season(w,z),'strength',{at:'branch:'+z})))
 Persona.install(node,edge)
 const schema={
  persona:Persona.schema,
  namespace:'buddy/ontology/v2',idScope:'概念 ID 跨命盤共用。位置 ID 僅限單次分析。',
  classes:{persona:'本命人物線索',element:'五行',stem:'天干',branch:'地支',god:'十神',role:'六親候選',stage:'十二星運',season:'月令旺衰',example:'教學示例',rule:'干支配對',pattern:'作用模式候選',event:'職涯事件定義',hypothesis:'職涯假設'},
  predicates:{'性格線索':['stem|god|pattern','persona'],
   '屬':['stem|branch','element'],'藏':['branch','stem'],'生':['element|god','element|god'],'尅':['element|god','element|god'],
   '視為':['stem','god'],'寄生':['stem','stage'],'月令':['element','season'],'取象':['god','role'],
   '起點':['example','god'],'終點':['example','god'],'需要':['rule','stem|branch'],'候選五行':['rule','element'],
   '必要條件':['pattern','god'],'檢查':['hypothesis','rule'],'核對':['hypothesis','event']
  },
  qualifiers:{target:'視為的被比較天干，from 是參照干',at:'落支或月支',rank:'藏干次序，1 為本氣',order:'配對字序，從 0 起，重字須分別滿足',group:'同組擇一，各組皆需符合',sex:'傳統排運，0 女命、1 男命',alternative:'替代取象'},
  limitations:'干支配對不保證合化，作用模式只列候選。候選六親及職涯假設不屬於生活事實。'
 }
 for(const e of edges){
  const [a,b]=schema.predicates[e.type]
  if(!a.split('|').includes(index.get(e.from).type)||!b.split('|').includes(index.get(e.to).type))throw Error('Invalid relation '+e.type)
 }
 const graph={tenStudy:{groups:TenStudy.groups,links:TenStudy.links,channels:TenStudy.channels},impact:{source:Impact.reference,unit:Impact.unit,baseline:Impact.table},version:KB.version,schema,sources:KB.sources,nodes,edges}
 return {element,phase,stage,ten,season,graph,rules,get:id=>index.get(id),out:id=>edges.filter(e=>e.from===id)}
})()
