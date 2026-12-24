// Gökyüzü, ışık, sis ve hava durumu
import * as T from 'three';
import {noiseTex,lerp} from './util.js';
const v=a=>new T.Vector3(...a);
const MOOD={
 sunset:{sun:[-.30,.125,-1],cZ:[.105,.19,.40],cH:[.78,.50,.40],cG:[1.75,.72,.24],cS:[1.6,.78,.32],st:0,sunC:[1,.44,.16],sunI:4.2,hs:[.27,.37,.60],hg:[.07,.042,.03],hi:1.15,den:.00105,exp:.86,night:0},
 day:{sun:[-.55,.80,-.45],cZ:[.09,.235,.58],cH:[.50,.64,.78],cG:[.66,.70,.74],cS:[1.0,.92,.74],st:0,sunC:[1,.88,.72],sunI:4.3,hs:[.40,.55,.80],hg:[.16,.13,.09],hi:1.25,den:.00080,exp:.74,night:0},
 night:{sun:[.45,.5,-1],cZ:[.006,.010,.024],cH:[.050,.045,.065],cG:[.10,.07,.06],cS:[.02,.03,.05],st:.5,sunC:[.27,.43,1],sunI:.24,hs:[.023,.036,.08],hg:[.02,.013,.008],hi:.75,den:.0019,exp:1.15,night:1}};
export const S={sunD:{value:v([0,1,0])},cZ:{value:v([0,0,0])},cH:{value:v([0,0,0])},cG:{value:v([0,0,0])},cS:{value:v([0,0,0])},st:{value:0},cov:{value:0},nt:{value:null},den:{value:.001},far:{value:800},
 night:{value:0},wet:{value:0},snow:{value:0},refl:{value:0},rf:{value:null},rs:{value:new T.Vector2(1,1)},time:{value:0}};
const SKYF=`uniform vec3 sunD,cZ,cH,cG,cS;uniform float st,cov;uniform sampler2D nt;varying vec3 vD;
vec3 sky(vec3 d){float y=max(d.y,0.);float m=max(dot(d,sunD),0.);
vec3 c=mix(cH,cZ,1.-exp(-y*4.2));float az=max(dot(normalize(d.xz+1e-5),normalize(sunD.xz)),0.);
c=mix(c,cG,pow(az,3.)*exp(-y*7.)*.85);c+=cS*(pow(m,1200.)*30.+pow(m,90.)*.55+pow(m,12.)*.22);
vec2 u=d.xz/(d.y+.10);float n=texture2D(nt,u*.035).r*.62+texture2D(nt,u*.11+.3).g*.28+texture2D(nt,u*.31).g*.12;vec2 sd=normalize(sunD.xz);
float n2=texture2D(nt,(u+sd*.9)*.035).r*.62+texture2D(nt,(u+sd*.35)*.11+.3).g*.28+texture2D(nt,u*.31).g*.12;
float a=smoothstep(.50-cov*.4,.72-cov*.35,n)*smoothstep(.015,.16,d.y);float lit=clamp(.5+(n-n2)*4.5,0.,1.);
vec3 cc=mix(mix(cZ,cH,.45)*.62,mix(cH,cG,.6)*1.05+cS*(.12+pow(m,5.)*.7),lit);c=mix(c,cc,a*.88);
if(st>0.){vec2 g=floor(d.xz/(d.y+.4)*190.);float h=fract(sin(dot(g,vec2(12.98,78.2)))*43758.5);c+=st*step(.9965,h)*(1.-a)*smoothstep(.05,.3,d.y)*fract(h*913.);}
return c;}`;
// Ortak sis: ufuk rengiyle birebir aynı, böylece uzaktaki yol gökyüzünde kaybolur
export function fogHook(s){s.uniforms.fS=S.sunD;s.uniforms.fZ=S.cZ;s.uniforms.fH=S.cH;s.uniforms.fG=S.cG;s.uniforms.fC=S.cS;s.uniforms.fD=S.den;s.uniforms.fF=S.far}
T.Material.prototype.onBeforeCompile=function(s){fogHook(s)};
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFW;\n#endif';
T.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogDepth=length(mvPosition.xyz);vFW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif';
export const FOGFN=`vec3 fogC(vec3 d){float y=max(d.y,0.),m=max(dot(d,fS),0.);vec3 c=mix(fH,fZ,1.-exp(-y*4.2));float az=max(dot(normalize(d.xz+1e-5),normalize(fS.xz)),0.);c=mix(c,fG,pow(az,3.)*exp(-y*7.)*.85);return c+fC*(pow(m,90.)*.45+pow(m,12.)*.22);}`;
T.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fS,fZ,fH,fG,fC;uniform float fD,fF;varying float vFogDepth;varying vec3 vFW;'+FOGFN+'\n#endif';
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
{float ff=1.-exp(-pow(length(vFW)*fD,1.35));ff=max(ff,smoothstep(.70,.985,length(vFW)/fF));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogC(normalize(vFW)),ff);}
#endif`;
export class Sky{
 constructor(scene,ren){this.scene=scene;this.ren=ren;S.nt.value=noiseTex();this.cur={};
  const mat=vs=>new T.ShaderMaterial({uniforms:S,side:T.BackSide,depthWrite:false,fog:false,vertexShader:vs,fragmentShader:SKYF+'void main(){gl_FragColor=vec4(sky(normalize(vD)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  this.dome=new T.Mesh(new T.SphereGeometry(1,48,32),mat('varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}'));this.dome.frustumCulled=false;this.dome.renderOrder=20;scene.add(this.dome);
  scene.fog=new T.FogExp2(0xffffff,.001);
  // yansıma ortamı
  const e=this.env=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(50,40,24),mat('varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}')));
  this.gm=new T.MeshBasicMaterial({color:0x2c2523,fog:false});const g=new T.Mesh(new T.CircleGeometry(48,40),this.gm);g.rotation.x=-Math.PI/2;g.position.y=-1;e.add(g);
  this.nl=new T.Group();e.add(this.nl);const b=(c,x,y,z,w,h,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2,fog:false}));m.position.set(x,y,z);m.lookAt(0,0,0);this.nl.add(m)};
  for(let i=-3;i<4;i++){b(0xffb066,-9,9,i*9,3.4,.9,13);b(0xffb066,9,9,i*9,3.4,.9,13)}for(let i=0;i<16;i++)b([0xff4d7a,0x39c8ff,0xffc070,0xfff0d8][i%4],(i%2?1:-1)*(18+i%3*3),2+i%5*2,-30+i*4.2,3.5,1.1,2);
  this.pm=new T.PMREMGenerator(ren);
  this.sun=new T.DirectionalLight(0xffffff,1);this.sun.shadow.bias=-.0005;this.sun.shadow.normalBias=.07;this.sun.shadow.radius=2.5;scene.add(this.sun,this.sun.target);
  this.hemi=new T.HemisphereLight(0xffffff,0,1);scene.add(this.hemi)}
 shadows(size,range){const s=this.sun;s.castShadow=size>0;this.range=range;if(s.shadow.map){s.shadow.map.dispose();s.shadow.map=null}if(size){s.shadow.mapSize.set(size,size);const c=s.shadow.camera;c.left=c.bottom=-range;c.right=c.top=range;c.near=1;c.far=420;c.updateProjectionMatrix()}}
 set(a,b,t,rain0,snow=0,fog=0){const wet=rain0,rain=Math.min(1,Math.max(rain0,snow*.72,fog*.62)),br=1+snow*.5+fog*.35;const A=MOOD[a],B=MOOD[b],L=k=>A[k].map((x,i)=>lerp(x,B[k][i],t)),l=k=>lerp(A[k],B[k],t);
  const g=x=>{const m=x[0]*.3+x[1]*.5+x[2]*.2;return[m*.92,m*.97,m*1.06]},R=(x,k,q)=>x.map((c,i)=>lerp(c,g(x)[i]*k*br,rain*q));
  S.cZ.value.set(...R(L('cZ'),1.25,.85));S.cH.value.set(...R(L('cH'),.72,.8));S.cG.value.set(...R(L('cG'),.42,.8));S.cS.value.set(...L('cS')).multiplyScalar(1-rain*.93);
  S.sunD.value.set(...L('sun')).normalize();S.st.value=l('st')*(1-rain);S.cov.value=rain;S.den.value=l('den')*(1+wet*.75+snow*1.5+fog*6.5);S.snow.value=snow;S.night.value=l('night');S.wet.value=wet;this.night=l('night');
  this.sun.color.setRGB(...L('sunC'));this.sun.intensity=l('sunI')*(1-rain*.82);this.hemi.color.setRGB(...L('hs'));this.hemi.groundColor.setRGB(...L('hg'));this.hemi.intensity=l('hi')*(1+rain*.25);this.exp=l('exp')*(1+rain*.12);this.rn=rain}
 bake(){const n=this.night;this.nl.visible=n>.35;this.nl.children.forEach(c=>c.material.opacity=1);this.nl.position.y=0;this.gm.color.setRGB(lerp(.025,.004,n),lerp(.019,.004,n),lerp(.016,.005,n));if(n<.35)this.gm.color.multiplyScalar(1+this.hemi.intensity);const o=this.rt;this.rt=this.pm.fromScene(this.env,.004,.1,100,{size:this.bs||256});this.scene.environment=this.rt.texture;if(o)o.dispose()}
 follow(p){const k=this.range*2/2048*8||1;const x=Math.round(p.x/k)*k,z=Math.round(p.z/k)*k;this.sun.target.position.set(x,p.y,z);this.sun.position.copy(this.sun.target.position).addScaledVector(S.sunD.value,200)}
}
