// Çeteler, bölgeler, itibar ve şehir şampiyonası
import {save,lang,L,money} from './data.js';
// d: harita.js içindeki semt sıraları, b: hızlı yarış patronu, c: kariyer patronu
export const CREW=[
 {b:'b4',c:'c0z',col:'#ff8a4a',n:['Hurdacılar','Scrappers'],l:['Pasçı Rıza','Rusty Rıza'],d:[5,6,8,21]},
 {b:'b0',c:'c1z',col:'#4fd6e8',n:['Dalgacılar','Wave Riders'],l:['Martı','Gull'],d:[1,3,9,22,23,24]},
 {b:'b1',c:'c2z',col:'#c99bff',n:['Gece Kuşları','Night Birds'],l:['Baykuş','Owl'],d:[0,2]},
 {b:'b2',c:'c3z',col:'#8fe08a',n:['Zirve Ekibi','Summit Crew'],l:['Kartal','Eagle'],d:[7,15,16,17,18,19,20]},
 {b:'b3',c:'c4z',col:'#ff7f8e',n:['Akrepler','Scorpions'],l:['Akrep Kral','Scorpion King'],d:[4,10,11,12,13,14]}];
export const mine=w=>['b','c'].some(k=>(save.d.ev[w[k]]||{}).k===1);
export const crewAt=i=>CREW.find(w=>w.d.includes(i));
export const owned=()=>CREW.filter(mine).length;
export const bonus=()=>1+.05*owned();
export const turf=e=>{const w=crewAt(e.i);return mine(w)?L('yours'):w.n[lang.i]};
// itibar
export const level=(r=save.d.rep||0)=>1+Math.floor(Math.sqrt(r/80));
export const need=l=>80*(l-1)**2;
export const rank_=l=>L('repT')[l>=15?4:l>=10?3:l>=6?2:l>=3?1:0];
export function addRep(n){const d=save.d,a=level();d.rep=Math.round((d.rep||0)+n);const b=level();if(b>a){const c=(save.car?150:500)*b;d.money+=c;return{n,lv:b,cash:c}}return{n}}
export const repUp=(g,x)=>{if(x.lv)g.ui.toast(L('repUp').replace('#',x.lv)+'  +'+money(x.cash),'gold',3200)};
// şampiyona: dört yarış, puan toplamı
export const CUP=[{r:1,m:'night',rain:0,len:4200,d:.55},{r:0,m:'sunset',rain:0,len:4600,d:.65},{r:2,m:'day',rain:2,len:4600,d:.75},{r:3,m:'sunset',rain:0,len:5400,d:.88}].map((e,i)=>({...e,id:'k'+i,cup:i,p:12000}));
export const PTS=[10,8,6,5,4,3,2,1],PRIZE=150000;
export const cupName=i=>i===0?L('you'):i<6?CREW[i-1].l[lang.i]:[['Poyraz','Norther'],['Gölge','Shadow']][i-6][lang.i];
export const table=p=>p.map((v,i)=>[i,v]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
// g.cars içindeki rakipler R0..R6
export function cupEnd(g,i){const d=save.d,c=d.cup&&d.cup.i===i?d.cup:{i,pts:Array(8).fill(0)};const fin=g.ordered.map(e=>e===g.p?0:+e.name.slice(1)+1),rest=g.cars.filter(e=>e.type==='rival'&&!e.fin).sort((a,b)=>b.s-a.s).map(e=>+e.name.slice(1)+1);[...fin,...rest].forEach((k,q)=>{c.pts[k]+=PTS[q]||0});const last=i===CUP.length-1,r={i,pts:[...c.pts],last,won:last&&table(c.pts)[0][0]===0};if(last){d.cup=null;if(r.won)d.champ=(d.champ||0)+1}else d.cup={i:i+1,pts:c.pts};return r}
