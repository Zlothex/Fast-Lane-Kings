// Açık harita: yol ağı, yükseklik, bölgeler, rota bulma
import {fbm,sst,lerp,clamp} from './util.js';
export const U=7.5,OX=190,OY=105;const m2=(x,y)=>[(x-OX)*U,(y-OY)*U];
export const EX={x0:(34-OX)*U,x1:(396-OX)*U,z0:(-6-OY)*U,z1:(226-OY)*U};
// 4.4: büyük şehir ızgarası. İlk dokuz yol eski yerinde durur (yarışlar ve dükkânlar onlara bağlı), yenileri sona eklenir
const VX=[90,106,121.5,137,152.5,168,183.5,199,211],HY=[72,88,104,120.5,137,153.5,170,186],V_=(x,...y)=>({n:1,p:y.map(q=>[x,q])}),H_=(y,...x)=>({n:1,p:x.map(q=>[q,y])});
const RD=[{c:1,n:0,p:[[72,176],[76,137],[80,84],[106,50],[168,40],[214,70],[250,96],[300,90],[352,112],[356,140],[346,168],[316,184],[240,190],[190,198],[137,202],[90,200]]},
 {n:1,p:[[76,137],[90,137],[106,137],[121.5,137],[137,137],[152.5,137],[168,137],[183.5,137],[199,137],[211,136.7],[240,134],[256,135.4],[290,142],[356,140]]},H_(104,106,121.5,137,152.5,168,183.5,199),H_(170,106,121.5,137,152.5,168,183.5,199),
 V_(106,104,120.5,137,153.5,170),V_(137,104,120.5,137,153.5,170,186,202),V_(168,40,72,88,104,120.5,137,153.5,170),V_(199,104,120.5,137,153.5,170),
 {n:2,p:[[250,96],[258,62],[288,36],[326,40],[336,72],[352,112]]},
 V_(90,88,104,120.5,137,153.5,170,186,200),V_(106,50,72,88,104),V_(106,170,186),V_(121.5,...HY),V_(137,72,88,104),V_(152.5,...HY),V_(168,170,186),V_(183.5,...HY),V_(199,72,88,104),V_(199,170,186),
 {n:1,p:[[211,88],[211,104],[211,120.5],[211,136.7],[211,153.5],[211,170]]},{n:1,p:[...VX.slice(1,8).map(x=>[x,72]),[214,70]]},H_(88,...VX),H_(104,90,106),H_(104,199,211),H_(120.5,...VX),H_(153.5,...VX),H_(170,90,106),H_(170,199,211),H_(186,...VX.slice(0,8)),
 V_(240,104,120.5,134,153.5,170,190),{n:1,p:[[240,104],[250,96]]},{n:1,p:[[256,120.5],[256,135.4],[256,153.5],[256,170]]},H_(120.5,240,256),H_(153.5,240,256),H_(170,240,256)];
export const ST=3;export const roads=[],nodes=[];
const cr=(a,b,c,d,t)=>{const u=t*t,v=u*t;return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*u+(3*b-a-3*c+d)*v)};
(function(){for(const r of RD){const P=r.p.map(q=>m2(...q)),n=P.length,seg=r.c?n:n-1,G=(i)=>r.c?P[(i+n)%n]:i<0?[2*P[0][0]-P[1][0],2*P[0][1]-P[1][1]]:i>=n?[2*P[n-1][0]-P[n-2][0],2*P[n-1][1]-P[n-2][1]]:P[i];const F=[],mk=[];let L=0;for(let i=0;i<seg;i++){mk.push(L);const a=G(i-1),b=G(i),c=G(i+1),d=G(i+2);let px=b[0],pz=b[1];if(!i)F.push([px,pz,0]);for(let k=1;k<=60;k++){const t=k/60,x=cr(a[0],b[0],c[0],d[0],t),z=cr(a[1],b[1],c[1],d[1],t);L+=Math.hypot(x-px,z-pz);px=x;pz=z;F.push([x,z,L])}}if(!r.c)mk.push(L);
 const N=Math.round(L/ST),o={i:roads.length,c:!!r.c,n:r.n,len:L,N,ds:L/N,X:new Float64Array(N+1),Z:new Float64Array(N+1),tx:new Float64Array(N+1),tz:new Float64Array(N+1),kn:[]};let j=0;for(let i=0;i<=N;i++){const s=i*o.ds;while(j<F.length-2&&F[j+1][2]<s)j++;const a=F[j],b=F[j+1],t=clamp((s-a[2])/Math.max(1e-6,b[2]-a[2]));o.X[i]=lerp(a[0],b[0],t);o.Z[i]=lerp(a[1],b[1],t)}
 for(let i=0;i<=N;i++){const a=o.c?(i-1+N)%N:Math.max(0,i-1),b=o.c?(i+1)%N:Math.min(N,i+1);let x=o.X[b]-o.X[a],z=o.Z[b]-o.Z[a];const l=Math.hypot(x,z)||1;o.tx[i]=x/l;o.tz[i]=z/l}
 r.p.forEach((q,k)=>{const[x,z]=m2(...q);let nd=nodes.find(e=>Math.hypot(e.x-x,e.z-z)<1);if(!nd)nodes.push(nd={x,z,l:[]});nd.l.push({r:o.i,s:mk[k]});o.kn.push({nd,s:mk[k]})});roads.push(o)}
 nodes.forEach((n,i)=>{n.i=i;n.j=n.l.length>1});for(const r of roads)r.kn=r.kn.filter(k=>k.nd.j)})();
// yol üstündeki nokta: o>0 artan s yönünün sağı
export function rp(r,s,o=0,out={}){const N=r.N;let q=s/r.ds;if(r.c)q=((q%N)+N)%N;else q=clamp(q,0,N-1e-6);const i=Math.floor(q),t=q-i,tx=lerp(r.tx[i],r.tx[i+1],t),tz=lerp(r.tz[i],r.tz[i+1],t);out.tx=tx;out.tz=tz;out.x=lerp(r.X[i],r.X[i+1],t)-tz*o;out.z=lerp(r.Z[i],r.Z[i+1],t)+tx*o;return out}
export const yawOf=(tx,tz)=>Math.atan2(-tx,-tz);
// ---- uzaklık alanı ----
const C=4,FR=72;const W=Math.ceil((EX.x1-EX.x0)/C)+1,Hh=Math.ceil((EX.z1-EX.z0)/C)+1,DF=new Float32Array(W*Hh).fill(FR),DR=new Int16Array(W*Hh).fill(-1),DI=new Int32Array(W*Hh);
for(const r of roads)for(let i=0;i<=r.N;i+=1){const x=r.X[i],z=r.Z[i],a=Math.max(0,Math.floor((x-FR-EX.x0)/C)),b=Math.min(W-1,Math.ceil((x+FR-EX.x0)/C)),c=Math.max(0,Math.floor((z-FR-EX.z0)/C)),d=Math.min(Hh-1,Math.ceil((z+FR-EX.z0)/C));for(let v=c;v<=d;v++){const dz=EX.z0+v*C-z;for(let u=a;u<=b;u++){const dx=EX.x0+u*C-x,e=Math.sqrt(dx*dx+dz*dz),k=v*W+u;if(e<DF[k]){DF[k]=e;DR[k]=r.i;DI[k]=i}}}}
export function near(x,z){const u=Math.round((x-EX.x0)/C),v=Math.round((z-EX.z0)/C);if(u<0||v<0||u>=W||v>=Hh)return{d:FR,r:null};const k=v*W+u;if(DR[k]<0)return{d:FR,r:null};const r=roads[DR[k]],i0=DI[k];let b=1e9,bs=0,bo=0;for(let j=-3;j<3;j++){let i=i0+j;if(r.c)i=((i%r.N)+r.N)%r.N;else if(i<0||i>=r.N)continue;const ax=r.X[i],az=r.Z[i],ex=r.X[i+1]-ax,ez=r.Z[i+1]-az,l=ex*ex+ez*ez,t=clamp(((x-ax)*ex+(z-az)*ez)/l),qx=x-ax-ex*t,qz=z-az-ez*t,d=Math.hypot(qx,qz);if(d<b){b=d;bs=(i+t)*r.ds;bo=ex*qz-ez*qx>0?1:-1}}return{d:b,r,s:bs,o:bo*b}}
export function distAt(x,z){const u=(x-EX.x0)/C,v=(z-EX.z0)/C,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=W-1||j>=Hh-1)return FR;const a=u-i,b=v-j,k=j*W+i;return lerp(lerp(DF[k],DF[k+1],a),lerp(DF[k+W],DF[k+W+1],a),b)}
// ---- su yolları ve köprüler ----
// y: [x,y] harita birimi, w: su yarı genişliği (m)
const RIV=[{w:44,p:[[241,50],[234,66],[228,82],[224,100],[222,118],[221,136],[222,154],[220,170],[216,184],[213,198],[211,214],[210,236]]},{w:22,p:[[48,44],[70,56],[92,67],[101,72]]}].map(r=>{const P=r.p.map(q=>m2(...q)),n=P.length,o=[];let L=0;for(let i=0;i<n-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)];for(let k=0;k<24;k++)o.push([cr(a[0],b[0],c[0],d[0],k/24),cr(a[1],b[1],c[1],d[1],k/24)])}o.push(P[n-1]);return{w:r.w,p:o,n:o.length}});
// ana su yolunda u (0-1) noktası
export const riverP=u=>{const R=RIV[0],q=clamp(u,0,1)*(R.n-1),i=Math.min(R.n-2,q|0),t=q-i;return[lerp(R.p[i][0],R.p[i+1][0],t),lerp(R.p[i][1],R.p[i+1][1],t)]};
// suya uzaklık: [mesafe, genişlik, boydaki yer 0-1]
export function riverD(X,Z){let b=1e9,w=1,u=0;for(const R of RIV){const p=R.p;for(let i=0;i<R.n-1;i+=1){const ax=p[i][0],az=p[i][1],dx=X-ax,dz=Z-az;if(dx*dx+dz*dz>62500)continue;const ex=p[i+1][0]-ax,ez=p[i+1][1]-az,t=clamp((dx*ex+dz*ez)/(ex*ex+ez*ez)),d=Math.hypot(dx-ex*t,dz-ez*t);const q=(i+t)/(R.n-1),wd=R===RIV[0]?R.w+46*sst(.68,.86,q):R.w*(1-sst(.55,1,q)*.8);if(d-wd<b-w){b=d;w=wd;u=R===RIV[0]?q:1-q}}}return[b,w,u]}
// ---- bölgeler ve yükseklik ----
const cw_=(x,y,f=9)=>{const dx=Math.max(66-x,0,x-264),dy=Math.max(36-y+Math.max(0,x-215)*.95,0,y-205);return 1-sst(0,f,Math.hypot(dx,dy))};
export function weights(X,Z){const x=X/U+OX,y=Z/U+OY,c=cw_(x,y),m=sst(196,244,x)*sst(112,84,y)*(1-c),d=sst(205,238,x)*sst(100,124,y)*(1-c)*(1-m);return[Math.max(0,1-c-m-d),c,m,d]}
// görünüş ağırlıkları: yükseklikler ve yollar aynı kalır, yalnız bitki, toprak ve kar sınırları genişler ve kıvrılır.
// kar ile çöl hiç yan yana gelmez, arada çayır ve kuru bozkır kalır
export function look(X,Z){const x=X/U+OX,y=Z/U+OY,c=cw_(x,y),a=(fbm(X*.0036+11,Z*.0036+5,4)-.47)*46,b=(fbm(X*.0044+71,Z*.0044+23,4)-.47)*52,m=sst(190,250,x+a)*sst(113,62,y+b)*(1-c),d=sst(200,262,x+a*.8)*sst(103,147,y+b)*(1-c)*(1-m);return[Math.max(0,1-c-m-d),c,m,d]}
export const PAD=[];
// San Francisco yamaçları: kuzeydeki sokaklar dik inip çıkar
const G2=(x,y,a,b,s)=>Math.exp(-((x-a)**2+(y-b)**2)/(2*s*s));
export const hills=(x,y)=>30*G2(x,y,145,79,12)+25*G2(x,y,190,83,11)+17*G2(x,y,117,66,10)+9*G2(x,y,98,160,11);
export function baseH(X,Z){const x=X/U+OX,y=Z/U+OY,c=cw_(x,y,34),mw=sst(188,282,x)*sst(112,44,y),dw=sst(205,300,x)*sst(100,150,y);let h=7.5+2.6*Math.sin(X*.0043+1)*Math.cos(Z*.0051)+mw*34+dw*7+8*Math.exp(-((X-172)**2+(Z-667)**2)/32000);h=lerp(h,8+hills(x,y),c);const sh=55+5*Math.sin(y*.07)+3*Math.sin(y*.21);const sea=Math.max(sst(sh,sh-13,x),sst(211+3*Math.sin(x*.09),224,y)*(1-sst(210,260,x)*.0));return lerp(h,-13,sea)}
// en yakın alan ve uzaklığı
let PN=null;export function padD(X,Z){let d=1e9;PN=null;for(const p of PAD){const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=X-p.x,dz=Z-p.z,a=Math.abs(dx*c-dz*s)-p.w/2,b=Math.abs(dx*s+dz*c)-p.d/2;const e=Math.hypot(Math.max(a,0),Math.max(b,0));if(e<d){d=e;PN=p}}return d}
export const padH=(X,Z)=>padD(X,Z)<0.01&&PN?PN.h:null;
const carve=(X,Z,h)=>{const[d,w,u]=riverD(X,Z);if(d>w+30)return h;const top=sst(.0,.10,u);return lerp(h,Math.min(h,-6.5),sst(w+15,w-4,d)*top)};
export function landH(X,Z,mesh){return carve(X,Z,landR(X,Z,mesh))}
// tünel tepesi: yolun iki yanını yükseltir
export const TUN=[];const tunH=(X,Z)=>{let o=0;for(const t of TUN){const n=t.p.length-1;if(Math.abs(X-t.p[n>>1][0])>260||Math.abs(Z-t.p[n>>1][1])>260)continue;let b=1e9,k=0;for(let i=0;i<=n;i++){const d=Math.hypot(X-t.p[i][0],Z-t.p[i][1]);if(d<b){b=d;k=i}}let e=1;if(k===0||k===n){const q=t.p[k],al=((X-q[0])*q[2]+(Z-q[1])*q[3])*(k?1:-1);e=1-sst(-6,2,al)}o=Math.max(o,e*13*sst(16.5,21,b)*(1-sst(27,64,b)))}return o};
function landR(X,Z,mesh){let d=distAt(X,Z);const b=baseH(X,Z);const rd=d,p=padD(X,Z)+7,pq=PN,flat=h=>pq&&p<23?lerp(h,lerp(pq.h-(mesh?.14:0),h,sst(7,23,p)),sst(8.6,11,rd)):h;d=Math.min(d,Math.max(p,0));if(d<8.4)return flat(mesh?b-(d<7.6&&p>7.01?.28:.05):b);const w=weights(X,Z),k=sst(8.6,17,d),f=sst(16,FR,d),x=X/U+OX,y=Z/U+OY;const edge=Math.max(sst(12,-4,y),sst(374,392,x)*sst(196,176,y));let h=b;
 if(b>0){const n=fbm(X*.0105+31,Z*.0105+17,5),q=fbm(X*.05+3,Z*.05+7,3);h+=w[0]*(k*q*1.6+f*30*n*n*sst(.0,14,b+6))+w[2]*(k*q*3+f*(12+190*n*n))+w[3]*(k*(q*2.6-.4)+f*(()=>{const m=fbm(X*.0068+40,Z*.0068,4);return sst(.50,.555,m)*(20+12*q)+sst(.60,.64,m)*18})())+edge*(30+120*n)}return flat(TUN.length?h+tunH(X,Z):h)}
// ---- rota ----
const ADJ=nodes.map(()=>[]);for(const r of roads){const K=[...r.kn].sort((a,b)=>a.s-b.s);for(let i=0;i<K.length-(r.c?0:1);i++){const a=K[i],b=K[(i+1)%K.length],l=i+1<K.length?b.s-a.s:r.len-a.s+b.s;ADJ[a.nd.i].push({to:b.nd.i,r,s0:a.s,d:1,l});ADJ[b.nd.i].push({to:a.nd.i,r,s0:b.s,d:-1,l})}}
const ends=q=>{const r=q.r,o=[];for(const d of[1,-1]){let b=null,bl=1e9;for(const k of r.kn){let l=(k.s-q.s)*d;if(r.c)l=((l%r.len)+r.len)%r.len;if(l>=0&&l<bl){bl=l;b=k}}if(b)o.push({n:b.nd.i,l:bl,d})}return o};
export function route(ax,az,bx,bz){const A=near(ax,az),B=near(bx,bz);if(!A.r||!B.r)return[[ax,az],[bx,bz]];const pts=[];const walk=(r,s,d,l)=>{for(let q=0;q<l;q+=9){const p=rp(r,s+d*q);pts.push([p.x,p.z])}};
 let direct=1e9,dd=1;if(A.r===B.r){let l=B.s-A.s;if(A.r.c&&Math.abs(l)>A.r.len/2)l-=Math.sign(l)*A.r.len;direct=Math.abs(l);dd=Math.sign(l)||1}
 const D=nodes.map(()=>1e9),P=nodes.map(()=>null),Q=new Set(nodes.map(n=>n.i));for(const e of ends(A))if(e.l<D[e.n]){D[e.n]=e.l;P[e.n]={st:1,r:A.r,s0:A.s,d:e.d,l:e.l}}while(Q.size){let u=-1;for(const i of Q)if(u<0||D[i]<D[u])u=i;Q.delete(u);if(D[u]>1e8)break;for(const e of ADJ[u])if(D[u]+e.l<D[e.to]){D[e.to]=D[u]+e.l;P[e.to]={fr:u,...e}}}
 let bn=-1,be=null,bl=1e9;for(const e of ends(B))if(D[e.n]+e.l<bl){bl=D[e.n]+e.l;bn=e.n;be=e}if(direct<=bl||bn<0){walk(A.r,A.s,dd,direct);pts.push([bx,bz]);return pts}const ch=[];for(let n=bn;;){const p=P[n];ch.unshift(p);if(p.st)break;n=p.fr}for(const p of ch)walk(p.r,p.s0,p.d,p.l);const nd=be;const N=nodes[bn].l.find(q=>q.r===B.r.i);walk(B.r,N?N.s:B.s,-nd.d,nd.l);pts.push([bx,bz]);return pts}
// ---- noktalar ----
// yapılar için yakındaki en düz yeri seç: bina yokuşta havada kalmasın
const flatS=(R,s0,side,w,d)=>{let b=1e9,bs=s0;for(let o=0;o<=420;o+=6)for(const g of o?[1,-1]:[1]){const s=s0+o*g;if(!R.c&&(s<40||s>R.len-40))continue;if(R.kn.some(k=>{let e=Math.abs(k.s-s);if(R.c)e=Math.min(e,R.len-e);return e<w/2+24})||spanAt(R.i,s)||[-1,1].some(k=>spanAt(R.i,s+k*(w/2+16))))continue;const c=rp(R,s,side*(8.6+d/2+.5));if(PAD.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<(p.w+w)/2+14))continue;let mn=1e9,mx=-1e9,ok=1;for(const a of[-w/2,0,w/2])for(const e of[8.6,8.6+d/2,9.1+d]){const q=rp(R,s+a,side*e),h=baseH(q.x,q.z);mn=Math.min(mn,h);mx=Math.max(mx,h);if(e>12&&distAt(q.x,q.z)<e-3)ok=0}if(!ok||mn<1.5)continue;const v=mx-mn+o*.0011;if(v<b){b=v;bs=s}}return bs/R.len};
const P_=(t,r,s,side,w,d,x={})=>{const R=roads[r];s=flatS(R,s*R.len,side,w,d);const q=rp(R,s*R.len,side*(8.6+d/2+.5)),y=yawOf(q.tx,q.tz)+(side>0?-Math.PI/2:Math.PI/2);const e=rp(R,s*R.len,side*13);const o={t,x:q.x,z:q.z,h:baseH(q.x,q.z),yaw:y,w,d,ex:e.x,ez:e.z,...x};if(t==='fix'||t==='mod'||t==='paint'||t==='perf'){o.ex=q.x-6.6*Math.sin(y);o.ez=q.z-6.6*Math.cos(y);o.inside=1}PAD.push(o);return o};
// yaw: bina önü yola bakar (yerel +z yola doğru)
// köprüler: yolun suyu geçtiği aralıklar kendiliğinden bulunur
export const BRG=[];for(const r of roads){let st=null;for(let i=0;i<=r.N;i++){const[d,w,u]=riverD(r.X[i],r.Z[i]),on=d<w+13&&u>.02;if(on&&st===null)st=i;if((!on||i===r.N)&&st!==null){if(i-st>6)BRG.push({r:r.i,a:st*r.ds,b:i*r.ds,w,x:(r.X[(st+i)>>1]),z:r.Z[(st+i)>>1]});st=null}}}
{const R=roads[8],a=R.len*.345,b=a+190,o=[];for(let s=a;s<=b;s+=5){const q=rp(R,s);o.push([q.x,q.z,q.tx,q.tz])}TUN.push({r:8,a,b,p:o,x:o[o.length>>1][0],z:o[o.length>>1][1]})}
// yolun bu noktası köprüde ya da tünelde mi
export const spanAt=(r,s)=>{for(const b of BRG)if(b.r===r&&s>b.a-1&&s<b.b+1)return b;for(const t of TUN)if(t.r===r&&s>t.a-1&&s<t.b+1)return t;return null};
export const POI=[P_('gallery',1,.385,1,52,40),P_('home',0,.012,1,34,30),P_('fuel',2,.80,-1,34,26),P_('fuel',0,.30,-1,34,26),P_('fuel',0,.655,1,34,26),P_('fix',3,.20,1,30,26),P_('fix',0,.462,-1,30,26),P_('fix',1,.73,1,30,26),P_('used',3,.50,1,40,28),P_('paint',2,.50,1,30,26),P_('paint',0,.565,1,30,26),P_('mod',7,.26,-1,30,26),P_('mod',0,.185,1,30,26),P_('perf',6,.565,1,30,26),P_('perf',0,.52,-1,30,26)];
const E_=(r,s,x)=>{const q=rp(roads[r],s*roads[r].len,5.2);return{t:'race',x:q.x,z:q.z,ex:q.x,ez:q.z,...x}};
export const RACEP=[E_(0,.06),E_(2,.30),E_(0,.70),E_(8,.22),E_(4,.72),E_(0,.93),E_(1,.90),E_(8,.62),E_(0,.17),E_(0,.60),E_(8,.90),E_(6,.62)];
export const EXTRAP=[E_(0,.115),E_(0,.385),E_(5,.82),E_(7,.66),E_(0,.765),E_(8,.53),E_(1,.60),E_(0,.88),E_(0,.42),E_(0,.83)];
export const BOSSP=[E_(0,.24),E_(3,.85),E_(8,.75),E_(0,.625),E_(1,.20)];
export const RADARS=[[0,.03],[0,.20],[0,.345],[0,.52],[0,.74],[0,.90],[1,.82],[1,.10],[6,.25],[8,.50]].map(([r,s],i)=>{const q=rp(roads[r],s*roads[r].len,9.3);return{i,r,s:s*roads[r].len,x:q.x,z:q.z,yaw:yawOf(q.tx,q.tz)}});
export const SECRETS=[[0,.045,-34],[0,.135,-30],[0,.215,-32],[0,.29,40],[0,.335,-36],[8,.18,26],[8,.38,-24],[8,.58,22],[8,.80,-24],[0,.49,-38],[0,.565,40],[1,.86,-42],[0,.81,36],[4,.48,46],[7,.40,48]].map(([r,s,o],i)=>{let q=rp(roads[r],s*roads[r].len,o);if(weights(q.x,q.z)[1]>.4)q=rp(roads[r],s*roads[r].len,Math.sign(o)*5.4);return{i,x:q.x,z:q.z}});

// ---- semtler ve isimler ----
export const DIST=[[160,130,'Merkez','City Centre',1],[100,122,'Eski Çarşı','Old Bazaar',1],[186,86,'Dik Tepeler','Steep Hills',1],[192,160,'Finans Meydanı','Financial District',1],[108,186,'Rıhtım','Quayside',1],
 [84,88,'Martı Koyu','Gull Cove',1],[76,130,'Zeytinli Sahil','Olive Shore',0],[76,186,'Fener Burnu','Lighthouse Point',0],[150,204,'Liman','The Harbour',0],[132,72,'Renkli Evler','Painted Houses',1],[206,60,'Çınar Tepesi','Plane Hill',1],
 [252,70,'Sisli Vadi','Misty Vale',2],[300,30,'Kartal Geçidi','Eagle Pass',2],[340,80,'Gözlemevi Tepesi','Observatory Hill',2],[290,100,'Rüzgâr Sırtı','Windmill Ridge',2],[250,140,'Karşı Yaka','East Side',1],[352,128,'Akrep Vadisi','Scorpion Valley',3],[318,184,'Kızıl Kanyon','Red Canyon',3],[246,190,'Kervan Yolu','Caravan Road',3]].map(([x,y,a,b,r],i)=>{const q=m2(x,y);return{i,x:q[0],z:q[1],n:[a,b],r}});
export const distr=(X,Z)=>{let b=null,d=1e18;for(const e of DIST){const q=(X-e.x)**2+(Z-e.z)**2;if(q<d){d=q;b=e}}return b};
const BN=[['Kuzey Boğazı','North Gorge'],['Boğaz Köprüsü','Strait Bridge'],['Kral Köprüsü','King’s Bridge'],['Martı Köprüsü','Gull Bridge']];
for(const b of BRG){const y=b.z/U+OY,x=b.x/U+OX;b.n=x<150?BN[3]:y<112?BN[0]:y<165?BN[1]:BN[2];b.k=b.n===BN[2]||b.n===BN[1]?'susp':b.n===BN[0]?'arch':'truss'}
TUN[0].n=['Kartal Tüneli','Eagle Tunnel'];
