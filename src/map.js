// Açık harita: yol ağı, yükseklik, bölgeler, rota bulma
import {fbm,sst,lerp,clamp} from './util.js';
export const U=7.5,OX=230,OY=100;const m2=(x,y)=>[(x-OX)*U,(y-OY)*U];
export const EX={x0:(18-OX)*U,x1:(442-OX)*U,z0:(-2-OY)*U,z1:(202-OY)*U};
// ---- Türkiye: boylam/enlem -> harita birimi (yaklaşık 1:500, şehirler biraz büyütülmüş) ----
const PX=lon=>30+(lon-26)*21.6,PY=lat=>12+(42.2-lat)*27.6;const G2=(lon,lat)=>[PX(lon),PY(lat)];export const geo=(X,Z)=>[(X/U+OX-30)/21.6+26,42.2-(Z/U+OY-12)/27.6];
// [ad, İngilizce, boylam, enlem, yarıçap (harita birimi), büyüklük, bölge türü]
export const CITY=[['İstanbul','Istanbul',28.92,41.03,16,3,1],['İzmir','Izmir',27.22,38.42,12,2,0],['Ankara','Ankara',32.85,39.93,13,2,1],['Aydın','Aydin',27.84,37.85,9,1,0],['Isparta','Isparta',30.55,37.76,9,1,2],['Kütahya','Kutahya',29.98,39.42,8,1,2],['Tavşanlı','Tavsanli',29.49,39.54,5,0,2],['Erzincan','Erzincan',39.49,39.75,9,1,2],
 ['Bursa','Bursa',29.06,40.19,9,1,1],['Antalya','Antalya',30.71,36.95,9,1,0],['Konya','Konya',32.49,37.87,9,1,3],['Adana','Adana',35.32,37.0,9,1,3],['Gaziantep','Gaziantep',37.38,37.07,8,1,3],['Diyarbakır','Diyarbakir',40.23,37.91,8,1,3],['Kayseri','Kayseri',35.48,38.72,8,1,3],['Sivas','Sivas',37.02,39.75,7,0,2],['Erzurum','Erzurum',41.27,39.9,8,1,2],
 ['Van','Van',43.45,38.5,7,0,2],['Hakkari','Hakkari',43.74,37.58,5,0,2],['Trabzon','Trabzon',39.72,40.96,7,0,0],['Samsun','Samsun',36.33,41.24,7,0,0],['Eskişehir','Eskisehir',30.52,39.78,8,1,1],['Edirne','Edirne',26.56,41.68,6,0,0],['Çanakkale','Canakkale',26.56,40.1,5,0,0],['Denizli','Denizli',29.09,37.78,7,0,0]];
const CP=CITY.map(c=>G2(c[2],c[3]));const CI=n=>CITY.findIndex(c=>c[0]===n);const C_=n=>CP[CI(n)];
// kıyı ve sınırlar (boylam, enlem): kara sınırı + kıyı tek halka
const TRp=[[28.0,41.98],[28.1,41.6],[28.6,41.35],[29.08,41.26],[29.6,41.18],[30.4,41.2],[31.1,41.1],[31.45,41.3],[32.3,41.73],[33.0,41.95],[33.8,41.98],[34.6,41.95],[35.15,42.05],[35.4,41.72],[36.0,41.73],[36.3,41.32],[36.9,41.35],[37.5,41.12],[37.9,41.02],[38.4,40.95],[39.0,41.07],[39.7,41.02],[40.5,41.06],[41.0,41.22],[41.5,41.52],
 [42.5,41.45],[43.4,41.15],[43.5,40.8],[43.7,40.5],[44.2,40.1],[44.75,39.75],[44.4,39.4],[44.1,39.0],[44.25,38.4],[44.4,38.0],[44.75,37.7],[44.3,37.2],[43.0,37.3],[42.4,37.15],[41.2,37.08],[40.4,36.95],[39.2,36.68],[38.2,36.85],[37.1,36.65],[36.7,36.82],[36.6,36.3],[36.15,35.85],[35.9,35.95],
 [35.95,36.35],[36.15,36.6],[35.8,36.78],[35.4,36.58],[35.0,36.75],[34.6,36.8],[34.1,36.45],[33.6,36.15],[32.85,36.03],[32.3,36.25],[32.0,36.52],[31.4,36.75],[30.75,36.86],[30.55,36.55],[30.15,36.3],[29.6,36.18],[29.1,36.62],[28.6,36.75],[28.2,36.75],[27.5,36.68],[27.6,36.95],[27.25,37.05],[27.25,37.4],[27.2,37.75],[27.3,37.95],[26.3,38.28],[26.5,38.45],[26.95,38.38],[27.12,38.43],[26.9,38.56],[26.7,38.7],[26.85,39.05],[26.65,39.32],[26.9,39.57],[26.6,39.6],[26.1,39.45],[26.15,39.8],[26.2,40.05],
 [26.17,40.07],[26.3,40.25],[26.55,40.48],[26.75,40.58],[26.3,40.6],[26.05,40.72],[26.3,40.95],[26.35,41.25],[26.6,41.35],[26.35,41.7],[26.6,41.97],[27.0,42.05],[27.5,41.97]];
const MARp=[[26.68,40.42],[27.1,40.6],[27.5,40.96],[28.25,41.05],[28.85,40.96],[29.03,40.97],[29.3,40.82],[29.82,40.77],[29.45,40.69],[29.1,40.43],[28.9,40.38],[28.0,40.36],[27.8,40.45],[27.5,40.38],[27.2,40.42],[26.7,40.33]];
const VANp=[[42.3,38.8],[42.8,39.0],[43.3,38.95],[43.4,38.6],[43.1,38.36],[42.6,38.36],[42.3,38.55]],EGp=[[30.75,38.25],[30.95,38.15],[30.9,37.85],[30.8,37.8],[30.7,38.0]];
const toM=P=>P.map(([a,b])=>m2(PX(a),PY(b)));const TRm=toM(TRp),WAT=[toM(MARp),toM(VANp),toM(EGp)];
// komşu ülkelerin karası (deniz değil): sınır dağları buraya
const nbLand=(lon,lat)=>(lon<26.45&&lat>40.75)||(lat>41.9&&lon<28.05&&lon>26.2)||(lon>41.55&&lat>40.9)||lon>44.1||(lat<37.35&&lon>36.45)||(lat<36.05&&lon>35.92);
const segD=(x,z,P)=>{let d=14400,ins=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[ax,az]=P[j],[bx,bz]=P[i];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)ins=!ins;if(x<Math.min(ax,bx)-120||x>Math.max(ax,bx)+120||z<Math.min(az,bz)-120||z>Math.max(az,bz)+120)continue;const ex=bx-ax,ez=bz-az,t=clamp(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)),dx=x-ax-ex*t,dz=z-az-ez*t;d=Math.min(d,dx*dx+dz*dz)}d=Math.sqrt(d);return ins?d:-d};
// 8 m'lik ızgarada önceden: kara (+) / su (-) uzaklığı ve Türkiye içi (+) uzaklığı
const GC=10,GW=Math.ceil((EX.x1-EX.x0)/GC)+1,GH=Math.ceil((EX.z1-EX.z0)/GC)+1,GL=new Float32Array(GW*GH),GT=new Float32Array(GW*GH);
for(let v=0;v<GH;v++)for(let u=0;u<GW;u++){const x=EX.x0+u*GC,z=EX.z0+v*GC,t=segD(x,z,TRm);let w=-1e9;for(const P of WAT){const b=P.bb||(P.bb=P.reduce((o,[a,c])=>[Math.min(o[0],a),Math.max(o[1],a),Math.min(o[2],c),Math.max(o[3],c)],[1e9,-1e9,1e9,-1e9]));w=Math.max(w,x<b[0]-120||x>b[1]+120||z<b[2]-120||z>b[3]+120?-120:segD(x,z,P))}const k=v*GW+u;const[lon,lat]=geo(x,z);let l=t;if(t<0&&nbLand(lon,lat))l=60;l=Math.min(l,-w);GL[k]=l;GT[k]=t}
const gs=(A,X,Z)=>{const u=clamp((X-EX.x0)/GC,0,GW-1.001),v=clamp((Z-EX.z0)/GC,0,GH-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*GW+i;return lerp(lerp(A[k],A[k+1],a),lerp(A[k+GW],A[k+GW+1],a),b)};
export const landD=(X,Z)=>gs(GL,X,Z),trD=(X,Z)=>gs(GT,X,Z);
// ---- yollar: otoyollar şehir merkezlerinden geçer ----
const W_=(...a)=>a.map(q=>typeof q==='string'?C_(q):G2(...q));
const RD=[
 {n:0,p:W_('Edirne',[27.2,41.42],[28.0,41.15],'İstanbul')},
 {n:0,p:W_('İstanbul',[29.3,40.93],[29.95,40.83],[30.5,40.77],[31.15,40.79],[31.6,40.73],[32.3,40.4],'Ankara')},
 {n:0,p:W_([29.95,40.83],[29.98,40.6],[29.6,40.4],'Bursa',[28.6,39.98],[28.0,39.75],[27.6,39.25],[27.45,38.75],'İzmir')},
 {n:0,p:W_('İzmir',[27.5,38.12],'Aydın',[28.5,37.9],'Denizli',[29.9,37.73],'Isparta',[30.62,37.3],'Antalya')},
 {n:0,p:W_('Bursa',[29.35,39.82],'Tavşanlı','Kütahya',[30.3,39.05],[30.54,38.7],[30.6,38.25],'Isparta')},
 {n:0,p:W_('Kütahya',[30.25,39.6],'Eskişehir',[31.6,39.82],'Ankara')},
 {n:0,p:W_('Ankara',[33.6,39.82],[34.6,39.45],'Kayseri',[36.3,39.3],'Sivas',[38.2,39.8],'Erzincan',[40.4,39.85],'Erzurum',[42.3,39.55],[43.3,39.15],[43.62,38.85],'Van',[43.65,38.05],'Hakkari')},
 {n:0,p:W_('Ankara',[32.8,39.0],'Konya',[33.6,37.4],[34.6,37.2],'Adana',[36.3,37.02],'Gaziantep',[38.4,37.25],[39.4,37.6],'Diyarbakır',[41.2,38.2],[42.4,38.22],[43.1,38.25],'Van')},
 {n:0,p:W_('Isparta',[31.5,37.75],'Konya')},
 {n:2,p:W_('Ankara',[33.6,40.55],[34.9,40.55],[35.8,40.95],'Samsun',[37.3,41.05],[38.4,40.88],'Trabzon',[39.95,40.55],[40.35,40.15],'Erzurum')},
 {n:0,p:W_('Çanakkale',[27.0,39.9],[28.0,39.75])},
 {n:2,p:W_('Çanakkale',[26.5,40.25],[26.68,40.47],[27.45,40.95],[28.0,41.15])}];
// şehir sokakları: merkezden geçen ızgara (denize giren sokak yok)
const STR=[[[29.13,41.32],[29.09,41.21],[29.06,41.12],[29.04,41.04],[29.0,40.95]],[[26.62,40.37],[26.52,40.27],[26.42,40.15],[26.3,40.06],[26.15,39.98]]].map(P=>P.map(([a,b])=>m2(PX(a),PY(b))));
const strD=(X,Z)=>{let d=1e9;for(const P of STR)for(let i=0;i<P.length-1;i++){const[ax,az]=P[i],[bx,bz]=P[i+1],ex=bx-ax,ez=bz-az,t=clamp(((X-ax)*ex+(Z-az)*ez)/(ex*ex+ez*ez));d=Math.min(d,Math.hypot(X-ax-ex*t,Z-az-ez*t))}return d};
const ok_=(x,y)=>{const[X,Z]=m2(x,y);return landD(X,Z)>14&&strD(X,Z)>20};const dry=p=>p.every(([x,y])=>ok_(x,y));
for(const[i,c]of CITY.entries()){const[cx,cy]=CP[i],t=c[5],sp=t>=3?9:8,n=t?1:0;const L=[];for(let k=-n;k<=n;k++)L.push(k*sp);const e=n*sp+(t?4:5);
 for(const a of L){const h=[[cx-e,cy+a],...L.map(b=>[cx+b,cy+a]),[cx+e,cy+a]],v=[[cx+a,cy-e],...L.map(b=>[cx+a,cy+b]),[cx+a,cy+e]];for(const p of[h,v]){if(dry(p))RD.push({n:1,p});else{const q=[];let gap=false;for(const pt of p){if(ok_(...pt)){if(!gap||!q.length)q.push(pt)}else if(q.length)gap=true}if(q.length>=2&&q.some(([x,y])=>x===cx&&y===cy))RD.push({n:1,p:q})}}}}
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
const RIV=[{w:30,o:1,p:[[29.13,41.32],[29.09,41.21],[29.06,41.12],[29.04,41.04],[29.0,40.95]]},{w:16,o:1,p:[[26.62,40.37],[26.52,40.27],[26.42,40.15],[26.3,40.06],[26.15,39.98]]},{w:9,p:[[33.6,39.4],[33.9,39.9],[34.3,40.4],[35.0,40.85],[35.6,41.2],[36.0,41.8]]},{w:10,p:[[39.2,39.6],[38.8,39.05],[38.45,38.5],[38.25,37.6],[38.05,36.75]]}].map(r=>{const P=r.p.map(q=>m2(PX(q[0]),PY(q[1]))),n=P.length,o=[];for(let i=0;i<n-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)];for(let k=0;k<24;k++)o.push([cr(a[0],b[0],c[0],d[0],k/24),cr(a[1],b[1],c[1],d[1],k/24)])}o.push(P[n-1]);return{w:r.w,open:!!r.o,p:o,n:o.length}});
// suya uzaklık: [mesafe, genişlik, boydaki yer 0-1]
export function riverD(X,Z){let b=1e9,w=1,u=0;for(const R of RIV){const p=R.p;for(let i=0;i<R.n-1;i+=1){const ax=p[i][0],az=p[i][1],dx=X-ax,dz=Z-az;if(dx*dx+dz*dz>62500)continue;const ex=p[i+1][0]-ax,ez=p[i+1][1]-az,t=clamp((dx*ex+dz*ez)/(ex*ex+ez*ez)),d=Math.hypot(dx-ex*t,dz-ez*t);const q=(i+t)/(R.n-1),wd=R.open?R.w:R.w*(.6+.4*q);if(d-wd<b-w){b=d;w=wd;u=R.open?.5:q}}}return[b,w,u]}
// ---- bölgeler ve yükseklik ----
const CM=CP.map(([x,y])=>m2(x,y));
// kara türü: 0 yeşil (Marmara, Ege, Karadeniz), 1 şehir, 2 dağ (Doğu, Toroslar, Karadeniz dağları), 3 bozkır (İç ve Güneydoğu Anadolu)
export function weights(X,Z){let c=0;for(let i=0;i<CITY.length;i++){const d=Math.hypot(X-CM[i][0],Z-CM[i][1])/U,r=CITY[i][4];if(d<r+5)c=Math.max(c,1-sst(r-.5,r+4,d))}c*=sst(-2,10,landD(X,Z));const[lon,lat]=geo(X,Z),n=fbm(X*.0021+5,Z*.0021+9,3)-.5;
 const m=Math.min(1,Math.max(sst(38.0,39.2,lon+n*1.6)*sst(37.4,38.1,lat+n*.5),sst(.55,.15,Math.abs(lat-37.15+n*.3))*sst(29.6,30.4,lon)*sst(36.4,35.8,lon),sst(.4,.1,Math.abs(lat-40.55+n*.3))*sst(35.8,36.8,lon)*sst(42.2,41.6,lon)))*(1-c),
 d=Math.min(1,Math.max(sst(31.0,31.8,lon+n)*sst(38.6,38.0,lon+n)*sst(37.4,37.9,lat)*sst(40.3,39.9,lat+n*.4),sst(36.6,37.2,lon)*sst(37.95,37.6,lat+n*.3)))*(1-c)*(1-m);return[Math.max(0,1-c-m-d),c,m,d]}
export const PAD=[];
export function baseH(X,Z){const w=weights(X,Z);let h=7.5+2.6*Math.sin(X*.0043+1)*Math.cos(Z*.0051)+w[2]*30+w[3]*6;h=lerp(h,8,w[1]);return lerp(h,-13,sst(6,-10,landD(X,Z)))}
export function padD(X,Z){let d=1e9;for(const p of PAD){const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=X-p.x,dz=Z-p.z,a=Math.abs(dx*c-dz*s)-p.w/2,b=Math.abs(dx*s+dz*c)-p.d/2;d=Math.min(d,Math.hypot(Math.max(a,0),Math.max(b,0)))}return d}
const carve=(X,Z,h)=>{const[d,w,u]=riverD(X,Z);if(d>w+30)return h;const top=sst(.0,.10,u);return lerp(h,Math.min(h,-6.5),sst(w+15,w-4,d)*top)};
export function landH(X,Z,mesh){return carve(X,Z,landR(X,Z,mesh))}
// tünel tepesi: yolun iki yanını yükseltir
export const TUN=[];const tunH=(X,Z)=>{let o=0;for(const t of TUN){const n=t.p.length-1;if(Math.abs(X-t.p[n>>1][0])>260||Math.abs(Z-t.p[n>>1][1])>260)continue;let b=1e9,k=0;for(let i=0;i<=n;i++){const d=Math.hypot(X-t.p[i][0],Z-t.p[i][1]);if(d<b){b=d;k=i}}let e=1;if(k===0||k===n){const q=t.p[k],al=((X-q[0])*q[2]+(Z-q[1])*q[3])*(k?1:-1);e=1-sst(-6,2,al)}o=Math.max(o,e*13*sst(16.5,21,b)*(1-sst(27,64,b)))}return o};
function landR(X,Z,mesh){let d=distAt(X,Z);const b=baseH(X,Z);const p=padD(X,Z)+7;d=Math.min(d,Math.max(p,0));if(d<8.4)return mesh?b-(d<7.6&&p>7.01?.28:.05):b;const w=weights(X,Z),k=sst(8.6,17,d),f=sst(16,FR,d),edge=sst(6,-40,trD(X,Z))*sst(-4,10,landD(X,Z));let h=b;
 if(b>0){const n=fbm(X*.0105+31,Z*.0105+17,5),q=fbm(X*.05+3,Z*.05+7,3);h+=w[0]*(k*q*1.6+f*30*n*n*sst(.0,14,b+6))+w[2]*(k*q*3+f*(12+190*n*n))+w[3]*(k*(q*2.6-.4)+f*(()=>{const m=fbm(X*.0068+40,Z*.0068,4);return sst(.50,.555,m)*(20+12*q)+sst(.60,.64,m)*18})())+edge*(30+120*n)}return TUN.length?h+tunH(X,Z):h}
// ---- rota ----
const ADJ=nodes.map(()=>[]);for(const r of roads){const K=[...r.kn].sort((a,b)=>a.s-b.s);for(let i=0;i<K.length-(r.c?0:1);i++){const a=K[i],b=K[(i+1)%K.length],l=i+1<K.length?b.s-a.s:r.len-a.s+b.s;ADJ[a.nd.i].push({to:b.nd.i,r,s0:a.s,d:1,l});ADJ[b.nd.i].push({to:a.nd.i,r,s0:b.s,d:-1,l})}}
const ends=q=>{const r=q.r,o=[];for(const d of[1,-1]){let b=null,bl=1e9;for(const k of r.kn){let l=(k.s-q.s)*d;if(r.c)l=((l%r.len)+r.len)%r.len;if(l>=0&&l<bl){bl=l;b=k}}if(b)o.push({n:b.nd.i,l:bl,d})}return o};
export function route(ax,az,bx,bz){const A=near(ax,az),B=near(bx,bz);if(!A.r||!B.r)return[[ax,az],[bx,bz]];const pts=[];const walk=(r,s,d,l)=>{for(let q=0;q<l;q+=9){const p=rp(r,s+d*q);pts.push([p.x,p.z])}};
 let direct=1e9,dd=1;if(A.r===B.r){let l=B.s-A.s;if(A.r.c&&Math.abs(l)>A.r.len/2)l-=Math.sign(l)*A.r.len;direct=Math.abs(l);dd=Math.sign(l)||1}
 const D=nodes.map(()=>1e9),P=nodes.map(()=>null),Q=new Set(nodes.map(n=>n.i));for(const e of ends(A))if(e.l<D[e.n]){D[e.n]=e.l;P[e.n]={st:1,r:A.r,s0:A.s,d:e.d,l:e.l}}while(Q.size){let u=-1;for(const i of Q)if(u<0||D[i]<D[u])u=i;Q.delete(u);if(D[u]>1e8)break;for(const e of ADJ[u])if(D[u]+e.l<D[e.to]){D[e.to]=D[u]+e.l;P[e.to]={fr:u,...e}}}
 let bn=-1,be=null,bl=1e9;for(const e of ends(B))if(D[e.n]+e.l<bl){bl=D[e.n]+e.l;bn=e.n;be=e}if(direct<=bl||bn<0){walk(A.r,A.s,dd,direct);pts.push([bx,bz]);return pts}const ch=[];for(let n=bn;;){const p=P[n];ch.unshift(p);if(p.st)break;n=p.fr}for(const p of ch)walk(p.r,p.s0,p.d,p.l);const nd=be;const N=nodes[bn].l.find(q=>q.r===B.r.i);walk(B.r,N?N.s:B.s,-nd.d,nd.l);pts.push([bx,bz]);return pts}
// ---- noktalar ----
const P_=(t,r,s,side,w,d,x={})=>{const R=roads[r],q=rp(R,s*R.len,side*(8.6+d/2+.5)),y=yawOf(q.tx,q.tz)+(side>0?-Math.PI/2:Math.PI/2);const e=rp(R,s*R.len,side*13);const o={t,x:q.x,z:q.z,yaw:y,w,d,ex:e.x,ez:e.z,...x};PAD.push(o);return o};
// yaw: bina önü yola bakar (yerel +z yola doğru)
// köprüler: yolun suyu geçtiği aralıklar kendiliğinden bulunur
export const BRG=[];for(const r of roads){let st=null;for(let i=0;i<=r.N;i++){const[d,w,u]=riverD(r.X[i],r.Z[i]),on=d<w+13&&u>.02;if(on&&st===null)st=i;if((!on||i===r.N)&&st!==null){if(i-st>6)BRG.push({r:r.i,a:st*r.ds,b:i*r.ds,w,x:(r.X[(st+i)>>1]),z:r.Z[(st+i)>>1]});st=null}}}
for(const[lon,lat,len]of[[31.45,40.76,150],[39.98,40.5,140]]){const[x,y]=G2(lon,lat),[X,Z]=m2(x,y),q=near(X,Z);if(!q.r)continue;const R=q.r,a=Math.max(10,q.s-len/2),b=Math.min(R.len-10,a+len),o=[];for(let s=a;s<=b;s+=5){const e=rp(R,s);o.push([e.x,e.z,e.tx,e.tz])}TUN.push({r:R.i,a,b,p:o,x:o[o.length>>1][0],z:o[o.length>>1][1]})}
// yolun bu noktası köprüde ya da tünelde mi
export const spanAt=(r,s)=>{for(const b of BRG)if(b.r===r&&s>b.a-1&&s<b.b+1)return b;for(const t of TUN)if(t.r===r&&s>t.a-1&&s<t.b+1)return t;return null};
// şehir merkezinden (dx,dy harita birimi) en yakın yol
const at_=(c,dx=0,dy=0)=>{const[x,y]=typeof c==='string'?C_(c):G2(...c),[X,Z]=m2(x+dx,y+dy);return near(X,Z)};
const P2=(t,c,dx,dy,side,w,d,x={})=>{const n=at_(c,dx,dy),R=n.r,s=n.s,q=rp(R,s,side*(8.6+d/2+.5)),y=yawOf(q.tx,q.tz)+(side>0?-Math.PI/2:Math.PI/2);const e=rp(R,s,side*13);const o={t,x:q.x,z:q.z,yaw:y,w,d,ex:e.x,ez:e.z,...x};PAD.push(o);return o};
export const POI=[P2('gallery','İstanbul',-5,0,-1,52,40),P2('home','İstanbul',0,-5,1,34,30),P2('fuel',[30.4,40.77],0,0,1,34,26),P2('fuel',[30.55,38.95],0,0,-1,34,26),P2('fuel',[34.2,39.6],0,0,1,34,26),P2('fix','Bursa',4,0,1,30,26),P2('fix','Aydın',-4,0,-1,30,26),P2('fix','Sivas',0,3,1,30,26),P2('used','Ankara',5,0,1,40,28),P2('paint','İzmir',0,4,1,30,26),P2('paint','Konya',-4,0,1,30,26),P2('mod','Kütahya',4,0,-1,30,26),P2('mod','Antalya',0,-4,1,30,26),P2('perf','Eskişehir',-4,0,1,30,26),P2('perf','Erzincan',4,0,-1,30,26)];
const E2=(c,dx=0,dy=0,x)=>{const n=at_(c,dx,dy),q=rp(n.r,n.s,5.2);return{t:'race',x:q.x,z:q.z,ex:q.x,ez:q.z,...x}};
export const RACEP=[E2('İstanbul',0,5),E2([27.6,41.3]),E2([31.0,40.78]),E2('Bursa',0,4),E2([27.55,39.0]),E2('İzmir',4,0),E2([28.5,37.9]),E2('Isparta',0,4),E2([33.6,39.82]),E2([34.5,37.2]),E2([36.3,39.3]),E2([37.3,41.05])];
export const EXTRAP=[E2('Tavşanlı',3,0),E2('Kütahya',0,4),E2('Aydın',0,4),E2([30.62,37.3]),E2('Eskişehir',0,4),E2([38.2,39.8]),E2('Erzincan',0,-4),E2('Ankara',0,5),E2([40.4,39.85]),E2('Konya',0,4)];
export const BOSSP=[E2('İzmir',0,-4),E2('İstanbul',5,0),E2('Erzurum',0,4),E2('Gaziantep',4,0),E2('Kütahya',-4,0)];
const RR=(lon,lat,o=9.3)=>{const n=at_([lon,lat]),q=rp(n.r,n.s,o);return{r:n.r.i,s:n.s,x:q.x,z:q.z,yaw:yawOf(q.tx,q.tz)}};
export const RADARS=[[27.6,41.35],[30.2,40.8],[31.9,40.55],[28.4,39.9],[27.5,38.5],[29.5,37.75],[33.0,39.85],[32.7,38.6],[35.9,39.05],[39.0,39.78]].map(([a,b],i)=>({i,...RR(a,b)}));
export const SECRETS=[[27.0,41.5,-34],[29.6,40.95,30],[31.3,40.8,-32],[28.3,39.85,40],[27.4,38.25,-36],[28.2,37.95,26],[29.6,37.72,-24],[31.0,37.78,22],[32.6,38.5,-24],[34.0,37.3,-38],[35.0,39.5,40],[37.6,39.8,-42],[40.0,39.85,36],[42.0,39.6,46],[39.0,37.45,48]].map(([a,b,o],i)=>{const q=RR(a,b,o);return{i,x:q.x,z:q.z}});

// ---- semtler ve isimler ----
export const DIST=CITY.map((c,i)=>{const[X,Z]=m2(...CP[i]);return{i,x:X,z:Z,n:[c[0],c[1]],r:c[6]}});
export const distr=(X,Z)=>{let b=null,d=1e18;for(const e of DIST){const q=(X-e.x)**2+(Z-e.z)**2;if(q<d){d=q;b=e}}return b};
for(const b of BRG){const[lon,lat]=geo(b.x,b.z);b.n=lat>40.85&&lon>28.8&&lon<29.3?['Boğaz Köprüsü','Bosphorus Bridge']:lon<26.8&&lat>39.9?['Çanakkale Köprüsü','Dardanelles Bridge']:lon<36.5&&lon>33?['Kızılırmak Köprüsü','Kizilirmak Bridge']:['Fırat Köprüsü','Euphrates Bridge'];b.k=b.n[0].startsWith('Boğaz')||b.n[0].startsWith('Çanak')?'susp':'arch'}
if(TUN[0])TUN[0].n=['Bolu Dağı Tüneli','Bolu Mountain Tunnel'];if(TUN[1])TUN[1].n=['Zigana Tüneli','Zigana Tunnel'];
