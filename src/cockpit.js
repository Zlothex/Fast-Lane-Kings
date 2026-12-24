import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {grid,canvasTex,lerp,noiseTex} from './util.js';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return[c.getContext('2d'),t]};
// Kokpit: göstergeler canlıdır, draw() ile güncellenir
export function cockpit(noise,rearTex){const G=new T.Group(),nt=noise.clone();nt.repeat.set(6,6);nt.needsUpdate=true;
 const le=new T.MeshStandardMaterial({color:0x141416,roughness:.72,bumpMap:nt,bumpScale:.6,side:2}),al=new T.MeshStandardMaterial({color:0x1d1d20,roughness:.95,side:2}),bk=new T.MeshPhysicalMaterial({color:0x040405,roughness:.12,clearcoat:1}),me=new T.MeshStandardMaterial({color:0x8f9196,metalness:1,roughness:.3}),rd=new T.MeshStandardMaterial({color:0x8f0d12,roughness:.7});
 const add=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,p=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.receiveShadow=true;p.add(o);return o};
 const pr=[[-.98,.80],[-.80,.855],[-.55,.885],[-.40,.885],[-.335,.872],[-.315,.845],[-.33,.80],[-.30,.70],[-.24,.62],[-.24,.35]];
 add(grid(40,36,(u,v)=>{const x=lerp(-.86,.86,u),t=v*(pr.length-1),i=Math.min(pr.length-2,t|0),f=t-i;const hood=.028*Math.exp(-(((x+.37)/.21)**4));const e=Math.abs(x)/.86;const z=lerp(pr[i][0],pr[i+1][0],f)+.10*e*e,y=lerp(pr[i][1],pr[i+1][1],f)+(v>.15&&v<.6?hood:0)-.02*e*e;return[x,y,z]}),le);
 const st=grid(60,1,(u,v)=>{const x=lerp(-.84,.84,u),e=Math.abs(x)/.86;return[x,.752-.02*e*e-v*.007,-.288+.10*e*e+v*.004]});add(st,new T.MeshBasicMaterial({color:new T.Color(1.1,.10,.05),side:2}));
 add(grid(60,2,(u,v)=>{const x=lerp(-.84,.84,u),e=Math.abs(x)/.86;return[x,.742-.02*e*e-v*.05,-.284+.10*e*e+v*.022]}),rd);
 for(const x of[-.72,.18+.04,.46,.72]){const e=Math.abs(x)/.86,z=-.31+.10*e*e;const p=new T.Group();p.position.set(x,.815,z);p.rotation.y=-x*.22;G.add(p);add(new RoundedBoxGeometry(.17,.052,.03,3,.01),bk,0,0,0,0,0,0,p);for(let k=0;k<4;k++)add(new T.BoxGeometry(.155,.003,.012),me,0,-.016+k*.0105,.013,.4,0,0,p)}
 // cluster
 const[cc,ct]=cv(1024,384);
 add(new RoundedBoxGeometry(.36,.135,.02,3,.012),bk,-.37,.812,-.272,-.22);add(new T.PlaneGeometry(.335,.1255),new T.MeshBasicMaterial({map:ct,color:new T.Color(.85,.85,.85)}),-.37,.8145,-.2605,-.22);
 // center screen
 const[mc,mt]=cv(640,400);
 const cs=new T.Group();cs.position.set(.02,.905,-.40);cs.rotation.set(-.1,-.17,0);G.add(cs);add(new RoundedBoxGeometry(.27,.168,.016,3,.008),bk,0,0,0,0,0,0,cs);add(new T.PlaneGeometry(.252,.151),new T.MeshBasicMaterial({map:mt,color:new T.Color(.7,.7,.7)}),0,0,.0088,0,0,0,cs);
 // wheel
 const col=new T.Group();col.position.set(-.37,.775,-.10);col.rotation.x=-.34;G.add(col);const W=new T.Group();col.add(W);add(new T.CylinderGeometry(.035,.045,.2,20),le,0,0,-.11,Math.PI/2,0,0,col);
 class R extends T.Curve{getPoint(t,o=new T.Vector3()){const a=t*Math.PI*2;let x=Math.cos(a)*.182,y=Math.sin(a)*.172;if(y<-.135)y=-.135-(y+.135)*-.25;return o.set(x,y,0)}}
 add(new T.TubeGeometry(new R,140,.0165,16,true),le,0,0,0,0,0,0,W);
 for(const a of[1,-1])add(new T.TubeGeometry(new T.CatmullRomCurve3([[.187,-.05],[.189,0],[.187,.05]].map(p=>new T.Vector3(p[0]*a,p[1],.001))),20,.0185,14),al,0,0,0,0,0,0,W);
 add(new T.TorusGeometry(.0168,.003,8,24),rd,0,.172,0,0,Math.PI/2,0,W);
 add(new RoundedBoxGeometry(.135,.105,.04,5,.018),le,0,-.008,.002,0,0,0,W);for(const a of[1,-1]){add(new RoundedBoxGeometry(.115,.034,.016,3,.006),me,a*.112,.006,-.004,0,0,a*.06,W);add(new RoundedBoxGeometry(.05,.026,.012,3,.005),bk,a*.095,.006,.006,0,0,a*.06,W);add(new RoundedBoxGeometry(.026,.10,.012,3,.005),me,a*.045,-.09,-.004,0,0,-a*.25,W);add(new RoundedBoxGeometry(.03,.105,.008,3,.004),me,a*.135,.04,-.045,0,0,-a*.25,col)}
 const lg=canvasTex(128,128,(c)=>{c.fillStyle='#0c0c0e';c.fillRect(0,0,128,128);c.strokeStyle='#d9a83a';c.lineWidth=5;c.beginPath();c.arc(64,64,54,0,7);c.stroke();c.fillStyle='#ffc94a';c.beginPath();c.moveTo(30,84);c.lineTo(26,46);c.lineTo(46,62);c.lineTo(64,34);c.lineTo(82,62);c.lineTo(102,46);c.lineTo(98,84);c.fill()});add(new T.CircleGeometry(.021,32),new T.MeshStandardMaterial({map:lg,roughness:.4,metalness:.3}),0,-.004,.0235,0,0,0,W);
 // pillars, header, doors
 const tube=(p,r,m,sx=1)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),30,r,12),m);
 for(const s of[1,-1]){tube([[s*.80,.80,-.86],[s*.745,.98,-.52],[s*.665,1.135,-.15],[s*.63,1.19,.25],[s*.62,1.19,.9]],.032,al);add(grid(12,4,(u,v)=>[s*(.80+.02*v),.90-.02*u-v*.32,lerp(-.75,1,u)]),le);add(new RoundedBoxGeometry(.06,.03,1.5,3,.012),le,s*.815,.895,.12)}
 add(grid(16,8,(u,v)=>[lerp(-.66,.66,u),1.195+.03*Math.cos((u-.5)*2.6)+.01*v,lerp(-.085,1,v)]),al);
 // mirror
 const mr=new T.Group();mr.position.set(.0,1.125,-.17);mr.rotation.y=-.3;G.add(mr);add(new RoundedBoxGeometry(.235,.066,.022,4,.011),bk,0,0,0,0,0,0,mr);const mp=new T.PlaneGeometry(.218,.052);const uv=mp.attributes.uv;for(let i=0;i<4;i++)uv.setX(i,1-uv.getX(i));add(mp,new T.MeshBasicMaterial({map:rearTex,color:new T.Color(.85,.85,.88)}),0,0,.0115,0,0,0,mr);add(new T.CylinderGeometry(.007,.007,.07,10),bk,0,.05,-.01,0,0,0,mr);
 for(const s of[1,-1]){const g=new T.CircleGeometry(.083,28),q=g.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,.5-(q.getX(i)-.5)*.42-s*.12,.1+q.getY(i)*.8);const o=add(g,new T.MeshBasicMaterial({map:rearTex,color:new T.Color(.8,.8,.83)}),s*1.0,.90,-.434,0,0);o.scale.set(1.22,.74,1)}
 const il=new T.PointLight(0xffd9c0,.16,2.2,1.6);il.position.set(-.1,1.12,.35);G.add(il);
 const dial=(c,x,r,v,col,big,sub)=>{c.lineCap='butt';c.lineWidth=20;c.strokeStyle='#1b222e';c.beginPath();c.arc(x,205,r,2.45,6.98);c.stroke();c.strokeStyle=col;c.beginPath();c.arc(x,205,r,2.45,2.45+4.53*Math.max(.001,Math.min(1,v)));c.stroke();c.strokeStyle='#cfd6e2';c.lineWidth=4;for(let i=0;i<=8;i++){const a=2.45+4.53*i/8;c.beginPath();c.moveTo(x+Math.cos(a)*(r-18),205+Math.sin(a)*(r-18));c.lineTo(x+Math.cos(a)*(r-32),205+Math.sin(a)*(r-32));c.stroke()}c.fillStyle='#fff';c.textAlign='center';c.font='bold 96px Arial';c.fillText(big,x,232);c.font='28px Arial';c.fillStyle='#9fb0c8';c.fillText(sub,x,276)};
 G.userData={wheel:W,offset(ws,ys){G.position.set(0,ys-.80,ws+.06)},
 draw(d){const c=cc,w=1024,h=384;c.fillStyle='#05070b';c.fillRect(0,0,w,h);dial(c,230,148,d.kmh/360,'#ff8a2a',d.kmh,'km/h');dial(c,794,148,d.rpm,d.rpm>.9?'#ff3b30':'#ffb02e',d.gear,d.tGear);c.textAlign='center';c.fillStyle='#ffc94a';c.font='bold 34px Arial';c.fillText('FAST LANE KINGS',512,60);c.fillStyle='#e7edf6';c.font='bold 32px Arial';c.fillText(d.info,512,306);c.fillStyle='#22344a';c.fillRect(430,326,164,16);c.fillStyle='#28c8e8';c.fillRect(430,326,164*d.nitro,16);c.strokeStyle='#7f8ea6';c.lineWidth=5;c.beginPath();c.moveTo(450,270);c.lineTo(495,110);c.moveTo(574,270);c.lineTo(529,110);c.stroke();c.fillStyle='#e8263c';c.fillRect(492+d.lane*36,205,40,52);for(const t of d.near){const k=1-t[0]/90;if(k>0&&k<1){c.fillStyle='#8fa0b8';const z=.35+k*.65;c.fillRect(512+t[1]*36*z-18*z,110+k*110,36*z,40*z)}}ct.needsUpdate=true},
 map(pts,name,dist){const c=mc,w=640,h=400;c.fillStyle='#0d141c';c.fillRect(0,0,w,h);c.strokeStyle='#1a2733';c.lineWidth=7;for(let i=0;i<9;i++){c.beginPath();c.moveTo(i*90-60,0);c.lineTo(i*90+40,h);c.stroke();c.beginPath();c.moveTo(0,i*62);c.lineTo(w,i*62-60);c.stroke()}c.strokeStyle='#ff9d2e';c.lineWidth=15;c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(320+p[0],300-p[1]):c.moveTo(320+p[0],300-p[1]));c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(320,272);c.lineTo(340,322);c.lineTo(320,310);c.lineTo(300,322);c.fill();c.fillStyle='rgba(5,8,12,.86)';c.fillRect(0,0,w,58);c.fillStyle='#fff';c.font='bold 28px Arial';c.textAlign='left';c.fillText(name,22,39);c.textAlign='right';c.fillText(dist,w-20,39);mt.needsUpdate=true},
 il};return G}
