// Original citrus family portraits. fruit(person) returns an SVG string; nothing is downloaded.
(function(root){
'use strict';
const SIDE={
 own:{skin:'#f58a1f',shade:'#dd6d0c',light:'#ffb057',leaf:'#2f7d3b',cheek:'#e8590c'},   // 橘子：自己和爸爸這邊
 mother:{skin:'#f2cf4a',shade:'#d9ad22',light:'#ffe88f',leaf:'#4c8a34',cheek:'#e79a1c'}, // 柚子：媽媽那邊
 spouse:{skin:'#f07c62',shade:'#d65a45',light:'#ffa791',leaf:'#3a7a4a',cheek:'#c93f35'}   // 葡萄柚：另一半那邊
};
const INK='#3a2418',GREY='#e9e4da',GREYD='#c9c1b2',HAIR='#4a2c1d',WARM='#7a4326';
const eyes=(y,dx,r,closed)=>closed?`<path d="M${50-dx-6} ${y}q6 -7 12 0M${50+dx-6} ${y}q6 -7 12 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`:`<circle cx="${50-dx}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${50+dx}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${50-dx+1.3}" cy="${y-1.4}" r="${(r*.34).toFixed(1)}" fill="#fff"/><circle cx="${50+dx+1.3}" cy="${y-1.4}" r="${(r*.34).toFixed(1)}" fill="#fff"/>`;
const leaf=(c,x=50,y=17,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 4C-1-1 0-5 2-8" stroke="#6b4a24" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M1-4C8-15 19-15 25-9 18 0 9 2 1-4z" fill="${c}"/><path d="M4-4.500C10-9 16-10 21-9" stroke="#ffffff88" stroke-width="1.3" fill="none"/></g>`;
/* person: {gen:-3..3, sex:'m'|'f', side, me, married} ; gen 1 = parents, 0 = same generation, -1 = children */
function fruit(p){
 const c=SIDE[p.side]||SIDE.own,g=Math.max(-2,Math.min(2,p.gen||0)),m=p.sex==='m',kid=g<0,old=g>=2;
 const r=g===-2?29:g===-1?33:38,cy=g===-2?62:g===-1?59:56,ry=r*.95,top=cy-ry,ey=cy-(kid?1:3),dx=kid?11:13;
 const pores=[[-.62,-.2],[-.5,.42],[.6,.36],[.7,-.12],[-.2,.72],[.24,.68],[-.74,.14]].map(([x,y])=>`<circle cx="${(50+x*r).toFixed(1)}" cy="${(cy+y*ry).toFixed(1)}" r="1.1" fill="${c.shade}" opacity=".7"/>`).join('');
 const body=`<ellipse cx="50" cy="${cy}" rx="${r}" ry="${ry.toFixed(1)}" fill="${c.skin}"/><path d="M${50-r*.72} ${cy+ry*.62}A${r} ${ry} 0 0 0 ${50+r} ${cy-ry*.05}C${50+r*.8} ${cy+ry*.6} ${50-r*.1} ${cy+ry*.86} ${50-r*.72} ${cy+ry*.62}z" fill="${c.shade}" opacity=".5"/><ellipse cx="${50-r*.42}" cy="${cy-ry*.52}" rx="${r*.24}" ry="${ry*.12}" transform="rotate(-32 ${50-r*.42} ${cy-ry*.52})" fill="${c.light}"/>${pores}`;
 const cheeks=`<ellipse cx="${50-dx-9}" cy="${ey+10}" rx="5" ry="3.4" fill="${c.cheek}" opacity=".55"/><ellipse cx="${50+dx+9}" cy="${ey+10}" rx="5" ry="3.4" fill="${c.cheek}" opacity=".55"/>`;
 let back='',front='',face='';
 if(old){
  face=eyes(ey,dx,3.6,true)+`<path d="M${50-6} ${ey+14}q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2.800" stroke-linecap="round"/><path d="M${50-dx-12} ${ey-13}q6 -4 12 -1M${50+dx} ${ey-14}q6 -3 12 1" stroke="${GREYD}" stroke-width="3.400" fill="none" stroke-linecap="round"/>`;
  if(m){front=`<path d="M34 ${ey+11}q8 -7 16 -2q8 -5 16 2q-7 6 -16 2q-9 4 -16 -2z" fill="${GREY}" stroke="${GREYD}" stroke-width="1"/><path d="M${50-r*.98} ${cy-8}q-5 -14 5 -20q3 8 1 20zM${50+r*.98} ${cy-8}q5 -14 -5 -20q-3 8 -1 20z" fill="${GREY}"/>`;face=face.replace(/<path d="M44[^>]+>/,'')}
  else{back=`<circle cx="50" cy="${top-2}" r="12" fill="${GREY}" stroke="${GREYD}" stroke-width="1.500"/>`;front=`<path d="M${50-r*.97} ${cy-7}C${50-r*.9} ${top-1} ${50-r*.3} ${top-5} 50 ${top-5}S${50+r*.9} ${top-1} ${50+r*.97} ${cy-7}C${50+r*.7} ${top+15} ${50+r*.4} ${top+9} 50 ${top+10}S${50-r*.7} ${top+15} ${50-r*.97} ${cy-7}z" fill="${GREY}"/><path d="M36 ${top+4}q14 -6 28 0" stroke="${GREYD}" stroke-width="1.600" fill="none"/>`}
  front+=`<g fill="none" stroke="#8a5a2b" stroke-width="2.200"><circle cx="${50-dx}" cy="${ey-1}" r="9.500"/><circle cx="${50+dx}" cy="${ey-1}" r="9.500"/><path d="M${50-dx+9.5} ${ey-2}q3.500 -3 7 0"/></g>`;
 }else if(g===1){
  face=eyes(ey,dx,3.5)+`<path d="M42 ${ey+12}q8 7 16 0" fill="none" stroke="${INK}" stroke-width="2.800" stroke-linecap="round"/>`;
  if(m){front=`<path d="M${50-r*.93} ${cy-12}C${50-r*.92} ${top+2} ${50-r*.3} ${top-7} 54 ${top-5}C${50+r*.72} ${top-3} ${50+r*.95} ${top+10} ${50+r*.93} ${cy-12}C${50+r*.8} ${top+17} ${50+r*.62} ${top+11} ${50+r*.3} ${top+11}C${50-r*.1} ${top+12} ${50-r*.4} ${top+5} ${50-r*.55} ${top+13}C${50-r*.7} ${top+18} ${50-r*.8} ${top+18} ${50-r*.93} ${cy-12}z" fill="${HAIR}"/><path d="M${50-dx-6} ${ey-10}h11M${50+dx-5} ${ey-10}h11" stroke="${HAIR}" stroke-width="3" stroke-linecap="round"/>`}
  else{const curl=(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s}" fill="${WARM}"/>`;back=[[50-r*.86,cy-13,11],[50+r*.86,cy-13,11],[50-r*.98,cy+4,9],[50+r*.98,cy+4,9]].map(a=>curl(...a)).join('');front=[[50-r*.7,top+11,10],[50-r*.36,top+3,11],[50,top,11.500],[50+r*.36,top+3,11],[50+r*.7,top+11,10]].map(a=>curl(...a)).join('')+`<circle cx="${50-r*.96}" cy="${cy+16}" r="3" fill="#fff6d8" stroke="#e0b64c"/><circle cx="${50+r*.96}" cy="${cy+16}" r="3" fill="#fff6d8" stroke="#e0b64c"/>`}
 }else if(g===0){
  face=eyes(ey,dx,3.8)+`<path d="M42 ${ey+10}q8 10 16 0z" fill="${INK}"/><path d="M46 ${ey+14}q4 3 8 0" fill="#f2664d"/>`;
  front=leaf(c.leaf,50,top+2,1.05);
  if(m)front+=`<path d="M${50-dx-6} ${ey-10}l11 -1.500M${50+dx-5} ${ey-11.500}l11 1.500" stroke="${HAIR}" stroke-width="2.800" stroke-linecap="round"/>`;
  else{back=`<path d="M${50-r*.9} ${cy-8}c-14 -2 -17 12 -12 24c6 -1 14 -8 14 -18zM${50+r*.9} ${cy-8}c14 -2 17 12 12 24c-6 -1 -14 -8 -14 -18z" fill="${WARM}"/>`;front+=`<circle cx="${50-r*.93}" cy="${cy-7}" r="4" fill="#d8344a"/><circle cx="${50+r*.93}" cy="${cy-7}" r="4" fill="#d8344a"/>`}
 }else{
  face=eyes(ey,dx,g===-2?3:3.700)+(g===-2?`<circle cx="50" cy="${ey+11}" r="5.500" fill="#fff" stroke="#e2c8a8"/><circle cx="50" cy="${ey+11}" r="2.400" fill="#e2566a"/>`:`<path d="M44 ${ey+9}q6 8 12 0z" fill="${INK}"/>`);
  front=leaf(c.leaf,50,top+3,.8);if(!m)front+=`<g transform="translate(${50-r*.5} ${top+7}) rotate(-24)"><path d="M0 0l-9 -6v12zM0 0l9 -6v12z" fill="#d8344a"/><circle r="2.800" fill="#a91f35"/></g>`;
 }
 const scarf=p.me?`<path d="M${50-r*.8} ${cy+ry*.56}Q50 ${cy+ry*1.12} ${50+r*.8} ${cy+ry*.56}L${50+r*.66} ${cy+ry*.82}Q50 ${cy+ry*1.3} ${50-r*.66} ${cy+ry*.82}z" fill="#c8202f"/>`:'';
 return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${back}${body}${cheeks}${face}${front}${scarf}</svg>`;
}
const api={fruit,SIDE};if(typeof module!=='undefined')module.exports=api;else root.Avatars=api;
})(globalThis);
