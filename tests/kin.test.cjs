const test=require('node:test'),a=require('node:assert/strict'),K=require('../kin.js');
const code=s=>s.split('的').map(w=>Object.keys(K.STEP).find(k=>K.STEP[k].name===w)).join('');
const say=(s,o)=>K.find(code(s),o)?.say[0],ref=(s,o)=>K.find(code(s),o)?.ref[0];
test('資料完整：每條關係都能一步一步走到，條件不重不漏',()=>{
 a.equal(K.LIST.length,220);a.equal(new Set(K.LIST.map(x=>x.id)).size,220);
 for(const [p,list] of K.INDEX){a.ok(p.length<=5);for(let i=1;i<p.length;i++)a.ok(K.INDEX.has(p.slice(0,i)),p);
  for(const age of 'oy')for(const me of 'mf')a.equal(list.filter(x=>(!x.age||x.age===age)&&(!x.speaker||x.speaker===me)).length,1,p+age+me)}
 for(const x of K.LIST){a.ok(x.ref.length&&x.ref.every(Boolean),x.id);a.ok(x.sources.length&&x.sources.every(i=>K.SOURCES[i]),x.id);a.match(x.level,/^[ABCD]$/);for(const [h,lo,url] of x.taigi){a.ok(h&&lo);a.ok(Number.isInteger(url)||/^https:\/\/sutian\.moe\.edu\.tw\//.test(url),x.id)}
  a.ok(!/依據|查無|工具站|文化銀行|MADE|客語附錄/.test(x.note),x.id+x.note)}
});
test('過年常見的親戚',()=>{
 for(const [who,word] of [['爸爸的哥哥','伯伯'],['爸爸的弟弟的太太','嬸嬸'],['爸爸的姊姊的先生','姑丈'],['媽媽的弟弟的太太','舅媽'],['媽媽的妹妹的先生','姨丈'],['爸爸的爸爸的妹妹','姑婆'],['爸爸的媽媽的弟弟','舅公'],['媽媽的媽媽的姊姊','姨婆'],['爸爸的爸爸的弟弟的太太','嬸婆'],['爸爸的爸爸的爸爸','阿祖'],['先生的爸爸','爸爸'],['太太的媽媽','媽媽'],['哥哥的太太','大嫂'],['姊姊的先生','姊夫']])a.equal(say(who),word,who);
 for(const [who,word] of [['先生的爸爸','公公'],['太太的媽媽','岳母'],['先生的哥哥','大伯'],['先生的妹妹','小姑'],['太太的弟弟','小舅子'],['哥哥的兒子','姪子'],['妹妹的女兒','外甥女'],['女兒的兒子','外孫'],['兒子的太太','媳婦']])a.equal(ref(who),word,who);
});
test('堂和表：只有爸爸兄弟的小孩是堂',()=>{
 for(const p of ['bS','dS'])a.equal(K.find('F'+p,{age:'o'}).ref[0],'堂哥');
 for(const p of ['FjS','FmS','MbS','MdS','MjS','MmS'])a.equal(K.find(p,{age:'y'}).ref[0],'表弟',p);
 a.equal(K.find('FFbS',{age:'o'}).ref[0],'堂伯父');a.equal(K.find('FFjS',{age:'y'}).ref[0],'表叔');a.equal(K.find('MMjS').ref[0],'表舅');
});
test('什麼時候要問年紀、和誰比',()=>{
 a.deepEqual(K.ageAsk('FbS'),{who:'FbS',than:'你'});a.deepEqual(K.ageAsk('FbSW'),{who:'FbS',than:'你'});a.deepEqual(K.ageAsk('FFjS'),{who:'FFjS',than:'爸爸'});a.deepEqual(K.ageAsk('FFjSW'),{who:'FFjS',than:'爸爸'});a.equal(K.ageAsk('Fb'),null);a.equal(K.ageAsk('MMjS'),null);
});
test('對方怎麼叫我',()=>{
 const b=(p,me,age)=>K.back(p,{me,age});
 a.equal(b('Fb','m').ref[0],'姪子');a.equal(b('Mb','f').ref[0],'外甥女');a.equal(b('FFj','f').ref[0],'姪孫女');a.equal(b('FMd','m').ref[0],'外甥孫');
 a.equal(b('bS','m').say[0],'叔叔');a.equal(b('bS','f').say[0],'姑姑');a.equal(b('jD','m').say[0],'舅舅');a.equal(b('mD','f').say[0],'阿姨');
 a.equal(b('FbS','m','o').ref[0],'堂弟');a.equal(b('FbS','f','y').ref[0],'堂姊');a.equal(b('HF','f').ref[0],'媳婦');a.equal(b('WM','m').ref[0],'女婿');a.equal(b('Hj','f').say[0],'名字');a.equal(b('S','f').say[0],'媽媽');a.equal(b('SW','f').ref[0],'婆婆');a.equal(b('SW','m').ref[0],'公公');
 a.deepEqual([b('FFbW','m').via,b('FFbW','m').ref[0]],['先生','姪孫']);a.equal(b('H','m'),null);a.equal(b('W','f'),null);
 // walking back twice returns to the start, except that 哥哥 and 弟弟 lose nothing either
 for(const p of K.INDEX.keys())for(const me of 'mf'){const them=K.STEP[p.at(-1)].sex;if((p[0]==='H'&&me==='m')||(p[0]==='W'&&me==='f'))continue;a.equal(K.reverse(K.reverse(p,me),them),p,p+me)}
});
test('家譜圖：任何一條線都沒有兩個人疊在一起',()=>{
 for(const p of K.INDEX.keys()){const n=K.layout(p,'f'),at=new Set(n.map(x=>x.col+','+x.row));a.equal(at.size,n.length,p);a.ok(Math.max(...n.map(x=>x.col))<=4);for(const x of n)a.ok(K.GEN[x.row])}
 a.deepEqual(K.layout('MjH','f').map(x=>x.side),['own','mother','mother','spouse']);
});
test('用叫法反查',()=>{
 const f=q=>K.search(q).map(x=>x.id);
 a.equal(f('姑婆')[0],'ff-sister');a.ok(f('姑婆').includes('mf-sister'));a.ok(f('妗婆').includes('fm-brother-wife'));a.equal(f('連襟').length,2);a.ok(f('表姐').includes('biao-older-female'));a.equal(f('姐夫')[0],'older-sister-husband');a.ok(f('阿嬤').includes('grandmother-maternal'));a.ok(f('koo-pô').includes('ff-sister'));a.ok(f('koo po').includes('ff-sister'));
 a.equal(f('爺爺的姊姊')[0],'ff-sister');a.equal(f('老婆的弟弟')[0],'wife-younger-brother');a.equal(f('媽媽的妹妹的先生')[0],'mother-sister-husband');a.deepEqual(f(''),[]);a.deepEqual(f('<b>'),[]);a.deepEqual(f('外星人'),[]);
 for(const x of K.LIST)a.ok(K.search(x.ref[0]).includes(x),x.id);
});
test('描述句',()=>{const d=id=>K.describe(K.LIST.find(x=>x.id===id));a.equal(d('ff-sister'),'爺爺的姊妹');a.equal(d('fm-brother-wife'),'奶奶的兄弟的太太');a.equal(d('tang-older-male'),'爸爸的兄弟的兒子（比我大）');a.equal(d('father-tang-younger'),'爺爺的兄弟的兒子（比爸爸小）');a.equal(d('ff-older-brother'),'爺爺的哥哥')});
test('考題：十題不重複，只有一個正確答案，而且都是辭典查得到的詞',()=>{
 let seed=11;const rnd=()=>{seed=(seed*48271)%2147483647;return seed/2147483647};
 for(let k=0;k<200;k++){const q=K.quiz(rnd);a.equal(q.length,10);a.equal(new Set(q.map(x=>x.x.ref[0])).size,10);
  for(const o of q){a.equal(o.choices.length,4);a.equal(o.choices[o.right],o.x);a.equal(o.x.level,'A');a.ok(o.x.chains.includes(o.path));
   if(o.kind==='term'){const names=o.choices.map(c=>c.ref[0]);a.equal(new Set(names).size,4);for(const c of o.choices)if(c!==o.x)a.ok(![...o.x.ref,...o.x.say].filter(t=>t!=='名字').includes(c.ref[0]))}
   else a.equal(new Set(o.choices.map(K.describe)).size,4)}}
});
test('比年紀時寫明是跟誰比',()=>{
 const id=(p,age)=>K.describe(K.find(p,{age}));
 a.equal(id('FbS','o'),'爸爸的兄弟的兒子（比我大）');a.equal(id('FbSW','y'),'爸爸的兄弟的兒子的太太（先生比我小）');a.equal(id('FjDH','o'),'爸爸的姊妹的女兒的先生（太太比我大）');a.match(id('FFbSW','o'),/（先生比爸爸大）$/);
});
