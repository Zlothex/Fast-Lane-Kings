// Kit arabalar: MY ve JJ. Veriler tools/body.py, tools/jj.py, tools/my.py ve tools/packkit.mjs ile üretilir, meshopt ile sıkıştırılır.
// MY'nin gövdesi: "vw_beetle_1969", Matej Ondra, CC BY 4.0 (sadeleştirildi, tampon/amblem/lambalar değiştirildi). JJ özgün modeldir.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {MeshoptDecoder as MD} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {S,fogHook} from './sky.js';
import bin from './kits.bin';
const nz=(a,k=1)=>{const l=Math.hypot(...a)*k;return a.map(v=>v/l)};
export const KIT={
 // c: direksiyon merkezi, a: ekseni, R: tutuş yarıçapı, sx/sy/sz: sürücü konumu, eye/look: kokpit kamerası, mir: iç ayna, gz: gösterge
 my:{c:[-.2756,.9000,-.4415],a:nz([0,.3733,.9277]),R:.166,Ry:.166,sx:-.285,sy:.0,sz:-.03,eye:[-.285,1.232,.045],look:[-.20,1.085,-1.3],wr:.335,wx:.622,wz:1.18,wn:.3347,txt:'MY',ty:.60,plF:[0,.425,-1.945,.40,.092],plR:[0,.505,1.925,.25,.160],ex:[[-.22,.24,2.0],[.22,.24,2.0]],mir:[-.004,1.318,-.322,.165,.058],gz:[-.2705,.952,-.511,.080,-.10,1],dash:'my',hood:.98},
 jj:{c:[-.37,.79,-.335],a:nz([0,.375,.927]),R:.180,Ry:.180,sx:-.37,sy:-.075,sz:.02,eye:[-.37,1.118,.115],look:[-.26,.975,-1.2],wr:.322,wx:.755,wz:1.21,wn:.35,txt:'JJ',ty:.84,plF:[0,.425,-2.052,.46,.106],plR:[0,.655,1.928,.46,.106],ex:[[.36,.262,2.02],[.455,.262,2.02]],mir:[0,1.205,-.2235,.205,.050],gz:[-.37,.838,-.482,.176,-.12,0],dash:'jj',hood:.80}};
export const isKit=k=>k in KIT;
let H=null,D={};
export const kitReady=async()=>{if(H)return;await MD.ready;const n=new DataView(bin.buffer,bin.byteOffset).getUint32(0,true);const h=JSON.parse(new TextDecoder().decode(bin.subarray(4,4+n))),b0=4+n,sl=r=>bin.subarray(b0+r[0],b0+r[0]+r[1]);
 for(const k in h)D[k]=h[k].map(e=>{const p=new Uint8Array(e.v*8),q=new Uint8Array(e.v*4),x=new Uint8Array(e.i*4);MD.decodeVertexBuffer(p,e.v,8,sl(e.p));MD.decodeVertexBuffer(q,e.v,4,sl(e.n));MD.decodeIndexBuffer(x,e.i,4,sl(e.x));const P=new Int16Array(p.buffer),N=new Int8Array(q.buffer);const o={p:new Float32Array(e.v*3),n:new Float32Array(e.v*3),a:new Float32Array(e.v),c:new Float32Array(e.v),i:new Uint32Array(x.buffer)};for(let i=0;i<e.v;i++){for(let j=0;j<3;j++){o.p[i*3+j]=P[i*4+j]/32767*e.s;o.n[i*3+j]=N[i*4+j]/127}o.c[i]=P[i*4+3];o.a[i]=q[i*4+3]/255}return o});H=h};
// uv.x: ortam kapanması, uv.y: direksiyon ağırlığı (plakada gerçek uv)
const geo=(o,w=0)=>{const g=new T.BufferGeometry(),n=o.c.length,u=new Float32Array(n*2);for(let i=0;i<n;i++){u[i*2]=o.a[i];u[i*2+1]=w}g.setAttribute('position',new T.BufferAttribute(o.p.slice(),3));g.setAttribute('normal',new T.BufferAttribute(o.n.slice(),3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('aP',new T.BufferAttribute(o.c.slice(),1));g.setIndex(new T.BufferAttribute(o.i.slice(),1));return g};
const flipX=g=>{g.scale(-1,1,1);const i=g.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}return g};
const paintCode=(g,f)=>{const a=g.attributes.aP.array;for(let i=0;i<a.length;i++)a[i]=f(a[i]);return g};
const SKIN=c=>{const r=c>>4,b=c&15;return b===1?47:b===2?42:b===3?43:b===4?48:r?48+r:41};
const HANDM={v:null};
// el: sağ (s=1) ya da sol, halkaya t açısında oturur. dönüş: direksiyon düzleminde (z = eksen)
export const handGeo=(s,hi)=>{const g=geo(D.hand[hi?0:1],1);paintCode(g,SKIN);if(s<0)flipX(g);return g};
export const WRIST=[.0545,-.079,.0635];
const M4=(c,a)=>{const z=new T.Vector3(...a),x=new T.Vector3(1,0,0),y=z.clone().cross(x);return new T.Matrix4().makeBasis(x,y,z).setPosition(...c)};
const limb=(a,b,r0,r1,n,w0=0,w1=0)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length(),g=new T.CylinderGeometry(r1,r0,L,n,3,true);g.translate(0,L/2,0);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const t=p.getY(i)/L,k=1+.05*Math.sin(t*19+a[0]*9);p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k);u.setXY(i,.8,w0+(w1-w0)*t)}g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...a);return g};
// sürücü: gövde, kollar, eller. q: {c,a,R,Ry,sx,sy,sz}; sonuç [[geometri, dönüyor mu]] ; aP malzeme kodlarını taşır
export function driverGeo(q,hi,legs=true){const O=[],n=hi?14:7,put=(g,m,o)=>{if(m!==undefined)g.setAttribute('aP',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(m),1));O.push([g,o])};
 const b=geo(D.drv[hi?0:1]);paintCode(b,SKIN);b.translate(q.sx,q.sy,q.sz);put(b,undefined,8);const X=q.sx,y=q.sy,z=q.sz,F=M4(q.c,q.a);
 for(const s of[1,-1]){if(legs){put(limb([X+s*.10,.66+y,.20+z],[X+s*.13,.68+y,-.22+z],.085,.062,n),44,8);put(limb([X+s*.13,.68+y,-.22+z],[X+s*.10,.42+y,-.60+z],.060,.045,n),44,8)}
  const t=.30,g=handGeo(s,hi);g.applyMatrix4(new T.Matrix4().makeRotationZ(s*t));g.translate(s*Math.cos(t)*q.R,Math.sin(t)*q.Ry,0);const w=new T.Vector3(s*WRIST[0],WRIST[1],WRIST[2]).applyMatrix4(new T.Matrix4().makeRotationZ(s*t)).add(new T.Vector3(s*Math.cos(t)*q.R,Math.sin(t)*q.Ry,0)).applyMatrix4(F);g.applyMatrix4(F);put(g,undefined,7);
  const sh=[X+s*.195,.985+y,.31+z],wa=w.toArray(),el=[(sh[0]+wa[0])/2+s*.085,Math.min(sh[1],wa[1])-.07,(sh[2]+wa[2])/2+.05];put(limb(sh,el,.060,.047,n),42,8);const j=new T.SphereGeometry(.0475,n,Math.max(5,n>>1));j.translate(...el);{const u=j.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.8,0)}put(j,42,8);put(limb(el,wa,.047,.0315,n,0,1),42,7)}
 return O}
// malzemeler: renk (doğrusal), metal, pürüz. MY ve JJ ayrı
const BASE=[[1,1,1,0,.4],[.80,.82,.85,1,.14],[.014,.014,.015,0,.45],[.010,.010,.011,0,.8],[.012,.016,.018,0,.05],[.46,.48,.50,.9,.22],[.8,.85,.88,0,.05],[.80,.22,.012,0,.14],[.38,.006,.008,0,.12],[.62,.64,.66,0,.12],[.058,.055,.053,0,.72],[.17,.075,.035,0,.5],[.9,.9,.86,0,.1],0,0,0,[1,1,1,0,.5],0,0,[.60,.62,.65,.95,.32],[.05,.048,.045,0,.95],0,0,0,0,/*25*/[.012,.012,.012,0,.6],[.004,.004,.005,0,.06],0,/*28*/[1,1,1,0,.4],0,0,0,/*32*/[.035,.034,.033,.4,.7],0,/*34*/[.62,.64,.66,1,.3],/*35 far çanağı*/[.6,.62,.64,1,.18],0,0,0,0,/*40 yazı*/[.80,.82,.85,1,.2],/*41 ten*/[.50,.27,.17,0,.55],/*42*/[.045,.075,.13,0,.85],/*43*/[.018,.012,.009,0,.7],/*44*/[.05,.055,.07,0,.9],0,/*46*/[.2,.2,.21,.9,.42],/*47 tırnak*/[.60,.36,.27,0,.3],/*48 göz*/[.05,.03,.02,0,.12],/*49-51 pembe ten*/[.52,.255,.165,0,.55],[.53,.24,.16,0,.55],[.54,.225,.155,0,.55]];
export const SKINP=BASE;
const PALS={my:{10:[.050,.043,.036,0,.9],11:[.20,.13,.075,0,.62],12:[.25,.25,.26,.7,.4],19:[.55,.56,.57,1,.22],20:[.36,.34,.29,0,.9],2:[.013,.013,.014,0,.5]},jj:{}};
const pal=k=>BASE.map((p,i)=>PALS[k][i]||p||[0,0,0,0,.9]);
const uvb=(g,u0,v0,u1,v1)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u0+(u1-u0)*u.getX(i),v0+(v1-v0)*u.getY(i));return g};
export function geoKit(kind,l,mod={}){const K=KIT[kind],hi=l===0,G=[],push=(g,o=0)=>{if(o){const a=g.attributes.aP.array;for(let i=0;i<a.length;i++)a[i]+=64*o}for(const k in g.attributes)if(!['position','normal','uv','aP'].includes(k))g.deleteAttribute(k);G.push(g)};let opt=0;
 const add=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,keep)=>{g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);const n=g.attributes.position.count;if(!keep){const u=g.attributes.uv;for(let i=0;i<n;i++)u.setXY(i,1,0)}g.setAttribute('aP',new T.BufferAttribute(new Float32Array(n).fill(m),1));push(g,opt)};
 const rb=(w,h,d,m,x,y,z,r=.02,rx=0,ry=0)=>add(hi&&r>.004?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)):new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry);
 push(geo(D[kind][l]));
 if(l<2){push(geo(D[kind+'s'][0],1),7);if(!mod.nod)for(const[g,o]of driverGeo({...K,sx:K.sx,sy:K.sy,sz:K.sz},hi))push(g,o)}
 // plakalar ve yazı
 {const[a,b,c,w,h]=K.plF;rb(w+.02,h+.016,.012,25,a,b,c,.004);add(uvb(new T.PlaneGeometry(w,h),0,1-116/512,1,1),16,a,b,c-.0075,0,Math.PI,0,1);const[d,e,f,W,H_]=K.plR;rb(W+.018,H_+.016,.012,25,d,e,f,.004);const two=W/H_<2.5;add(two?uvb(new T.PlaneGeometry(W,H_),0,0,1,.643):uvb(new T.PlaneGeometry(W,H_),0,1-116/512,1,1),16,d,e,f+.0075,0,0,0,1)}
 if(kind==='my'){add(uvb(new T.PlaneGeometry(.17,.068),0,.655,.45,.765),40,.25,.742,1.742,-.62,0,0,1)}else add(uvb(new T.PlaneGeometry(.17,.066),0,.655,.45,.765),40,.36,.790,1.966,-.16,0,0,1);
 // modifiye parçaları
 const my=kind==='my',parts=(sp,k)=>{
  if(sp===1)my?rb(.80,.022,.16,26,0,.985,1.36,.01,-.30):rb(1.14,.020,.17,26,0,.962,1.80,.008,-.22);
  if(sp>1){const big=sp===3,y=my?(big?1.20:1.10):(big?1.19:1.09),z=my?1.50:1.80,ws=new T.Shape();ws.moveTo(-.15,0);ws.quadraticCurveTo(-.05,.04,.15,.032);ws.lineTo(.15,.018);ws.quadraticCurveTo(-.05,.004,-.15,0);const W=my?1.12:1.36,g=new T.ExtrudeGeometry(ws,{depth:W,bevelEnabled:false,curveSegments:hi?8:3});if(big)g.scale(1.3,1.2,1);g.rotateY(-Math.PI/2);g.translate(W/2,0,0);add(g,26,0,y,z);for(const s of[1,-1]){rb(.014,big?.19:.12,big?.40:.31,26,s*W/2,y+.01,z,.004);const h=y-(my?.80:.88);add(new T.BoxGeometry(.02,h,.10),25,s*.36,y-h/2,z-.03,-.12)}}
  if(k){const w=my?1.18:1.36,z0=my?-1.93:-1.93;rb(w,.045,.30,25,0,.19,z0,.015);rb(w*.95,.045,.28,25,0,.21,my?1.72:1.86,.015,-.2);for(const s of[1,-1])rb(.08,.10,my?1.50:1.62,25,s*(my?.70:.845),.205,0,.02)}};
 if(mod.all){for(const i of[1,2,3]){opt=i;parts(i,0)}opt=6;parts(0,1);opt=0}else parts(mod.sp||0,mod.kit||0);
 return mergeGeometries(G)}
export function glassKit(g){const A=g.attributes.aP.array,I=g.index.array,o=[];for(let i=0;i<I.length;i+=3)if(A[I[i]]===4||A[I[i]]===6)o.push(I[i],I[i+1],I[i+2]);const q=new T.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(o);return q}
export function wheelKit(kind,hi){let g=geo(D[kind+'w'][hi?0:1]);if(kind==='my'){const q=new T.SphereGeometry(1,hi?20:8,hi?12:6);q.scale(.014,.044,.044).translate(.094,0,0);q.setAttribute('aP',new T.BufferAttribute(new Float32Array(q.attributes.position.count).fill(1),1));const u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,1,0);g=mergeGeometries([g,q])}const K=KIT[kind],n=g.attributes.position.count,c=new Float32Array(n*3),m=new Float32Array(n*2),a=g.attributes.aP.array,u=g.attributes.uv.array,P=g.attributes.position.array;
 const W={0:[.62,.62,.58,.1,.4],1:kind==='jj'?[.62,.64,.67,1,.24]:[.80,.82,.84,1,.16],2:[.011,.011,.012,0,.86],3:[.008,.008,.009,0,.9],5:[.30,.31,.32,.9,.38]};for(let i=0;i<n;i++){const p=W[a[i]]||W[1],k=.3+.7*u[i*2];c.set([p[0]*k,p[1]*k,p[2]*k],i*3);m.set([p[3],p[4]],i*2)}
 g.scale(1,.35/K.wn,.35/K.wn);g.deleteAttribute('uv');g.deleteAttribute('aP');g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('aM',new T.BufferAttribute(m,2));return g}
export function shadowKit(kind){const g=geo(D[kind][2]),K=KIT[kind],G=[g];g.deleteAttribute('uv');g.deleteAttribute('aP');for(const x of[-K.wx,K.wx])for(const z of[-K.wz,K.wz]){const w=new T.CylinderGeometry(K.wr,K.wr,.2,12);w.deleteAttribute('uv');w.rotateZ(Math.PI/2).translate(x,K.wr,z);G.push(w)}return mergeGeometries(G)}
const f4=n=>'('+Number(n).toFixed(5)+')',v3=a=>`vec3(${a.map(f4).join()})`;
// JJ derzleri: tools/jj.py içindeki denklemlerin aynısı
const LINES={my:'',jj:`float smn(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float seam(vec3 p,vec3 n){float x=abs(p.x),y=p.y,z=p.z,q=9.;
 if(x>.55&&abs(n.x)>.35&&y<1.30){float zf=-.62+.05*clamp(.55-y,0.,1.),zr=.515+.30*pow(clamp(.62-y,0.,.5),1.6)-.02*(y-.9);q=min(q,abs(smn(min(z-zf,zr-z),y-.270,.05)));}
 if(z<-.55&&y>.55&&n.y>.2)q=min(q,abs(smn(.655+.05*clamp(z+1.,-1.,1.)-x,z+1.735-.16*x*x,.10)));
 if(z>.75&&y<1.30){float cw=.742-.36*pow(clamp(y-.86,0.,.6),1.10)-.35*pow(clamp(y-1.12,0.,.4),2.);float w=y>.93?cw-.035:y>.84?.640:.475;if(!(y>.84&&y<.93)||n.y>.4)q=min(q,abs(min(w-x,y-.545)));if(y>.94)q=min(q,abs(1.285-y)+step(w,x));}
 if(z<-.9)q=min(q,abs(y-(.478+.07*clamp(z+1.9,0.,1.))));else if(z>.9)q=min(q,abs(y-(.560-.05*clamp(1.9-z,0.,1.))));
 return q;}`};
// solid: camsız gövde, glass: camlar ve far camları
export function matKit(kind,plate,lite,see,glass,ud){const K=KIT[kind],PAL=pal(kind),jj=kind==='jj',m=lite||glass?new T.MeshStandardMaterial({envMapIntensity:1.2,side:see||glass?2:0,transparent:!!glass,depthWrite:!glass}):new T.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.25,side:see?2:0});m.metalness=0;m.roughness=.4;
 const u=m.userData=ud||{kit:1,hl:{value:new T.Color(1,.93,.8)},fps:{value:0},plate:{value:plate},gl:{value:new T.Color(.012,.012,.012)},gt:{value:0},gm:{value:0},pe:{value:new T.Vector4(0,0,0,0)},ru:{value:0}};const C=PAL.map(p=>new T.Vector4(p[0],p[1],p[2],0)),R=PAL.map(p=>new T.Vector2(p[3],p[4]));
 m.onBeforeCompile=s=>{fogHook(s);Object.assign(s.uniforms,{uFps:u.fps,uPl:u.plate,uGl:u.gl,uGt:u.gt,uGm:u.gm,uPe:u.pe,uT:S.time,nt:S.nt,uC:{value:C},uR:{value:R},uHl:u.hl});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute float aP;attribute vec4 aL,aD,aX;uniform float uFps;uniform vec4 uC[${PAL.length}];uniform vec2 uR[${PAL.length}];varying vec3 vP,vK,vNo;varying vec2 vQ,vR;varying vec4 vL,vD2;varying float vPt,vLm;float wst;float dn(vec3 p){return sin(p.x*7.+p.y*3.)*sin(p.y*9.+p.z*2.)*.5+sin(p.z*6.-p.x*4.)*.5;}`)
  .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
{float b=floor(aL.w*.5+.5);wst=(aL.w-b*2.)/.9;}vNo=normal;if(aP>447.5&&aP<511.5){float a=wst*1.75*uv.y,cs=cos(a),sn=sin(a);vec3 n=${v3(K.a)};objectNormal=normal*cs+cross(n,normal)*sn+n*dot(n,normal)*(1.-cs);}`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
vP=position;vQ=uv;vL=aL;vL.w=floor(aL.w*.5+.5);vD2=aD;{int a=int(aP+.5),i=a%64,op=a/64,w=int(aX.w+.5);vPt=float(i);vK=uC[i].rgb;vR=uR[i];int sp=(w>>9)&3,kt=(w>>11)&1;vLm=float((w>>12)&3);
if(op==7){float a=wst*1.75*uv.y,cs=cos(a),sn=sin(a);vec3 C=${v3(K.c)},n=${v3(K.a)},q=position-C;transformed=C+q*cs+cross(n,q)*sn+n*dot(n,q)*(1.-cs);if(uFps>.5)transformed=vec3(0.,.4,0.);}
else if(op==8){if(uFps>.5)transformed=vec3(0.,.4,0.);}
else if(op>0&&!((op<4&&sp==op)||(op==6&&kt==1)))transformed=vec3(0.,.4,0.);
else{float zf=smoothstep(-.6,-2.,position.z)*aD.x,zr=smoothstep(.6,2.,position.z)*aD.y,xs=smoothstep(.45,.85,abs(position.x))*aD.z;float d=max(zf,max(zr,xs));float q=dn(position);transformed-=vec3(sign(position.x)*.07*xs,.05*zf*q+.03*zr*q,0.)*(.6+.6*q);transformed.z+=(.20*zf*(.7+.4*q)-.16*zr*(.7+.4*q))*smoothstep(.1,.5,position.y);if(i==0)transformed+=normal*d*q*.03;}}`);
  let f=s.fragmentShader;f=f.replace('#include <common>',`#include <common>
varying vec3 vP,vK,vNo;varying vec2 vQ,vR;varying vec4 vL,vD2;varying float vPt,vLm;uniform float uFps,uT,uGm,uGt;uniform vec4 uPe;uniform vec3 uGl,uHl;uniform sampler2D uPl,nt;float mR=.5,mM=0.,mC=0.,mA=1.,mI=0.;vec3 mE=vec3(0.);float bx(float v,float a,float b){return step(a,v)*step(v,b);}
${LINES[kind]}`)
  .replace('#include <color_fragment>',`float pt=floor(vPt+.5),ax=abs(vP.x);vec3 pc=vec3(1.);
#ifdef USE_INSTANCING_COLOR
pc=vColor.rgb;
#elif defined(USE_COLOR)
pc=vColor.rgb;
#endif
vec3 hl=vLm<.5?uHl:vLm<1.5?vec3(1.,.68,.10):vec3(.80,.92,1.25);
${glass?`float nv=abs(dot(normalize(vNormal),normalize(vViewPosition)));if(pt>5.){float dl=${jj?'0.':'1.'};float rb=.5+.5*sin(vP.x*150.);diffuseColor=vec4(.7,.75,.78,mix(.10+dl*.10*rb,.7,pow(1.-nv,3.)));mR=.04;mE=hl*(.5+3.5*dl)*vL.y*vL.y*(1.-pow(1.-nv,2.));if(uFps>.5)mE*=.0;}else{if(uFps>.5)discard;
 vec3 gc=mix(vec3(.012,.018,.020),uGl,uGt);diffuseColor=vec4(gc,mix(mix(.24,.72,uGt),.93,pow(1.-nv,3.)));mR=.05;mM=uGt*uGm;float di=clamp(vD2.w*.7*texture2D(nt,vP.zy*.7+vP.x).r,0.,.6);diffuseColor=mix(diffuseColor,vec4(.10,.085,.07,.8),di);}`:`
${see?'if(pt==4.||pt==6.)discard;':''}
diffuseColor.rgb=vK;mM=vR.x;mR=vR.y;mA=(pt==16.||pt==40.)?1.:vQ.x;
if(pt<.5||pt==28.){vec3 t=pc;mR=roughness;mM=metalness;mC=1.;
 ${see?`if(!gl_FrontFacing){t=vP.y>1.0?vec3(.22,.21,.19):vec3(.03);mR=.95;mM=0.;mC=0.;}else`:''}{
 t=mix(t,uPe.rgb,uPe.a*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.3));
 ${jj?`if(pt<.5){float q=seam(vP,normalize(vNo)),w=fwidth(q)*.7+.0022;float ln=(1.-smoothstep(w*.5,w,q))*min(1.,.0045/w+.25);t*=1.-.93*ln;mC*=1.-ln;}`:''}
 {float dm=max(max(smoothstep(-.6,-2.,vP.z)*vD2.x,smoothstep(.6,2.,vP.z)*vD2.y),smoothstep(.5,.8,ax)*vD2.z);if(dm>.02){vec3 sc=texture2D(nt,vP.zy*vec2(.35,1.3)+vP.x).rgb;float q=smoothstep(.78-.42*dm,.84-.42*dm,sc.g+.2*(sc.b-.5));t=mix(t,vec3(.06),q*.85);mC*=1.-q;}}
 {float di=clamp((.12+.88*vD2.w)*(1.-smoothstep(.15,.6+vD2.w*.9,vP.y))*(texture2D(nt,vP.zy*.5).r+vD2.w*.45)*(.35+vD2.w)+vD2.w*.42*smoothstep(.35,.7,texture2D(nt,vP.zx*.33+vP.y).g),0.,.92);t=mix(t,vec3(.10,.085,.07),di);mR=mix(mR,.85,di);mC*=1.-di;mM*=1.-di;}}
 diffuseColor.rgb=t;}
else if(pt==16.)diffuseColor.rgb=texture2D(uPl,vQ).rgb*.8;
else if(pt==40.){if(texture2D(uPl,vQ).r<.4)discard;}
else if(pt==1.){float di=vD2.w*.5*texture2D(nt,vP.zy*.8+vP.x).r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.085,.07),di);mR=mix(mR,.7,di);mM*=1.-di;}
else if(pt==5.){${jj?'':'mE=hl*(.02+7.*vL.y*vL.y);'}}
else if(pt==12.){${jj?'float in_=step(vP.z,-1.3);mE=hl*in_*(.05+9.*vL.y*vL.y)*step(.5,vP.y)+hl*in_*step(vP.y,.5)*.4*vL.y;':''}}
else if(pt==7.)mE=vec3(1.,.36,.02)*(abs(vL.w)>.5&&vL.w*vP.x>0.?6.*step(.5,fract(uT*1.45)):.04);
else if(pt==8.){float r=.80+.32*abs(sin(vP.x*170.))+.10*sin(vP.y*380.);diffuseColor.rgb*=r;mE=vec3(1.,.006,.004)*(.02+.28*vL.y+1.7*max(0.,vL.x-.1))*r;${jj?'':'if(vP.y>.645){diffuseColor.rgb=vec3(.80,.22,.012)*r;mE=vec3(1.,.34,.02)*(abs(vL.w)>.5&&vL.w*vP.x>0.?5.*step(.5,fract(uT*1.45)):.03);}else if(vP.y<.548){diffuseColor.rgb=vec3(.62,.64,.66)*r;mE=vec3(1.,.96,.88)*(vL.z*4.+.02);}'}}
else if(pt==9.)mE=vec3(1.,.96,.88)*(vL.z*6.+.02);
else if(pt==10.){diffuseColor.rgb*=.75+.5*texture2D(nt,vP.xz*9.+vP.y*7.).g;mI=1.;}
else if(pt==11.){diffuseColor.rgb*=.82+.36*texture2D(nt,vP.xy*7.+vP.z*5.).g;mI=1.;}
else if(pt==20.||pt==19.)mI=1.;
if(pt>40.5)mI=.5;`}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=mM;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mE;')
  .replace('#include <aomap_fragment>',`{float a=mix(1.,mA,${jj?'.80':'.75'});reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=clamp(a*1.15-.1,0.,1.);float d=mix(1.,smoothstep(.02,.55,mA),max(mI,.35));d=mix(d,d*.55,mI*step(.5,uFps));reflectedLight.directDiffuse*=d;reflectedLight.directSpecular*=d;}`);
  if(!lite&&!glass)f=f.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=mC;');s.fragmentShader=f};
 m.customProgramCacheKey=()=>'kit'+kind+(lite?1:0)+(see?1:0)+(glass?1:0);return m}
// gölge vekili ve kokpit için ham veri
export const wheelSelf=kind=>{const K=KIT[kind],g=geo(D[kind+'s'][0]);g.applyMatrix4(M4(K.c,K.a).invert());return g};
export const kitPal=pal,kitBasis=M4;
