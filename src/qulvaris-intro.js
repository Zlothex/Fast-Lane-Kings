/*! QULVARIS intro v4 · Işık İzleri (WebGL2 görüntü + sentez ses) · © Qulvaris Studios
  Kullanım: <body> etiketinin hemen altına şu satırı koy:
    <script src="qulvaris-intro.js"><\/script>
  Ayarlar (isteğe bağlı, aynı satıra yazılır):
    data-tekrar="her"    her açılışta oynar (normalde sekme başına bir kez)
    data-sessiz          ses çalmaz
  Sağ alttaki kapalı hoparlör, tarayıcı sesi engellediğinde çıkar; dokununca ses gelir.
  Intro sayfa açılır açılmaz başlar. Tarayıcı sesi engellerse ilk dokunuşta/tuşta
  ses, görüntünün o anki yerinden girer.
  Oyunu intro bitince başlatmak için:
    QulvarisIntro.bitince(function(){ oyunuBaslat(); });
  Yazı tipi: Archivo (SIL Open Font License 1.1)
*/
(function(){
var tag=document.currentScript;
function opt(k){return tag&&tag.hasAttribute('data-'+k)?(tag.getAttribute('data-'+k)||'1'):''}
var CB=[],over=0,KEY='qulvaris_intro:'+location.pathname;
function done(){if(over)return;over=1;try{sessionStorage.setItem(KEY,'1')}catch(e){}CB.splice(0).forEach(function(f){try{f()}catch(e){setTimeout(function(){throw e})}})}
window.QulvarisIntro={bitince:function(f){over?setTimeout(f,0):CB.push(f)}};
var seen=0;try{seen=sessionStorage.getItem(KEY)}catch(e){}
if(seen&&opt('tekrar')!=='her'){done();return}

// ---- zaman çizelgesi (saniye) ----
// 1. perde: ışıklar -> logo + gezegenler · 2. perde: QULVARIS / AI STUDIOS yazısı
var HIT=3.55,MID=5.9,TXT=6.65,EXIT=9.1,END=9.9;
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var TAU=6.283185307;

var st=document.createElement('style');
st.textContent="@font-face{font-family:QvArc;font-stretch:62% 125%;font-weight:600;src:url(data:font/woff2;base64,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)}"+`
#qv,#qv *{box-sizing:border-box;margin:0;padding:0}
#qv{position:fixed;inset:0;z-index:2147483000;background:#020207;overflow:hidden;cursor:default;font:600 16px/1 QvArc,'Arial Black',system-ui,sans-serif;color:#f3f6ff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:none}
#qv.open{pointer-events:none}
#qv canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#qv .w,#qv .t{position:absolute;left:0;right:0;text-align:center;white-space:nowrap;pointer-events:none}
#qv .w{letter-spacing:.05em;padding-left:.05em;opacity:0;will-change:transform,opacity}
#qv .w i{display:inline-block;font-style:normal;opacity:0;will-change:transform,opacity,filter}
#qv .s{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#dfe8ff;background:rgba(120,140,255,.16);opacity:0;transition:opacity .4s;pointer-events:none}
#qv.mute .s{opacity:.85}
#qv .t{font-variation-settings:'wdth' 112;letter-spacing:.42em;padding-left:.42em;color:#cdd8f7;opacity:0}
`;
document.head.appendChild(st);

var S=document.createElement('div');S.id='qv';
S.innerHTML='<canvas></canvas><div class="w" role="img" aria-label="QULVARIS"></div><p class="t">AI STUDIOS</p><div class="s" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/></svg></div>';
(document.body||document.documentElement).appendChild(S);
var cv=S.querySelector('canvas'),wd=S.querySelector('.w'),tg=S.querySelector('.t'),L=[];
'QULVARIS'.split('').forEach(function(c){var i=document.createElement('i');i.textContent=c;wd.appendChild(i);L.push(i)});

function cl(v){return v<0?0:v>1?1:v}
function sm(a,b,v){v=cl((v-a)/(b-a));return v*v*(3-2*v)}
function mix(a,b,k){return a+(b-a)*k}
function out(k,p){return 1-Math.pow(1-cl(k),p)}

// ---- yerleşim ----
var W=0,H=0,vm=0,U=0,cy0=0,cy1=0,Q=1,maxPx=2.8e6;
function layout(){
  W=S.clientWidth||innerWidth;H=S.clientHeight||innerHeight;vm=Math.min(W,H);
  U=vm*(W<H?.3:.265);cy0=H/2;
  var fs=Math.min(W*.86,vm*1.3)/7.02,tf=Math.max(10,fs*.135);
  wd.style.fontSize=fs+'px';wd.style.top=(H/2-fs*.62)+'px';
  tg.style.fontSize=tf+'px';tg.style.top=(H/2+fs*.5)+'px';
  if(R)R.size();
}

// ---- WebGL2 ----
var COL=[[.07,.8,1],[.3,.075,1]];
var RING=[[.34,0],[.54,1],[.74,0],[.94,1]];
// ışık küreleri -> halkaları çizer -> gezegen olur
// [halka yarıçapı, yörünge, faz, yön, gezegen boyu, renk, tohum]
var ORB=[[.34,1.22,0,1,.125,0,1.3],[.54,1.5,.5,-1,.1,1,4.1],[.74,1.22,TAU/3,1,.078,0,7.7],[.94,1.5,.5+TAU/3,-1,.07,1,2.6],[.74,1.22,TAU*2/3,1,.095,0,9.2],[.94,1.5,.5+TAU*2/3,-1,.085,1,5.5]];
var PC=[[[.05,.3,.5],[.45,.9,1]],[[.22,.1,.5],[.85,.6,1]],[[.02,.2,.28],[.3,.85,.8]],[[.35,.12,.42],[1,.62,.85]],[[.1,.22,.6],[.75,.88,1]],[[.12,.06,.36],[.55,.4,1]]];
function path(o,i,u,act){
  if(act){var v=(u-TXT-i*.09)*7-4.3;return [o[3]*v,o[3]*(.5+.1*i)*Math.cos(v*.42)+.05*Math.sin(v+i),.9*Math.sin(v*.5+i)]}
  var q=1-sm(.3,2.75,u),k=sm(HIT-.05,HIT+1.15,u),a=o[2]+.42*u+5*Math.tanh((u-2.65)/.75),r=mix(o[0],o[1],k);
  var w=o[2]*1.7+i;
  return [Math.cos(a)*(r+q*(1.35+.55*Math.sin(u*1.3+w))),o[3]*Math.sin(a)*(r+q*(.35+.5*Math.sin(u*1.1+w*2))),q*Math.sin(a+w)*1.7];
}
var R=null;
function gl2(){
  var g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'});
  if(!g)return null;
  var hdr=g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float');
  g.getExtension('OES_texture_float_linear');
  var IF=hdr?g.RGBA16F:g.RGBA8,TY=hdr?g.HALF_FLOAT:g.UNSIGNED_BYTE;
  var HD='#version 300 es\nprecision highp float;\n';
  function prog(v,f){
    var p=g.createProgram();[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]].forEach(function(a){var s=g.createShader(a[0]);g.shaderSource(s,HD+a[1]);g.compileShader(s);g.attachShader(p,s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s))});
    g.bindAttribLocation(p,0,'q');g.linkProgram(p);
    if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error('link');
    var u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);
    for(var i=0;i<n;i++){var x=g.getActiveUniform(p,i).name;u[x]=g.getUniformLocation(p,x)}
    return {p:p,u:u};
  }
  var FS='out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}';
  var obj=prog(`in vec2 q;uniform float uMode,uR,uA,uB,uD,uS;uniform vec2 uF;uniform vec3 uP;uniform mat3 uM,uQ;
centroid out vec3 vW,vN,vL;centroid out vec2 vP;
void main(){
  float a=q.x*6.2831853,b=q.y*6.2831853;vec3 l,n;
  if(uMode<.5||uMode>2.5){
    float c=cos(b),s=sin(b),ac=max(abs(c),1e-5),as=max(abs(s),1e-5);
    vec2 p=vec2(sign(c)*pow(ac,.46)*uA,sign(s)*pow(as,.46)*uB);
    vec2 m=normalize(vec2(sign(c)*pow(ac,1.54)/uA,sign(s)*pow(as,1.54)/uB));
    vec3 e=vec3(cos(a),sin(a),0);
    l=e*(uR+p.x)+vec3(0,0,p.y);n=e*m.x+vec3(0,0,m.y);vP=vec2(p.x/uA,q.x);
  }else{
    float t=q.y*3.14159265;n=vec3(sin(t)*cos(a),sin(t)*sin(a),cos(t));l=n*uR;vP=vec2(0);
  }
  vL=n;vW=uM*(uQ*l+uP);vN=uM*(uQ*n);
  float z=uD-vW.z;
  gl_Position=vec4(uF*vW.xy+vec2(0,uS*z),z*1.002-.08,z);
}`,`centroid in vec3 vW,vN,vL;centroid in vec2 vP;uniform float uMode,uD,uE,uWp,uCore,uLt,uDof,uT,uFoc;uniform vec3 uC,uK1,uK2,uPw;uniform float uSe,uHt;out vec4 o;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1)*.28+n3(p*4.3)*.17;}
float bx(vec3 d,vec3 c,vec3 u,vec2 h,float s){
  c=normalize(c);float k=dot(d,c);if(k<=0.)return 0.;
  vec3 x=normalize(cross(u,c)),y=cross(c,x);vec2 p=abs(vec2(dot(d,x),dot(d,y))/k);
  vec2 r=smoothstep(h+s,h-s,p);return r.x*r.y;
}
vec3 env(vec3 d){
  float a=uT*.35;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));d.xz=r*d.xz;
  vec3 c=mix(vec3(.008,.008,.02),vec3(.05,.06,.11),smoothstep(-.6,1.,d.y));
  c+=vec3(1.,1.02,1.1)*3.4*bx(d,vec3(-.25,.9,.5),vec3(0,0,1),vec2(.9,.16),.1);
  c+=vec3(.12,.75,1.)*2.6*bx(d,vec3(-1.,.12,.35),vec3(0,1,0),vec2(.2,1.1),.16);
  c+=vec3(.42,.14,1.)*3.2*bx(d,vec3(1.,-.1,.3),vec3(0,1,0),vec2(.26,1.2),.18);
  c+=vec3(.7,.8,1.)*1.2*bx(d,vec3(.35,-.9,.4),vec3(0,0,1),vec2(.7,.07),.06);
  c+=vec3(.2,.24,.42)*.55*smoothstep(.3,1.,dot(d,normalize(vec3(.25,.35,1.))));
  return c;
}
void main(){
  vec3 N=normalize(vN);float va=smoothstep(.12,.9,length(fwidth(N)));vec3 V=normalize(vec3(0,0,uD)-vW);if(dot(N,V)<0.)N=-N;
  float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.);vec3 r=reflect(-V,N),c;
  if(uMode<.5){
    vec3 f0=mix(vec3(.56,.58,.66),uC,.42);
    // hafif film rengi: açıya göre ton kayar
    vec3 ir=.5+.5*cos(6.2832*(nv*.9+vec3(.55,.75,.95)));
    c=min(mix(env(r),vec3(.16,.2,.36),va),vec3(1.9))*mix(f0,vec3(1),fr*(1.-va))*mix(vec3(1),.6+.8*ir,.35)*uLt;
    vec3 Lc=-vW;float d2=dot(Lc,Lc);Lc/=sqrt(d2);
    float df=max(dot(N,Lc),0.),sp=pow(max(dot(r,Lc),0.),24.)*(1.-va);
    c+=(vec3(.35,.8,1.)*df*.32+vec3(.8,.95,1.)*sp*1.1)*f0*uCore*.34/(.12+d2);
    float face=smoothstep(.7,.95,abs(vL.z)),w=fwidth(vP.x)+.05;
    float g=face*(1.-smoothstep(.46-w*.5,.46+w*.5,abs(vP.x)));
    c*=1.-.82*g;
    float an=abs(fract(vP.y+.25)-.5)*2.;               // ışık alttan başlayıp iki yandan dolar
    float lit=smoothstep(uWp*1.15,uWp*1.15-.12,1.-an)*step(.001,uWp);
    float tip=lit*(1.-smoothstep(0.,.16,uWp*1.15-(1.-an)))*step(uWp,.999);
    c+=g*(uC*uE*lit+vec3(.8,.95,1.)*tip*5.);
    c+=(1.-g)*uC*uE*.05*lit;
  }else if(uMode<1.5){
    vec3 k=mix(vec3(.16,.86,1.),vec3(.36,.12,1.),smoothstep(-.9,.9,vL.x*.7-vL.y*.7));
    c=(k*1.5+vec3(.5,.6,.7)*pow(nv,3.)*.8)*uCore+env(r)*.2*uLt;
  }else if(uMode<2.5){
    // gezegen: merkez ışığıyla aydınlanan yüzey, bulut kuşakları, atmosfer
    float a=uT*.25+uSe;vec3 s=vL;s.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*s.xz;
    float f=fb(s*2.6+uSe*7.),bd=sin((s.y+.16*f)*(5.+3.*fract(uSe*3.7))+uSe*4.)*.5+.5,k=smoothstep(.2,.8,mix(f,bd,.35+.4*fract(uSe*1.9)));
    vec3 al=mix(uK1,uK2,k);
    vec3 Lc=normalize(-uPw+vec3(0,0,.55));float d=dot(N,Lc),lit=smoothstep(-.18,.95,d);
    c=al*(lit*1.5+.035)*uLt;
    c+=uC*pow(1.-nv,2.6)*(.25+1.5*smoothstep(-.4,.7,d))*uLt;
    c+=vec3(.7,.85,1.)*pow(max(dot(r,Lc),0.),30.)*.35*(1.-k)*uLt;
    c=mix(c,(uC*1.6+vec3(.5,.6,.7)*nv)*2.2,uHt);
  }else{
    vec3 Lc=normalize(-uPw+vec3(0,0,.8));
    c=mix(uK2,uC,.3)*(.35+.65*abs(dot(N,Lc)))*(.65+.35*sin(vP.x*9.))*uLt;
  }
  float z=uD-vW.z;
  o=vec4(c,clamp((abs(z-uFoc)-.12)/z*1.5,0.,1.)*uDof);
}`);
  var fog=prog(FS,`in vec2 uv;uniform vec2 uX,uSz;uniform float uI,uU,uT,uCo;uniform vec3 uO[6];uniform vec3 uOc[6];out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){vec2 p=(uv*uSz-uX)/uU;float r=length(p);
 vec2 w=vec2(f2(p*.55+uT*.05),f2(p*.55+7.-uT*.04));
 float f=f2(p*.7+w*1.8+vec2(uT*.06,-uT*.03)),d=smoothstep(.25,.85,f);
 vec3 c=mix(vec3(.004,.016,.075),vec3(.04,.014,.13),smoothstep(-2.5,2.5,p.x-p.y*.6+(w.x-.5)*3.))*(.12+1.5*d*d);
 c+=vec3(.01,.05,.16)*exp(-r*.45)*(.4+d);
 for(int i=0;i<6;i++){float q=length(p-uO[i].xy);c+=uOc[i]*(.012+.075*d)*uO[i].z/(.12+q*q);}
 c+=mix(vec3(.05,.42,.62),vec3(.2,.07,.68),smoothstep(-1.6,1.6,p.x*.8-p.y*.6))*(exp(-r*.95)*.2+exp(-r*.32)*.04)*(.45+d)*uCo;
 o=vec4(c*uI*.3,0.);}`);
  var cp=prog(FS,'in vec2 uv;uniform sampler2D a;out vec4 o;void main(){o=vec4(texture(a,uv).rgb,0.);}');
  // ışık izi şeritleri (kameraya dönük, saç teli gibi 5 kat)
  var PTH=`uniform float uD,uS,uHIT,uAct;uniform vec2 uF,uRz;uniform mat3 uM;uniform vec4 uA1[6];uniform vec3 uCl[6];uniform float uRo[6];
vec3 path(int i,float u,float s){
  vec4 o=uA1[i];if(uAct>0.){float n=float(i),x=(u-uAct-n*.09)*7.-4.3;return vec3(o.w*x,o.w*(.5+.1*n)*cos(x*.42)+.05*sin(x+n),.9*sin(x*.5+n))+.05*s*vec3(0,sin(x*1.3+s*4.),cos(x+s*3.));}
  float q=1.-smoothstep(.3,2.75,u),k=smoothstep(uHIT-.05,uHIT+1.15,u),a=o.z+.42*u+5.*tanh((u-2.65)/.75),r=mix(o.x,o.y,k),w=o.z*1.7+float(i);
  vec3 p=vec3(cos(a)*(r+q*(1.35+.55*sin(u*1.3+w))),o.w*sin(a)*(r+q*(.35+.5*sin(u*1.1+w*2.))),q*sin(a+w)*1.7);
  float m=(.02+.075*q)*s;return p+m*vec3(sin(u*2.7+s*5.+w),cos(u*2.3+s*7.+w),sin(u*1.9+s*3.));
}
vec4 pj(vec3 w){w=uM*w;float z=uD-w.z;return vec4(uF*w.xy+vec2(0,uS*z),z*1.002-.08,z);}`;
  var tra=prog('in vec2 q;uniform float uT,uL,uOb;out vec2 vQ;out vec3 vC;out float vI;\n'+PTH+`
void main(){
  int i=gl_InstanceID/5,s=gl_InstanceID-i*5;float sf=float(s)*.5*(s%2==0?1.:-1.),wd,u=max(uT-q.x*uL*(s==0?1.:.82-.09*float(s)),0.),e=.012;
  vec3 P0,P1;
  if(uOb>0.){i=gl_InstanceID/5;float R=i==0?1.22:1.5,a=q.x*6.2831853;P0=R*vec3(cos(a),sin(a),0);P1=R*vec3(cos(a+.03),sin(a+.03),0);wd=.006;vI=uOb;vC=uCl[i];}
  else{P0=path(i,u,sf);P1=path(i,u+e,sf);wd=s==0?.03:.011;vI=(s==0?1.:.4)*step(.001,uT-q.x*uL)*smoothstep(0.,.5,uT);vC=uCl[i];}
  vec4 a=pj(P0),b=pj(P1);vec2 d=(b.xy/max(b.w,.05)-a.xy/max(a.w,.05))*uRz;d=length(d)>1e-5?normalize(d):vec2(1,0);
  float tp=uOb>0.?1.:mix(1.,.25,q.x),px=wd*tp*uF.y*uRz.y*.5/max(a.w,.2),mn=1.1;vI*=min(1.,px/mn);px=max(px,mn)*2.2;
  a.xy+=vec2(-d.y,d.x)*(q.y*2.-1.)*px/uRz*2.*a.w;vQ=vec2(uOb>0.?.62:q.x,q.y*2.-1.);
  if(a.w<.1)a=vec4(2,2,2,1);gl_Position=a;
}`,`in vec2 vQ;in vec3 vC;in float vI;uniform float uG;out vec4 o;
void main(){float y=vQ.y*2.2,g=exp(-y*y*1.6)-.0004,a=pow(1.-vQ.x,1.7);vec3 c=vC*2.6+vec3(.75,.9,1.)*4.*pow(1.-vQ.x,14.);o=vec4(max(c*g*a*vI*uG,0.),0.);}`);
  var hd=prog('uniform float uT,uHR,uHI;out vec2 vQ;out vec3 vC;out float vI;\n'+PTH+`
void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;int i=gl_InstanceID;vec4 a=pj(path(i,uT,0.));float z=max(a.w,.2);
 a.xy+=c*uF*uHR*(a.w/z);vQ=c;vC=uCl[i];vI=uHI*smoothstep(0.,.6,uT);if(a.w<.1)a=vec4(2,2,2,1);gl_Position=a;}`,`in vec2 vQ;in vec3 vC;in float vI;out vec4 o;
void main(){float r=length(vQ);if(r>1.)discard;float e=1.-r;e*=e;o=vec4((vC*(.05/(r*r+.03))*e+vec3(.9,.97,1.)*smoothstep(.17,.06,r)*4.*smoothstep(.08,.6,vI))*vI,0.);}`);
  var dst=prog(`uniform float uD,uS,uT,uK;uniform vec2 uF,uRz;out float vA;out vec3 vC;
float h(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
void main(){float n=float(gl_VertexID);vec3 p=vec3(h(n)*9.-4.5,h(n+400.)*6.-3.,h(n+800.)*9.-6.);p+=vec3(sin(uT*.2+n),cos(uT*.17+n*2.),sin(uT*.13+n*3.))*.12;
 float z=uD-p.z;gl_Position=vec4(uF*p.xy+vec2(0,uS*z),0,z);if(z<.25)gl_Position=vec4(2,2,2,1);
 float c=clamp(abs(z-6.)/max(z,.3)*.5,0.,1.),s=(.010+.05*c*h(n+99.))*uF.y*uRz.y*.5/max(z,.25);gl_PointSize=clamp(s*2.,1.4,uRz.y*.07);
 vA=uK*(.25+.75*h(n+55.))*(.6+.4*sin(uT*1.4+n*5.))*mix(.8,.1,c);vC=mix(vec3(.25,.6,1.),vec3(.6,.4,1.),h(n+7.));}`,`in float vA;in vec3 vC;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(vC*smoothstep(1.,.3,r)*vA,0.);}`);
  var dn=prog(FS,`in vec2 uv;uniform sampler2D a;uniform vec2 h;out vec4 o;
void main(){vec4 s=texture(a,uv)*4.;s+=texture(a,uv+h)+texture(a,uv-h)+texture(a,uv+vec2(h.x,-h.y))+texture(a,uv+vec2(-h.x,h.y));o=min(s/8.,vec4(40.));}`);
  var up=prog(FS,`in vec2 uv;uniform sampler2D a,b;uniform vec2 h;uniform float k;out vec4 o;
void main(){vec4 s=texture(a,uv+vec2(-h.x*2.,0))+texture(a,uv+vec2(h.x*2.,0))+texture(a,uv+vec2(0,h.y*2.))+texture(a,uv+vec2(0,-h.y*2.));
 s+=2.*(texture(a,uv+h)+texture(a,uv-h)+texture(a,uv+vec2(h.x,-h.y))+texture(a,uv+vec2(-h.x,h.y)));o=mix(texture(b,uv),s/12.,k);}`);
  var fin=prog(FS,`in vec2 uv;uniform sampler2D a,b,d1,d2;uniform vec2 uX,uSz;uniform float uWv,uWa,uHo,uGl,uFl,uU,uSd,uPx;out vec4 o;
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 p=uv*uSz-uX;float r=length(p);vec2 n=p/max(r,1.);
 float w=(r-uWv)/(uU*.34),wv=exp(-w*w)*uWa;
 vec2 q=uv-n*wv*w*uU*.16/uSz;
 vec4 s=texture(a,q);vec4 m1=texture(d1,q),m2=texture(d2,q);
 float k=max(s.a,m2.a*1.15);
 vec3 c=mix(s.rgb,m1.rgb,smoothstep(.02,.3,k));c=mix(c,m2.rgb,smoothstep(.3,.8,k));
 c+=texture(b,q).rgb*uGl;
 c+=mix(vec3(.1,.7,1.),vec3(.35,.12,1.),smoothstep(-1.,1.,n.x))*exp(-w*w*9.)*uWa*.3;
 c+=vec3(.5,.8,1.)*uFl*exp(-r/(uU*.62));
 vec2 e=uv-.5;c*=1.-dot(e,e)*.9;
 c=pow(aces(c),vec3(1./2.2));
 c+=(hs(gl_FragCoord.xy+uSd)-.5)*.022;
 float ho=uHo>0.?smoothstep(uHo-1.5*uPx,uHo+1.5*uPx,r):1.;
 float rim=uHo>0.?exp(-max(uHo-r,0.)/(uU*.10+uHo*.05))*.55*(1.-ho):0.;
 o=vec4(max(c,0.)*ho+vec3(.3,.7,1.)*rim*.35,ho+rim*.2);
}`);
  // ızgara
  function grid(nu,nv){
    var v=[],ix=[],i,j;for(j=0;j<=nv;j++)for(i=0;i<=nu;i++)v.push(i/nu,j/nv);
    for(j=0;j<nv;j++)for(i=0;i<nu;i++){var a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,a+1,b,b+1)}
    var o={n:ix.length,v:g.createVertexArray()};g.bindVertexArray(o.v);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);
    g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW);
    g.bindVertexArray(null);return o;
  }
  var ring=grid(220,48),ball=grid(56,36),rib=grid(260,1),quad=g.createVertexArray();
  var res=[],ms,dp,mf,sc,fg,D=[],Up=[],w=0,h=0;
  function tex(tw,th){
    var t=g.createTexture(),f=g.createFramebuffer();res.push([t,f]);
    g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,IF,tw,th);
    [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(a){g.texParameteri(g.TEXTURE_2D,a[0],a[1])});
    g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);
    return {t:t,f:f,w:tw,h:th};
  }
  function size(){
    var d=Math.min(devicePixelRatio||1,2),px=W*H*d*d;if(px>maxPx)d*=Math.sqrt(maxPx/px);d*=Q;
    var nw=Math.max(2,Math.round(W*d)),nh=Math.max(2,Math.round(H*d));
    if(nw===w&&nh===h)return;w=nw;h=nh;cv.width=w;cv.height=h;
    res.forEach(function(r){g.deleteTexture(r[0]);g.deleteFramebuffer(r[1])});res=[];
    if(ms){g.deleteRenderbuffer(ms);g.deleteRenderbuffer(dp);g.deleteFramebuffer(mf)}
    var sp=Math.min(4,(g.getInternalformatParameter(g.RENDERBUFFER,IF,g.SAMPLES)||[0])[0]||0);
    ms=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,ms);g.renderbufferStorageMultisample(g.RENDERBUFFER,sp,IF,w,h);
    dp=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,dp);g.renderbufferStorageMultisample(g.RENDERBUFFER,sp,g.DEPTH_COMPONENT24,w,h);
    mf=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,mf);
    g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,ms);
    g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,dp);
    sc=tex(w,h);fg=tex(Math.max(2,w>>2),Math.max(2,h>>2));D=[];Up=[];
    for(var i=0,a=w,b=h;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);D.push(tex(a,b));Up.push(tex(a,b))}
  }
  function bind(p,u,t,n){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t.t);g.uniform1i(p.u[u],n)}
  function to(t){g.bindFramebuffer(g.FRAMEBUFFER,t?t.f:null);g.viewport(0,0,t?t.w:w,t?t.h:h)}
  function draw(f){
    var k=w/W,X=[w/2,h-f.cy*k],u=U*k,Fy=u*2*6/h,Fx=u*2*6/w;
    g.bindVertexArray(quad);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);
    // sis (1/4 çözünürlük), küreler sisi aydınlatır
    to(fg);g.useProgram(fog.p);var k4=fg.h/h;g.uniform2f(fog.u.uX,X[0]*k4,X[1]*k4);g.uniform2f(fog.u.uSz,fg.w,fg.h);g.uniform1f(fog.u.uI,f.fog);g.uniform1f(fog.u.uCo,f.haze);g.uniform1f(fog.u.uT,f.t);g.uniform1f(fog.u.uU,u*k4*6/f.fd);
    var lo=[],lc=[];f.p.forEach(function(p,i){var m=f.g,x=m[0]*p[0]+m[3]*p[1]+m[6]*p[2],y=m[1]*p[0]+m[4]*p[1]+m[7]*p[2],z=m[2]*p[0]+m[5]*p[1]+m[8]*p[2],q=Math.max(f.D,2.6)/Math.max(f.D-z,.5);lo.push(x*q,y*q,f.gl*Math.min(q,2.5));lc=lc.concat(COL[ORB[i][5]])});
    g.uniform3fv(fog.u['uO[0]'],lo);g.uniform3fv(fog.u['uOc[0]'],lc);g.drawArrays(g.TRIANGLES,0,3);
    g.bindFramebuffer(g.FRAMEBUFFER,mf);g.viewport(0,0,w,h);g.clear(g.DEPTH_BUFFER_BIT);
    g.useProgram(cp.p);bind(cp,'a',fg,0);g.drawArrays(g.TRIANGLES,0,3);
    var sh=X[1]/h*2-1,add=function(){g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE)};
    add();g.useProgram(dst.p);g.uniform2f(dst.u.uF,Fx,Fy);g.uniform2f(dst.u.uRz,w,h);g.uniform1f(dst.u.uD,f.D);g.uniform1f(dst.u.uS,sh);g.uniform1f(dst.u.uT,f.t);g.uniform1f(dst.u.uK,f.dust);g.drawArrays(g.POINTS,0,260);g.disable(g.BLEND);
    g.enable(g.DEPTH_TEST);g.useProgram(obj.p);var o=obj.u,I=[1,0,0,0,1,0,0,0,1];
    g.uniform2f(o.uF,Fx,Fy);g.uniform1f(o.uD,f.D);g.uniform1f(o.uS,sh);g.uniform1f(o.uCore,f.core);g.uniform1f(o.uLt,f.lt);g.uniform1f(o.uDof,0);g.uniform1f(o.uFoc,f.D);g.uniform1f(o.uT,f.t);
    g.uniformMatrix3fv(o.uM,false,f.g);g.uniformMatrix3fv(o.uQ,false,I);g.uniform3f(o.uP,0,0,0);
    if(f.th>.01){g.bindVertexArray(ring.v);g.uniform1f(o.uMode,0);g.uniform1f(o.uA,.043*f.th);g.uniform1f(o.uB,.075*f.th);
    RING.forEach(function(r,i){g.uniform1f(o.uR,r[0]);g.uniform3fv(o.uC,COL[r[1]]);g.uniform1f(o.uE,f.e[i]);g.uniform1f(o.uWp,1);g.drawElements(g.TRIANGLES,ring.n,g.UNSIGNED_SHORT,0)})}
    g.bindVertexArray(ball.v);
    if(f.cr>.002){g.uniform1f(o.uMode,1);g.uniform1f(o.uR,f.cr);g.drawElements(g.TRIANGLES,ball.n,g.UNSIGNED_SHORT,0)}
    if(f.pl>.01)ORB.forEach(function(b,i){var p=f.p[i],m=f.g;g.uniform1f(o.uMode,2);g.uniform3fv(o.uP,p);
      g.uniform3f(o.uPw,m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2],m[2]*p[0]+m[5]*p[1]+m[8]*p[2]);
      g.uniform3fv(o.uC,COL[b[5]]);g.uniform3fv(o.uK1,PC[i][0]);g.uniform3fv(o.uK2,PC[i][1]);g.uniform1f(o.uSe,b[6]);g.uniform1f(o.uHt,f.heat);g.uniform1f(o.uR,b[4]*f.pl);
      g.uniformMatrix3fv(o.uQ,false,rot(.35,b[6]));g.drawElements(g.TRIANGLES,ball.n,g.UNSIGNED_SHORT,0);
      if(i===1){g.bindVertexArray(ring.v);g.uniform1f(o.uMode,3);g.uniformMatrix3fv(o.uQ,false,rot(1.15,.3));g.uniform1f(o.uR,b[4]*1.75*f.pl);g.uniform1f(o.uA,b[4]*.34*f.pl);g.uniform1f(o.uB,.002);g.drawElements(g.TRIANGLES,ring.n,g.UNSIGNED_SHORT,0);g.bindVertexArray(ball.v)}
    });
    // izler ve ışık başları
    add();g.depthMask(false);var A1=[],Cl=[];ORB.forEach(function(b){A1.push(b[0],b[1],b[2],b[3]);Cl=Cl.concat(COL[b[5]])});
    [tra,hd].forEach(function(p,n){g.useProgram(p.p);var z=p.u;g.uniform2f(z.uF,Fx,Fy);g.uniform2f(z.uRz,w,h);g.uniform1f(z.uD,f.D);g.uniform1f(z.uS,sh);g.uniform1f(z.uHIT,HIT);g.uniform1f(z.uAct,f.act?TXT:0);g.uniform1f(z.uT,f.t);g.uniformMatrix3fv(z.uM,false,f.g);g.uniform4fv(z['uA1[0]'],A1);g.uniform3fv(z['uCl[0]'],Cl);
      if(!n){g.bindVertexArray(rib.v);g.uniform1f(z.uL,f.len);g.uniform1f(z.uG,f.tr);g.uniform1f(z.uOb,0);g.drawElementsInstanced(g.TRIANGLES,rib.n,g.UNSIGNED_SHORT,0,30);
        if(f.pl>.01){g.uniform1f(z.uOb,.11*f.pl);g.uniform1f(z.uG,1);g.drawElementsInstanced(g.TRIANGLES,rib.n,g.UNSIGNED_SHORT,0,6)}
      }else{g.bindVertexArray(quad);g.disable(g.DEPTH_TEST);g.uniform1f(z.uHR,f.hr);g.uniform1f(z.uHI,f.hi);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,6)}});
    g.depthMask(true);g.disable(g.BLEND);
    g.bindFramebuffer(g.READ_FRAMEBUFFER,mf);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,sc.f);g.blitFramebuffer(0,0,w,h,0,0,w,h,g.COLOR_BUFFER_BIT,g.NEAREST);
    g.disable(g.DEPTH_TEST);g.bindVertexArray(quad);
    g.useProgram(dn.p);var s=sc;D.forEach(function(d){to(d);bind(dn,'a',s,0);g.uniform2f(dn.u.h,1/s.w,1/s.h);g.drawArrays(g.TRIANGLES,0,3);s=d});
    g.useProgram(up.p);for(var i=4;i>=0;i--){to(Up[i]);bind(up,'a',s,0);bind(up,'b',D[i],1);g.uniform2f(up.u.h,.5/D[i+1].w,.5/D[i+1].h);g.uniform1f(up.u.k,.62);g.drawArrays(g.TRIANGLES,0,3);s=Up[i]}
    to(null);g.useProgram(fin.p);var z=fin.u;bind(fin,'a',sc,0);bind(fin,'b',Up[0],1);bind(fin,'d1',Up[1],2);bind(fin,'d2',Up[2],3);
    g.uniform2f(z.uX,X[0],X[1]);g.uniform2f(z.uSz,w,h);g.uniform1f(z.uWv,f.wave*u);g.uniform1f(z.uWa,f.wa);g.uniform1f(z.uHo,f.hole*Fy*h/2/f.D);g.uniform1f(z.uGl,.5);g.uniform1f(z.uFl,f.fl);g.uniform1f(z.uU,u);g.uniform1f(z.uSd,(f.t*997)%311);g.uniform1f(z.uPx,k);
    g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,3);
  }
  return {size:size,draw:draw,kill:function(){var x=g.getExtension('WEBGL_lose_context');x&&x.loseContext()}};
}
// WebGL2 yoksa: aynı hareketin sade 2B hâli
function flat(){
  var c=cv.getContext('2d');if(!c)return null;var hx=['94,242,255','155,92,255'];
  return {size:function(){var d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0)},kill:function(){},draw:function(f){
    var s=U*6/f.D,x=W/2,y=f.cy;c.globalCompositeOperation='source-over';c.fillStyle='#020207';c.fillRect(0,0,W,H);
    var q=c.createRadialGradient(x,y,0,x,y,U*3);q.addColorStop(0,'rgba(90,110,255,'+.22*Math.min(f.haze,1.5)+')');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,W,H);
    var pr=function(p){var m=f.g,z=f.D-(m[2]*p[0]+m[5]*p[1]+m[8]*p[2]),k=U*6/Math.max(z,.3);return [x+(m[0]*p[0]+m[3]*p[1]+m[6]*p[2])*k,y-(m[1]*p[0]+m[4]*p[1]+m[7]*p[2])*k,k]};
    c.globalCompositeOperation='lighter';c.lineCap='round';
    ORB.forEach(function(b,i){var a=null;for(var j=60;j>=0;j--){var u=f.t-j/60*f.len;if(u<0)continue;var p=pr(path(b,i,u,f.act)),e=1-j/60;if(a){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(p[0],p[1]);c.lineWidth=(.008+.03*e)*p[2];c.strokeStyle='rgba('+hx[b[5]]+','+.8*e*e*Math.min(f.tr,1)+')';c.stroke()}a=p}
      if(a){var rr=Math.max(.05,b[4]*f.pl)*a[2],q=c.createRadialGradient(a[0],a[1],0,a[0],a[1],rr);q.addColorStop(0,'#eafcff');q.addColorStop(.7,'rgba('+hx[b[5]]+',.9)');q.addColorStop(1,'rgba('+hx[b[5]]+',0)');c.fillStyle=q;c.beginPath();c.arc(a[0],a[1],rr,0,TAU);c.fill()}});
    if(f.th>.01)RING.forEach(function(r){c.beginPath();for(var k=0;k<=96;k++){var a=k/96*TAU,p=pr([Math.cos(a)*r[0],Math.sin(a)*r[0],0]);k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.lineWidth=.04*s*f.th;c.strokeStyle='rgba('+hx[r[1]]+','+f.th+')';c.stroke()});
    c.fillStyle='rgba(190,235,255,'+cl(f.core)+')';c.beginPath();c.arc(x,y,f.cr*s,0,TAU);c.fill();
    if(f.hole>0){c.globalCompositeOperation='destination-out';c.beginPath();c.arc(x,y,f.hole*s,0,TAU);c.fill()}
  }};
}

// ---- hareket ----
function rot(x,y){var a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y);return [c,b*d,-a*d,0,a,b,d,-b*c,a*c]} // Rx*Ry, sütun düzeni
function state(t){
  var act=t>=TXT-.15?1:0,f={t:t,act:act,e:[]},h=t-HIT,x=cl((t-MID)/(TXT-.15-MID)),y=t-TXT,i;
  var pre=1-sm(.2,HIT-.1,t),sway=h>0?Math.sin(cl(h/(MID+.3-HIT))*TAU)*.26:0;
  f.g=act?rot(.12,0):rot(.62*pre-sway*.5,-.55*pre+sway);
  f.p=ORB.map(function(o,i){return path(o,i,t,act)});
  var D=6*Math.pow(3.9/6,1-sm(0,HIT+.3,t));if(h>0)D*=1-.06*Math.exp(-h*5)*sm(0,.07,h);
  f.D=act?6:D*Math.pow(.12/6,Math.pow(x,1.8));
  f.fd=act?2.6-.35*out(y/2.6,2):Math.max(f.D,2.6);
  f.fog=sm(0,1.2,t);f.dust=act?sm(0,.9,y):sm(.2,1.6,t)*(1-sm(.2,.8,x));
  f.th=act?0:sm(HIT-.75,HIT+.05,t);
  f.len=act?.62:mix(mix(.95,1.35,sm(1.8,2.8,t)),2.3,sm(HIT,HIT+1.8,t));
  f.tr=act?1.15:(1-.62*sm(HIT+.2,HIT+1.4,t))*(1-.8*x);
  f.hr=act?.22:mix(.34,.17,sm(HIT+.1,HIT+1.2,t));f.hi=act?.9:mix(1.05,.07,sm(HIT+.15,HIT+1.15,t));
  f.gl=act?1:mix(1,.12,sm(HIT,HIT+1,t));
  f.pl=act?0:sm(HIT-.1,HIT+.9,t);f.heat=1-sm(HIT+.3,HIT+1.1,t);
  for(i=0;i<4;i++)f.e.push(1.35+(h>0?2.4*Math.exp(-Math.pow((h-.05*(3-i))*4.5,2)):.8*sm(HIT-.6,HIT,t)));
  f.lt=sm(HIT-.7,HIT+.1,t);
  f.core=act?0:(h>0?.85+2.4*Math.exp(-h*3):.85*sm(HIT-1,HIT,t));
  f.haze=act?.55+1.1*Math.exp(-Math.pow((y-.35)*1.6,2)):h>0?1+1.1*Math.exp(-h*2.4)-.45*x:.5*sm(HIT-1.2,HIT,t);
  f.cr=act?0:.135*sm(HIT-1,HIT-.1,t)*(h>0?1+.45*Math.exp(-h*6):1)*(1-sm(0,.45,x));
  f.wave=h>0?.3+out(h/1.7,2.2)*Math.hypot(W,H)/U*.62:0;f.wa=h>0?.8*Math.pow(1-cl(h/1.5),1.6):0;
  f.fl=h>0?1.3*Math.exp(-h*6):0;
  f.hole=0;f.cy=cy0;
  return f;
}
var wv='';
function words(t){
  var h=t-TXT-.2,x=sm(EXIT,END,t),k=out(h/2.2,3);
  wd.style.opacity=h>0?1:0;
  if(h>0){
    var fv="'wdth' "+mix(84,125,k).toFixed(1);if(fv!==wv)wd.style.fontVariationSettings=wv=fv;
    wd.style.transform='scale('+(.965+.035*k+.05*x).toFixed(4)+')';
    // harfler ışık izleri geçerken sisin içinden netleşir, parlayıp durulur
    L.forEach(function(l,i){var d=h-Math.abs(i-3.5)*.09,q=out(d/1.05,3),b=d>0?Math.exp(-d*2.1):0;l.style.opacity=q;l.style.filter=q<.995?'blur('+((1-q)*.3).toFixed(3)+'em)':'none';l.style.textShadow=b>.01?'0 0 .35em rgba('+(i%2?'155,100,255':'94,225,255')+','+(.9*b).toFixed(2)+')':'none'});
  }
  var q=h-1;
  tg.style.opacity=sm(0,.8,q);
  tg.style.transform='translateY('+(6*(1-out(q/.9,3))).toFixed(2)+'px)';
  if(x>0){S.style.opacity=1-x;S.style.filter='blur('+(x*10).toFixed(1)+'px)'}
}

// ---- ses ----
function snd(A,O,t){
  var n=A.sampleRate,i;
  var IR=A.createBuffer(2,Math.floor(n*3.6),n);
  [0,1].forEach(function(k){var q=IR.getChannelData(k),lp=0;for(var j=0;j<q.length;j++){var x=j/q.length,a=.75*(1-x)+.06;lp+=(Math.random()*2-1-lp)*a;q[j]=lp*Math.pow(1-x,2.8)}});
  var rv=A.createConvolver(),rg=A.createGain();rv.buffer=IR;rg.gain.value=.5;rv.connect(rg).connect(O);
  var NB=A.createBuffer(1,n*3,n),nd=NB.getChannelData(0);for(i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  function env(a,pts,pan,wet){
    var gn=A.createGain(),o=gn;gn.gain.setValueAtTime(1e-4,t+a);pts.forEach(function(p){gn.gain.exponentialRampToValueAtTime(p[1],t+p[0])});
    if(A.createStereoPanner){o=A.createStereoPanner();o.pan.setValueAtTime(pan&&pan.length?pan[0]:pan||0,t+a);if(pan&&pan.length)o.pan.linearRampToValueAtTime(pan[1],t+pts[pts.length-1][0]);gn.connect(o)}
    o.connect(O);var w=A.createGain();w.gain.value=wet==null?1:wet;o.connect(w).connect(rv);return gn;
  }
  function ramp(p,a,fq){p.setValueAtTime(fq[0][1],t+a);fq.slice(1).forEach(function(q){p.exponentialRampToValueAtTime(q[1],t+q[0])})}
  function osc(ty,a,z,fq,to,det){var o=A.createOscillator();o.type=ty;o.detune.value=det||0;ramp(o.frequency,a,fq);o.connect(to);o.start(t+a);o.stop(t+z)}
  function flt(ty,q,a,fq,to){var b=A.createBiquadFilter();b.type=ty;b.Q.value=q;ramp(b.frequency,a,fq);b.connect(to);return b}
  function nz(a,z,to){var s=A.createBufferSource();s.buffer=NB;s.loop=true;s.connect(to);s.start(t+a,Math.random()*2);s.stop(t+z)}
  // boşluğun uğultusu
  osc('sine',0,END,[[0,36.7],[END,36.7]],env(0,[[1.2,.3],[HIT-.1,.36],[HIT+1,.2],[EXIT,.16],[END-.1,1e-3]],0,.1));
  var lo=flt('lowpass',1.2,0,[[0,120],[1.6,420],[HIT-.1,1500],[HIT+.2,300]],env(0,[[1.1,.075],[2.6,.1],[HIT,.03],[HIT+.4,1e-3]],0,.9));
  [73.42,110,146.83,164.81].forEach(function(f,i){osc('sawtooth',0,HIT+.45,[[0,f]],lo,i%2?7:-8)});
  nz(0,END,flt('bandpass',.5,0,[[0,240],[3,700],[END,260]],env(0,[[1.4,.05],[HIT,.07],[EXIT,.03],[END-.05,1e-3]],0,1)));
  // süzülen ışıklar: geçen hava + cam kıvılcım
  [[.2,1.1,-.9,.7,420,1300],[.75,1.7,.9,-.8,520,1700],[1.35,2.15,-.8,.9,600,2300],[1.85,2.6,.8,-.7,800,2900],[2.3,2.95,-.7,.7,900,3400],[2.65,3.3,.7,-.5,1100,4200]].forEach(function(s,i){
    var m=(s[0]+s[1])/2;nz(s[0],s[1]+.05,flt('bandpass',2.2,s[0],[[s[0],s[4]],[m,s[5]],[s[1],s[4]]],env(s[0],[[m,.17+.02*i],[s[1],1e-3]],[s[2],s[3]],.9)));
    var f=[587.33,880,1174.66,1318.51,1760,2349.32][i];[[1,.055],[2.01,.02],[3.98,.008]].forEach(function(o){osc('sine',m,m+1.5,[[m,f*o[0]]],env(m,[[m+.01,o[1]],[m+1.4/o[0]**.4,1e-4]],s[3]*.7,1.8))})});
  nz(HIT-1,HIT,flt('bandpass',.8,HIT-1,[[HIT-1,400],[HIT,4800]],env(HIT-1,[[HIT-.06,.26],[HIT,1e-3]],0,.4)));
  // logo yanar: derin, yumuşak vuruş
  osc('sine',HIT,HIT+2.6,[[HIT,104],[HIT+.2,46],[HIT+2.4,36.7]],env(HIT,[[HIT+.012,.9],[HIT+.45,.55],[HIT+2.5,1e-4]],0,.12));
  osc('triangle',HIT,HIT+.5,[[HIT,190],[HIT+.15,65]],env(HIT,[[HIT+.008,.36],[HIT+.45,1e-4]],0,.4));
  nz(HIT,HIT+1.9,flt('lowpass',.7,HIT,[[HIT,4200],[HIT+.35,700],[HIT+1.8,120]],env(HIT,[[HIT+.01,.3],[HIT+.3,.1],[HIT+1.8,1e-4]],0,1)));
  // geniş akor (Re maj9)
  var pad=env(HIT,[[HIT+.25,.075],[HIT+1.4,.06],[MID,.05],[TXT,.02],[TXT+.5,1e-4]],0,1.2);
  var pf=flt('lowpass',.8,HIT,[[HIT,420],[HIT+.6,2400],[HIT+2,1000],[MID,900],[TXT,3200]],pad);
  [73.42,146.83,220,329.63,369.99,554.37].forEach(function(f,i){[-9,8].forEach(function(d){osc('sawtooth',HIT,TXT+.55,[[HIT,f]],pf,d+i)})});
  // gezegenler yerine otururken altı çan
  [587.33,739.99,880,1108.73,1318.51,1760].forEach(function(f,i){var a=HIT+.3+i*.16;[[1,.06],[2.76,.014]].forEach(function(o){osc('sine',a,a+2,[[a,f*o[0]]],env(a,[[a+.008,o[1]],[a+1.9/o[0],1e-4]],(i%2?1:-1)*.65,1.8))})});
  // halkaların içinden geçiş
  nz(MID-.1,TXT+.35,flt('bandpass',.9,MID-.1,[[MID-.1,240],[TXT-.05,3400],[TXT+.35,700]],env(MID-.1,[[TXT-.08,.36],[TXT+.35,1e-4]],0,.8)));
  // yazı: ışıklar geçer, geniş ve sakin kapanış akoru
  [[-.95,.9],[.95,-.9]].forEach(function(p,i){var a=TXT+.05+i*.12;nz(a,a+1.2,flt('bandpass',1.8,a,[[a,900],[a+.5,3200],[a+1.2,700]],env(a,[[a+.5,.2],[a+1.2,1e-3]],p,.8)))});
  var B=TXT+.2;
  osc('sine',B,B+2.6,[[B,82],[B+.25,49],[B+2.5,49]],env(B,[[B+.03,.62],[B+.6,.38],[B+2.5,1e-4]],0,.15));
  var p2=env(B,[[B+.5,.078],[B+1.6,.066],[EXIT,.05],[END+.6,1e-4]],0,1.3),f2=flt('lowpass',.8,B,[[B,350],[B+.9,2700],[EXIT,1100],[END+.5,500]],p2);
  [98,146.83,220,293.66,369.99,493.88].forEach(function(f,i){[-9,8].forEach(function(d){osc('sawtooth',B,END+.65,[[B,f]],f2,d+i)})});
  [739.99,987.77,1174.66,1479.98,2217.46].forEach(function(f,i){var a=B+.15+i*.13;[[1,.055],[2.76,.012]].forEach(function(o){osc('sine',a,a+2.2,[[a,f*o[0]]],env(a,[[a+.008,o[1]],[a+2.1/o[0],1e-4]],(i%2?1:-1)*.6,1.8))})});
  // ---- ses efektleri ----
  // ışık küreleri halkaları çizerken: hızla birlikte tizleşen, sağa sola dönen elektrik vızıltısı
  [[0,1,98],[1,-1,147]].forEach(function(v){
    var a=1.5,z=HIT+.12,G=A.createGain(),pn=A.createStereoPanner?A.createStereoPanner():null,cp=new Float32Array(96),cg=new Float32Array(96),cf=new Float32Array(96),j;
    for(j=0;j<96;j++){var u=a+(z-a)*j/95,o=ORB[v[0]?3:0],an=o[2]+.42*u+5*Math.tanh((u-2.65)/.75),sp=.42+6.67/Math.pow(Math.cosh((u-2.65)/.75),2);
      cp[j]=Math.cos(an)*.85;cg[j]=.0001+.05*(sp/7)*sm(a,a+.5,u)*(1-sm(z-.12,z,u))*(.75+.25*Math.sin(an*2));cf[j]=v[2]*(1+sp*.16)}
    G.gain.setValueAtTime(0,t);G.gain.setValueCurveAtTime(cg,t+a,z-a);
    if(pn){pn.pan.setValueCurveAtTime(cp,t+a,z-a);G.connect(pn);pn.connect(O);pn.connect(rv)}else{G.connect(O);G.connect(rv)}
    var bp=flt('bandpass',1.1,a,[[a,700],[2.7,2600],[z,3800]],G);
    [-11,0,12].forEach(function(d){var o=A.createOscillator();o.type='sawtooth';o.detune.value=d;o.frequency.setValueCurveAtTime(cf,t+a,z-a);o.connect(bp);o.start(t+a);o.stop(t+z)});
    nz(a,z,flt('bandpass',3,a,[[a,1200],[2.7,5200],[z,6400]],G));
  });
  // dört halka sırayla kapanır: metal + cam kilit
  [2.85,3.03,3.2,3.36].forEach(function(a,i){var p=[-.5,.5,-.3,.3][i],f=[587.33,739.99,880,1174.66][i];
    nz(a,a+.07,flt('highpass',.7,a,[[a,3000]],env(a,[[a+.002,.2],[a+.05,1e-4]],p,.6)));
    osc('sine',a,a+.14,[[a,210],[a+.09,75]],env(a,[[a+.003,.26],[a+.13,1e-4]],p*.5,.2));
    [[1,.075,.7],[2.76,.03,.35],[5.4,.012,.18]].forEach(function(m){osc('sine',a,a+m[2]+.05,[[a,f*m[0]]],env(a,[[a+.004,m[1]],[a+m[2],1e-4]],p,1.2))})});
  // logo patlaması: çıtırtı ve yayılan dalga
  nz(HIT,HIT+.22,flt('highpass',.6,HIT,[[HIT,6500],[HIT+.2,1800]],env(HIT,[[HIT+.003,.3],[HIT+.2,1e-4]],0,.8)));
  nz(HIT+.05,HIT+1.5,flt('bandpass',1.1,HIT+.05,[[HIT+.05,2600],[HIT+1.4,260]],env(HIT+.05,[[HIT+.2,.2],[HIT+1.45,1e-4]],0,1)));
  // küreler fırlayıp gezegen olur: altı "vup" + yerine oturma
  ORB.forEach(function(o,i){var a=HIT+.16+i*.09,p=(i%2?1:-1)*(.35+.1*i),q=1.25-o[4]*4;
    nz(a,a+.4,flt('bandpass',2.4,a,[[a,500*q],[a+.16,2600*q],[a+.38,600*q]],env(a,[[a+.15,.13],[a+.38,1e-4]],[p*.2,p],.6)));
    var b=a+.5;osc('sine',b,b+.3,[[b,520*q],[b+.05,260*q],[b+.25,215*q]],env(b,[[b+.006,.15],[b+.28,1e-4]],p,.8))});
  // halkaların içinden geçiş: her halka kulağın yanından geçer
  osc('sawtooth',MID,TXT,[[MID,48],[TXT-.1,190]],flt('lowpass',2.5,MID,[[MID,140],[TXT-.12,1500],[TXT,200]],env(MID,[[TXT-.14,.17],[TXT,1e-4]],0,.3)));
  [6.22,6.29,6.37,6.46].forEach(function(a,i){var d=i%2?1:-1;
    nz(a,a+.24,flt('bandpass',1.6,a,[[a,3400],[a+.2,480]],env(a,[[a+.02,.34],[a+.22,1e-4]],[-.9*d,.9*d],.5)));
    osc('sine',a,a+.2,[[a,250-i*25],[a+.16,80]],env(a,[[a+.01,.26],[a+.19,1e-4]],.5*d,.2))});
  // yazı ekranı: ışık çizgileri kılıç gibi keser
  ORB.forEach(function(o,i){var a=TXT+.28+i*.09,d=o[3];
    nz(a,a+.62,flt('bandpass',2.6,a,[[a,900],[a+.3,3000+i*320],[a+.6,800]],env(a,[[a+.28,.15],[a+.6,1e-4]],[-.95*d,.95*d],.5)));
    osc('sawtooth',a,a+.6,[[a,150+i*22],[a+.3,240+i*26],[a+.58,120+i*15]],flt('lowpass',1,a,[[a,500],[a+.3,1900],[a+.58,400]],env(a,[[a+.28,.03],[a+.58,1e-4]],[-.95*d,.95*d],.4)))});
  // harfler netleşirken cam tıklar (merkezden kenara)
  [0,1,2,3].forEach(function(k){[-1,1].forEach(function(d){var a=TXT+.32+(k+.5)*.09+(d>0?.03:0),f=[1174.66,1479.98,1760,2349.32][k];
    osc('triangle',a,a+.35,[[a,f]],env(a,[[a+.003,.05],[a+.32,1e-4]],d*(.15+.22*k),1));
    nz(a,a+.03,flt('highpass',.7,a,[[a,5200]],env(a,[[a+.002,.07],[a+.025,1e-4]],d*(.15+.22*k),.4)))})});
  // yazı oturur + küçük "AI STUDIOS" parıltısı
  var Z=TXT+1.02;osc('sine',Z,Z+1.1,[[Z,96],[Z+.12,49]],env(Z,[[Z+.006,.6],[Z+1,1e-4]],0,.25));
  nz(Z,Z+.3,flt('lowpass',.7,Z,[[Z,2600],[Z+.25,250]],env(Z,[[Z+.005,.2],[Z+.28,1e-4]],0,.8)));
  [2349.32,2959.96,3520].forEach(function(f,i){var a=TXT+1.4+i*.075;osc('sine',a,a+.9,[[a,f]],env(a,[[a+.004,.045],[a+.85,1e-4]],(i-1)*.5,1.6))});
  // oyuna geçiş
  nz(EXIT-.1,END+.15,flt('bandpass',.9,EXIT-.1,[[EXIT-.1,300],[END-.15,2800],[END+.15,900]],env(EXIT-.1,[[END-.2,.26],[END+.15,1e-4]],0,.8)));
}

// ---- akış ----
var gone=0,ac=null,buf=null,src=null,t0=0,phase=0,last=0,slow=0,cnt=0;
var EV=['click','pointerdown','pointerup','mousedown','mouseup','touchstart','touchend'];
// dokunuş alttaki oyuna geçmesin; ses kilitliyse ilk dokunuş açar
EV.forEach(function(e){S.addEventListener(e,function(x){x.stopPropagation();wake()},{passive:true})});
function key(e){if(gone)return;e.stopImmediatePropagation();wake()}
addEventListener('keydown',key,true);addEventListener('resize',layout);
function wake(){if(ac&&!src&&ac.state!=='running')try{var p=ac.resume();p&&p.then&&p.then(play,function(){})}catch(e){}}
function play(){
  if(!ac||!buf||src||phase!==2||ac.state!=='running')return;
  var o=(performance.now()-t0)/1000;if(o>END-.3)return;
  var v=ac.createGain(),n=ac.currentTime;src=ac.createBufferSource();src.buffer=buf;src.connect(v).connect(ac.destination);
  v.gain.setValueAtTime(0,n);v.gain.linearRampToValueAtTime(1,n+(o>.4?.25:.03));src.start(n,Math.max(0,o));S.classList.remove('mute');
}
// ses önceden hazırlanır, böylece istenen andan başlatılabilir
function prep(){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){} // iPhone sessiz tuşunda da duyulsun
  try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  setTimeout(function(){if(!gone&&phase===2&&!src&&ac.state!=='running')S.classList.add('mute')},700);
  try{
    var sr=44100,A=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,Math.ceil(sr*(END+2.2)),sr),m=A.createGain(),c=A.createDynamicsCompressor();
    m.gain.value=.8;c.threshold.value=-10;c.ratio.value=5;c.attack.value=.004;c.release.value=.18;m.connect(c).connect(A.destination);snd(A,m,.02);
    A.oncomplete=function(e){buf=e.renderedBuffer;play()};A.startRendering();
    ac.onstatechange=play;var p=ac.resume();p&&p.then&&p.then(play,function(){});
  }catch(e){}
}

function open(){removeEventListener('keydown',key,true);S.classList.add('open');done()}
function end(){if(gone)return;gone=1;removeEventListener('resize',layout);if(!over)open();S.remove();st.remove();if(R)try{R.kill()}catch(e){}}
function paint(t){if(R)try{R.draw(state(t))}catch(e){if(window.console)console.warn('QULVARIS intro',e);R=null}words(t)}
function fr(n){
  if(gone)return;requestAnimationFrame(fr);
  var dt=last?n-last:16;last=n;
  // yavaş cihazda çözünürlüğü kademeli düşür
  if(dt<250){cnt++;slow+=dt;if(cnt===14){if(slow/cnt>25&&Q>.45){Q*=.72;R&&R.size()}cnt=slow=0}}
  if(phase===2)paint((n-t0)/1000);
}
function run(){
  if(phase===2||gone)return;
  if(calm){phase=3;paint(EXIT-.05);S.style.transition='opacity .4s';setTimeout(function(){S.style.opacity=0;open()},1500);setTimeout(end,1950);return}
  phase=2;t0=performance.now();
  if(!opt('sessiz'))prep();
  setTimeout(function(){if(ac)try{ac.close()}catch(e){}},(END+2.3)*1000);
  setTimeout(open,EXIT*1000);setTimeout(end,END*1000);
}
try{R=gl2()}catch(e){
  if(window.console)console.warn('QULVARIS intro: 2B kipe geçildi',e);
  var c2=cv.cloneNode();cv.replaceWith(c2);cv=c2;
}
if(!R)R=flat();
layout();
if(!calm)requestAnimationFrame(fr);
run();
})();
