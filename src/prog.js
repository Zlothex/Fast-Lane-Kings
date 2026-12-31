// Haritadaki yarışlar: başta bir tane, ilerledikçe türler açılır. Biten yarış kaybolur, aynı türün sıradaki yarışı başka yerde çıkar.
import {EV,EVX,BOSS,save,L,lang} from './data.js';
const done=k=>(save.d.ev[k]||{}).k<=3;
// n: bu türün açılması için kazanılması gereken yarış sayısı
export const TYPES=[['race',0],['time',1],['drift',2],['trap',4],['traf',6],['elim',8]];
export const MAXV=3;
export const listOf=t=>t==='race'?EV.map((e,i)=>({...e,i,key:i})):EVX.filter(e=>e.t===t).map(e=>({...e,key:e.id}));
export const rc=()=>{const d=save.d;if(!d.rc||typeof d.rc!=='object'){d.rc={};for(const[t]of TYPES){const l=listOf(t);let n=0;while(n<l.length&&done(l[n].key))n++;d.rc[t]=n}}return d.rc};
export const total=()=>TYPES.reduce((a,[t])=>a+(rc()[t]||0),0);
export const unlocked=t=>total()>=TYPES.find(e=>e[0]===t)[1];
// türün sıradaki yarışı. Liste bitince başa döner, her turda biraz zorlaşır ve daha çok kazandırır
export const current=t=>{if(!unlocked(t))return null;const l=listOf(t),n=rc()[t]||0,e=l[n%l.length],lp=n/l.length|0;return lp?{...e,d:Math.min(.95,(e.d||0)+.07*lp),p:Math.round(e.p*(1+.15*lp)/50)*50,lp}:e};
export const boss=()=>{const n=TYPES.reduce((a,[t])=>a+listOf(t).filter(e=>done(e.key)).length,0)+BOSS.filter(b=>done(b.id)).length;return[...BOSS].sort((a,b)=>a.need-b.need).find(b=>(save.d.ev[b.id]||{}).k!==1&&n>=b.need)||null};
export function active(){const o=[],b=boss();if(b)o.push({t:'boss',e:b});const c=TYPES.map(([t])=>t).filter(unlocked),r=c.filter(t=>t!=='race').sort((x,y)=>(rc()[x]||0)-(rc()[y]||0));for(const t of['race',...r])if(o.length<MAXV)o.push({t,e:current(t)});return o}
export const isOpen=(t,key)=>{if(done(key))return true;const c=current(t);return!!c&&c.key===key};
// yarış ilk üçte bitince sıradaki açılır
export function advance(o){const t=o.id?o.t:'race',key=o.id||o.i;if(o.cls||o.daily||o.cup!=null||t==='boss'||!TYPES.some(e=>e[0]===t))return;const c=current(t);if(c&&c.key===key)rc()[t]=(rc()[t]||0)+1}
export const nameOf=(t,e)=>t==='boss'?e.gang[lang.i]:t==='race'?(lang.i?'Race':'Yarış')+': '+L('regN')[e.r]:L('evt')[t]+': '+L('reg')[e.r];
