// Qulvaris 251: gerçek 3B model. Veriler tools/pack124.mjs ile models/qulvaris-124.glb dosyasından üretilir.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {S,fogHook} from './sky.js';
import bin from './q124.bin';import texB from './q124.webp';import texM from './q124m.webp';
export const PLATE='QULVARIS',COLOR='#929977';
// malzemeler: renk (doğrusal), metal, pürüz
const PAL=[[.3,.33,.19,0,.5],[.79,.815,.84,1,.19],[.89,.9,.92,1,.18],[1,1,.9,0,.4],[.75,.8,.85,0,.1],[.84,.84,.81,0,.4],[.69,.195,0,0,.25],[.0086,.0091,.0103,0,.75],[.66,.0137,.0137,0,.22],[.0052,.0056,.0065,0,.35],[.745,.144,.0024,0,.14],[1,.434,.117,0,.3],[.44,.004,.006,0,.14],[1,.1,.068,0,.3],[1,.434,.117,0,.3],[1,.1,.068,0,.3],[1,1,1,0,.5],[.64,.67,.7,1,.2],
 [.0103,.0103,.011,0,.92],[.485,.509,.539,.95,.28],[.32,.35,.38,.9,.35],[.266,.287,.314,.7,.45],[.32,.35,.38,.9,.35],[.32,.35,.38,.9,.35],[.32,.35,.38,.9,.35],
 /*25 mat siyah*/[.012,.012,.012,0,.6],/*26 parlak siyah*/[.004,.004,.005,0,.06],/*27 çakar*/[.01,.01,.02,0,.06],
 /*28 düz boya*/[1,1,1,0,.4],/*29 karbon*/[.02,.02,.022,.2,.3],/*30 iç döşeme*/[.028,.024,.02,0,.85],/*31 koltuk*/[.17,.075,.035,0,.55],/*32 alt aksam*/[.035,.034,.033,.4,.7],/*33 paslı boru*/[.13,.085,.06,.6,.6],/*34 krom boru*/[.62,.64,.66,1,.3],
 /*35 sinyal camı*/[.80,.20,.010,0,.12],/*36 stop camı*/[.36,.006,.008,0,.12],/*37 krom tampon*/[.80,.82,.85,1,.14],/*38 siyah tampon ayağı*/[.012,.012,.013,0,.5],/*39 geri vites camı*/[.62,.64,.66,0,.12],/*40 yazı*/[.85,.86,.88,.6,.3],/*41 ten*/[.50,.27,.17,0,.6],/*42 ceket*/[.045,.075,.13,0,.85],/*43 saç*/[.018,.012,.009,0,.8],/*44 pantolon*/[.05,.055,.07,0,.9],/*45 lamba çerçevesi*/[.78,.80,.83,1,.2],/*46 egzoz*/[.20,.20,.21,.9,.42]];
let H=null,base=0;const AB=()=>{if(!H){const n=new DataView(bin.buffer,bin.byteOffset).getUint32(0,true);H=JSON.parse(new TextDecoder().decode(bin.subarray(4,4+n)));base=4+n}return H};
const view=(o,n,C)=>new C(bin.slice(base+o,base+o+n*C.BYTES_PER_ELEMENT).buffer);
const raw=e=>{const p=view(e.p,e.v*4,Int16Array),n=view(e.n,e.v*4,Int8Array),u=view(e.u,e.v*2,Uint16Array),I=view(e.x,e.i,e.v>65535?Uint32Array:Uint16Array);const P=new Float32Array(e.v*3),N=new Float32Array(e.v*3),U=new Float32Array(e.v*2),M=new Float32Array(e.v);for(let i=0;i<e.v;i++){for(let k=0;k<3;k++){P[i*3+k]=p[i*4+k]/32767*2.4;N[i*3+k]=n[i*4+k]/127}U[i*2]=u[i*2]/65535;U[i*2+1]=u[i*2+1]/65535;M[i]=p[i*4+3]}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('aP',new T.BufferAttribute(M,1));g.setIndex(new T.BufferAttribute(I,1));return g};
// l: 0 yakın plan, 1 rakip, 2 uzak
const uvb=(g,u0,v0,u1,v1)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u0+(u1-u0)*u.getX(i),v0+(v1-v0)*u.getY(i));return g},uv1=g=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,1,0);return g};
// plaka dokusu: üstte tek satır (ön), altta iki satır (arka), arada 251 yazısı
export function plate124(t){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),w=512;x.fillStyle='#000';x.fillRect(0,0,w,w);const box=(y,h,b)=>{x.fillStyle='#f2f1ec';x.fillRect(0,y,w,h);x.fillStyle='#1d3f94';x.fillRect(0,y,b,h);x.strokeStyle='#111';x.lineWidth=7;x.strokeRect(4,y+4,w-8,h-8)},tx=(s,cx,cy,mw,px)=>{x.save();x.fillStyle='#111';x.font=`bold ${px}px Arial`;x.textAlign='center';x.textBaseline='middle';const k=Math.min(1,mw/x.measureText(s).width);x.translate(cx,cy);x.scale(k,1);x.fillText(s,0,0);x.restore()};
 box(0,116,44);tx(t,w/2+20,64,w-74,92);const p=t.indexOf(' '),n=p>0?p:Math.max(1,Math.min(3,t.length>>1)),a=t.slice(0,n).trim(),b=t.slice(n).trim();x.save();x.beginPath();x.rect(0,183,w,w);x.clip();box(183,329,62);if(b){x.save();x.fillStyle='#1d3f94';x.fillRect(4,340,62,165);x.fillStyle='#f2f1ec';x.fillRect(7,345,62,160);x.restore();tx(a,w/2+30,270,w-150,150);tx(b,w/2,424,w-50,160)}else tx(a,w/2+30,350,w-120,170);x.strokeStyle='#111';x.lineWidth=8;x.strokeRect(4,187,w-8,321);x.restore();
 x.save();x.fillStyle='#fff';x.font='italic 900 60px Arial';x.textBaseline='middle';x.textAlign='center';x.fillText('251',115,149);x.fillRect(20,174,190,4);x.restore();const T_=new T.CanvasTexture(c);T_.colorSpace=T.SRGBColorSpace;T_.anisotropy=8;return T_}
export function geo124(l,mod={},pol){const G=[raw(AB().lod[l])],add=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);const n=g.attributes.position.count;for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);g.setAttribute('aP',new T.BufferAttribute(new Float32Array(n).fill(m+64*opt),1));G.push(g)};let opt=0;
 const hi=l===0,SOFT=new Set([31,28,26]),rb=(w,h,d,m,x,y,z,r=.02,rx=0,ry=0)=>add(hi&&r>.011&&m!==32&&m!==30?new RoundedBoxGeometry(w,h,d,SOFT.has(m)?2:1,Math.min(r,w/2.1,h/2.1,d/2.1)):new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry),cy=(r,L,m,x,y,z,rx=0,rz=0,r2=r,o)=>add(new T.CylinderGeometry(r,r2,L,hi?12:6,1,!!o),m,x,y,z,rx,0,rz);
 const pipe=(p,r,m)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)),false,'catmullrom',.25),hi?22:8,r,hi?8:5),m);
 // plakalar: önde tamponun ortasında, arkada bagaj kapağındaki yuvasında
 const fz=mod.bump===2?-2.185:-2.272,fy=mod.bump===2?.40:.372;rb(.50,.128,.014,25,0,fy,fz,.01);add(uvb(new T.PlaneGeometry(.476,.108),0,1-116/512,1,1),16,0,fy,fz-.0085,0,Math.PI);
 // arka: iki satırlı plaka, bagaj kilidi, yazı, krom çerçeveli sarı ve kırmızı lambalar
 rb(.352,.232,.016,25,0,.712,2.142,.008);add(uvb(new T.PlaneGeometry(.336,.216),0,0,1,.643),16,0,.712,2.1515);add(uvb(new T.PlaneGeometry(.15,.044),0,.655,.45,.765),40,.325,.735,2.140,0,.06);if(l<2){cy(.017,.02,45,0,.868,2.135,Math.PI/2);cy(.007,.024,25,0,.868,2.136,Math.PI/2)}
 for(const s of[1,-1]){const X=s*.603,ry=s*.16;const at_=(g,m,x,y,z)=>{g.translate(x,y,z);g.rotateY(ry);add(g,m,X,.736,2.055)};
  at_(new T.BoxGeometry(.268,.222,.09),25,0,0,-.012);for(const y of[.106,-.106])at_(new T.BoxGeometry(.282,.013,.10),45,0,y,0);for(const x of[.136,-.136])at_(new T.BoxGeometry(.012,.222,.10),45,x,0,0);at_(new T.BoxGeometry(.262,.006,.088),45,0,.002,0);
  at_(new T.BoxGeometry(.256,.096,.03,l?1:8,1,1),35,0,.053,.036);at_(new T.BoxGeometry(.256,.096,.03,l?1:8,1,1),36,0,-.049,.036)}
 // tampon: tek krom kuşak, siyah ayaklar, altında geri vites lambası
 {const W=[[-.845,1.70],[-.872,1.95],[-.835,2.12],[-.70,2.205],[-.35,2.235],[0,2.243],[.35,2.235],[.70,2.205],[.835,2.12],[.872,1.95],[.845,1.70]],c=new T.CatmullRomCurve3(W.map(p=>new T.Vector3(p[0],0,p[1])),false,'catmullrom',.4),n=l===0?40:l===1?18:10,sec=[[-.022,-.056],[.004,-.050],[.018,-.026],[.022,0],[.018,.026],[.004,.050],[-.022,.056]],P=[],I=[],N_=sec.length;for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n),nx=-t.z,nz=t.x;for(const[d,y]of sec)P.push(p.x+(nx*d),.405+y,p.z+(nz*d))}for(let i=0;i<n;i++)for(let j=0;j<N_-1;j++){const a=i*N_+j;I.push(a,a+N_,a+1,a+N_,a+N_+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getZ((n>>1)*N_+3)<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.setIndex(I);g.computeVertexNormals()}add(g,37);
  for(const s of[1,-1])rb(.062,.165,.05,38,s*.50,.395,2.245,.02);rb(.165,.034,.045,37,0,.470,2.225,.01);if(l<2)rb(1.2,.05,.16,38,0,.395,2.13)}
 rb(.150,.062,.05,45,0,.292,2.165,.01);add(new T.BoxGeometry(.132,.046,.012),39,0,.292,2.192);if(l<2)rb(.02,.07,.02,25,0,.345,2.15);
 rb(1.44,.16,.04,28,0,.325,2.03);
 // alt aksam: tava, akslar, diferansiyel, şaft, amortisörler, karter, depo
 if(l<2){rb(1.46,.05,3.5,32,0,.262,.05);rb(.34,.10,.62,32,0,.205,-1.32,.04);rb(.62,.12,.42,32,-.32,.255,1.66,.05);
  cy(.032,1.36,32,0,.30,1.24,0,Math.PI/2);add(new T.SphereGeometry(.105,hi?16:8,hi?12:6),32,0,.30,1.24);cy(.028,2.0,32,0,.262,.24,Math.PI/2);cy(.030,1.30,32,0,.245,-1.24,0,Math.PI/2);
  for(const s of[1,-1]){rb(.05,.022,.95,32,s*.50,.235,1.24,.008);cy(.026,.30,32,s*.56,.34,1.33,.25);cy(.045,.20,32,s*.55,.34,-1.24);rb(.42,.028,.10,32,s*.40,.215,-1.20,.01);rb(.06,.09,1.7,32,s*.70,.225,0,.02);rb(.24,.19,.012,25,s*.735,.235,1.60,.004)}}
 // egzoz
 const ex=mod.exh||0;if(l<2){pipe([[-.12,.20,-1.0],[.10,.195,-.6],[.16,.19,.1],[.18,.20,.75]],.024,33);
  if(ex===2){for(const s of[1,-1]){pipe([[s*.30,.21,-1.0],[s*.60,.20,-.85],[s*.86,.225,-.66],[s*.885,.225,.1],[s*.885,.225,.70],[s*.93,.225,.86]],.036,34)}}
  else{pipe([[.18,.20,.7],[.22,.20,1.0],[.40,.20,1.24],[.44,.215,1.5]],.022,33);add(new T.CapsuleGeometry(.075,.36,4,hi?16:8).rotateX(Math.PI/2),33,.44,.22,1.72);if(ex===1){for(const x of[.40,.50])pipe([[.44,.22,1.84],[x,.225,1.98],[x,.235,2.21]],.030,46);rb(.16,.012,.05,46,.45,.262,2.12)}else pipe([[.44,.22,1.85],[.45,.225,2.02],[.45,.235,2.20]],.024,46);rb(.012,.10,.03,25,.45,.30,2.08)}}
 // iç mekân
 if(l<2){rb(1.50,.03,2.5,30,0,.345,.25,.01);rb(1.50,.55,.04,30,0,.62,-.86,.01);rb(1.42,.17,.26,30,0,.83,-.66,.05);rb(.40,.07,.10,30,-.35,.93,-.60,.03);rb(1.18,.03,.52,30,0,.90,1.27,.01);rb(1.3,.6,.04,30,0,.62,1.40,.01);
  for(const s of[1,-1]){rb(.50,.16,.52,31,s*.36,.52,.12,.06);rb(.48,.50,.13,31,s*.36,.80,.42,.055,.22);rb(.26,.14,.09,31,s*.36,1.09,.49,.04,.12)}
  rb(1.22,.16,.50,31,0,.50,1.02,.06);rb(1.20,.44,.14,31,0,.76,1.28,.055,.25);
  opt=7;add(uv1(new T.TorusGeometry(.19,.013,hi?10:6,hi?36:18)),25,-.36,.90,-.40,-.42);for(const a of[0,Math.PI])add(uv1(new T.BoxGeometry(.17,.022,.010).translate(.09,0,0)),34,-.36,.90,-.40,-.42,0,a);opt=0;
  // sürücü: elleri direksiyonu izler (uv.x = ağırlık)
  if(!mod.nod){const X=-.36,S=new T.SphereGeometry(1,hi?18:9,hi?14:7),ball=(sx,sy,sz,m,x,y,z,rx=0)=>add(S.clone().scale(sx,sy,sz),m,x,y,z,rx),limb=(a,b,r0,r1,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length(),g=new T.CylinderGeometry(r1,r0,L,hi?12:6,1,true);g.translate(0,L/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...a);return add(g,m)};
   ball(.185,.25,.125,42,X,.83,.285,-.2);ball(.215,.085,.10,42,X,1.005,.325);limb([X,1.02,.315],[X,1.12,.285],.052,.048,41);ball(.076,.108,.094,41,X,1.175,.262);ball(.084,.086,.098,43,X,1.212,.285);if(hi){ball(.013,.017,.020,41,X,1.165,.168);for(const s of[1,-1]){ball(.014,.026,.018,41,X+s*.076,1.17,.272);ball(.011,.007,.006,43,X+s*.03,1.187,.176)}}
   for(const s of[1,-1]){limb([X+s*.10,.66,.20],[X+s*.13,.68,-.22],.085,.062,44);limb([X+s*.13,.68,-.22],[X+s*.10,.42,-.62],.060,.045,44);const sh=[X+s*.20,1.00,.31],el=[X+s*.265,.815,.05],hx=s*.180,hy=.055,ha=[X+hx,.90+hy*.913-.004*.408,-.40-hy*.408+.004*.913];ball(.062,.062,.062,42,...sh);limb(sh,el,.056,.046,42);ball(.046,.046,.046,42,...el);opt=7;
    {const A=new T.Vector3(...el),B=new T.Vector3(...ha),d=B.clone().sub(A),L=d.length(),g=new T.CylinderGeometry(.030,.045,L*.88,hi?12:6,1,true);g.translate(0,L*.44,0);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getY(i)/L,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...el);add(g,42)}
    add(uv1(S.clone().scale(.030,.044,.036)),41,ha[0],ha[1],ha[2],-.42);if(hi)add(uv1(S.clone().scale(.011,.011,.028)),41,ha[0]-s*.024,ha[1]+.022,ha[2]-.004,-.42);opt=0}}
  cy(.035,.03,8,-.36,.90,-.39,Math.PI/2-.42);cy(.018,.34,25,-.36,.83,-.54,Math.PI/2-.42);cy(.012,.26,25,0,.55,-.12,.2);add(new T.SphereGeometry(.028,10,8),25,0,.69,-.10);rb(.22,.055,.02,25,0,1.245,-.40,.01);
  for(const s of[1,-1]){rb(.02,.024,.14,34,s*.838,.755,.40,.008);const g=new T.BoxGeometry(.012,.262,.016);g.rotateZ(s*.19);add(g,34,s*.683,1.062,-.36)}}
 // modifiye parçaları
 const rk=()=>{for(const s of[1,-1]){rb(.03,.03,1.15,34,s*.50,1.475,.30,.01);for(const z of[-.15,.75])rb(.03,.10,.04,25,s*.52,1.43,z,.008)}for(let i=0;i<6;i++)cy(.011,1.0,34,0,1.475,-.22+i*.21,0,Math.PI/2)};const parts=(sp,k,hd,rf)=>{
 if(sp===1)rb(1.36,.035,.17,26,0,.957,2.0,.015,-.22);
 if(sp>1){const big=sp===3,y=big?1.24:1.10,ws=new T.Shape();ws.moveTo(-.15,0);ws.quadraticCurveTo(-.05,.04,.15,.032);ws.lineTo(.15,.018);ws.quadraticCurveTo(-.05,.004,-.15,0);const W=big?1.62:1.46,g=new T.ExtrudeGeometry(ws,{depth:W,bevelEnabled:false,curveSegments:hi?8:3});if(big)g.scale(1.3,1.2,1);g.rotateY(-Math.PI/2);g.translate(W/2,0,0);add(g,26,0,y,1.98);for(const s of[1,-1]){rb(.016,big?.2:.13,big?.42:.32,26,s*W/2,y+.01,1.99,.005);add(new T.BoxGeometry(.022,y-.9,.11),25,s*.46,(y+.92)/2,1.96,-.12)}}
 if(k){rb(1.42,.05,.34,25,0,.21,-2.06,.015);rb(1.36,.05,.30,25,0,.235,2.02,.015,-.2);for(const s of[1,-1]){rb(.09,.11,1.72,25,s*.80,.215,0,.02);if(k>1)for(const z of[1.24,-1.24])add(new T.TorusGeometry(.355,.045,hi?8:4,hi?24:10,Math.PI),28,s*.835,.30,z,0,Math.PI/2)}}
 if(hd===1){rb(.52,.10,.66,28,0,.915,-1.42,.045,-.03);rb(.44,.055,.03,25,0,.925,-1.75,.012)}
 if(rf===2)rk()};
 // rakiplerde bütün parçalar aynı modelde durur, kapalı olanlar çizimde yok edilir
 if(mod.all){[[1,0,0,0],[2,0,0,0],[3,0,0,0],[0,0,1,0],[0,0,0,2],[0,2,0,0]].forEach((a,i)=>{opt=i+1;parts(...a)});opt=0}else parts(mod.sp||0,mod.kit||0,mod.hood||0,mod.roof||0);
 if(pol){rb(1.0,.09,.24,27,0,1.475,.38,.03);rb(.9,.05,.18,25,0,1.42,.38)}
 return mergeGeometries(G)}
// şeffaf camlar: gövdenin cam bölgesindeki üçgenler
export function glassGeo(g){const P=g.attributes.position.array,A=g.attributes.aP.array,U=g.attributes.uv.array,I=g.index.array,o=[];for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2];if(A[a]===0&&U[a*2+1]>.58&&U[a*2+1]<.79&&U[b*2+1]>.58&&U[c*2+1]>.58&&Math.max(P[a*3+1],P[b*3+1],P[c*3+1])>.9)o.push(a,b,c)}const q=new T.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(o);return q}
// tekerlek, oyundaki ortak tekerlek ölçüsünde (yarıçap .35)
export function wheel124(hi){const g=raw(AB().wheel[hi?0:1]),n=g.attributes.position.count,c=new Float32Array(n*3),m=new Float32Array(n*2),a=g.attributes.aP.array;for(let i=0;i<n;i++){const p=PAL[a[i]];c.set(p.slice(0,3),i*3);m.set([p[3],p[4]],i*2)}g.scale(1,.35/.3,.35/.3);g.deleteAttribute('uv');g.deleteAttribute('aP');g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('aM',new T.BufferAttribute(m,2));return g}
let TX=null;const tex=(src,srgb)=>{const t=new T.Texture(new Image);t.image.src=src;if(srgb)t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=8;return t};
// gölge için sade gövde: tekerlekler dahil tek parça
export function shadow124(){const g=raw(AB().lod[2]),G=[g];for(const k in g.attributes)if(k!=='position'&&k!=='normal')g.deleteAttribute(k);for(const[x,z]of[[-.735,-1.24],[.735,-1.24],[-.735,1.24],[.735,1.24]]){const w=new T.CylinderGeometry(.30,.30,.2,12);w.deleteAttribute('uv');w.rotateZ(Math.PI/2).translate(x,.30,z);G.push(w)}return mergeGeometries(G)}
export const texReady=async()=>{if(!TX){TX=[tex(texB,1),tex(texM)];TX.p=Promise.all(TX.map(t=>t.image.decode().then(()=>{t.needsUpdate=true})))}await TX.p};
// cam sınırları ölçüyle hesaplanır: ince ön direk, B direği, yuvarlatılmış köşeler (.5 = camın kenarı, altı fitil)
const PILL=`float rr(float a,float b){return a<.06&&b<.06?.06-length(vec2(.06-a,.06-b)):min(a,b);}
float gls(vec3 p){float z=-p.z,x=abs(p.x),y=p.y,w=.835-1.5*(y-.94);
 float f=z>.2?min(rr(.584+.10*(y-.96)-x,min(1.312-y,(z-.40))),y-.935):-1.;
 float r=z<-.8?min(rr(.522+.12*(y-.98)-x,min(1.312-y,-1.10-z)),y-.985):-1.;
 float d=x>.56?min(rr((w-.10-z)*.56,1.284-y),min(rr((z+1.162-.93*(y-.94))*.73,1.284-y),y-.947)):-1.;d=min(d,abs(z+.569)-.044);
 return .5+max(max(f,r),d)/.05;}`;
// solid: cam delikli gövde (yakın), glass: yalnız cam
export function mat124(plate,lite,pol,see,glass,ud){const m=lite||glass?new T.MeshStandardMaterial({envMapIntensity:glass?1.2:1.2,side:see?2:0,transparent:!!glass,depthWrite:!glass}):new T.MeshPhysicalMaterial({clearcoat:.5,clearcoatRoughness:.18,envMapIntensity:1.2,side:see?2:0});m.metalness=0;m.roughness=.5;
 const u=m.userData=ud||{q124:1,mo:{value:new T.Vector4(0,0,0,0)},hl:{value:new T.Color(1,.93,.8)},fps:{value:0},plate:{value:plate},gl:{value:new T.Color(.012,.012,.012)},gt:{value:0},gm:{value:0},pe:{value:new T.Vector4(0,0,0,0)},ru:{value:1}};const C=PAL.map(p=>new T.Vector4(p[0],p[1],p[2],0)),R=PAL.map(p=>new T.Vector2(p[3],p[4]));const d=new T.Color(COLOR);
 m.onBeforeCompile=s=>{fogHook(s);Object.assign(s.uniforms,{uFps:u.fps,uPl:u.plate,uGl:u.gl,uGt:u.gt,uGm:u.gm,uPe:u.pe,uRu:u.ru,uT:S.time,nt:S.nt,uTx:{value:TX[0]},uTm:{value:TX[1]},uC:{value:C},uR:{value:R},uDf:{value:d},uMo:u.mo,uHl:u.hl});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute float aP;attribute vec4 aL,aD,aX;uniform vec4 uC[${PAL.length}];uniform vec2 uR[${PAL.length}];varying vec3 vP,vK;varying vec2 vQ,vR,vRl;varying vec4 vL,vD2,vX,vMo;varying float vPt;float wst;float dn(vec3 p){return sin(p.x*7.+p.y*3.)*sin(p.y*9.+p.z*2.)*.5+sin(p.z*6.-p.x*4.)*.5;}`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
vP=position;vQ=uv;vL=aL;{float b=floor(aL.w*.5+.5);wst=(aL.w-b*2.)/.9;vL.w=b;}vD2=aD;vX=aX;{int a=int(aP+.5),i=a%64,op=a/64,w=int(aX.w+.5);vPt=float(i);vK=uC[i].rgb;vR=uR[i];int hd=(w>>3)&3,rf=(w>>7)&3,sp=(w>>9)&3,kt=(w>>11)&1;vRl=vec2(float(w&1),float((w>>12)&3));vMo=vec4(float(hd),float((w>>5)&3),float((w>>1)&3),float(rf));if(op==7){float a=wst*1.75*uv.x,cs=cos(a),sn=sin(a);vec3 C=vec3(-.36,.90,-.40),n=vec3(0.,.4078,.9131),q=position-C;transformed=C+q*cs+cross(n,q)*sn+n*dot(n,q)*(1.-cs);}else if(op>0&&!((op<4&&sp==op)||(op==4&&hd==1)||(op==5&&rf==2)||(op==6&&kt==1)))transformed=vec3(0.,.4,0.);else {float zf=smoothstep(-.6,-2.1,position.z)*aD.x,zr=smoothstep(.6,2.1,position.z)*aD.y,xs=smoothstep(.45,.85,abs(position.x))*aD.z;float d=max(zf,max(zr,xs));float q=dn(position);transformed-=vec3(sign(position.x)*.07*xs,.05*zf*q+.03*zr*q,0.)*(.6+.6*q);transformed.z+=(.20*zf*(.7+.4*q)-.16*zr*(.7+.4*q))*smoothstep(.1,.5,position.y);if(aP<.5)transformed+=normal*d*q*.03;}}`);
  let f=s.fragmentShader;f=f.replace('#include <common>',`#include <common>
varying vec3 vP,vK;varying vec2 vQ,vR,vRl;varying vec4 vL,vD2,vX,vMo;varying float vPt;uniform float uFps,uT,uGm,uGt,uRu;uniform vec4 uPe;uniform vec3 uGl,uDf,uHl;uniform vec4 uMo;uniform sampler2D uPl,nt,uTx,uTm;float mR=.5,mM=0.,mC=0.;vec3 mE=vec3(0.);float bx(float v,float a,float b){return step(a,v)*step(v,b);}
${PILL}`)
  .replace('#include <color_fragment>',`float pt=floor(vPt+.5),ax=abs(vP.x);vec3 pc=vec3(1.);
#ifdef USE_INSTANCING_COLOR
pc=vColor.rgb;
#elif defined(USE_COLOR)
pc=vColor.rgb;
#endif
${glass?`if(vQ.y>.79||vQ.y<.58||uFps>.5)discard;float gg=gls(vP);if(gg<.5)discard;
 {float nv=abs(dot(normalize(vNormal),normalize(vViewPosition)));vec3 gc=mix(vec3(.012,.018,.020),uGl,uGt);diffuseColor=vec4(gc,mix(mix(.26,.72,uGt),.93,pow(1.-nv,3.)));mR=.06;mM=uGt*uGm;float di=clamp(vD2.w*.7*texture2D(nt,vP.zy*.7+vP.x).r,0.,.6);diffuseColor=mix(diffuseColor,vec4(.10,.085,.07,.8),di);}`:`
float dec=0.;vec4 mo=floor(uMo+vMo+.5);float rw=floor(vRl.x+.5);vec3 hl=vRl.y<.5?uHl:vRl.y<1.5?vec3(1.,.68,.10):vec3(.80,.92,1.25);
bool rub=pt<.5&&vQ.y>.951&&bx(vQ.x,.390,.468)>.5&&abs(vP.z)>2.07&&vP.y<.505&&vP.y>.335;bool bmp=rub||vP.y<.565&&(pt==1.||pt==7.||pt==16.||pt==6.);
bool nb=pt==37.||pt==38.;if(nb&&(vX.y>.5||mo.y>1.5))discard;
if(vP.z>1.55&&pt<34.5&&pt!=28.&&pt!=16.&&pt!=26.){if(bmp&&pt!=16.&&vP.z>1.62)discard;if(bx(ax,.44,.79)*bx(vP.y,.60,.875)*step(1.92,vP.z)>.5&&(pt>8.5&&pt<15.5||pt==1.||pt==7.))discard;if((pt==1.||pt==34.)&&vP.y>.565&&vP.z>2.&&ax<.45)discard;if(pt==17.)discard;}
if(vX.x>.5&&vP.z<-2.02&&bmp)discard;
if(uFps>.5&&vP.z>-1.02&&vP.z<1.72&&(vP.y>.5||pt==30.||pt==31.)&&ax<.86)discard;
if(mo.y>1.5&&vP.y<.58&&(rub||pt==1.||pt==7.)&&abs(vP.z)>1.75)discard;
if(pt<.5){
 if(vP.z>2.1312&&ax<.31&&vP.y>.44&&vP.y<.70)discard;
 if(vP.z>1.92&&bx(ax,.462,.747)*bx(vP.y,.626,.846)>.5)discard;
 vec2 dq=vQ;if(vQ.y<.58&&ax>.6){if(bx(vP.z,-.722,-.590)>.5)dq.x+=.026;else if(bx(vP.z,.53,.569)>.5)dq.x-=.009;}vec3 t=textureGrad(uTx,dq,dFdx(vQ),dFdy(vQ)).rgb,k=textureGrad(uTm,dq,dFdx(vQ),dFdy(vQ)).rgb;bool gh_=vQ.y>.58&&vQ.y<.79&&vP.y>.9;float ru=max(uRu,rw),cl=1.-ru;
 ${see?'bool dk=(vQ.y<.58||(ax<.06&&vP.y<.96&&vQ.y<.62))&&vP.y>.80&&vP.z>-.86&&vP.z<1.46;if(dk&&ax<.70&&vP.z>-.74&&vP.z<1.42)discard;':''}
 if(ax<.05&&abs(vP.z)>2.&&vP.y<.6||vP.z>1.98&&vP.y>.44&&vP.y<.868&&ax<.80){t=uDf;k=vec3(1.,0.,0.);}if(cl>.01&&!gh_){float lu=dot(t,vec3(.333)),ln=smoothstep(.020,.045,lu);t=mix(t,uDf*(.97+.06*texture2D(nt,vQ*3.).r),ln*cl);k.r=max(k.r,ln*cl);}vec3 tint=pc/uDf;${see?'if(dk&&ax<.705){t=vec3(.012);k=vec3(0.);}':''}bool gh=vQ.y>.58&&vQ.y<.79&&vP.y>.9;float gg=gh?gls(vP):0.;if(gh&&k.b>.02){t=uDf;k.r=1.;k.g=0.;}
 ${pol?'vec3 pw=vec3(.80);float bs=bx(vP.y,.50,.62)*step(.6,ax)*bx(vP.z,-1.9,1.9);pw=mix(pw,vec3(.02,.07,.42),bs);t=mix(t,pw,max(k.r,k.g));':'t=mix(t,t*tint,mix(k.r,max(k.r,k.g),cl));'}
 ${see?'if(gg>.5)discard;':''}
 float pa=mix(k.r,max(k.r,k.g),cl);t=mix(t,uPe.rgb,uPe.a*pa*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.3));
 float rs=k.g*ru;mR=mix(mix(.6,roughness,pa),.92,rs);mM=metalness*pa;mC=pa*(1.-rs);
 {float top=step(.80,vP.y)*step(.35,abs(normalize(cross(dFdx(vP),dFdy(vP))).y));
 if(mo.z>.5&&mo.z<2.5&&top*bx(ax,.075,.235)>.5){t=mo.z<1.5?vec3(.82):vec3(.012);}
 if(mo.z>2.5&&bx(vP.y,.30,.42)*step(.6,ax)*bx(vP.z,-1.95,1.9)>.5)t=vec3(.015);
 if(mo.w>.5&&mo.w<1.5&&gh&&top>.5&&vP.y>1.24){t=vec3(.018)*(.8+.4*texture2D(nt,vP.xz*6.).g);mR=.7;mC=0.;}
 float hz=bx(vP.z,-2.06,-1.02)*step(ax,.62)*step(.78,vP.y);if(mo.x>1.5&&hz>.5){if(mo.x<2.5){vec2 w=floor(vP.xz*70.);t=vec3(.012+.022*mod(w.x+w.y,2.));mR=.28;mC=1.;}else if(bx(vP.z,-1.72,-1.22)*bx(ax,.12,.42)*step(.5,fract(vP.z*14.))>.5){t=vec3(.006);mR=.8;mC=0.;}}}
 // kapı boşlukları, B direği ve cam fitilleri
 if(ax>.6&&!gh&&vP.y>.27){float w=fwidth(vP.z)*.7+.0032;float ln=(1.-smoothstep(w*.6,w,abs(vP.z+.722)))+(1.-smoothstep(w*.6,w,abs(vP.z-.569)));ln=max(ln,(1.-smoothstep(w*.6,w,abs(vP.y-.285)))*bx(vP.z,-.722,.569));t*=1.-.93*min(ln,1.);mC*=1.-min(ln,1.);}
 
 ${see?'if(gh){float e=fwidth(gg)*.75,q=smoothstep(.16-e,.16+e,gg);t=mix(t,vec3(.010),q);mR=mix(mR,.6,q);mC*=1.-q;}':'if(gh&&gg>.16){float q=step(.5,gg);t=mix(vec3(.010),mix(vec3(.016,.022,.026),uGl,uGt),q);mR=mix(.6,.04,q);mM=uGt*uGm*q;mC=0.;}'}
 if(vX.z>.5&&bx(vP.z,-2.05,-1.0)*step(ax,.66)*step(.78,vP.y)>.5){t=vec3(.02+.03*step(.5,fract(vP.z*9.)));mR=.7;mM=.3;mC=0.;}
 {float dm=max(max(smoothstep(-.6,-2.,vP.z)*vD2.x,smoothstep(.6,2.,vP.z)*vD2.y),smoothstep(.5,.8,ax)*vD2.z);if(dm>.02){vec3 sc=texture2D(nt,vP.zy*vec2(.35,1.3)+vP.x).rgb;float q=smoothstep(.78-.42*dm,.84-.42*dm,sc.g+.2*(sc.b-.5));t=mix(t,vec3(.06),q*.85);mC*=1.-q;}}
 {float di=clamp((.12+.88*vD2.w)*(1.-smoothstep(.15,.6+vD2.w*.9,vP.y))*(texture2D(nt,vP.zy*.5).r+vD2.w*.45)+vD2.w*.42*smoothstep(.35,.7,texture2D(nt,vP.zx*.33+vP.y).g),0.,.92);t=mix(t,vec3(.10,.085,.07),di);mR=mix(mR,.85,di);mC*=1.-di;mM*=1.-di;}
 ${see?'if(!gl_FrontFacing){t=vP.y>.93?vec3(.30,.28,.24):vec3(.05,.035,.026);mR=.9;mM=0.;mC=0.;}':''}
 diffuseColor.rgb=t;
}else{diffuseColor.rgb=vK;mM=vR.x;mR=vR.y;
 if(pt==16.){diffuseColor.rgb=texture2D(uPl,vQ).rgb*.8;}
 else if(pt==2.)mE=hl*1.1*vL.y;
 else if(pt==3.)mE=hl*(.15+6.5*vL.y*vL.y);
 else if(pt==5.)mE=hl*1.5*vL.y;
 else if(pt==12.)mE=vec3(1.,.02,.012)*(.05+.35*vL.y+2.6*vL.x);
 else if(pt==13.||pt==15.)mE=vec3(1.,.12,.06)*(.1+.8*vL.y+6.*vL.x);
 else if(pt==6.||pt==10.||pt==11.||pt==14.)mE=vec3(1.,.36,.02)*(abs(vL.w)>.5&&vL.w*vP.x>0.?6.*step(.5,fract(uT*1.45)):.05);
 else if(pt==35.||pt==36.||pt==39.){float r=.82+.30*abs(sin(vP.x*190.))+.10*sin(vP.y*420.);diffuseColor.rgb*=r;float hot=exp(-dot(vec2(ax-.603,(vP.y-(pt==35.?.789:.687))*1.5)*13.,vec2(ax-.603,(vP.y-(pt==35.?.789:.687))*1.5)*13.));
  if(pt==35.)mE=vec3(1.,.30,.012)*(abs(vL.w)>.5&&vL.w*vP.x>0.?(1.6+6.*hot)*step(.5,fract(uT*1.45)):.03)*r;else if(pt==36.)mE=vec3(1.,.018,.012)*(.03+(.30+.5*hot)*vL.y+(1.5+4.5*hot)*max(0.,vL.x-.1))*r;else mE=vec3(1.,.96,.88)*(${pol?'0.':'vL.z*5.'}+.02)*r;}
 else if(pt==37.){if(mo.y>.5&&mo.y<1.5){diffuseColor.rgb=vec3(.014);mM=0.;mR=.45;}float di=vD2.w*.5*texture2D(nt,vP.zy*.8+vP.x).r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.085,.07),di);mR=mix(mR,.7,di);mM*=1.-di;}
 else if(pt==40.){if(texture2D(uPl,vQ).r<.4)discard;}
 else if(pt==27.){float ph=step(.5,fract(uT*2.6)),fl=step(.4,fract(uT*10.));mE=(vP.x<0.?vec3(1.,.02,.02)*ph:vec3(.02,.12,1.)*(1.-ph))*fl*9.*vL.z+(vP.x<0.?vec3(.25,0.,0.):vec3(0.,.02,.3))*.3;}
 else if(pt==28.){diffuseColor.rgb=pc;mR=roughness;mM=metalness;mC=1.;}
 if((pt==1.||pt==6.)&&mo.y>.5&&bmp&&pt==1.){diffuseColor.rgb=vec3(.014);mM=0.;mR=.45;}
 if(pt==1.){float di=vD2.w*.55*texture2D(nt,vP.zy*.8+vP.x).r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.085,.07),di);mR=mix(mR,.7,di);mM*=1.-di;}
}`}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=mM;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mE;');
  if(!lite&&!glass)f=f.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=mC*(1.-.62*max(uRu,vRl.x));');s.fragmentShader=f};
 m.customProgramCacheKey=()=>'q124'+(lite?1:0)+(pol?1:0)+(see?1:0)+(glass?1:0);return m}
