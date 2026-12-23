(()=>{
'use strict';
const $=s=>document.querySelector(s),{fruit}=Avatars;
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(v===undefined||v===null||v===false)continue;if(k==='class')e.className=v;else if(k==='svg')continue;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k in e&&!k.includes('-')&&k!=='role')e[k]=v;else e.setAttribute(k,v===true?'':v)}put(e,...kids);if(props.svg){const t=document.createElement('template');t.innerHTML=props.svg;e.prepend(t.content)}return e};
function put(node,...kids){node.replaceChildren(...kids.flat(4).filter(k=>k!==null&&k!==undefined&&k!==false))}
const KEY='relatives-v1',START='FFj';
let st={path:START,age:'o',me:'f'},sheet=[],past=[],quiz=null,storageOk=true,drawn='';

// ---- storage and links
const okPath=p=>typeof p==='string'&&p.length<=5&&Kin.valid(p),okAge=a=>a==='y'?'y':'o',okMe=m=>m==='m'?'m':'f';
const cleanSheet=a=>(Array.isArray(a)?a:[]).filter(x=>x&&x.p&&okPath(x.p)).slice(0,60).map(x=>({p:x.p,a:okAge(x.a),n:String(x.n??'').slice(0,16)}));
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(!s)return;st.me=okMe(s.me);sheet=cleanSheet(s.sheet);if(s.path&&okPath(s.path)){st.path=s.path;st.age=okAge(s.age)}}catch{}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({...st,sheet}));storageOk=true}catch{if(storageOk)toast('瀏覽器不允許儲存，關掉分頁後小抄會消失');storageOk=false}}
function readLink(){const m=location.hash.match(/^#p=([A-Za-z]{1,5})\.([oy])\.([mf])$/);if(location.hash)history.replaceState(null,'',location.pathname+location.search);if(!m||!okPath(m[1]))return false;st={path:m[1],age:m[2],me:m[3]};return true}
async function copy(text,ok){try{await navigator.clipboard.writeText(text);toast(ok)}catch{const a=el('textarea',{value:text,style:'position:fixed;opacity:0'});document.body.append(a);a.select();const done=document.execCommand?.('copy');a.remove();toast(done?ok:'瀏覽器不允許複製')}}
let timer;function toast(t){const b=$('#toast');b.textContent=t;b.hidden=false;clearTimeout(timer);timer=setTimeout(()=>b.hidden=true,3000)}

// ---- shared bits
const face=(p,me=st.me)=>{const n=Kin.layout(p,me).at(-1);return fruit({gen:n.row,sex:n.sex,side:n.side,me:!p})};
const title=(p,opt=st)=>{if(!p)return '我';const x=Kin.find(p,opt);return !x.say.length||x.say[0]==='名字'?x.ref[0]:x.say[0]};
const they=p=>Kin.STEP[p.at(-1)].sex==='m'?'他':'她';
function go(path,age=st.age){if(path===st.path&&age===st.age)return;past.push({...st});if(past.length>80)past.shift();st.path=path;st.age=age;render()}

// ---- the tree
function drawTree(){
 const box=$('#canvas'),W=box.clientWidth;if(!W)return;
 const nodes=Kin.layout(st.path,st.me),small=W<560,cols=Math.max(...nodes.map(n=>n.col))+1;
 let hi=Math.max(...nodes.map(n=>n.row)),lo=Math.min(...nodes.map(n=>n.row));if(hi<1&&hi-lo<2)hi++;while(hi-lo<2)lo--;
 const rows=hi-lo+1,rowH=small?rows>4?104:118:rows>4?126:rows>3?138:154,colW=Math.min(small?112:176,(W-(small?14:40))/Math.max(cols,1)),size=Math.min(colW*.94,rowH*(small?.7:.73));
 const x=n=>W/2+(n.col-(cols-1)/2)*colW,pad=small?8:14,y=n=>pad+(hi-n.row)*rowH+rowH*.53;
 box.style.height=pad+rows*rowH+'px';
 let art='';nodes.slice(1).forEach((n,i)=>{const p=nodes[i],x1=x(p),y1=y(p)-size*.12,x2=x(n),y2=y(n)-size*.12,mx=(x1+x2)/2,my=(y1+y2)/2;
  if(n.link==='line'){const b=i%2?9:-9;art+=`<path d="M${x1} ${y1}C${x1+b} ${my} ${x2-b} ${my} ${x2} ${y2}" class="br"/>${twig(mx,Math.min(y(p),y(n))+rowH*.585,b>0?1:-1,small)}`}
  else if(n.link==='sib'){const t=y1-size*.53;art+=`<path d="M${x1} ${y1-size*.2}C${x1} ${t-8} ${x1+colW*.2} ${t} ${mx} ${t}S${x2} ${t-8} ${x2} ${y2-size*.2}" class="br"/>${twig(mx,t,1,small)}`}
  else{const r=small?11:15;art+=`<path d="M${x1+size*.3} ${y1+6}Q${mx} ${y1+24} ${x2-size*.3} ${y2+6}" class="rd"/><circle cx="${mx}" cy="${y1+15}" r="${r}" fill="#c3202f"/><text x="${mx}" y="${y1+15+r*.42}" text-anchor="middle" font-size="${r*1.25}" font-weight="700" fill="#fff">囍</text>`}});
 const lines=document.createElementNS('http://www.w3.org/2000/svg','svg');lines.setAttribute('aria-hidden','true');lines.innerHTML=`<style>.br{fill:none;stroke:#4d8a3f;stroke-width:${small?5:7};stroke-linecap:round}.rd{fill:none;stroke:#c3202f;stroke-width:3.500;stroke-linecap:round}</style>`+art;
 const grown=st.path.length>drawn.length&&st.path.startsWith(drawn);
 put(box,Array.from({length:rows},(_,k)=>el('div',{class:'band',style:`top:${k?pad+k*rowH:0}px;height:${rowH+1+(k?0:pad)}px`},el('span',{},Kin.GEN[hi-k]))),lines,
  nodes.map((n,i)=>{const last=i===nodes.length-1,t=title(n.path);return el('button',{type:'button',class:'node'+(last?' now':'')+(last&&grown?' pop':''),'data-node':n.path||'me',style:`left:${x(n)}px;top:${y(n)}px;width:${size}px`,'aria-label':last?t:`${t}，回到這裡`,'aria-current':last?'true':null,onclick:()=>{if(!last){go(n.path);$('#canvas .now')?.focus({preventScroll:true})}},svg:fruit({gen:n.row,sex:n.sex,side:n.side,me:n.me})},el('b',{},t))}));
 drawn=st.path;
}
const twig=(x,y,dir,small)=>{const s=small?.75:1;return `<g transform="translate(${x} ${y}) scale(${s*dir} ${s})"><path d="M0 0C5-13 17-16 26-11 20 0 9 5 0 0z" fill="#2c7337"/><path d="M0 2C-9 6-17 3-20-4-11-7-3-6 0 2z" fill="#63a04a"/></g>`};

// ---- steps
const ORDER=['F','M','b','d','j','m','H','W','S','D'];
function drawSteps(){
 const can=new Set(Kin.next(st.path)),name=st.path?title(st.path):'我';
 $('#stepTitle').textContent=st.path?`再找${name}的誰？`:'從我開始，找誰？';
 const at=document.activeElement?.dataset?.step;
 put($('#steps'),ORDER.map(s=>{const ok=can.has(s),n=Kin.layout(st.path+s,st.me).at(-1);return el('button',{type:'button','data-step':s,disabled:!ok,onclick:()=>go(st.path+s,'o'),svg:fruit({gen:n.row,sex:n.sex,side:n.side})},el('span',{},Kin.STEP[s].name))}));
 if(at)($(`#steps [data-step="${at}"]:not(:disabled)`)||$('#steps button:not(:disabled)'))?.focus({preventScroll:true});
 $('#stepNote').textContent=!can.size?'再往下就沒有固定稱謂了。點圖上的人可以回到那一步。':can.size<10&&st.path?'灰色的不是繞回自己家人，就是沒有固定稱謂。':'一步一步點，例如爸爸、媽媽、弟弟，就是奶奶的弟弟。';
}

// ---- answer
const taigi=x=>x.taigi.length?el('div',{class:'tg'},x.taigi.map(([h,lo,u])=>el('a',{href:typeof u==='number'?`https://sutian.moe.edu.tw/zh-hant/su/${u}/`:u,target:'_blank',rel:'noopener',title:'到教育部台語辭典查看'},h,el('i',{lang:'nan-Latn'},lo.replaceAll('/',' / '))))):null;
function backLine(p,opt){const b=Kin.back(p,opt);if(!b)return null;const t=they(p),name=b.say[0]&&b.say[0]!=='名字';
 return [name?`${t}叫你「${b.say.join('」或「')}」`:`你是${t}的${b.ref.join('或')}`,b.via&&el('small',{},`跟著${t}${b.via}那邊算`)]}
function drawAnswer(){
 const box=$('#answer');if(!st.path)return put(box,el('p',{class:'who'},'還沒選人'),el('p',{class:'big long'},'先點一位家人'),el('p',{class:'tip'},'從爸爸、媽媽、兄弟姊妹、先生或太太開始，一步一步走到那位親戚。'));
 const x=Kin.find(st.path,st),ask=Kin.ageAsk(st.path),t=title(st.path),name=x.say[0]==='名字',none=!x.say.length,rest=x.say.slice(1).filter(w=>w!=='名字'),b=backLine(st.path,st),refs=x.ref.join('、');
 const inSheet=sheet.some(s=>s.p===st.path&&(!ask||s.a===st.age));
 put(box,
  ask&&el('div',{class:'ask'},el('p',{id:'askText'},`${Kin.short(ask.who)}比${ask.than}大還是小？`),el('div',{class:'seg',role:'radiogroup','aria-labelledby':'askText'},[['o',`比${ask.than}大`],['y',`比${ask.than}小`]].map(([v,w])=>el('button',{type:'button',role:'radio','aria-checked':String(st.age===v),'data-age':v,onclick:()=>{go(st.path,v);$(`[data-age="${v}"]`)?.focus({preventScroll:true})}},w)))),
  el('p',{class:'who'},Kin.short(st.path)+(name||none?'':'，當面叫')),el('p',{class:'big'+(t.length>4?' long':''),id:'term'},t),
  name?el('p',{class:'also'},'見面叫名字就好'+(rest.length?`，也可以叫${rest.join('、')}`:'')):none?el('p',{class:'also'},'當面沒有固定叫法'):rest.length?el('p',{class:'also'},'也可以叫 '+rest.join('、')):null,
  x.level==='D'?el('p',{class:'guess'},'查不到現成的稱謂，這是照同類說法推的。'):x.level==='C'&&!/^(沒有專門|說法不一)/.test(x.note)?el('p',{class:'guess'},'教育部辭典沒收這個詞，各家說法可能不同。'):null,
  el('dl',{},(refs!==t)&&el('div',{},el('dt',{},'提到'+they(st.path)),el('dd',{},refs)),x.taigi.length>0&&el('div',{},el('dt',{},'台語'),el('dd',{},taigi(x))),b&&el('div',{},el('dt',{},'反過來'),el('dd',{id:'back'},b))),
  x.note&&el('p',{class:'tip'},x.note),
  el('div',{class:'btns'},el('button',{type:'button',class:'go',id:'keep',disabled:inSheet,onclick:()=>{if(sheet.length>=60)return toast('小抄最多放 60 位');sheet.push({p:st.path,a:st.age,n:''});save();drawAnswer();toast(`${t}放進小抄了`)}},inSheet?'已在小抄裡':'放進小抄'),el('button',{type:'button',class:'btn',id:'share',onclick:()=>copy(`${location.origin}${location.pathname}#p=${st.path}.${st.age}.${st.me}`,'已複製連結')},'複製連結')),
  el('details',{class:'src'},el('summary',{},'查證來源'),el('ul',{},x.sources.map(i=>Kin.SOURCES[i]).map(([n,u])=>el('li',{},el('a',{href:u,target:'_blank',rel:'noopener'},n+source(u)))))));
}
const source=u=>{const m=u.match(/[?&]title=([^&]+)/);return m?'「'+decodeURIComponent(m[1])+'」':''};
function render(){
 const h=st.path?Kin.short(st.path):'從我開始';$('#pathText').textContent=h;
 for(const b of document.querySelectorAll('[data-me]'))b.setAttribute('aria-checked',String(b.dataset.me===st.me));
 $('#undo').disabled=!past.length;$('#reset').disabled=!st.path;drawTree();drawSteps();drawAnswer();save();
}

// ---- search and examples
const EX=[['FMd','奶奶的弟弟'],['MmH','阿姨的先生'],['FbSW','堂哥的太太'],['MMj','外婆的姊姊'],['FFbS','爺爺哥哥的兒子'],['FmDS','表妹的兒子'],['Hj','先生的姊姊'],['WjH','太太姊姊的先生'],['bDS','姪女的兒子'],['bWF','大嫂的爸爸']];
put($('#examples'),EX.map(([p,t])=>el('button',{type:'button','data-ex':p,onclick:()=>{go(p,'o');if(innerWidth<=1000)$('.tree').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}},t)));
function drawFound(){
 const q=$('#q').value.trim(),box=$('#found');if(!q)return put(box);const r=Kin.search(q);
 if(!r.length)return put(box,el('p',{class:'note'},'查不到這個叫法。換個寫法，或直接從上面一步一步找。'));
 put(box,r.slice(0,6).map(x=>el('button',{type:'button','data-found':x.id,onclick:()=>{$('#q').value='';put(box);go(x.chains[0],x.age||'o');$('.tree').scrollIntoView({block:'start',behavior:'auto'})},svg:face(x.chains[0])},el('span',{},el('b',{},Kin.describe(x)),el('small',{},[...new Set([...x.say.filter(w=>w!=='名字'),...x.ref])].join('、'))))),r.length>6&&el('p',{class:'note'},`還有 ${r.length-6} 種，多打幾個字會更準。`));
}
$('#q').addEventListener('input',drawFound);$('#searchForm').addEventListener('submit',e=>{e.preventDefault();$('#found button')?.click()});

// ---- cheat sheet
const COMMON=['Fb','FbW','Fd','FdW','Fj','FjH','Mb','MbW','Mj','MjH','FFj','FMb'];
const line=s=>{const x=Kin.find(s.p,{age:s.a,me:st.me}),t=title(s.p,{age:s.a,me:st.me});return {x,t,rel:Kin.short(s.p)+Kin.ageNote(s.p,s.a)}};
function drawSheet(){
 const box=$('#sheet');
 if(!sheet.length)return put(box,el('div',{class:'panel empty'},el('div',{class:'row'},['FF','FM','Fj'].map(p=>el('span',{svg:face(p)}))),el('h2',{},'過年前，先把會遇到的人放進來'),el('p',{},'在「找稱謂」找到親戚後按「放進小抄」，可以替每個人寫上名字，再列印或複製給小孩看。'),el('div',{class:'btns'},el('button',{type:'button',class:'go',id:'common',onclick:()=>{sheet=COMMON.map(p=>({p,a:'o',n:''}));save();drawSheet()}},'先放十二位常見親戚'),el('button',{type:'button',class:'btn',onclick:()=>show('find',true)},'自己找'))));
 put(box,el('div',{class:'sheethead'},el('div',{},el('h2',{},'我的親戚小抄'),el('p',{class:'note'},`${sheet.length} 位`)),el('div',{class:'btns'},el('button',{type:'button',class:'btn',id:'clearSheet',onclick:()=>{const old=sheet;sheet=[];save();drawSheet();undoToast('小抄清空了',()=>{sheet=old;save();drawSheet()})}},'清空'),el('button',{type:'button',class:'btn',id:'copySheet',onclick:()=>copy(sheet.map(s=>{const {x,t,rel}=line(s);return `${s.n?s.n+'：':''}${t}（${rel}）${x.taigi[0]?' 台語 '+x.taigi[0][0]+' '+x.taigi[0][1]:''}`}).join('\n'),'已複製小抄')},'複製文字'),el('button',{type:'button',class:'go',onclick:()=>print()},'列印'))),
  el('ul',{},sheet.map((s,i)=>{const {x,t,rel}=line(s);return el('li',{},el('button',{type:'button',class:'face','aria-label':`在家譜圖看${t}`,onclick:()=>{show('find',true);go(s.p,s.a)},svg:face(s.p)}),el('div',{},el('p',{class:'term'},t),el('p',{class:'rel'},rel,x.taigi[0]&&[el('br'),x.taigi[0][0]+' ',el('i',{},x.taigi[0][1])]),el('input',{type:'text',value:s.n,maxLength:16,placeholder:'寫上名字','aria-label':`${t}的名字`,oninput:e=>{s.n=e.target.value;save()}})),el('button',{type:'button',class:'del','aria-label':`移除${t}`,onclick:()=>{const old=sheet.slice();sheet.splice(i,1);save();drawSheet();undoToast(`移除了${t}`,()=>{sheet=old;save();drawSheet()})}},'×'))})));
}
function undoToast(t,fn){toast(t);$('#toast').append(' ',el('button',{type:'button',id:'undoSheet',style:'text-decoration:underline;font-weight:800;min-height:32px;padding:0 6px',onclick:()=>{fn();$('#toast').hidden=true}},'復原'));clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,7000)}

// ---- quiz
const rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32;
const newQuiz=()=>{quiz={list:Kin.quiz(rnd),at:0,marks:[],picked:null}};
function drawQuiz(){
 if(!quiz)newQuiz();const box=$('#quiz');
 if(quiz.at>=quiz.list.length){const ok=quiz.marks.filter(m=>m).length,miss=quiz.list.filter((_,i)=>!quiz.marks[i]);
  return put(box,el('div',{class:'quizbox done'},el('div',{class:'basket','aria-hidden':'true'},quiz.marks.map((m,i)=>el('span',{style:'display:contents',svg:m?fruit({gen:0,sex:i%2?'f':'m',side:['own','mother','spouse'][i%3]}):'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="56" rx="36" ry="34" fill="none" stroke="#b9ccd6" stroke-width="3" stroke-dasharray="7 7"/></svg>'}))),el('p',{class:'score',id:'score'},`${ok} / 10`),el('p',{},ok===10?'全對，今年換你教大家。':ok>7?'親戚見到你都很放心。':ok>4?'大部分叫得出來，卡住的再看一次。':'先別緊張，把小抄帶著就好。'),el('div',{class:'btns'},el('button',{type:'button',class:'go',id:'again',onclick:()=>{newQuiz();drawQuiz()}},'再考十題'),el('button',{type:'button',class:'btn',onclick:()=>copy(`親戚稱謂考十題，我答對 ${ok} 題。換你：${location.origin}${location.pathname}`,'已複製')},'分享成績')),
   miss.length>0&&el('ul',{class:'review'},miss.map(q=>el('li',{},el('span',{},q.kind==='term'?Kin.short(q.path):Kin.describe(q.x)),el('b',{},q.x.ref[0]))))))}
 const q=quiz.list[quiz.at],done=quiz.picked!==null,age=q.x.age||'o',ask=Kin.ageAsk(q.path),chain=Kin.layout(q.path,q.path[0]==='H'?'f':q.path[0]==='W'?'m':st.me);
 const say=ask?`，${Kin.short(ask.who)}比${ask.than}${age==='o'?'大':'小'}`:'';
 put(box,el('div',{class:'quizbox'},el('div',{class:'bar',role:'img','aria-label':`第 ${quiz.at+1} 題，共 10 題`},quiz.list.map((_,i)=>el('span',{class:i<quiz.marks.length?(quiz.marks[i]?'ok':'no'):i===quiz.at?'on':''}))),
  q.kind==='term'?el('div',{class:'scene','aria-hidden':'true'},chain.map((n,i)=>[i>0&&el('span',{class:'of'},'的'),el('figure',{svg:fruit({gen:n.row,sex:n.sex,side:n.side,me:n.me})},el('figcaption',{},n.me?'我':Kin.STEP[n.step].name))])):el('div',{class:'scene','aria-hidden':'true'},el('figure',{svg:face(q.x.chains[0])})),
  el('p',{class:'q',id:'question'},q.kind==='term'?`${Kin.short(q.path)}${say}，怎麼稱呼？`:`「${q.x.ref[0]}」是誰？`),
  el('div',{class:'choices'+(q.kind==='who'?' words':'')},q.choices.map((c,i)=>el('button',{type:'button','data-choice':i,disabled:done,class:done?(i===q.right?'right':i===quiz.picked?'wrong':''):'',onclick:()=>{quiz.picked=i;quiz.marks.push(i===q.right);drawQuiz();$('#nextQ').focus({preventScroll:true})}},q.kind==='term'?c.ref[0]:Kin.describe(c)))),
  el('div',{class:'after'},done?[el('p',{role:'status'},quiz.picked===q.right?'答對了。':`答案是${q.kind==='term'?q.x.ref[0]:Kin.describe(q.x)}。`,q.x.note),el('button',{type:'button',class:'go',id:'nextQ',onclick:()=>{quiz.at++;quiz.picked=null;drawQuiz();($('#quiz .choices button')||$('#again'))?.focus({preventScroll:true})}},quiz.at===9?'看成績':'下一題')]:el('p',{class:'note'},`第 ${quiz.at+1} 題`))));
}

// ---- views
function show(v,focus){for(const b of document.querySelectorAll('#views button')){const on=b.dataset.view===v;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;$('#view-'+b.dataset.view).hidden=!on;if(on&&focus)b.focus({preventScroll:true})}if(v==='find')render();if(v==='sheet')drawSheet();if(v==='quiz')drawQuiz()}
$('#views').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.view)});
$('#views').addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;const list=[...document.querySelectorAll('#views button')],at=list.findIndex(b=>b.getAttribute('aria-selected')==='true');show(list[(at+k+list.length)%list.length].dataset.view,true)});
document.addEventListener('keydown',e=>{const g=e.target.closest?.('[role=radiogroup]');if(!g||!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;const list=[...g.querySelectorAll('[role=radio]')],at=list.indexOf(e.target);if(at<0)return;e.preventDefault();const to=list[(at+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+list.length)%list.length];to.focus();to.click()});
for(const b of document.querySelectorAll('[data-me]'))b.addEventListener('click',()=>{st.me=b.dataset.me;render()});
$('#undo').onclick=()=>{const p=past.pop();if(p){st={...p,me:st.me};render()}};
$('#reset').onclick=()=>go('','o');
let w=0;new ResizeObserver(()=>{const n=$('#canvas').clientWidth;if(n&&n!==w){w=n;drawTree()}}).observe($('#canvas'));
addEventListener('hashchange',()=>{if(readLink())show('find')});
load();readLink();show('find');
})();
