const {chromium}=require('playwright'),a=require('node:assert/strict'),K=require('../kin.js');
(async()=>{const b=await chromium.launch({channel:process.env.PW_CHANNEL||undefined});try{
const url=process.env.TEST_URL||'http://127.0.0.1:8080/',ctx=await b.newContext({viewport:{width:390,height:844},locale:'zh-TW',reducedMotion:'reduce'}),p=await ctx.newPage(),errs=[];
p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(6000);await p.goto(url);
const step=async s=>{for(const c of s)await p.click(`[data-step="${c}"]`)},term=()=>p.innerText('#term'),ans=()=>p.innerText('#answer');
// the opening example, then a fresh walk
a.equal(await term(),'姑婆');await p.click('#reset');a.match(await ans(),/先點一位家人/);a.equal(await p.locator('.node').count(),1);
await step('FMdW');a.match(await ans(),/妗婆/);a.equal(await p.locator('.node').count(),5);a.equal(await p.locator('#steps button:not(:disabled)').count(),K.next('FMdW').length);
// tap someone in the tree to go back, and undo that
await p.click('[data-node="FM"]');a.equal(await term(),K.find('FM').say[0]);await p.click('#undo');a.match(await ans(),/妗婆/);
// an age question appears only when it matters and changes the answer
await p.click('#reset');await step('F');await p.click('[data-step="b"]');a.equal(await p.locator('.ask').count(),0);await step('S');a.equal(await p.locator('.ask').count(),1);const older=await ans();await p.click('[data-age="y"]');a.notEqual(await ans(),older);a.match(await ans(),/堂弟/);
await p.keyboard.press('ArrowLeft');a.match(await ans(),/堂哥/);
// the speaker's gender changes the reverse term
await p.click('[data-ex="FMd"]');await p.click('[data-me="m"]');const male=await p.innerText('#back');await p.click('[data-me="f"]');a.notEqual(await p.innerText('#back'),male);
// search by a term people have heard
await p.fill('#q','連襟');a.ok(await p.locator('#found button').count()>=1);await p.locator('#found button').first().click();a.match(await ans(),/連襟/);await p.fill('#q','不存在的叫法');a.match(await p.innerText('#found'),/查不到/);await p.fill('#q','');
// share link opens the same person and leaves a clean address; broken links are ignored
await p.click('[data-ex="MmH"]');await p.evaluate(()=>{navigator.clipboard.writeText=async t=>{window.copied=t}});await p.click('#share');const link=await p.evaluate(()=>window.copied);a.match(link,/#p=MmH\.o\.f$/);
const other=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();other.on('pageerror',e=>errs.push(e.message));await other.goto(link);a.match(await other.innerText('#term'),/姨丈/);a.equal(new URL(other.url()).hash,'');
for(const bad of ['#p=ZZ.o.f','#p=FFFFF.o.f','#p=SF.o.m','#p=<b>','#p=Fb'])for(const at of [url+bad]){await other.goto('about:blank');await other.goto(at);a.match(await other.innerText('#term'),/姨丈/)}
// cheat sheet keeps names, survives a reload, and every removal can be undone
await p.click('#keep');a.ok(await p.isDisabled('#keep'));await p.click('#tab-sheet');a.equal(await p.locator('#sheet li').count(),1);await p.fill('#sheet input','阿明 <b>');await p.reload();await p.click('#tab-sheet');a.equal(await p.inputValue('#sheet input'),'阿明 <b>');
await p.evaluate(()=>{navigator.clipboard.writeText=async t=>{window.copied=t}});await p.click('#copySheet');a.match(await p.evaluate(()=>window.copied),/^阿明 <b>：姨丈（媽媽的妹妹的先生） 台語 姨丈 /);
await p.click('#sheet .del');a.ok(await p.isVisible('#common'));await p.click('#undoSheet');a.equal(await p.inputValue('#sheet input'),'阿明 <b>');await p.click('#clearSheet');await p.click('#common');a.equal(await p.locator('#sheet li').count(),12);await p.locator('#sheet .face').first().click();a.equal(await term(),'伯伯');
// ten questions answered from the data score ten
await p.click('#tab-quiz');for(let i=0;i<10;i++){const q=await p.innerText('#question'),choices=await p.$$eval('[data-choice]',x=>x.map(e=>e.textContent));let want;const who=q.match(/^「(.+)」是誰/);
 if(who)want=choices.find(c=>K.LIST.some(x=>K.describe(x)===c&&x.ref[0]===who[1]));else{const m=q.match(/^(.+?)(?:，.+比.+(大|小))?，怎麼稱呼/);want=choices.find(c=>K.LIST.some(x=>x.ref[0]===c&&x.chains.some(k=>K.short(k)===m[1])&&(!m[2]||!x.age||x.age===(m[2]==='大'?'o':'y'))))}
 a.ok(want,q+choices);await p.click(`[data-choice="${choices.indexOf(want)}"]`);a.match(await p.innerText('.after'),/答對了/);await p.click('#nextQ')}
a.equal(await p.innerText('#score'),'10 / 10');
// damaged storage never breaks the page
await p.evaluate(()=>localStorage.setItem('relatives-v1','{"path":[1],"sheet":[{"p":"QQ"},null,{"p":"Fb","n":{}}],"me":9}'));await p.reload();a.equal(await term(),'姑婆');await p.click('#tab-sheet');a.equal(await p.locator('#sheet li').count(),1);
// keyboard: tabs move with arrow keys
await p.focus('#tab-sheet');await p.keyboard.press('ArrowRight');a.ok(await p.isVisible('#question'));
for(const w of [320,390,768,1024,1440]){await p.setViewportSize({width:w,height:844});for(const t of ['find','sheet','quiz']){await p.click('#tab-'+t);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+t)}}
await p.setViewportSize({width:320,height:700});await p.click('#tab-find');await p.goto(url+'#p=FFbSW.y.m');await p.waitForTimeout(150);a.ok(await p.$$eval('.node b',x=>x.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})),'names stay inside the tree on a small phone');
await p.goto(url+'guide.html');a.ok(await p.locator('tr[data-id]').count()>150);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));a.equal(await p.locator('#field-example a').getAttribute('href'),'https://mahjong.sectools.tw/');
a.deepEqual(errs,[]);console.log('journey ok');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
