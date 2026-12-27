// Gizli kod: "buneya" her ekranda yazılabilir, telefonda Ayarlar bölümünden girilir
import {CARS,PF,L,save,money} from './data.js';
export const CODE='buneya',CASH=99999999;
const MODS=[3,3,5,5].flatMap((n,k)=>Array.from({length:n},(_,i)=>['rim','sp','tint','neon'][k]+(i+1)));
export function unlockAll(g,ui){
 for(const d of save.both()){d.money=Math.max(d.money,CASH);d.cars=[...new Set([...d.cars,...CARS.map(c=>c.id)])];d.mo=d.mo||{};for(const c of CARS){d.pf[c.id]=Object.fromEntries(PF.map(([k])=>[k,3]));d.mo[c.id]=[...MODS]}d.free=1}
 save.put();
 if(g.p&&!g.trial){ui.fresh_();g.p.nitro=1}
 document.querySelectorAll('.hd .cash,.cash.tr,.mid>.cash,.sw>.cash').forEach(e=>e.textContent=money(save.d.money));
 g.au.start();g.au.cash();ui.toast(L('cheatOk'),'gold',4200)}
export function cheats(g,ui,inp){let b='';addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||!e.key||e.key.length!==1)return;b=(b+e.key.toLowerCase()).slice(-CODE.length);if(b===CODE){b='';inp.clear();unlockAll(g,ui)}});
 ui.code=v=>{const ok=v.trim().toLowerCase()===CODE;if(ok)unlockAll(g,ui);else ui.toast(L('cheatNo'),'red');return ok}}
