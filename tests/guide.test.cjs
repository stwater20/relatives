const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),K=require('../kin.js');
const html=fs.readFileSync(path.join(__dirname,'../guide.html'),'utf8'),text=s=>s.replace(/<br>/g,'|').replace(/<[^>]+>/g,'');
test('稱謂總表每一列都和首頁用的資料相同',()=>{
 const rows=[...html.matchAll(/<tr data-id="([^"]+)"><th scope="row">(.*?)<\/th><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)];a.ok(rows.length>150);a.equal(new Set(rows.map(r=>r[1])).size,rows.length);
 for(const [,id,who,say,ref,tg] of rows){const x=K.LIST.find(x=>x.id===id);a.ok(x,id);a.equal(text(who),K.describe(x),id);a.equal(say,x.say.join('、')||'沒有固定叫法',id);a.equal(ref,x.ref.join('、'),id);a.equal(text(tg),x.taigi.slice(0,2).map(([h,l])=>`${h} ${l.replaceAll('/',' / ')}`).join('|'),id)}
});
test('說明頁提到的稱謂查得到，連結走得通',()=>{
 for(const [p,w] of [['FMd','舅公'],['FMdW','舅婆'],['FMdW','妗婆'],['FFj','姑婆'],['FMj','姨婆'],['FbSS','堂姪'],['MbSD','表姪女']]){const x=K.find(p,{age:'o'});a.ok([...x.ref,...x.say].includes(w),p+w)}
 for(const [,p] of html.matchAll(/#p=([A-Za-z]+)\./g))a.ok(K.valid(p));
});
