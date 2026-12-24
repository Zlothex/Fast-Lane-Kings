// Yolun matematiği: sonsuz merkez çizgisi, bölgeler ve arazi yüksekliği
import * as T from 'three';
import {fbm,sst,lerp,clamp} from './util.js';
export const HALF=7,WALL=8.05,LANES=[-5.25,-1.75,1.75,5.25],REG=['coast','city','mountain','desert'];
const CURV=[1,.42,1.45,.85],HILL=[1,.06,1.5,.7],SEG=2600,BL=320;
export const track={regions:[0],seed:0};
export function regionW(s){const r=track.regions;if(r.length<2){const w=[0,0,0,0];w[r[0]]=1;return w}const q=s/SEG,i=Math.floor(q),n=r.length,a=r[((i%n)+n)%n],b=r[(((i+1)%n)+n)%n],t=sst(1-BL/SEG,1,q-i),w=[0,0,0,0];w[a]+=1-t;w[b]+=t;return w}
export function regionAt(s){const w=regionW(s);let m=0;for(let i=1;i<4;i++)if(w[i]>w[m])m=i;return m}
const dot=(w,a)=>w[0]*a[0]+w[1]*a[1]+w[2]*a[2]+w[3]*a[3];
export const cx=s=>dot(regionW(s),CURV)*(38*Math.sin(s*.0052+track.seed)+11*Math.sin(s*.013+track.seed*2.1)+3*Math.sin(s*.027+track.seed));
export const cy=s=>dot(regionW(s),HILL)*(5*Math.sin(s*.0061+track.seed*1.7)+1.8*Math.sin(s*.015+track.seed));
export const dcx=s=>(cx(s+1)-cx(s-1))/2,dcy=s=>(cy(s+1)-cy(s-1))/2;
export const heading=s=>-Math.atan(dcx(s));
export const curvature=s=>(dcx(s+4)-dcx(s-4))/8;
export function at(s,o,h=0,v=new T.Vector3()){const d=dcx(s),l=Math.hypot(1,d);return v.set(cx(s)+o/l,cy(s)+h,-s+o*d/l)}
const H=[
 (s,o)=>{const d=Math.abs(o)-9;if(d<0)return-.02;if(o>0){const n=fbm(s*.011+3,o*.011,5),k=fbm(s*.05,o*.05+7,3);return sst(1.5,10,d)*(1.2+3.5*k)+Math.pow(sst(4,170,d),.85)*(14+136*n*n)+sst(3,30,d)*k*6-.05-sst(240,700,d)*40}
  const n=fbm(s*.02+30,o*.03,4),w=11+16*fbm(s*.009+8,2.2,3);return d<w?-.05-(n-.2)*1.6*sst(0,5,d)-sst(w*.35,w,d)*3:Math.max(-46,-3-(d-w)*(1.1+n*1.4))},
 (s,o)=>.14*sst(8.42,8.5,Math.abs(o)),
 (s,o)=>{const d=Math.abs(o)-9;if(d<0)return-.02;const n=fbm(s*.010+13,o*.012,5),k=fbm(s*.055,o*.055+3,3);if(o>0)return sst(1,8,d)*(1.5+6*k)+Math.pow(sst(3,150,d),.8)*(34+230*n*n)-.05;return-sst(3,34,d)*(5+12*k)+sst(46,240,d)*(20+250*n*n)-.03},
 (s,o)=>{const d=Math.abs(o)-9;if(d<0)return-.02;const k=fbm(s*.03,o*.03+7,3),m=fbm(s*.0062+(o>0?0:40),o*.0075,4);return sst(1.5,24,d)*(k*3.4-.5)+sst(30,80,d)*(sst(.50,.555,m)*(24+14*k)+sst(.60,.64,m)*22)}];
// köprü (b) ve tünel (t) bölümleri
const FP=1250;export function feat(s){const k=Math.floor(s/FP);if(k<0)return null;const a=k*FP+620,b=a+250;if(s<a||s>b)return null;const m=(a+b)/2,w=regionW(m),r=w.indexOf(Math.max(...w));if(w[r]<.98||r===1)return null;const t=r===2?(k%2?'b':'t'):r===3?(k%2?null:'b'):(k%2?null:'b');return t?{t,a,b,r}:null}
export function ground(s,o){if(Math.abs(o)<8.4)return-.02;const w=regionW(s);let h=0;for(let i=0;i<4;i++)if(w[i]>.001)h+=w[i]*H[i](s,o);const f=feat(s);if(f&&f.t==='b'){const e=sst(0,34,Math.min(s-f.a,f.b-s))*sst(8.6,11,Math.abs(o));h=lerp(h,f.r===0?-34:Math.min(h,-30),e*(f.r===0?1-sst(170,330,o):1-sst(120,300,Math.abs(o))*.75))}return h}
