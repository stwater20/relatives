// Walks along a family line and finds the term for whoever is at the end. No page code here.
(function(root){
'use strict';
const T=typeof module!=='undefined'?require('./terms.js'):root.Terms;
const STEP={
 F:{name:'爸爸',sex:'m',up:1},M:{name:'媽媽',sex:'f',up:1},
 b:{name:'哥哥',sex:'m',side:1},d:{name:'弟弟',sex:'m',side:1},j:{name:'姊姊',sex:'f',side:1},m:{name:'妹妹',sex:'f',side:1},
 H:{name:'先生',sex:'m',wed:1},W:{name:'太太',sex:'f',wed:1},
 S:{name:'兒子',sex:'m',up:-1},D:{name:'女兒',sex:'f',up:-1}};
const LIST=T.ROWS.map(([id,chains,speaker,age,ref,say,taigi,level,note,sources])=>({id,chains:chains.split(' '),speaker,age,ref,say,taigi,level,note,sources}));
const INDEX=new Map();for(const x of LIST)for(const c of x.chains)(INDEX.get(c)||INDEX.set(c,[]).get(c)).push(x);
const valid=p=>p===''||INDEX.has(p);
const next=p=>Object.keys(STEP).filter(s=>INDEX.has(p+s));
const words=p=>[...p].map(s=>STEP[s].name).join('的');
const SHORT={FFF:'曾祖父',FFM:'曾祖母',FF:'爺爺',FM:'奶奶',MF:'外公',MM:'外婆'};
// 爸爸的爸爸的姊姊 reads better as 爺爺的姊姊
const short=p=>{for(const k of ['FFF','FFM','FF','FM','MF','MM'])if(p.startsWith(k)&&p.length>k.length)return SHORT[k]+'的'+words(p.slice(k.length));return words(p)};
// Which comparison decides the term: with you, with your father, or none.
function ageAsk(p){
 const r=INDEX.get(p);if(!r||!r.some(x=>x.age))return null;
 const person=/[HW]$/.test(p)?p.slice(0,-1):p;return {who:person,than:r[0].id.startsWith('father-')?'爸爸':'你'};
}
function find(p,{age='o',me='m'}={}){
 const r=INDEX.get(p);if(!r)return null;
 return r.find(x=>(!x.age||x.age===age)&&(!x.speaker||x.speaker===me))||null;
}
const sexes=(p,me)=>[me,...[...p].map(s=>STEP[s].sex)];
// The same line walked from the other end.
function reverse(p,me){
 const g=sexes(p,me);let out='';
 for(let i=p.length;i>0;i--){const s=p[i-1],man=g[i-1]==='m';
  out+=STEP[s].up===1?(man?'S':'D'):STEP[s].up===-1?(man?'F':'M'):STEP[s].wed?(man?'H':'W'):'bj'.includes(s)?(man?'d':'m'):(man?'b':'j')}
 return out;
}
// What that person calls you. `via` is set when the term is borrowed from their husband or wife.
function back(p,{age='o',me='m'}={}){
 if(!p||(p[0]==='H'&&me==='m')||(p[0]==='W'&&me==='f'))return null;
 let r=reverse(p,me),via='';const them=STEP[p.at(-1)].sex;
 if(!INDEX.has(r)&&/^[HW]/.test(r)&&INDEX.has(r.slice(1))){via=STEP[r[0]].name;r=r.slice(1)}
 const all=INDEX.get(r);if(!all)return null;
 const mine=ageAsk(p),asks=ageAsk(r);let list=all;
 if(all.some(x=>x.speaker))list=all.filter(x=>x.speaker===(via?(them==='m'?'f':'m'):them));
 if(asks&&asks.than==='你'&&mine&&mine.than==='你')list=list.filter(x=>x.age!==age);
 return {path:r,via,ref:[...new Set(list.map(x=>x.ref[0]))],say:[...new Set(list.map(x=>x.say[0]).filter(Boolean))]};
}
// Grid positions: parents above, children below, brothers, sisters and spouses to the right.
function layout(p,me){
 let col=0,row=0,side='own';const out=[{path:'',col,row,sex:me,side,me:true}];
 [...p].forEach((s,i)=>{const k=STEP[s];if(k.up)row+=k.up;else col++;if(k.wed)side='spouse';else if(i===0&&s==='M')side='mother';
  out.push({path:p.slice(0,i+1),step:s,col,row,sex:k.sex,side,link:k.up?'line':k.wed?'wed':'sib'})});
 return out;
}
const GEN={4:'高祖輩',3:'阿祖輩',2:'阿公阿嬤輩',1:'爸媽輩',0:'平輩','-1':'兒女輩','-2':'孫輩','-3':'曾孫輩','-4':'玄孫輩','-5':'來孫輩'};
const clean=s=>s.normalize('NFKC').replace(/[\s的,，。、?？!！]/g,'').replace(/姐/g,'姊').replace(/侄/g,'姪').replace(/阿嬤|阿媽/g,'阿嬤').replace(/老公|丈夫|老婆|妻子/g,x=>'老公丈夫'.includes(x)?'先生':'太太');
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f\u030d\u207f]/g,'').toLowerCase().replace(/[^a-z]/g,'');
// Look a term up the other way: 姨丈公 → 外婆的姊妹的先生. Exact names first.
function search(q){
 const raw=clean(q);if(!raw)return [];const latin=/^[\x00-\x7f\u00c0-\u024f\u0300-\u036f\u1e00-\u1eff-]+$/.test(q.trim())?plain(q):'',out=[];
 for(const x of LIST){let best=0;const hit=(t,exact,part)=>{const c=clean(t);if(c===raw)best=Math.max(best,exact);else if(raw.length>1&&c.includes(raw))best=Math.max(best,part)};
  if(latin){if(latin.length>2)for(const [,lo] of x.taigi)for(const v of lo.split('/')){const c=plain(v);if(c===latin)best=Math.max(best,9);else if(c.includes(latin))best=Math.max(best,3)}}
  else{x.ref.forEach((t,i)=>hit(t,10-i*.5,4));x.say.forEach((t,i)=>t!=='名字'&&hit(t,8-i*.5,4));x.taigi.forEach(([h],i)=>hit(h,7-i*.5,3));for(const c of x.chains)if(clean(words(c))===raw||clean(short(c))===raw)best=12}
  if(best)out.push({x,best})}
 return out.sort((a,b)=>b.best-a.best||a.x.chains[0].length-b.x.chains[0].length).map(o=>o.x);
}
// Merge 哥哥/弟弟 or 姊姊/妹妹 when one term covers both.
// Whose age counts: for "cousin's wife" it is the cousin, not the wife.
function ageNote(p,age){const a=ageAsk(p);if(!a)return '';const tail=p.slice(a.who.length);return `（${tail?STEP[a.who.at(-1)].sex==='m'?'先生':'太太':''}比${a.than==='你'?'我':a.than}${age==='o'?'大':'小'}）`}
function describe(x){
 const c=x.chains,p=c[0],age=x.age?ageNote(p,x.age):'';
 const both=p.replace(/[bj]/,s=>s==='b'?'d':'m');let t=short(p);
 if(c.length>1&&both!==p&&c.includes(both))t=t.replace('哥哥','兄弟').replace('姊姊','姊妹');
 return t+age;
}
// Questions only use terms found in the dictionaries, and never offer two right answers.
const NAME_ONLY=x=>x.say[0]==='名字';
const POOL=LIST.filter(x=>x.level==='A'&&!/^(先生|太太)的/.test(x.ref[0])&&!['father','mother','husband','wife','son','daughter','older-brother','younger-brother','older-sister','younger-sister'].includes(x.id)&&!x.id.startsWith('fff-')&&!x.speaker);
function quiz(rnd,n=10){
 const pick=a=>a[Math.floor(rnd()*a.length)],used=new Set(),out=[],row=x=>layout(x.chains[0],'m').at(-1).row;
 for(let guard=0;out.length<n&&guard<900;guard++){
  const x=pick(POOL),answer=x.ref[0];if(used.has(answer))continue;
  const names=new Set([...x.ref,...x.say]),wrong=[];
  // the husband's uncle is also called by the children's term, so a wrong choice must not share any name
  const near=LIST.filter(y=>y!==x&&Math.abs(row(y)-row(x))<=1&&!/^(先生|太太)的/.test(y.ref[0])&&![...y.ref,...y.say].some(t=>t!=='名字'&&names.has(t))),same=near.filter(y=>STEP[y.chains[0].at(-1)].sex===STEP[x.chains[0].at(-1)].sex),from=same.length>5?same:near;
  for(let k=0;wrong.length<3&&k<200;k++){const y=pick(from);if(y&&!wrong.some(w=>[...w.ref,...w.say].some(t=>t!=='名字'&&[...y.ref,...y.say].includes(t))))wrong.push(y)}
  if(wrong.length<3)continue;
  const flip=out.length%3===2&&LIST.filter(y=>y.ref.includes(answer)||y.say.includes(answer)).length===1;
  if(flip&&new Set([x,...wrong].map(describe)).size<4)continue;
  used.add(answer);const choices=[x,...wrong];for(let i=3;i>0;i--){const j=Math.floor(rnd()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
  out.push({kind:flip?'who':'term',x,path:pick(x.chains),choices,right:choices.indexOf(x)});
 }
 return out;
}
const api={STEP,LIST,INDEX,GEN,SOURCES:T.SOURCES,valid,next,words,short,ageAsk,find,reverse,back,layout,search,describe,ageNote,quiz,nameOnly:NAME_ONLY};
if(typeof module!=='undefined')module.exports=api;else root.Kin=api;
})(globalThis);
