// Dünya: yol, arazi, bitkiler, şehir, deniz. Hepsi parça parça üretilip yeniden kullanılır.
import * as T from 'three';
import {fbm,rng,canvasTex,leafCanvas,grid,sst,lerp,clamp} from './util.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {S,fogHook,FOGFN} from './sky.js';
import {at,cx,cy,heading,ground,regionW,regionAt} from './track.js';
export const CL=96,PER=192;const f=n=>(n/PER).toFixed(6);const smod=s=>s-Math.floor(s/PER)*PER;
const LAMP=`float lampG(vec2 r){float l=mod(r.y,32.)-16.;return exp(-(pow(r.x-6.2,2.)/34.+l*l/62.))+exp(-(pow(r.x+6.2,2.)/34.+l*l/62.));}`;
const NOISE_DECL='uniform sampler2D nt;uniform float uN,uW;';
function base(m,s){fogHook(s);s.uniforms.nt=S.nt;s.uniforms.uN=S.night;s.uniforms.uW=S.wet;s.uniforms.rf=S.rf;s.uniforms.rs=S.rs;s.uniforms.uR=S.refl;s.uniforms.uT=S.time}
const rp=(s,k,v)=>{s.fragmentShader=s.fragmentShader.replace(k,v)},vp=(s,k,v)=>{s.vertexShader=s.vertexShader.replace(k,v)};
function roadMat(q){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,side:2,...(q>0?{bumpMap:S.nt.value,bumpScale:1}:{})});
 m.onBeforeCompile=s=>{base(m,s);vp(s,'#include <common>','#include <common>\nattribute vec4 aR;varying vec2 vR;varying vec4 vW4;');vp(s,'#include <begin_vertex>','#include <begin_vertex>\nvR=uv;vW4=aR;');
 rp(s,'#include <common>',`#include <common>\nvarying vec2 vR;varying vec4 vW4;${NOISE_DECL}uniform sampler2D rf;uniform vec2 rs;uniform float uR;float rgh=.9,pudd=0.;${LAMP}float LN(float v,float a,float w){float g=fwidth(v);return (1.-smoothstep(w-g*.5,w+g,abs(v-a)))*min(1.,w*2./g);}`);
 rp(s,'#include <bumpmap_pars_fragment>',`vec2 dHdxy_fwd(){vec2 q=vR*${f(106)};float a=texture2D(nt,q).b+texture2D(nt,vR*${f(21)}).g*.8;float k=mix(.0055,.0007,uW);vec2 dx=dFdx(vR),dy=dFdy(vR);return vec2(texture2D(nt,q+dx*${f(106)}).b+texture2D(nt,(vR+dx)*${f(21)}).g*.8-a,texture2D(nt,q+dy*${f(106)}).b+texture2D(nt,(vR+dy)*${f(21)}).g*.8-a)*k;}
 vec3 perturbNormalArb(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 X=dFdx(sp),Y=dFdy(sp);vec3 R1=cross(Y,sn),R2=cross(sn,X);float D=dot(X,R1)*fd;vec3 g=sign(D)*(dH.x*R1+dH.y*R2);return normalize(abs(D)*sn-g);}`);
 rp(s,'#include <color_fragment>',`float x=vR.x,sz=vR.y;vec3 n0=texture2D(nt,vR*${f(4)}).rgb,n1=texture2D(nt,vR*${f(106)}).rgb,n2=texture2D(nt,vec2(x*.09,sz*${f(1)})).rgb;
 float g=.058+.030*(n0.r-.5)+.055*(n1.b-.5)+.026*(n2.g-.5);float lx=mod(x+7.,3.5);float tr=exp(-pow((lx-.95)/.34,2.))+exp(-pow((lx-2.55)/.34,2.));g*=1.-.20*tr;
 float pt=step(.78,texture2D(nt,floor(vec2(x/3.5,sz/24.))*.137+.21).g*1.35);g*=1.-.16*pt;
 float cr=smoothstep(.018,.0,abs(texture2D(nt,vR*${f(9)}+.17).r-.5))*smoothstep(.45,.62,n0.g);g*=1.-.45*cr;
 g*=1.-.35*LN(mod(sz,16.),8.,.012);
 float wear=smoothstep(.30,.52,n1.g*.65+n0.g*.45);
 float l=max(LN(abs(x),7.,.075),LN(abs(x),.14,.065));l=max(l,LN(abs(x),3.5,.065)*step(mod(sz,12.),4.5));l*=mix(.55,1.,wear)*step(-.5,vW4.x);
 vec3 ac=mix(vec3(1.03,1.,.98),vec3(1.22,1.06,.86),vW4.w);
 diffuseColor.rgb=mix(g*ac,vec3(.72,.70,.65)*(.8+.3*n1.g),l*.92);
 float ed=smoothstep(7.2,8.3,abs(x))*(1.-vW4.y)*step(-.5,vW4.x);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.12,.10,.06),vec3(.34,.23,.13),vW4.w)*(.5+n1.g),ed*smoothstep(.3,.6,n0.g+n1.b*.3));
 float pud=smoothstep(.40,.60,n0.r*.75+n2.r*.35+tr*.05);pudd=pud;rgh=mix(.90-.10*tr-.2*l,mix(.46,.17,pud),uW);diffuseColor.rgb*=mix(1.,mix(.62,.42,pud),uW);
 float lg=lampG(vR)*vW4.y*uN;`);
 rp(s,'#include <roughnessmap_fragment>','float roughnessFactor=rgh;');
 rp(s,'#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.60,.29)*lg*mix(2.0,2.4,uW);');
 rp(s,'#include <opaque_fragment>',`if(uR>.01){vec2 sc=gl_FragCoord.xy/rs;sc.x=1.-sc.x;vec3 q=vec3(texture2D(nt,vR*${f(21)}).r,texture2D(nt,vR.yx*${f(25)}+.3).r,0.)-.5,q2=vec3(0.,texture2D(nt,vR*${f(71)}).r,texture2D(nt,vR.yx*${f(79)}+.6).r)-.5;float near=1./(1.+length(vViewPosition)*.05);
 vec3 rc=vec3(0.);float w=0.;float sp=mix(.075,.018,pudd);for(int i=-3;i<=3;i++){float h=float(i)/3.;float ww=exp(-h*h*2.);vec2 o=vec2((q.g*.05+q2.b*.030)*near,h*sp+(q.r*.08+q2.g*.05)*near);rc+=min(texture2D(rf,clamp(sc+o,.002,.998)).rgb,vec3(4.))*ww;w+=ww;}rc/=w;
 float fr=.05+.95*pow(1.-max(dot(normalize(vViewPosition),normal),0.),4.);outgoingLight+=rc*fr*mix(.40,1.,pudd)*uR;}
 #include <opaque_fragment>`)};return m}
export function terrMat(roam){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,side:2});m.customProgramCacheKey=()=>'terr'+(roam?1:0);
 m.onBeforeCompile=s=>{base(m,s);vp(s,'#include <common>','#include <common>\nattribute vec4 aR;attribute float aH;varying vec3 vR;varying vec3 vN2;varying vec4 vW4;'+(roam?'attribute float aK;varying float vH3;':''));vp(s,'#include <begin_vertex>','#include <begin_vertex>\nvR=vec3(uv,aH);vN2=normal;vW4=aR;'+(roam?'vH3=aK;':''));
 rp(s,'#include <common>',`#include <common>\nvarying vec3 vR;varying vec3 vN2;varying vec4 vW4;${roam?'varying float vH3;':''}${NOISE_DECL}${LAMP}float pave=0.;`);
 rp(s,'#include <color_fragment>',`float up=abs(normalize(vN2).y);vec2 P=vR.xy;vec3 a=texture2D(nt,P*${f(3)}).rgb,b=texture2D(nt,P*${f(21)}).rgb,c=texture2D(nt,P*${f(115)}).rgb;
 vec3 r1=texture2D(nt,vec2(P.x+P.y,vR.z*2.6)*${f(6)}).rgb,r2=texture2D(nt,vec2(P.x-P.y,vR.z*3.)*${f(31)}).rgb;
 vec3 gr=mix(vec3(.105,.098,.034),vec3(.215,.155,.062),smoothstep(.35,.68,a.r*.7+b.g*.4));vec3 gm=mix(vec3(.045,.072,.022),vec3(.115,.120,.040),smoothstep(.35,.68,a.r*.7+b.g*.4));gr=mix(gr,gm,vW4.z);
 gr*=.55+1.44*c.b*b.g;gr=mix(gr,vec3(.045,.058,.022),smoothstep(.52,.66,b.r)*.75);
 vec3 rk=mix(vec3(.17,.125,.092),vec3(.33,.25,.185),r1.g);rk=mix(rk,mix(vec3(.13,.13,.135),vec3(.29,.285,.28),r1.g),vW4.z)*(.42+1.05*r2.g);
 vec3 sa=mix(vec3(.40,.245,.125),vec3(.52,.345,.19),b.g)*(.72+.5*c.b*b.r*1.4);vec3 rs2=mix(vec3(.36,.145,.075),vec3(.52,.27,.15),smoothstep(.3,.7,sin(vR.z*.9+r1.g*5.)*.5+.5))*(.5+.9*r2.g);
 gr=mix(gr,sa,vW4.w);rk=mix(rk,rs2,vW4.w);
 float t=smoothstep(.80,.60,up+(b.g-.5)*.28);vec3 col=mix(gr,rk,t);
 float sn=vW4.z*smoothstep(58.,112.,vR.z+b.r*46.+b.g*18.)*smoothstep(.45,.72,up+(b.g-.5)*.3);col=mix(col,vec3(.80,.83,.88),sn);
 vec2 tl=abs(fract(P*vec2(1.25,1.25))-.5);float jn=smoothstep(.485,.497,max(tl.x,tl.y));vec3 pv=vec3(.185,.178,.168)*(.75+.35*c.g+.22*(texture2D(nt,floor(P*1.25)*.173).g-.5))*(1.-.35*jn*exp(-length(fwidth(P))*6.));${roam?'':'pv=mix(pv,vec3(.30,.29,.28),1.-smoothstep(8.62,8.66,abs(P.x)));'}
 pave=smoothstep(.45,.55,vW4.y);col=mix(col,pv,pave);diffuseColor.rgb=col*mix(1.,.62,uW);`);
 rp(s,'#include <roughnessmap_fragment>','float roughnessFactor=mix(.95,.42,uW*pave);');
 rp(s,'#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.60,.29)*${roam?'exp(-pow(max(vH3-2.,0.)/9.,2.))*.75':'lampG(P)'}*vW4.y*uN*1.9+diffuseColor.rgb*vec3(1.,.7,.4)*uN*pave*${roam?'0.':'exp(-pow((abs(P.x)-21.)/3.5,2.))'}*1.3;`);
 rp(s,'#include <normal_fragment_maps>',`{vec3 q0=texture2D(nt,P*${f(31)}+vR.z*.11).rgb;vec3 q1=texture2D(nt,P*${f(134)}+vR.z*.5).rgb;normal=normalize(normal+((vec3(q0.g,q0.r,q1.g)-.5)*.75+(q1.bgr-.5)*.35)*(1.-pave*.93)*exp(-vFogDepth*.004));}`)};return m}
// ---- ortak havuz: her tür için tek çizim çağrısı ----
export class Pool{constructor(scene,geo,mat,per,slots,o={}){this.per=per;this.m=new T.InstancedMesh(geo,mat,per*slots);this.m.frustumCulled=false;this.m.castShadow=!!o.cast;this.m.receiveShadow=o.recv!==false;this.m.instanceMatrix.array.fill(0);this.attr={};for(const k in o.attr||{}){const a=new T.InstancedBufferAttribute(new Float32Array(per*slots*o.attr[k]),o.attr[k]);geo.setAttribute(k,a);this.attr[k]=a}scene.add(this.m)}
 fill(slot,list){const A=this.m.instanceMatrix.array,b=slot*this.per;A.fill(0,b*16,(b+this.per)*16);const n=Math.min(list.length,this.per);for(let i=0;i<n;i++){list[i].m.toArray(A,(b+i)*16);for(const k in this.attr)this.attr[k].array.set(list[i][k],(b+i)*this.attr[k].itemSize)}
  this.m.instanceMatrix.addUpdateRange(b*16,this.per*16);this.m.instanceMatrix.needsUpdate=true;for(const k in this.attr){const a=this.attr[k];a.addUpdateRange(b*a.itemSize,this.per*a.itemSize);a.needsUpdate=true}}
 dispose(){this.m.removeFromParent();this.m.geometry.dispose();this.m.material.dispose();this.m.dispose()}}
const Y=new T.Vector3(0,1,0),_q=new T.Quaternion,_s=new T.Vector3;
export const mat4=(p,yaw,sx,sy=sx,sz=sx)=>new T.Matrix4().compose(p,_q.setFromAxisAngle(Y,yaw),_s.set(sx,sy,sz));
// ---- bitki dokuları ----
function leafTex(kind){const n=kind=='grass'?256:512;return leafCanvas(n,(c,w)=>{const r=rng(kind=='pine'?5:kind=='fir'?15:9);c.scale(n/512,n/512);
 if(kind=='grass'){for(let i=0;i<330;i++){const x=30+r()*452,h=(70+r()*400)*(1-Math.abs(x-256)/420),b=(r()-.5)*170;c.strokeStyle=`hsl(${40+r()*26},${28+r()*22}%,${24+r()*28}%)`;c.lineWidth=2.5+r()*3;c.beginPath();c.moveTo(x,512);c.quadraticCurveTo(x+b*.25,512-h*.65,x+b,512-h);c.stroke()}return}
 if(kind=='fir'){for(let p=0;p<3;p++)for(let i=0;i<300;i++){const t=r(),x=256+(r()-.5)*2*(40+t*205),y=30+t*440+Math.abs(x-256)*.25;c.strokeStyle=`hsl(${100+r()*28},${22+r()*14}%,${9+p*4+r()*7}%)`;c.lineWidth=2.4;c.save();c.translate(x,y);c.rotate((x-256)*-.0022+(r()-.5)*.5);for(let k=-4;k<5;k++){c.beginPath();c.moveTo(k*4,0);c.lineTo(k*4+k*1.5,24+r()*8);c.stroke()}c.restore()}return}
 const cl=[];for(let i=0;i<34;i++){const a=r()*6.283,R=Math.sqrt(r())*175;cl.push([256+Math.cos(a)*R,256+Math.sin(a)*R,30+r()*34])}
 for(let p=0;p<3;p++)for(const[x0,y0,R0]of cl)for(let i=0;i<(kind=='pine'?34:26);i++){const a=r()*6.283,R=Math.sqrt(r())*R0*1.25,x=x0+Math.cos(a)*R,y=y0+Math.sin(a)*R,l=15+p*5+r()*9+(1-y/512)*7;c.fillStyle=c.strokeStyle=`hsl(${68+r()*30},${26+r()*20}%,${l}%)`;c.save();c.translate(x,y);c.rotate(r()*6.283);if(kind=='pine'){c.lineWidth=1.7;for(let k=-3;k<4;k++){c.beginPath();c.moveTo(0,0);c.lineTo(22-Math.abs(k)*2,k*6);c.stroke()}}else{c.beginPath();c.ellipse(0,0,9+r()*3,3.6+r()*1.5,0,0,6.3);c.fill()}c.restore()}})}
function treeGeo(seed,type,q){const r=rng(seed),L=[],W=[],V=(x,y,z)=>new T.Vector3(x,y,z),K=q>1?1:q?.7:.45;
 const quad=(p,sz,cen,flat=1,e)=>{const g=new T.PlaneGeometry(sz,sz*flat);e=e||new T.Euler((r()-.5)*2.4,r()*6.3,(r()-.5)*2.4);g.applyMatrix4(new T.Matrix4().compose(p,new T.Quaternion().setFromEuler(e),V(1,1,1)));const P=g.attributes.position,n=g.attributes.normal;for(let i=0;i<P.count;i++){const v=new T.Vector3().fromBufferAttribute(P,i).sub(cen).normalize();n.setXYZ(i,v.x,v.y*.9+.25,v.z)}L.push(g)};
 const trunk=(a,b,r0,r1)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r1,r0,d.length(),6,1,true);g.translate(0,d.length()/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,d.clone().normalize()));g.translate(a.x,a.y,a.z);W.push(g)};
 if(type=='pine'){const H=8+r()*2,lx=(r()-.5)*1.8;trunk(V(0,-.6,0),V(lx*.5,H*.5,0),.24,.18);trunk(V(lx*.5,H*.5,0),V(lx,H*.86,0),.18,.11);const cen=V(lx,H*.8,0);for(let k=0;k<6;k++){const a=k*1.05+r();trunk(V(lx*.8,H*(.62+r()*.15),0),V(lx+Math.cos(a)*(1.6+r()*1.2),H*.92+r()*.5,Math.sin(a)*(1.6+r()*1.2)),.08,.03)}
  for(let k=0;k<92*K;k++){const a=r()*6.283,R=Math.sqrt(r())*3.6;quad(V(lx+Math.cos(a)*R,H+(1-(R/3.7)**2)*1.25-.3+r()*.55,Math.sin(a)*R),(1.75+r()*.7)/Math.sqrt(K),cen,.8)}}
 else if(type=='cyp'){trunk(V(0,-.5,0),V(0,2,0),.15,.1);const n=80*K|0;for(let k=0;k<n;k++){const t=k/n,y=.7+t*9.2,R=.95*Math.pow(Math.max(0,Math.sin(Math.min(1,t*1.02+.12)*2.75)),.8)||.1,a=r()*6.283;quad(V(Math.cos(a)*R*.55,y,Math.sin(a)*R*.55),(1.15+R*.5)/Math.sqrt(K),V(0,y-.4,0),1.2)}}
 else if(type=='fir'){const H=11+r()*4;trunk(V(0,-.8,0),V(0,H+.35,0),.2,.02);const n=q>1?13:9;for(let k=0;k<n;k++){const t=k/(n-1),y=1.6+t*(H-2),R=(1-t)*2.45+.42,m=q>1?7:5;for(let j=0;j<m;j++){const a=j/m*6.283+k*.7+r()*.4,o=new T.Euler(-1.02+t*.35,0,0);const g=new T.PlaneGeometry(R*1.25,R*1.35);g.translate(0,-R*.55,0);g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(o));g.rotateY(a);g.translate(0,y+R*.3,0);const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<4;i++){const v=V(P.getX(i),1.1,P.getZ(i)).normalize();N.setXYZ(i,v.x,v.y,v.z)}L.push(g)}}}
 else for(let k=0;k<20*K+4;k++){const a=r()*6.283,R=Math.sqrt(r());quad(V(Math.cos(a)*R,.35+(1-R*.6)*r()*1.1,Math.sin(a)*R),1.0+r()*.4,V(0,.1,0))}
 return{leaf:mergeGeometries(L),wood:W.length?mergeGeometries(W):null}}
function leafMat(map,c=0xffffff){const m=new T.MeshStandardMaterial({map,color:c,alphaTest:.33,side:2,roughness:.85});m.onBeforeCompile=s=>{base(m,s);rp(s,'#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');rp(s,'#include <opaque_fragment>','{vec3 V2=normalize(vViewPosition);\n#if NUM_DIR_LIGHTS>0\nfloat bk=pow(max(dot(-V2,directionalLights[0].direction),0.),3.);outgoingLight+=diffuseColor.rgb*directionalLights[0].color*bk*.38;\n#endif\n}\n#include <opaque_fragment>')};return m}
function buildMat(){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.7});m.onBeforeCompile=s=>{base(m,s);vp(s,'#include <common>','#include <common>\nattribute vec2 aS;varying vec3 vB;flat varying vec3 vBN;flat varying vec2 vS;');vp(s,'#include <begin_vertex>','#include <begin_vertex>\nvec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vB=position*sc;vBN=normal;vS=aS;');
 rp(s,'#include <common>',`#include <common>\nvarying vec3 vB;flat varying vec3 vBN;flat varying vec2 vS;${NOISE_DECL}float bR=.8,bM=0.;vec3 bE=vec3(0.);float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bx(float v,float a,float b){float w=fwidth(v)+1e-4;return smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v));}`);
 rp(s,'#include <color_fragment>',`float sd=vS.x;float u=abs(vBN.x)>.5?vB.z:vB.x;float side=abs(vBN.x)>.5?1.:2.;vec3 wc=mix(mix(vec3(.30,.27,.235),vec3(.20,.215,.235),step(.35,sd)),mix(vec3(.33,.205,.15),vec3(.42,.40,.36),step(.85,sd)),step(.62,sd));
 wc*=.72+.5*texture2D(nt,vec2(u,vB.y)*.06+sd).g;vec3 col=wc*.6;
 if(vBN.y<.5){float gl=step(.35,sd)*(1.-step(.62,sd));float cw=mix(3.,2.1,gl),fh=3.3;vec2 g=vec2(u/cw+40.5,(vB.y-4.7)/fh);vec2 id=floor(g),q=fract(g);float aa=clamp(1.6-max(fwidth(g.x),fwidth(g.y))*2.2,0.,1.);
  float win=bx(q.x,mix(.20,.045,gl),mix(.80,.955,gl))*bx(q.y,mix(.26,.07,gl),mix(.84,.95,gl))*step(4.7,vB.y);win=mix(.42+gl*.35,win,aa)*step(4.7,vB.y);
  float led=(bx(q.y,.0,.08)+bx(q.y,.93,1.))*aa*(1.-gl);col=wc*(1.+.25*led)*(1.-.18*bx(q.x,.92,1.)*aa);
  float h=h1(id+sd*37.+side*7.),fl=h1(vec2(id.y,sd*91.));float lit=step(fl>.86?.25:.74,h);float mul=1.-.75*bx(q.x,.485,.515)*aa;float cur=step(h1(id*1.7+sd),.5)*step(.55-.4*h1(id*2.3+sd),1.-q.y);
  vec3 ic=mix(vec3(1.,.66,.33),vec3(.86,.92,1.),step(.86,h1(id+9.*sd)))*(.35+.65*h1(id*3.1+sd))*(.55+.6*q.y)*(1.-.55*cur);
  col=mix(col,vec3(.018,.024,.032),win*mul);bR=mix(.82,.10,win);bM=win*.25;bE+=ic*mix(.26,lit,aa)*win*mul*uN*.85;
  if(vB.y<4.7){float pw=3.4;float gx=u/pw+30.5;float pi=floor(gx),px=fract(gx);float sh=step(.28,vS.y);float gw=bx(px,.04,.96)*bx(vB.y,.35,3.55)*sh;float ad=clamp(1.4-fwidth(gx)*2.,0.,1.);
   vec3 sc2=mix(vec3(1.,.74,.42),mix(vec3(.55,.85,1.),vec3(1.,.55,.62),step(.5,fract(sd*7.3))),step(.66,fract(sd*13.7+pi*.31)));float gt=h1(vec2(pi,sd*17.));float sh2=bx(fract((vB.y-.35)/.72),.0,.07)*step(vB.y,3.0);float it=smoothstep(.30,.62,texture2D(nt,vec2(u*.55+gt,floor((vB.y-.35)/.72)*.37+gt)).g)*step(fract((vB.y-.35)/.72),.35+.45*texture2D(nt,vec2(u*.21,gt+floor(vB.y/.72)*.31)).r)*step(vB.y,3.0);float goods=gt<.62?max(sh2,it*.85):.55*smoothstep(.5,.0,abs(px-.5))*step(vB.y,2.4);
   col=mix(wc*.55,vec3(.02),gw);bR=mix(.7,.08,gw);bE+=sc2*(step(.12,gt)*.9+.1)*(.6+.5*gt)*gw*(.12+.75*pow(smoothstep(.2,3.6,vB.y),1.4))*(1.-goods*.62*ad)*(uN*.95+.02);
   float aw=bx(vB.y,3.6,4.5)*sh;vec3 ac=mix(vec3(.35,.05,.05),mix(vec3(.05,.12,.25),vec3(.04,.18,.10),step(.6,fract(sd*5.1))),step(.33,fract(sd*5.1)));col=mix(col,ac*(.8+.4*step(.5,fract(u*1.2))),aw);}}
 else{col=vec3(.075,.075,.08);bR=.95;}diffuseColor.rgb=col;`);
 rp(s,'#include <roughnessmap_fragment>','float roughnessFactor=bR;');rp(s,'#include <metalnessmap_fragment>','float metalnessFactor=bM;');rp(s,'#include <emissivemap_fragment>','totalEmissiveRadiance+=bE;')};return m}
const SIGNS=[['CAFE LUNA','#ff5a7a'],['HOTEL','#38d0ff'],['MARKET','#7dff9a'],['ECZANE','#4dff7c'],['SİNEMA','#ff4a3a'],['RAMEN','#ffb040'],['ARCADE','#c86bff'],['KAFAKİRİGİ','#ffd24a']];
export function puffTex(){return canvasTex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(.35,'rgba(255,255,255,.42)');g.addColorStop(.7,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)})}
export function lampTex(){return canvasTex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.55)');g.addColorStop(.4,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)})}
function colorGeo(g,c){const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g.index?g.toNonIndexed():g}
export class World{
 constructor(scene,q){this.scene=scene;this.q=q;this.slots=[6,8,10][q];this.g=new T.Group();scene.add(this.g);const G=this.g,N=this.slots;this.map=new Array(N).fill(null);
  this.rm=roadMat(q);this.tm=terrMat();this.railM=new T.MeshStandardMaterial({color:0xa9adb2,metalness:.85,roughness:.42,side:2});
  const tx={pine:leafTex('pine'),leaf:leafTex('leaf'),grass:leafTex('grass'),fir:leafTex('fir')};this.tx=tx;const bark=()=>new T.MeshStandardMaterial({color:0x4a382c,roughness:1});const P=this.pools={},big=q?1:.6;
  const tree=(k,seed,type,t,c,per)=>{const g=treeGeo(seed,type,q);per=Math.ceil(per*big);P[k]=new Pool(G,g.leaf,leafMat(t,c),per,N,{cast:true});if(g.wood)P[k+'w']=new Pool(G,g.wood,bark(),per,N,{cast:q>1})};
  tree('pine0',1,'pine',tx.pine,0xffffff,5);tree('pine1',2,'pine',tx.pine,0xf0ecd0,5);tree('cyp',11,'cyp',tx.pine,0xb8c4b0,8);tree('fir0',31,'fir',tx.fir,0xffffff,16);tree('fir1',32,'fir',tx.fir,0xe6f0d0,16);
  tree('bush0',21,'bush',tx.leaf,0xffffff,34);tree('bush1',22,'bush',tx.leaf,0xd8cfa0,34);
  if(q){const gg=mergeGeometries([0,1.05,2.1].map(a=>{const p=new T.PlaneGeometry(1.1,.62);p.translate(0,.3,0);p.rotateY(a);const n=p.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,.1);return p}));this.ng=q>1?620:240;P.grass=new Pool(G,gg,leafMat(tx.grass),this.ng,N,{})}
  // kaktüs, kaya
  const cap=(r,l,x,y,z,rz=0)=>{const g=new T.CapsuleGeometry(r,l,4,9);g.rotateZ(rz);g.translate(x,y,z);return g};P.cactus=new Pool(G,mergeGeometries([cap(.22,2.6,0,1.4,0),cap(.14,.5,.42,1.5,0,Math.PI/2),cap(.14,.8,.7,2.0,0),cap(.13,.4,-.38,1.15,0,Math.PI/2),cap(.13,.6,-.62,1.55,0)]),new T.MeshStandardMaterial({color:0x4d6132,roughness:.85}),7,N,{cast:true});
  const rg=new T.IcosahedronGeometry(1,2),rp0=rg.attributes.position;for(let i=0;i<rp0.count;i++){const x=rp0.getX(i),y=rp0.getY(i),z=rp0.getZ(i),k=.62+.75*fbm(x*1.7+5,y*1.7+z*1.9+5,3);rp0.setXYZ(i,x*k,y*k*.75,z*k)}rg.computeVertexNormals();const rkm=new T.MeshStandardMaterial({color:0x7a6654,roughness:.95});P.rock=new Pool(G,rg,rkm,12,N,{cast:true});
  // direkler
  P.post=new Pool(G,mergeGeometries([colorGeo(new T.BoxGeometry(.1,.85,.12),[.5,.52,.55]),colorGeo(new T.BoxGeometry(.04,.09,.09).translate(.10,.21,0),[1.6,.35,.05])]),new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.3}),48,N,{});
  const mk=(g,c)=>colorGeo(g,c),dk=[.028,.03,.034];P.lamp=new Pool(G,mergeGeometries([mk(new T.CylinderGeometry(.07,.11,8.6,8).translate(0,4.3,0),dk),mk(new T.CylinderGeometry(.05,.06,3,6).rotateZ(Math.PI/2+.13).translate(-1.45,8.75,0),dk),mk(new T.BoxGeometry(1.05,.12,.36).translate(-2.9,8.95,0),dk)]),new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.4}),6,N,{});
  this.hm=new T.MeshBasicMaterial({color:0xffffff});P.head=new Pool(G,new T.BoxGeometry(.95,.07,.3).translate(-2.9,8.86,0),this.hm,6,N,{});
  P.build=new Pool(G,new T.BoxGeometry(1,1,1).translate(0,.5,0),buildMat(),q?46:26,N,{attr:{aS:2}});
  const at0=canvasTex(1024,1024,(c,w)=>{c.fillStyle='#08080c';c.fillRect(0,0,w,w);SIGNS.forEach(([t,k],i)=>{c.save();c.translate(0,i*128);c.strokeStyle=k;c.lineWidth=5;c.strokeRect(12,10,1000,108);c.font='bold 74px Arial';c.textAlign='center';c.textBaseline='middle';c.shadowColor=k;c.shadowBlur=22;c.fillStyle=k;c.fillText(t,512,68);c.shadowBlur=0;c.globalAlpha=.55;c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeText(t,512,68);c.restore()})});
  const sm=this.sm=new T.MeshBasicMaterial({map:at0,side:2});sm.onBeforeCompile=s=>{base(sm,s);vp(s,'#include <common>','#include <common>\nattribute float aI;');vp(s,'#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2(uv.x,(uv.y+7.-aI)/8.);');rp(s,'#include <common>','#include <common>\nuniform float uN;');rp(s,'#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(.7,1.9,uN);')};P.sign=new Pool(G,new T.PlaneGeometry(1,1),sm,8,N,{attr:{aI:1}});
  // lamba parıltısı
  this.glowT=lampTex();this.seaM=null;this.glowN=6;const gp=new T.BufferGeometry();gp.setAttribute('position',new T.BufferAttribute(new Float32Array(N*6*3).fill(-9999),3));this.glow=new T.Points(gp,new T.PointsMaterial({map:this.glowT,size:6,sizeAttenuation:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffffff}));this.glow.frustumCulled=false;G.add(this.glow);
  // deniz
  const sea=new T.MeshPhysicalMaterial({color:0x06202c,roughness:.13,envMapIntensity:1.15});this.so={value:new T.Vector2};sea.onBeforeCompile=s=>{base(sea,s);s.uniforms.uO=this.so;vp(s,'#include <common>','#include <common>\nvarying vec2 vS;uniform vec2 uO;');vp(s,'#include <begin_vertex>','#include <begin_vertex>\nvS=vec2(position.x,-position.y)+uO;');rp(s,'#include <common>','#include <common>\nvarying vec2 vS;uniform sampler2D nt;uniform float uT;');
   rp(s,'#include <normal_fragment_maps>',`{float dd=length(vViewPosition);float k=1./(1.+dd*.0016);vec2 w=(texture2D(nt,vS*5./1024.+uT*.002).rg+texture2D(nt,vS.yx*17./1024.+.4-uT*.004).gr*.8+texture2D(nt,vS*61./1024.+uT*.011).gr*.55*k+texture2D(nt,vS.yx*215./1024.-uT*.03).rg*.35*k*k-1.33);normal=normalize((viewMatrix*vec4(normalize(vec3(w.x*.34,1.,w.y*.34)),0.)).xyz);}`)};
  this.seaM=sea;this.sea=new T.Mesh(new T.PlaneGeometry(9000,9000),sea);this.sea.rotation.x=-Math.PI/2;this.sea.frustumCulled=false;G.add(this.sea);
  // uzak dağlar
  const mg=[];for(const[d,h,sd]of[[1500,330,1],[2600,560,5]])mg.push(grid(260,12,(u,v)=>{const a=u*Math.PI*2,R=d+v*700,e=fbm(Math.cos(a)*4+sd+9,Math.sin(a)*4+v*1.6+9,6);return[Math.sin(a)*R,-60+h*Math.pow(Math.sin(Math.min(1,v*1.02)*1.571),.9)*Math.max(0,.1+1.35*(e-.12)),-Math.cos(a)*R]}));
  this.mount=new T.Mesh(mergeGeometries(mg),new T.ShaderMaterial({side:2,transparent:true,depthWrite:true,uniforms:{fS:S.sunD,fZ:S.cZ,fH:S.cH,fG:S.cG,fC:S.cS,uSea:{value:0}},vertexShader:'varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 fS,fZ,fH,fG,fC;uniform float uSea;varying vec3 vP,vN;'+FOGFN+`void main(){vec3 d=normalize(vP);vec3 f=fogC(d);float l=length(vP.xz);vec3 n=normalize(vN);if(n.y<0.)n=-n;float s=max(dot(n,fS),0.);vec3 c=mix(fZ,fH,.72)*(.36+.35*n.y)+fC*s*.10;gl_FragColor=vec4(mix(c,f,mix(.55,.86,smoothstep(1500.,3000.,l))+.25*exp(-max(d.y,0.)*22.)*.5),mix(1.,smoothstep(-.38,-.02,d.x),uSea));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));this.mount.frustumCulled=false;this.mount.renderOrder=-5;G.add(this.mount);
 }
 reset(){this.map.fill(null);for(const c of this.ch||[])c&&this.freeChunk(c);this.ch=new Array(this.slots).fill(null)}
 freeChunk(c){for(const m of c){m.removeFromParent();m.geometry.dispose()}}
 update(s,all){const i0=Math.floor((s-34)/CL);let made=0;for(let i=i0;i<i0+this.slots;i++){const k=((i%this.slots)+this.slots)%this.slots;if(this.map[k]!==i){if(made&&!all)return;this.build(i,k);made++}}}
 ribbon(o,offs,ds,hf,mat,extra){const n=CL/ds,nv=offs.length,P=[],U=[],R=[],Hh=[],ix=[],s0=o.s0;const v=new T.Vector3,b=Math.floor(s0/PER)*PER;for(let i=-1;i<=n+1;i++){const s=s0+i*ds,w=regionW(s),d=(cx(s+1)-cx(s-1))/2,l=Math.hypot(1,d),X=cx(s),Yy=cy(s);for(const q of offs){const h=hf?hf(s,q):0;P.push(X+q/l-o.p.x,Yy+h-o.p.y,-s+q*d/l-o.p.z);U.push(q,s-b);R.push(w[0],w[1],w[2],w[3]);Hh.push(h)}}
  for(let i=0;i<n+2;i++)for(let j=0;j<nv-1;j++){const a=i*nv+j,c=a+nv;ix.push(a,a+1,c,c,a+1,c+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('aR',new T.Float32BufferAttribute(R,4));if(hf)g.setAttribute('aH',new T.Float32BufferAttribute(Hh,1));g.setIndex(ix);g.computeVertexNormals();const row=(nv-1)*6;g.setIndex(ix.slice(row,ix.length-row));
  const m=new T.Mesh(g,mat);m.position.copy(o.p);m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();this.g.add(m);return m}
 build(i,k){if(this.ch[k])this.freeChunk(this.ch[k]);this.map[k]=i;const s0=i*CL,o={s0,p:at(s0,0)},M=this.ch[k]=[],q=this.q,ds=q>1?3:q?4:6,r=rng(i*7919+13),reg=regionAt(s0+CL/2),W=regionW(s0+CL/2),city=W[1]>.5;
  M.push(this.ribbon(o,[-8.6,-7,-3.5,0,3.5,7,8.6],q?4:6,null,this.rm));
  const R=q?[8.4,9,10,11,12.5,14,16,18,21,24,28,32,37,43,50,58,68,80,95,115,140,170,210,260,340,460,650]:[8.4,9,10.5,12.5,16,21,28,37,50,68,95,140,210,340,650];const hf=city&&W[1]>.999?(s,x)=>Math.abs(x)<8.45?-.02:.14:ground;const RC=[8.4,8.5,14,24,60,200];
  const t1=this.ribbon(o,city&&W[1]>.999?RC:R,ds,hf,this.tm),t2=this.ribbon(o,(city&&W[1]>.999?RC:R).map(x=>-x).reverse(),ds,hf,this.tm);t1.castShadow=t2.castShadow=q>1&&!city;M.push(t1,t2);
  // bariyer
  const pf=[[0,.44],[.07,.49],[.07,.55],[0,.61],[.07,.67],[.07,.73],[0,.78]];for(const sg of[-1,1]){const g=grid(q?24:16,6,(u,v)=>{const s=s0+u*CL,e=pf[Math.round(v*6)],p=at(s,sg*(9.2-e[0]),e[1]);return[p.x-o.p.x,p.y-o.p.y,p.z-o.p.z]});if(!city){const m=new T.Mesh(g,this.railM);m.position.copy(o.p);m.receiveShadow=true;m.castShadow=q>1;this.g.add(m);M.push(m)}}
  const L={};for(const n in this.pools)L[n]=[];const near=(s,x,sc,sy)=>mat4(at(s,x,ground(s,x)-.05),r()*6.283,sc,sy||sc,sc),rs=()=>s0+r()*CL;
  if(!city)for(let j=0;j<48;j++){const sg=j%2?1:-1,s=s0+(j>>1)*4;L.post.push({m:mat4(at(s,sg*9.27,.4),heading(s)+(sg>0?Math.PI:0),1)})}
  const put=(k,n,fn)=>{for(let j=0;j<n;j++){const m=near(rs(),fn(),.75+r()*.45);L[k].push({m});if(L[k+'w'])L[k+'w'].push({m})}};
  if(reg==0){for(const k of['pine0','pine1'])put(k,3+r()*3|0,()=>r()<.36?-(12.5+r()*7):13+r()*r()*90);put('cyp',r()*8|0,()=>13+r()*r()*60);for(const k of['bush0','bush1'])for(let j=0;j<34;j++)L[k].push({m:near(rs(),r()<.35?-(10.6+r()*9):11.4+r()*r()*120,.45+r()*.9)});for(let j=0;j<4;j++)L.rock.push({m:near(rs(),12+r()*50,.4+r()*1.6)})}
  if(reg==2){for(const k of['fir0','fir1'])put(k,16,()=>(r()<.42?-1:1)*(12.5+r()*r()*95));for(let j=0;j<20;j++)L.bush0.push({m:near(rs(),(r()<.5?-1:1)*(10.8+r()*40),.4+r()*.8)});for(let j=0;j<12;j++)L.rock.push({m:near(rs(),(r()<.4?-1:1)*(12+r()*60),.4+r()*2.4)})}
  if(reg==3){for(let j=0;j<7;j++)L.cactus.push({m:near(rs(),(r()<.5?-1:1)*(12+r()*r()*75),.7+r()*.9)});for(let j=0;j<16;j++)L.bush1.push({m:near(rs(),(r()<.5?-1:1)*(10.8+r()*60),.3+r()*.5)});for(let j=0;j<12;j++)L.rock.push({m:near(rs(),(r()<.5?-1:1)*(12+r()*70),.3+r()*2.2)})}
  if(this.pools.grass&&reg!=1){const n=reg==3?this.ng*.2:this.ng;for(let j=0;j<n;j++){const l=r()<.5,x=l?-(9.5+r()*r()*(reg==2?20:13)):9.5+r()*r()*22;L.grass.push({m:near(rs(),x,.6+r()*.7,(.6+r()*.7)*(.6+r()*.9))})}}
  const GP=this.glow.geometry.attributes.position;
  for(let j=0;j<6;j++){const sg=j%2?1:-1,s=s0+16+(j>>1)*32,idx=k*6+j;if(city){const m=mat4(at(s,sg*9.6),heading(s)+(sg<0?Math.PI:0),1);L.lamp.push({m});L.head.push({m});const p=at(s,sg*6.7,8.78);GP.setXYZ(idx,p.x,p.y,p.z)}else GP.setXYZ(idx,0,-9999,0)}GP.needsUpdate=true;
  if(city){for(const sd of[-1,1])for(let row=0;row<(q?4:2);row++){let s=s0;while(s<s0+CL-7){const w=Math.min(s0+CL-s,16+r()*15),d=16+r()*12,h=(row?26:13)+Math.pow(r(),2)*(38+row*38),x=sd*(24+row*34+r()*(row?5:1.5)+d/2),yaw=heading(s+w/2),seed=r();L.build.push({m:mat4(at(s+w/2,x,-.6),yaw,d,h,w-.5-(row?r()*4:0)),aS:[seed,row?0:.3+r()*.7]});
    if(!row&&r()<.6&&L.sign.length<8){const e=r()*8|0,v=r()<.4;if(v)L.sign.push({m:new T.Matrix4().compose(at(s+1.4,x-sd*(d/2+1),9),new T.Quaternion().setFromEuler(new T.Euler(0,yaw,Math.PI/2,'YXZ')),new T.Vector3(5.4,1.0,1)),aI:[e]});else L.sign.push({m:mat4(at(s+w/2,x-sd*(d/2+.2),5.5),yaw-sd*Math.PI/2,8.4,1.25,1),aI:[e]})}s+=w}}}
  for(const n in this.pools)this.pools[n].fill(k,L[n])}
 frame(p,s,dt){const n=S.night.value;this.sea.position.set(p.x,-27,p.z);this.so.value.set(((p.x%1024)+1024)%1024,((p.z%1024)+1024)%1024);const w=regionW(s),w2=regionW(s+500);this.sea.visible=w[0]>0||w2[0]>0;this.mount.position.set(p.x,0,p.z);this.mount.material.uniforms.uSea.value=this.sea.visible?1:0;this.mount.visible=w[1]<.9;
  this.hm.color.setRGB(.25+6.7*n,.25+4.4*n,.25+2.2*n);this.glow.material.color.setRGB(1.0*n,.58*n,.27*n);this.glow.visible=n>.05;if(this.pools.grass)this.pools.grass.m.material.color.setRGB(...(w[2]>.5?[.48,.60,.36]:[1,1,1]));this.pools.rock.m.material.color.setRGB(...(w[2]>.5?[.2,.195,.19]:w[3]>.5?[.36,.19,.11]:[.2,.14,.09]))}
 dispose(){for(const c of this.ch||[])c&&this.freeChunk(c);for(const k in this.pools)this.pools[k].dispose();this.g.removeFromParent();this.rm.dispose();this.tm.dispose();this.sea.geometry.dispose();this.sea.material.dispose();this.mount.geometry.dispose();this.glow.geometry.dispose();for(const k in this.tx)this.tx[k].dispose()}
}
