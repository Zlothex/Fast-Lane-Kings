// Eski usul 4 silindirli karbüratörlü motorun sesi. Ses dosyası yok: her devir için kısa döngüler hesaplanır,
// devir değişince aralarında geçiş yapılır. Marş, tutuşma ve kapanış da aynı motordan üretilir.
export const SR=32000;
export const LAYERS=[820,1500,2500,3700,5200,6800];
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// iki kutuplu süzgeç
const bq=(type,f,q,g=0)=>{const w=2*Math.PI*Math.min(f,SR*.46)/SR,c=Math.cos(w),a=Math.sin(w)/(2*q),A=Math.pow(10,g/40);let b0,b1,b2,a0,a1,a2;if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=b0;a0=1+a;a1=-2*c;a2=1-a}else if(type==='hp'){b0=(1+c)/2;b1=-1-c;b2=b0;a0=1+a;a1=-2*c;a2=1-a}else if(type==='bp'){b0=a;b1=0;b2=-a;a0=1+a;a1=-2*c;a2=1-a}else{b0=1+a*A;b1=-2*c;b2=1-a*A;a0=1+a/A;a1=-2*c;a2=1-a/A}b0/=a0;b1/=a0;b2/=a0;a1/=a0;a2/=a0;let x1=0,x2=0,y1=0,y2=0;return x=>{const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y}};
// silindirlerin hepsi aynı ateşlemez: eski motorun hafif aksayan rengi buradan gelir
const CYL=[1,.84,1.07,.91],OFF=[0,.012,-.008,.016];
// rpmOf(t): an an devir, load: gaz 0-1, tone: egzoz rengi. Dönen dizi doğrudan çalınabilir
function run(n,rpmOf,loadOf,seed,o={}){const r=rnd(seed),out=new Float32Array(n);
 const D1=new Float32Array(2048),D2=new Float32Array(2048);let p1=0,p2=0,lp1=0,lp2=0;
 const l1=Math.round(SR*.0083),l2=Math.round(SR*.0049);
 const muf=bq('lp',o.cut||1500,.75),bd1=bq('pk',165,1.1,4),bd2=bq('pk',480,1.2,8),bd3=bq('pk',1150,1.1,9),inB=bq('bp',620,.9),inB2=bq('bp',1500,1.1),tk=bq('bp',3300,2.6),tk2=bq('bp',1900,3),hp=bq('hp',72,.6),hp2=bq('hp',150,.5),whB=bq('bp',2600,.7);
 let ph=0,k=0,env=0,amp=1,bl=0,tick=0,ntk=0,burst=0;const f0=[];
 for(let i=0;i<n;i++){const t=i/SR,rpm=rpmOf(t),ld=loadOf(t),f=rpm/30;ph+=f/SR; // f: saniyedeki ateşleme
  const c=k&3;if(ph>=1+OFF[c]-OFF[(k+3)&3]){ph-=1;k++;const j=k&3;amp=CYL[j]*(1+(r()-.5)*(o.jit??.22)*(1.25-ld));if(o.miss&&r()<o.miss)amp*=.12;env=1;burst=1}
  // egzoz darbesi: hızlı yükselen, devirle kısalan basınç
  const dk=Math.exp(-1/(SR*(.0019+.0030*(1-ld)*.6+.9/Math.max(rpm,400)*.55)));env*=dk;bl+=(env-bl)*.46;burst*=Math.exp(-1/(SR*.0028));const nz=r()*2-1;
  const pres=(bl*amp*(1+.55*ld)-.16)*(.62+.38*ld)+nz*burst*amp*(.05+.15*ld);
  // boru: iki ters yansımalı gecikme
  const a=D1[(p1-l1)&2047],b=D2[(p2-l2)&2047];lp1+=(a-lp1)*.42;lp2+=(b-lp2)*.5;const x1=pres-lp1*.52,x2=x1*.7-lp2*.36;D1[p1++&2047]=x1;D2[p2++&2047]=x2;
  let y=bd3(bd2(bd1(muf(x2+pres*.35))));
  // emiş hırıltısı ve subap tıkırtısı
  const gate=.35+.65*Math.max(0,Math.sin(ph*6.283));y+=inB(nz)*gate*(.05+.42*ld*ld)*(.4+rpm/6500)+inB2(nz)*gate*ld*.10*(rpm/6500);
  ntk+=f/SR*2;if(ntk>=1){ntk-=1;tick=.55+r()*.45}const tz=tick*(r()*2-1);tick*=Math.exp(-1/(SR*.0009));y+=tk(tz)*.17*(1.15-ld*.6)+tk2(tz)*.13*(1.1-ld*.6);
  // fan ve alternatör uğultusu
  f0[0]=(f0[0]||0)+rpm/60*7.3/SR;f0[1]=(f0[1]||0)+rpm/60*13.1/SR;y+=Math.sin(f0[0]*6.283)*.010*(rpm/3000)+Math.sin(f0[1]*6.283)*.006*(rpm/4000)+whB(nz)*.012*(rpm/6000);
  y=hp(y);out[i]=y*.45+hp2(y)*.75}return out}
const norm=(d,p,dr=1.4)=>{let m=0;for(const x of d)m=Math.max(m,Math.abs(x));for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]/m*dr)/Math.tanh(dr)*p;return d};
// uçları birbirine bağlanan döngü
const loop=(rpm,load,seed,o)=>{const cyc=120/rpm,N=Math.max(8,Math.round(1.15/cyc)),n=Math.round(N*cyc*SR),x=Math.round(SR*.09),d=run(n+x+4000,()=>rpm,()=>load,seed,o).subarray(4000),out=new Float32Array(n);for(let i=0;i<n;i++)out[i]=d[i];for(let i=0;i<x;i++){const k=i/x;out[i]=d[i]*Math.sqrt(k)+d[n+i]*Math.sqrt(1-k)}return norm(out,.8,1.1+load*.9)};
// marş motoru: röle tıkı, sıkıştırmada zorlanan dişli vınlaması
function crank(dur,seed){const r=rnd(seed),n=dur*SR|0,o=new Float32Array(n),a=bq('bp',780,2.2),b=bq('bp',1750,2.4),c=bq('lp',300,.9),hp=bq('hp',70,.7);let p=0,q=0,w=0;for(let i=0;i<n;i++){const t=i/SR,up=Math.min(1,t/.10),cmp=Math.sin(w*6.283),sp=up*(1+.16*cmp);w+=7.6*up/SR;p+=205*sp/SR;q+=412*sp/SR;const saw=(p%1)*2-1,s2=(q%1)*2-1,nz=r()*2-1;let y=a(saw+.35*nz)*.9+b(s2+.5*nz)*.45+c(saw)*.5*(1-.5*cmp)+Math.max(0,-cmp)**3*nz*.05;const e=t<.012?0:Math.min(1,(t-.012)/.03)*Math.min(1,(dur-t)/.05);y*=e*(.72-.28*cmp);if(t<.02)y+=(r()*2-1)*Math.exp(-t*420)*1.3;o[i]=hp(y)}return norm(o,.62,1.5)}
let C=null;
export function engineBank(){if(C)return C;const on=[],off=[];LAYERS.forEach((r,i)=>{on.push(loop(r,i?.95:.42,11+i,{cut:2300+i*620,jit:.2}));off.push(loop(r,i?.12:0,31+i,{cut:1250+i*260,jit:i?.3:.42}))});
 const rs=.86,catchT=1.25,ct=run(catchT*SR|0,t=>t<.16?330+t*1500:t<.42?570+(t-.16)*5600:820+1210*Math.exp(-(t-.42)*4.6),t=>t<.45?.85:.18,71,{cut:3200,jit:.6,miss:.10});norm(ct,.85,1.8);for(let i=0;i<600;i++)ct[i]*=i/600;for(let i=0,m=SR*.3|0;i<m;i++)ct[ct.length-1-i]*=i/m;
 const sd=.95,stop=run(sd*SR|0,t=>Math.max(120,820*(1-t/.62)),()=>0,91,{cut:1100,jit:.7,miss:.12});norm(stop,.62,1.2);for(let i=0;i<stop.length;i++){const t=i/SR;stop[i]*=t<.5?1:Math.max(0,1-(t-.5)/.3)}
 C={on,off,crank:crank(rs,5),fire:ct,stop,crankT:rs};return C}
