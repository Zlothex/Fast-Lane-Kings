/*! QULVARIS intro v2 (görüntü + ses) · © Qulvaris Studios
  Kullanım: <body> etiketinin hemen altına şu satırı koy:
    <script src="qulvaris-intro.js"><\/script>
  Ayarlar (isteğe bağlı, aynı satıra yazılır):
    data-tekrar="her"    her açılışta oynar (normalde sekme başına bir kez)
    data-sessiz          ses çalmaz, "dokun" düğmesi de çıkmaz
  Oyunu intro bitince başlatmak için:
    QulvarisIntro.bitince(function(){ oyunuBaslat(); });
*/
(function(){
var tag=document.currentScript;
function opt(k){return tag&&tag.hasAttribute('data-'+k)?(tag.getAttribute('data-'+k)||'1'):''}
var CB=[],over=0,KEY='qulvaris_intro:'+location.pathname;
function done(){if(over)return;over=1;try{sessionStorage.setItem(KEY,'1')}catch(e){}CB.splice(0).forEach(function(f){try{f()}catch(e){setTimeout(function(){throw e})}})}
window.QulvarisIntro={bitince:function(f){over?setTimeout(f,0):CB.push(f)}};
var seen=0;try{seen=sessionStorage.getItem(KEY)}catch(e){}
if(seen&&opt('tekrar')!=='her'){done();return}

var tr=/^tr/i.test(document.documentElement.lang||navigator.language||'');
var FONTS="@font-face{font-family:QvOrb;font-weight:800;src:url(data:font/woff2;base64,d09GMgABAAAAAAPYABAAAAAACEgAAAN9AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGiAbbhwqBmA/U1RBVCoAVBEICoUMhBIBNgIkAyQLFAAEIAWEMAcgDAcbpAYRFZy/AX4exsasx95JhwUDRKQtC5Gmo5bbLn21M4z7YI+H/+y+/32qukeXD0BqfICIwExwRmSzKgD8j7lNrC0Oq1+wCom7h5VMjLMSUEsQqmhJ3LfuP1KZd0lIH8kRzotZHDF0zPRua4vmaILpgCcS1R5dNB4NdGDJnwGyp/fGx7epq6SDS0mKwPH4xNkbCzQBIfQKwYDxGgZMN1dab4PNttM+bO/jjtBWwdej6dD9jzlCHxamSjIFXa+rQjbWZDOFLKsRrjKPj/0gifJXTxmsKD3TbOzo5wBQpTPzZDXpkrQTNuVNYg9zYzebZFD+PfKH9rw1dsj/lJb8j38QkNZL7zNZEkKfwHCB8dKJBx50XEASEHWeDBIyhssCw1VWo6lPUlljY5vZ1g6lYCFsbftfK8+XJ8q57MtOdM2KUnTeeT8YihbeRgEqQBJCloUQQxpVT8/wrtvuLo2CRn32Z79G69JPPqqBaBrYtRVn3zDQvOQ6GnWjkmd0dGJHDe1LPv1GjslKZ338HthHjdwYmeXW+us7OzS21647IITgXnY90AEYG6mc0dB0XpVZl33JQIitlU8VTakblVJTes7TbMUhjYMPbRy0FMrATF3rCU6wPftt9U/i01ZP56n5HnnBp01/P74bSz5IgKsdddb1I73trr4uALB5E47fiNICJSjTJLRbbnPEx4OX9fvNd2+rSEi6chWJrYy/6nMwnvQYHvdY0r9CuUzQTtJyRu9Nc/O50pnuc8hj7al65YpLtiXlMJDBuXBqcGp6wKEkVR9u49UmI0iW5A8vuQaremO87K7buF3Z9ePztzZAIFm7wQ8LrhyFy/8Lcv4Rb+bWHPhm0rZ5GZaxdSt/SY8EgjfeXu+JwA3+uS6YD+mPfw3P61nqU9Nzw5J8nIV5icV52TQs57/7ZZpAv23VlqvyWBLi+DGyqPrxPzonTPc/J2nHWE62NGZPVzhObWzsw+4xPU4TC5pxF4jTEobGg6eymhstVQdiocgG+CgE94bqrikL8FiJBFncqQ59p8qmBSbVdVW7EwhI3ame+liZB+N/YYZE9liKQFm11OICY54Lghe22AzIwRWr6uf3byTHHWD0v8rgX1PoMlnqybHMeBVVV/sy0sR84b357b3b/XbZj0VeLvhLNa2upuPRM4C/7ukMQLjWm6xymxHLfzzK+ZvqcgAA)}@font-face{font-family:QvStm;src:url(data:font/woff2;base64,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)}";
var st=document.createElement('style');
st.textContent=FONTS+`
#qv,#qv *{box-sizing:border-box}
#qv{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(120% 90% at 50% 45%,#120d2a 0%,#04040c 55%,#000 100%);color:#e9fbff;overflow:hidden;font-family:QvStm,ui-monospace,monospace;cursor:pointer;transition:opacity .7s ease,filter .7s ease}
#qv.out{opacity:0;filter:blur(14px);pointer-events:none}
#qv canvas{position:absolute;inset:0;width:100%;height:100%}
#qv .aurora{position:absolute;inset:-25%;background:radial-gradient(38% 34% at 30% 42%,rgba(94,242,255,.2),transparent 70%),radial-gradient(40% 36% at 72% 58%,rgba(155,92,255,.26),transparent 72%);filter:blur(30px);opacity:0}
#qv .floor{position:absolute;left:-60%;right:-60%;bottom:-18%;height:80%;background-image:linear-gradient(rgba(94,242,255,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(155,92,255,.22) 1px,transparent 1px);background-size:64px 64px;transform:perspective(500px) rotateX(62deg);transform-origin:50% 100%;-webkit-mask-image:linear-gradient(transparent,#000 70%);mask-image:linear-gradient(transparent,#000 70%);opacity:0}
#qv .scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px);opacity:0;pointer-events:none}
#qv .flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#eafcff 0%,rgba(94,242,255,.45) 22%,transparent 60%);opacity:0;mix-blend-mode:screen;pointer-events:none}
#qv .stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
#qv .mark{width:min(30vmin,260px);height:auto;overflow:visible;filter:drop-shadow(0 0 12px rgba(94,242,255,.55)) drop-shadow(0 0 34px rgba(155,92,255,.4));opacity:0}
#qv .ring-d{opacity:0;transform-origin:100px 100px;transform-box:view-box}
#qv .wv{opacity:0;transform-box:fill-box;transform-origin:center}
#qv .word{margin:clamp(18px,4vmin,40px) 0 0;font:800 clamp(34px,8vw,112px)/1 QvOrb,'Arial Black',sans-serif;letter-spacing:.22em;padding-left:.22em;white-space:nowrap;color:#eafcff;text-shadow:0 0 18px rgba(94,242,255,.55),0 0 40px rgba(155,92,255,.35)}
#qv .ch{display:inline-block;opacity:0}
#qv .tag{margin:clamp(14px,2.6vmin,28px) 0 0;display:flex;align-items:center;gap:14px;font-size:clamp(11px,1.3vmin,14px);letter-spacing:.34em;color:rgba(126,243,255,.85);opacity:0}
#qv .tag i{display:block;width:28px;height:1px;background:linear-gradient(90deg,transparent,#5ef2ff);transform:scaleX(0)}
#qv .tag i:last-child{background:linear-gradient(90deg,#9b5cff,transparent)}
#qv .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 40%,rgba(0,0,0,.9) 100%);pointer-events:none}
#qv .lb{position:absolute;left:0;right:0;height:9vh;background:#000;z-index:3}
#qv .lb-t{top:0;transform-origin:50% 0}
#qv .lb-b{bottom:0;transform-origin:50% 100%}
#qv .wm{position:relative;overflow:hidden;padding:.12em .3em;margin-top:clamp(18px,4vmin,40px)}
#qv .wm .word{margin:0}
#qv .sheen{position:absolute;inset:0;background:linear-gradient(105deg,transparent 42%,rgba(255,255,255,.95) 50%,transparent 58%);mix-blend-mode:overlay;transform:translateX(-120%);opacity:0}
#qv .orb{opacity:0;transform-box:view-box;transform-origin:100px 100px}
#qv.play .aurora{animation:qv-fadeTo 1.4s ease-out both,qv-drift 9s ease-in-out 1.4s infinite}
#qv.play .floor{animation:qv-floor 1.8s cubic-bezier(.2,.7,.2,1) both,qv-scroll 1.1s linear infinite}
#qv.play .scan{animation:qv-fadeTo 1s ease-out .3s both}
#qv.play .mark{animation:qv-markIn .8s cubic-bezier(.2,.8,.2,1) .8s both}
#qv.play .ring-d{animation:qv-fadeTo .8s ease-out 1s both,qv-spin 16s linear 1s infinite}
#qv.play .mark{filter:drop-shadow(0 0 14px rgba(94,242,255,.5)) drop-shadow(0 0 30px rgba(155,92,255,.35))}
#qv.play .wv{animation:qv-wave .7s cubic-bezier(.2,.8,.3,1) both,qv-breath 2.6s ease-in-out 2s infinite}
#qv.play .o1{animation:qv-fadeTo .8s ease-out 1.6s both,qv-spin 14s linear 1.6s infinite}
#qv.play .o2{animation:qv-fadeTo .8s ease-out 1.8s both,qv-spin-r 22s linear 1.8s infinite}
#qv.play .o3{animation:qv-fadeTo .8s ease-out 2s both,qv-spin 32s linear 2s infinite}
#qv.play .flash{animation:qv-flash .6s ease-out 1.5s both}
#qv.play .ch{animation:qv-ch .7s cubic-bezier(.2,.8,.2,1) both}
#qv.play .word{animation:qv-glitch .6s steps(3,end) 2.5s both}
#qv.play .tag{animation:qv-fadeUp .5s ease-out 2.75s both}
#qv.play .tag i{animation:qv-line .6s cubic-bezier(.2,.8,.2,1) 2.75s both}
#qv.play .lb-t{animation:qv-lb .6s cubic-bezier(.7,0,.2,1) both}
#qv.play .lb-b{animation:qv-lb .6s cubic-bezier(.7,0,.2,1) both}
#qv.play .lb-t,#qv.play .lb-b{animation-delay:0s}
#qv.play .sheen{animation:qv-sheen 1s cubic-bezier(.5,0,.3,1) 2.9s both}
#qv.play .stage{animation:qv-cam 2.4s cubic-bezier(.2,.7,.2,1) both}
#qv.play .stage.hit{animation:qv-cam 2.4s cubic-bezier(.2,.7,.2,1) both,qv-shake .4s linear}
#qv .gatebox{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:#5ef2ff;font:500 17px/1.3 'Segoe UI',Roboto,system-ui,sans-serif;pointer-events:none}
#qv .gatebox svg{box-sizing:content-box;padding:22px 20px 22px 24px;border:2px solid #9b5cff;border-radius:50%;box-shadow:0 0 26px rgba(94,242,255,.35);animation:qv-gp 1.8s ease-in-out infinite}
#qv .gatebox b{font-weight:500;color:#eafcff}
#qv.gate .gatebox{display:flex}
#qv.gate .stage{visibility:hidden}
@keyframes qv-fadeTo{from{opacity:0}to{opacity:1}}
@keyframes qv-drift{50%{transform:translate(3%,-2%) scale(1.08)}}
@keyframes qv-floor{from{opacity:0;transform:perspective(500px) rotateX(62deg) translateY(90px)}to{opacity:.55;transform:perspective(500px) rotateX(62deg) translateY(0)}}
@keyframes qv-scroll{to{background-position:0 64px}}
@keyframes qv-spin{to{transform:rotate(360deg)}}
@keyframes qv-spin-r{to{transform:rotate(-360deg)}}
@keyframes qv-wave{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
@keyframes qv-breath{50%{transform:scale(1.06)}}
@keyframes qv-lb{from{transform:scaleY(1)}to{transform:scaleY(0)}}
@keyframes qv-sheen{0%{transform:translateX(-120%);opacity:0}15%{opacity:1}100%{transform:translateX(120%);opacity:0}}
@keyframes qv-cam{from{transform:scale(1.14)}to{transform:none}}
@keyframes qv-pulse{50%{filter:drop-shadow(0 0 10px rgba(94,242,255,.9))}}
@keyframes qv-markIn{from{opacity:0;transform:scale(1.18) rotate(-10deg)}to{opacity:1;transform:none}}
@keyframes qv-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes qv-pop{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:none}}
@keyframes qv-flash{0%{opacity:0}18%{opacity:.9}100%{opacity:0}}
@keyframes qv-ch{from{opacity:0;transform:translateY(.4em) scale(1.3);filter:blur(12px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes qv-glitch{0%{text-shadow:-6px 0 rgba(94,242,255,.95),6px 0 rgba(155,92,255,.95)}33%{text-shadow:5px 0 rgba(94,242,255,.9),-5px 0 rgba(155,92,255,.9)}66%{text-shadow:-2px 1px rgba(94,242,255,.6),2px -1px rgba(155,92,255,.6)}100%{text-shadow:0 0 18px rgba(94,242,255,.55),0 0 40px rgba(155,92,255,.35)}}
@keyframes qv-fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes qv-line{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes qv-shake{20%{transform:translate(-7px,3px)}40%{transform:translate(6px,-4px)}60%{transform:translate(-3px,2px)}80%{transform:translate(2px,-1px)}100%{transform:none}}
@keyframes qv-gp{50%{transform:scale(1.08);box-shadow:0 0 44px rgba(94,242,255,.6)}}
@media(prefers-reduced-motion:reduce){#qv *{animation-duration:.01s!important;animation-iteration-count:1!important;animation-delay:0s!important}}
`;
document.head.appendChild(st);

var box=document.createElement('div');
box.innerHTML=`<div id="qv">
<div class="aurora"></div><div class="floor"></div>
<canvas id="qv-fx"></canvas><div class="flash"></div><div class="scan"></div><div class="vig"></div><div class="lb lb-t"></div><div class="lb lb-b"></div>
<div class="stage">
<svg class="mark" viewBox="0 0 200 200" aria-hidden="true">
<defs><linearGradient id="qv-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ef2ff"/><stop offset="1" stop-color="#9b5cff"/></linearGradient></defs>
<circle class="ring-d" cx="100" cy="100" r="98" fill="none" stroke="#9b5cff" stroke-width="1" stroke-dasharray="1 7" opacity=".5"/>
<circle class="wv" cx="100" cy="100" r="14" fill="url(#qv-g)" style="animation-delay:.9s"/>
<circle class="wv" cx="100" cy="100" r="34" fill="none" stroke="#5ef2ff" stroke-width="3" opacity="0.95" style="animation-delay:1.00s"/>
<circle class="wv" cx="100" cy="100" r="54" fill="none" stroke="#9b5cff" stroke-width="2.5" opacity="0.7" style="animation-delay:1.12s"/>
<circle class="wv" cx="100" cy="100" r="74" fill="none" stroke="#5ef2ff" stroke-width="2" opacity="0.5" style="animation-delay:1.24s"/>
<circle class="wv" cx="100" cy="100" r="94" fill="none" stroke="#9b5cff" stroke-width="1.5" opacity="0.3" style="animation-delay:1.36s"/>
<circle cx="100" cy="100" r="112" fill="none" stroke="#5ef2ff" stroke-width=".6" opacity="0.25" stroke-dasharray="2 4"/>
<g class="orb o1"><circle cx="100.00" cy="-12.00" r="5.5" fill="url(#qv-g)"/><circle cx="196.99" cy="156.00" r="5.5" fill="url(#qv-g)"/><circle cx="3.01" cy="156.00" r="5.5" fill="url(#qv-g)"/></g>
<circle cx="100" cy="100" r="126" fill="none" stroke="#9b5cff" stroke-width=".6" opacity="0.22" stroke-dasharray="2 5"/>
<g class="orb o2"><circle cx="100.00" cy="-26.00" r="3.8" fill="#9b5cff"/><circle cx="209.12" cy="163.00" r="3.8" fill="#9b5cff"/><circle cx="-9.12" cy="163.00" r="3.8" fill="#9b5cff"/></g>
<circle cx="100" cy="100" r="140" fill="none" stroke="#5ef2ff" stroke-width=".6" opacity="0.15" stroke-dasharray="1 6"/>
<g class="orb o3"><circle cx="100.00" cy="-40.00" r="2.8" fill="#eafcff"/><circle cx="221.24" cy="170.00" r="2.8" fill="#eafcff"/><circle cx="-21.24" cy="170.00" r="2.8" fill="#eafcff"/></g>
</svg>
<div class="wm"><div class="word" id="qv-word" aria-label="QULVARIS"></div><div class="sheen"></div></div>
<p class="tag"><i></i>AI GAME STUDIO<i></i></p>
</div>

<div class="gatebox"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg><b></b></div>
</div>`;
var S=box.firstElementChild;
(document.body||document.documentElement).appendChild(S);

var w=S.querySelector('#qv-word'),c=S.querySelector('#qv-fx'),g=c.getContext('2d'),m=S.querySelector('.mark'),stage=S.querySelector('.stage');
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
S.querySelector('.gatebox b').textContent=tr?'Başlamak için dokun':'Tap to start';
'QULVARIS'.split('').forEach(function(ch,i){var s=document.createElement('span');s.className='ch';s.textContent=ch;s.style.animationDelay=(1.6+i*.055)+'s';w.appendChild(s)});

var act=null,gone=0,T,ac=null,mas=null,P=[],W=0,H=0,cx=0,cy=0,R=0,t0=0,ev=[],hit=0;
function clamp(v,a,b){return v<a?a:v>b?b:v}

// dokunuşlar alttaki oyuna geçmesin
['click','pointerdown','pointerup','mousedown','mouseup','touchstart','touchend'].forEach(function(e){
  S.addEventListener(e,function(x){x.stopPropagation();if(e==='click'&&act)act()},{passive:true});
});
function key(e){if(gone)return;e.stopImmediatePropagation();if((e.key==='Enter'||e.key===' '||e.key==='Escape')&&!e.repeat){e.preventDefault();if(act)act()}}
addEventListener('keydown',key,true);

function end(){
  if(gone)return;gone=1;clearTimeout(T);
  removeEventListener('keydown',key,true);
  S.classList.add('out');done();
  setTimeout(function(){S.remove();st.remove()},800);
}

function size(){
  var d=Math.min(devicePixelRatio||1,2);
  W=innerWidth;H=innerHeight;
  c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);
  var b=m.getBoundingClientRect();cx=b.left+b.width/2;cy=b.top+b.height/2;R=b.width*.37;
  P=[];
  for(var i=0;i<160;i++){
    var a=Math.random()*6.2832,far=Math.max(W,H)*(.6+Math.random()*.5),q=Math.random()*6.2832,k=R*(.9+Math.random()*.25);
    P.push({x0:W/2+Math.cos(a)*far,y0:H/2+Math.sin(a)*far,x1:cx+Math.cos(q)*k,y1:cy+Math.sin(q)*k,d:Math.random()*.5,s:.6+Math.random()*1.8,v:Math.random()<.35});
  }
}
addEventListener('resize',size);

function impact(t){
  stage.classList.add('hit');
  if(navigator.vibrate){try{navigator.vibrate([90,40,160])}catch(e){}}
  var sp=[];
  for(var i=0;i<70;i++)sp.push({a:Math.random()*6.2832,v:.5+Math.random()*.9,pv:Math.random()<.4});
  ev.push({t:t,d:1.4,fn:function(a){
    var e=1-Math.pow(1-a,3),big=Math.max(W,H);
    g.beginPath();g.strokeStyle='rgba(94,242,255,'+(.85*(1-a))+')';g.lineWidth=2+6*(1-a);
    g.arc(cx,cy,R*1.05+big*.75*e,0,6.2832);g.stroke();
    g.beginPath();g.strokeStyle='rgba(155,92,255,'+(.5*(1-a))+')';g.lineWidth=1.5;
    g.arc(cx,cy,R*1.05+big*.5*e,0,6.2832);g.stroke();
    sp.forEach(function(s){
      var dist=R*1.1+s.v*big*.55*(1-Math.pow(1-a,2.2));
      g.beginPath();g.fillStyle=s.pv?'rgba(155,92,255,'+(1-a)+')':'rgba(234,252,255,'+(1-a)+')';
      g.arc(cx+Math.cos(s.a)*dist,cy+Math.sin(s.a)*dist,2.2*(1-a)+.4,0,6.2832);g.fill();
    });
  }});
}

function fr(n){
  if(gone)return;
  var t=(n-t0)/1000;
  g.clearRect(0,0,W,H);
  if(t<1.9)P.forEach(function(p){
    var k=clamp((t-p.d)/1.1,0,1),e=1-Math.pow(1-k,4),a=(.25+.75*k)*(1-clamp((t-1.3)/.6,0,1));
    if(a<=.01)return;
    g.beginPath();g.fillStyle=p.v?'rgba(155,92,255,'+a+')':'rgba(94,242,255,'+a+')';
    g.arc(p.x0+(p.x1-p.x0)*e,p.y0+(p.y1-p.y0)*e,p.s,0,6.2832);g.fill();
  });
  if(!hit&&t>=1.5){hit=1;impact(t)}
  ev.forEach(function(v){var a=(t-v.t)/v.d;if(a>=0&&a<=1)v.fn(a)});
  if(t<6.2)requestAnimationFrame(fr);
}

function snd(A,O,t){
  var n=A.sampleRate,i;
  var IR=A.createBuffer(2,n*2.6,n);
  [0,1].forEach(function(k){var q=IR.getChannelData(k);for(var j=0;j<q.length;j++)q[j]=(Math.random()*2-1)*Math.pow(1-j/q.length,3)});
  var rv=A.createConvolver(),rg=A.createGain();rv.buffer=IR;rg.gain.value=.4;rv.connect(rg).connect(O);
  var NB=A.createBuffer(1,n*3,n),nd=NB.getChannelData(0);
  for(i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  function env(a,pts){var gn=A.createGain();gn.gain.setValueAtTime(1e-4,t+a);pts.forEach(function(p){gn.gain.exponentialRampToValueAtTime(p[1],t+p[0])});gn.connect(O);gn.connect(rv);return gn}
  function osc(ty,a,z,fq,gn,det){var o=A.createOscillator();o.type=ty;o.detune.value=det||0;o.frequency.setValueAtTime(fq[0][1],t+a);fq.slice(1).forEach(function(p){o.frequency.exponentialRampToValueAtTime(p[1],t+p[0])});o.connect(gn);o.start(t+a);o.stop(t+z)}
  function nz(a,z,ty,q,fq,gn){var s=A.createBufferSource(),b=A.createBiquadFilter();s.buffer=NB;s.loop=true;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(fq[0][1],t+a);fq.slice(1).forEach(function(p){b.frequency.exponentialRampToValueAtTime(p[1],t+p[0])});s.connect(b).connect(gn);s.start(t+a);s.stop(t+z)}
  // yükselen gerilim (riser) ve alt drone
  nz(0,1.6,'bandpass',1.2,[[0,160],[1.5,4200]],env(0,[[.02,.18],[1.4,.32],[1.52,1e-4]]));
  osc('sawtooth',0,6,[[0,55],[2.6,55]],env(0,[[1.2,.025],[3.6,.016],[5.5,.012],[5.9,1e-4]]));
  // vuruş (impact) 1.5 sn
  // patlama: gövde (düşen filtreli gürültü), çatlak, alt frekans darbesi
  nz(1.5,3.0,'lowpass',.8,[[1.5,1800],[2.6,90]],env(1.5,[[1.52,.8],[1.9,.45],[3.0,1e-4]]));
  nz(1.5,1.7,'highpass',.5,[[1.5,7000],[1.7,2500]],env(1.5,[[1.505,.6],[1.7,1e-4]]));
  osc('sine',1.5,3,[[1.5,70],[3,24]],env(1.5,[[1.52,.9],[2.9,1e-4]]));
  osc('sine',1.5,3.2,[[1.5,130],[2.7,36]],env(1.5,[[1.52,.75],[3.1,1e-4]]));
  nz(1.5,1.9,'highpass',.7,[[1.5,5000],[1.9,900]],env(1.5,[[1.51,.4],[1.9,1e-4]]));
  // çan arpejisi
  var notes=[659.25,783.99,987.77,1174.66,1318.51,1567.98];
  for(i=0;i<12;i++){var a=1.6+i*.07,f=notes[i%6]*(i>=6?2:1);osc('sine',a,a+.6,[[a,f]],env(a,[[a+.005,.11],[a+.5,1e-4]]))}
  // final akor
  [329.63,493.88,659.25,987.77].forEach(function(f,j){osc(j%2?'triangle':'sine',2.6,4.4,[[2.6,f]],env(2.6,[[2.66,.07],[4.2,1e-4]]),j%2?3:-3)});
}

function run(){
  S.classList.remove('gate');
  size();
  S.classList.add('play');
  t0=performance.now();
  if(!calm)requestAnimationFrame(fr);
  if(ac&&ac.state==='running'&&!calm){
    mas=ac.createGain();mas.gain.value=.85;
    mas.connect(ac.createDynamicsCompressor()).connect(ac.destination);
    snd(ac,mas,ac.currentTime+.03);
    setTimeout(function(){try{ac.close()}catch(e){}},6500);
  }
  T=setTimeout(end,calm?1000:6000);
  act=null;
}

if(!opt('sessiz')&&!calm)try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}
if(!ac)run();
else{
  try{var pr=ac.resume();pr&&pr.catch&&pr.catch(function(){})}catch(e){}
  setTimeout(function(){
    if(gone)return;
    if(ac.state==='running')return run();
    S.classList.add('gate');
    act=function(){
      act=null;
      var ok=0,go=function(){if(!ok){ok=1;run()}};
      try{ac.resume().then(go,go)}catch(e){go()}
      setTimeout(go,400);
    };
  },180);
}
})();
