// 3.1: telefonda akıcılık, araba sınıfları ve ustalık, alıştırma ve ipuçları,
// zorluk ve sürüş yardımı, sürüş hissi, arkadaşla rekabet
import * as T from 'three';
import {CARS,EVX,BOSS,EV,L,lang,save,money,num,today,perf} from './data.js';
import {limits,ghostDB,ghostPut} from './extra.js';
import {LANES,at} from './track.js';
import {DIM} from './cars.js';
import {S} from './sky.js';
import {near,rp} from './map.js';
import {rng,canvasTex} from './util.js';

const W={
 fps30:['30 kare (pil tasarrufu)','30 fps (battery saver)'],fpsM:['Kare hızı göstergesi','FPS counter'],far:['Uzak detay','Distant detail'],farO:[['Normal','Az'],['Normal','Low']],
 tsz:['Düğme boyutu','Button size'],tszO:[['Küçük','Normal','Büyük'],['Small','Normal','Large']],hand:['Düğme yerleşimi','Button layout'],handO:[['Sağ el','Sol el'],['Right hand','Left hand']],
 diff:['Zorluk','Difficulty'],diffO:[['Kolay','Normal','Zor'],['Easy','Normal','Hard']],diffH:['Zor: rakipler ve polis daha hızlı, kazanç %20 fazla. Kolay: daha yavaşlar.','Hard: faster rivals and police, 20% more cash. Easy: slower rivals.'],
 assist:['Sürüş yardımı','Driving assist'],slow:['Kıl payında ağır çekim','Slow motion on near misses'],tutB:['1 dakikalık alıştırma','1 minute practice'],
 benchQ:['Grafik telefonuna göre ayarlandı: ','Graphics set for your device: '],
 cls:['Sınıf','Class'],clsN:[{drift:'Drift',speed:'Hız',off:'Arazi',heavy:'Ağır'},{drift:'Drift',speed:'Speed',off:'Off-road',heavy:'Heavy'}],
 clsH:[{drift:'Drift puanı %15 fazla',speed:'Uzun düzlüklerin arabası',off:'Toprak yolda yavaşlamaz',heavy:'Çarpışmada az hasar alır'},{drift:'15% more drift points',speed:'Made for long straights',off:'No slowdown on dirt',heavy:'Takes less damage in crashes'}],
 cmp:['⇄ Karşılaştır','⇄ Compare'],cmpOff:['Karşılaştırmayı kapat','Stop comparing'],cmpH:['Karşılaştırmak için başka bir arabaya geç','Now switch to another car to compare'],
 cmpR:[['Son hız','Hızlanma','Yol tutuş','Dayanıklılık'],['Top speed','Acceleration','Grip','Toughness']],
 mast:['Ustalık','Mastery'],mastL:['Seviye #','Level #'],mastUp:['Ustalık seviyesi #: ','Mastery level #: '],gold:['Usta altını boyası açıldı','Master gold paint unlocked'],goldN:['Usta altını','Master gold'],
 clsR:['Sınıf yarışları','Class races'],clsR1:['Sınıf yarışı','Class race'],clsRH:['Yalnız o sınıftan arabayla girilir, rakipler de aynı sınıftan.','Only cars of that class may enter, rivals too.'],needC:['Bu yarış için # sınıfı bir arabaya geç (Garaj)','Switch to a # class car for this race (Garage)'],
 tutT:['Alıştırma','Practice'],tutQ:['Oyuna yeni misin? 1 dakikalık alıştırmada gaz, şerit değiştirme, drift, nitro ve freni öğren.','New here? Learn throttle, lane changes, drift, nitro and brakes in a 1 minute practice.'],tutGo:['Alıştırmaya başla','Start practice'],tutSkip:['Geç','Skip'],
 tut:[[['Gaza bas: # ve 90 km/h’i geç','W ya da ↑','GAZ düğmesi'],['Şerit değiştir: #','A / D ya da ← →','sol ve sağ düğmeler'],['Drift at: direksiyonu kırarken #','Space','DRİFT düğmesi'],['Nitro yak: #','Shift','NİTRO düğmesi'],['Fren yap ve 40 km/h’in altına in: #','S ya da ↓','FREN düğmesi']],[['Throttle: # and pass 90 km/h','W or ↑','GAS button'],['Change lanes: #','A / D or ← →','left and right buttons'],['Drift: steer and hold #','Space','DRIFT button'],['Fire the nitro: #','Shift','NITRO button'],['Brake below 40 km/h: #','S or ↓','BRAKE button']]],
 tutOk:['Alıştırma tamam! +1.000 $','Practice done! +1,000 $'],
 tips:[{garage:'Modifiye bölümünde 124’ün kaputunu, tamponunu, şeridini, egzozunu ve tavanını değiştirebilirsin.',parts:'Parçalar kalıcıdır. Önce motor ve lastik al, en çok fark bunlarda.',mod:'Gövde kiti, yükseklik ve lastik türü sürüşü de değiştirir.',crews:'Her çeteyi yenince o bölge senin olur ve kazancın %5 artar.',career:'Kariyerde paslı 124 ile başlarsın. Yarış kazan, parça al, bölüm patronunu yen.',quests:'Görevler her gün yenilenir ve internet gerektirmez.',vs:'Kodları WhatsApp gibi bir yerden arkadaşına gönderebilirsin.',roam:'Üstteki hedef yazısına dokunursan haritada yol tarifi başlar.',police:'Polis peşinde! Haritada yeşil halkalı dükkânlarda saklanabilirsin.',man:'Manuel viteste devir kırmızıya gelince vites yükselt.'},
  {garage:'Customise the hood, bumpers, stripes, exhaust and roof of your 124.',parts:'Parts are permanent. Engine and tyres make the biggest difference.',mod:'Body kits, ride height and tyre type change handling too.',crews:'Beat a crew to own its turf and earn 5% more.',career:'Career starts with a rusty 124. Win races, buy parts, beat the stage boss.',quests:'Quests refresh every day and need no internet.',vs:'Send codes to a friend through any chat app.',roam:'Tap the goal at the top to get directions.',police:'Cops on you! Hide at shops with green rings on the map.',man:'In manual, shift up when the rev bar turns red.'}],
 goal:['Hedef','Goal'],goalNone:['Bütün yarışları bitirdin','All races done'],
 slip:['HAVA KORİDORU','SLIPSTREAM'],hood:['Kaput uçtu!','Hood ripped off!'],lost:[['Ön tampon koptu!','Arka tampon koptu!','Sol kapı yamuldu!','Sağ kapı yamuldu!'],['Front bumper torn off!','Rear bumper torn off!','Left door crushed!','Right door crushed!']],
 vs:['Arkadaşla kapış','Versus'],sVs:['Kod, günün yarışı, sırayla','Codes, daily race, hot seat'],
 daily:['Günün yarışı','Daily race'],dailyH:['Bugün herkes aynı parkurda yarışır. Hayalet kodunu paylaş, kim daha hızlı görün.','Everyone gets the same track today. Share your ghost code and see who is faster.'],
 hot:['Sırayla kapışma','Hot seat'],hotH:['Aynı telefonda sırayla aynı zamana karşı yarışı sürün. En hızlı kazanır.','Take turns on one phone in the same time trial. Fastest wins.'],hotN:['# oyuncu','# players'],
 hotP:['Oyuncu #','Player #'],hotTurn:['Sıra sende, Oyuncu #. Hazır olunca başla.','Player #, your turn. Pass the phone and start when ready.'],hotNext:['Sıradaki: Oyuncu #','Next: Player #'],hotEnd:['Kapışma bitti','Battle over'],hotW:['# kazandı!','# wins!'],dnf:['Bitiremedi','Did not finish'],
 code:['Arkadaşının kodu','Friend’s code'],codeH:['Hayalet ya da drift meydan okuması kodunu buraya yapıştır.','Paste a ghost or drift challenge code here.'],codeGo:['Kodu aç','Open code'],codeBad:['Kod okunamadı','Could not read that code'],
 ghAdd:['Arkadaşının hayaleti eklendi: #','Friend’s ghost added: #'],ghShare:['Hayalet kodunu paylaş','Share ghost code'],dShare:['Drift meydan okuması gönder','Send drift challenge'],
 copy:['Kopyala','Copy'],copied:['Kopyalandı','Copied'],codeT:['Bu kodu arkadaşına gönder','Send this code to a friend'],
 chal:['Drift meydan okuması','Drift challenge'],chalH:['Arkadaşın # puan yaptı. Geçebilir misin?','Your friend scored # points. Can you beat it?'],chalW:['Meydan okumayı kazandın!','Challenge won!'],chalL:['Meydan okumayı kaybettin. Bir daha dene!','Challenge lost. Try again!'],
 shot:['Sonucu resim olarak paylaş','Share result as image'],start:['Başla','Start'],close:['Kapat','Close']};
const P=k=>W[k][lang.i];
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cfg=()=>save.d.cfg;
const fmt=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};

// ---- sınıf yarışları ve günün yarışı ----
export const CLR=[{id:'k0',cls:'drift',r:0,m:'night',rain:0,len:3600,d:.30,p:5200},{id:'k1',cls:'speed',r:3,m:'day',rain:0,len:4600,d:.45,p:6400},{id:'k2',cls:'off',r:2,m:'sunset',rain:0,len:4000,d:.35,p:5600},{id:'k3',cls:'heavy',r:1,m:'day',rain:1,len:3400,d:.20,p:4800}];
export function dailyDef(day=today()){const r=rng(day);r();const t=[undefined,'time','trap','drift'][r()*4|0];return{id:'dd'+day,t,r:r()*4|0,m:['day','sunset','night'][r()*3|0],rain:r()<.3?1:0,len:3200+(r()*10|0)*200,d:.25+r()*.35,p:7000,daily:1,i:20+(day%977)*.37}}
const findEv=id=>id.startsWith('dd')?dailyDef(+id.slice(2)):id.startsWith('e')?(EV[+id.slice(1)]?{...EV[+id.slice(1)],i:+id.slice(1)}:null):[...EVX,...BOSS,...CLR].find(e=>e.id===id)||null;
const evName=(e)=>e.daily?P('daily'):e.cls?P('clsR1')+': '+P('clsN')[e.cls]:e.gang?e.gang[lang.i]:e.t?L('evt')[e.t]+': '+L('reg')[e.r]:(lang.i?'Race ':'Yarış ')+((e.i||0)+1);

// ---- kodlar: hayalet ve drift meydan okuması ----
const b64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=s=>{const b=atob(s.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
async function pipe(u,cs){const r=new Response(new Blob([u]).stream().pipeThrough(cs));return new Uint8Array(await r.arrayBuffer())}
export async function encode(tag,o){const u=new TextEncoder().encode(JSON.stringify(o));if(window.CompressionStream){try{return tag+'1.'+b64(await pipe(u,new CompressionStream('deflate-raw')))}catch(e){}}return tag+'0.'+b64(u)}
export async function decode(s){s=String(s||'').trim().replace(/\s+/g,'');const m=/^(FLKG|FLKD)([01])\.([A-Za-z0-9_-]+)$/.exec(s);if(!m)return null;let u=unb64(m[3]);if(m[2]==='1'){if(!window.DecompressionStream)return null;u=await pipe(u,new DecompressionStream('deflate-raw'))}const o=JSON.parse(new TextDecoder().decode(u));return o&&typeof o==='object'?{tag:m[1],o}:null}
const okGhost=o=>o&&typeof o.k==='string'&&o.k.length<20&&Number.isFinite(o.t)&&o.t>0&&o.t<3600&&typeof o.c==='string'&&DIM[o.c]&&Array.isArray(o.a)&&o.a.length>=30&&o.a.length<60000&&o.a.length%3===0&&o.a.every(Number.isFinite);

export function install(g,ui,inp){
 const c0=cfg();
 // ===== 1-5: telefonda akıcılık =====
 // uzak ağaç ve çalılar daha yakında biter, sis biraz öne gelir
 const applyFar=()=>{const low=cfg().far===1,base=[455,650,850][g.q]??650;S.far.value=base*(low?.72:1);const each=o=>{if(!o)return;for(const k in o.pools||o.pl||{}){const q=(o.pools||o.pl)[k];if(q.lim0===undefined)q.lim0=q.lim;q.lim=low?Math.min(q.lim0,S.far.value*.86):q.lim0;q.dirty=true}};each(g.world);each(g.roam)};
 // uzak yer ve yol parçaları sisin arkasında kalıyor: hiç çizilmesin (telefonda çizim çağrısı ve üçgen sayısı düşer)
 let cl=null,cr=null,cn=0;const cullList=()=>{const R=g.roam;cr=R;cl=[];if(!R)return;for(const o of R.G.children){if(!o.isMesh||o.isInstancedMesh||!o.frustumCulled||!(o.material===R.tm||o.material===R.rm||o.material===R.jm))continue;const gm=o.geometry;if(!gm.boundingSphere)gm.computeBoundingSphere();if(!gm.boundingBox)gm.computeBoundingBox();if(o.material===R.tm&&gm.boundingBox.max.y+o.position.y>14)continue;o.updateMatrixWorld();const c=gm.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);cl.push([o,c.x,c.z,gm.boundingSphere.radius])}};
 const cull=at=>{if(g.mode!=='roam'||!g.roam){return}if(cr!==g.roam)cullList();const c=at||g.R.cam.position,f=S.far.value*1.02+30;for(const [o,x,z,r] of cl){const d=Math.hypot(x-c.x,z-c.z)-r;o.visible=d<f}};g.cull=cull;
 // şader derlemeyi yükleme ekranında, sayfayı kilitlemeden yap: oyuna girince takılma olmasın
 g.precompile=async()=>{const r=g.R.r;if(!r.compileAsync)return;g.busy=true;const hid=[],cnt=[];try{g.scene.traverse(o=>{if(!o.visible&&!o.userData.nowarm){hid.push(o);o.visible=true}if(o.isInstancedMesh&&o.count===0){cnt.push(o);o.count=1}});await Promise.race([r.compileAsync(g.scene,g.R.cam),new Promise(z=>setTimeout(z,9000))])}catch(e){}finally{for(const o of hid)o.visible=false;for(const o of cnt)o.count=0;g.busy=false}};
 const setQ=g.setQ.bind(g);g.setQ=q=>{setQ(q);applyFar()};const sR=g.startRoam.bind(g);g.startRoam=o=>{sR(o);applyFar();if(g.p)cull({x:g.p.X,z:g.p.Z})};g.applyFar=applyFar;
 const tsz=()=>{const t=$('#touch'),k=[.82,1,1.22][cfg().tsz??1];t.style.setProperty('--u',`calc(min(20vh,11vw)*${k})`);t.classList.toggle('flip',cfg().hand===1)};
 const tUi=ui.touchUi.bind(ui);ui.touchUi=()=>{tUi();tsz()};
 // ilk yarışta kare süresini ölç: telefon zorlanıyorsa bir sonraki menüde grafiği düşür
 const B={n:0,sum:0,on:c0.bench!==1&&c0.q==null,pend:null};
 const meter=$('#fps');let fa=0,fn=0,ft=0;
 g.tick=(ms,t)=>{if(cfg().fpsM){fa+=ms;fn++;if(t-ft>500){ft=t;meter.textContent=Math.round(1000/(fa/fn))+' FPS';fa=fn=0}meter.style.display=''}else meter.style.display='none';
  if(B.on&&g.state==='run'&&ms<200){if(++B.n>40){B.sum+=ms;if(B.n>280){B.on=false;const a=B.sum/240,lim=cfg().fps30?40:25;cfg().bench=1;if(a>lim&&g.q>0)B.pend=g.q-1;save.put()}}}};
 const home=ui.home.bind(ui);ui.home=async()=>{await home();if(B.pend!=null){const q=B.pend;B.pend=null;cfg().q=q;save.put();g.changeQ(q);ui.toast(P('benchQ')+L('q')[q],'gold',3200)}};

 // ===== ayarlar =====
 const sett=ui.settings.bind(ui);ui.settings=from=>{sett(from);const p=ui.root.querySelector('.pan'),kod=ui.root.querySelector('#kod'),at_=kod?kod.closest('.row'):null;const c=cfg();
  const seg=(lab,opts,cur,set)=>{const d=h('div','row');d.append(h('label','',lab));const s=h('div','seg');opts.forEach(([v,t])=>{const b=ui.btn(t,()=>{set(v);save.put();ui.again()},'sg'+(v===cur?' on':''));b.setAttribute('aria-pressed',v===cur);s.append(b)});d.append(s);if(at_)p.insertBefore(d,at_);else p.append(d);return d};
  const oo=[[1,L('on')],[0,L('off')]];
  seg(P('diff'),P('diffO').map((t,i)=>[i,t]),c.diff??1,v=>c.diff=v);{const n=h('p','nt',P('diffH'));at_?p.insertBefore(n,at_):p.append(n)}
  seg(P('assist'),oo,c.assist?1:0,v=>c.assist=v);seg(P('slow'),oo,c.slowmo===0?0:1,v=>c.slowmo=v);
  seg(P('fps30'),oo,c.fps30?1:0,v=>c.fps30=v);seg(P('fpsM'),oo,c.fpsM?1:0,v=>c.fpsM=v);seg(P('far'),P('farO').map((t,i)=>[i,t]),c.far||0,v=>{c.far=v;applyFar()});
  seg(P('tsz'),P('tszO').map((t,i)=>[i,t]),c.tsz??1,v=>{c.tsz=v;tsz()});seg(P('hand'),P('handO').map((t,i)=>[i,t]),c.hand||0,v=>{c.hand=v;tsz()});
  if(from!=='pause'){const b=ui.btn(P('tutB')+' ›',()=>tutGo(),'b');at_?p.insertBefore(b,at_):p.append(b)}};

 // ===== 6-10: arabalar =====
 const MK=[20,60,150];const mlv=id=>{const k=(save.d.mk||{})[id]||0;return MK.filter(v=>k>=v).length};
 const gar=ui.garage.bind(ui);ui.garage=()=>{gar();const d=save.d,CL=CARS.filter(c=>!c.boss||d.cars.includes(c.id)),c=CL[ui.gi];if(!c)return;const p=ui.root.querySelector('.pan.gar'),sw=p.querySelector('.sw');
  const cl=h('p','cls');cl.append(h('b','',P('cls')+': '+P('clsN')[c.cls]),h('span','',' · '+P('clsH')[c.cls]));sw.after(cl);
  const own=d.cars.includes(c.id);if(own){const k=(d.mk||{})[c.id]||0,lv=mlv(c.id),nx=MK[lv];const m=h('p','nt mast',P('mast')+': '+P('mastL').replace('#',lv)+'/3 · '+k.toFixed(1)+(nx?' / '+nx:'')+' km');cl.after(m);
   if(lv>=3){const g_=p.querySelector('.cl');if(g_){const cur=d.col[c.id]||c.color,b=ui.btn('',()=>{d.col[c.id]='#c9a227';save.put();ui.again()},'co gd'+(cur==='#c9a227'?' on':''));b.style.background='linear-gradient(135deg,#f6dc7a,#b88a12 55%,#f3d36b)';b.title=P('goldN');b.setAttribute('aria-label',P('goldN'));g_.append(b)}}}
  const cmp=ui.cmp&&ui.cmp!==c.id?CARS.find(x=>x.id===ui.cmp):null;
  if(cmp){const A=perf(cmp,d.pf[cmp.id]),Bp=perf(c,d.pf[c.id]),rows=[['vmax',v=>Math.round(v)+' km/h'],['acc',v=>v.toFixed(1)],['grip',v=>v.toFixed(2)],['arm',v=>v.toFixed(2)]];const t=h('table','cmp'),hd=h('tr');hd.append(h('th',''),h('th','',cmp.name),h('th','',c.name));t.append(hd);rows.forEach(([k,f],i)=>{const r=h('tr'),a=A[k],b=Bp[k];r.append(h('td','',P('cmpR')[i]),h('td',a>b?'w':'',f(a)),h('td',b>a?'w':'',f(b)));t.append(r)});sw.parentNode.insertBefore(t,cl.nextSibling)}
  const cb=ui.btn(ui.cmp?P('cmpOff'):P('cmp'),()=>{if(ui.cmp)ui.cmp=null;else{ui.cmp=c.id;ui.toast(P('cmpH'),'',2400)}ui.again()},'b s cmpb');if(CL.length>1)sw.after(cb)};
 // sınıf yarışları ve "arkadaşla kapış" girişi hızlı yarış ekranında
 const qk=ui.quick.bind(ui);ui.quick=()=>{qk();const r=ui.root,first=r.querySelector('h3.sec');const top=h('div','vsrow');top.append(ui.btn('⚑ '+P('daily'),()=>ui.show('evd',dailyDef()),'b p'),ui.btn('⇄ '+P('vs'),()=>ui.show('vs'),'b'));first.before(top);
  r.append(h('h3','sec',P('clsR')),h('p','nt',P('clsRH')));const gr=h('div','evs');for(const e of CLR.filter(e=>CARS.some(c=>c.cls===e.cls)))gr.append(ui.card(e,save.d.ev[e.id],true,P('clsR1')+': '+P('clsN')[e.cls],L('reg')[e.r]+' · '+L('mood')[e.m],()=>{if(g.info().cls!==e.cls)return ui.toast(P('needC').replace('#',P('clsN')[e.cls]),'red',3200);ui.play('race',{...e,back:0})}));r.append(gr)};
 // günün yarışı ekranı
 ui.evd=e=>{const o=save.d.ev[e.id],p=ui.pan(P('daily'),()=>ui.show('quick'));p.append(h('p','nt',P('dailyH')));const t=h('dl'),a=(k,v)=>t.append(h('dt','',k),h('dd','',v));a(lang.i?'Type':'Tür',e.t?L('evt')[e.t]:(lang.i?'Race':'Yarış'));a(lang.i?'Where':'Yer',L('regN')[e.r]);a(lang.i?'Conditions':'Koşul',L('mood')[e.m]+', '+L('wx')[e.rain].toLowerCase());a(L('prize'),money(e.p));if(o)a(L('best'),limits(e)?L('medal')[Math.min(3,o.k-1)]:o.k+(lang.i?'':'. sıra')+' · '+fmt(o.t));p.append(t);const gl=ui.goal(e);if(gl)p.append(h('p','nt gl',gl));p.append(ui.btn(L('start'),()=>ui.play('race',{...e,back:0}),'b p big'),ui.btn(L('leave'),()=>ui.show('quick'),'b'))};
 // sınıf: drift arabası daha çok puan, ağır araba daha az hasar
 const add=g.add.bind(g);g.add=(n,t,k)=>add(k==='drift'&&g.info().cls==='drift'?Math.round(n*1.15):n,t,k);

 // ===== 11-12: alıştırma ve ipuçları =====
 const tut={on:false,i:0,k:0,x0:0,done:false};const box=$('#tut');
 const tutGo=()=>{cfg().tut=cfg().tut||1;save.put();Object.assign(tut,{on:true,i:0,k:0,done:false});ui.play('endless',{r:0,m:'day',rain:0,tut:1})};g.tutGo=tutGo;
 ui.tutask=()=>{const p=ui.pan(P('tutT'),()=>{cfg().tut=0;save.put();ui.show('menu')});p.append(h('p','nt',P('tutQ')),ui.btn(P('tutGo'),tutGo,'b p big'),ui.btn(P('tutSkip'),()=>{cfg().tut=0;save.put();ui.show('menu')},'b'))};
 const tip=k=>{const c=cfg();c.tips=c.tips&&typeof c.tips==='object'?c.tips:{};if(c.tips[k]||tut.on)return;c.tips[k]=1;save.put();setTimeout(()=>{if(!tut.on)ui.toast('💡 '+P('tips')[k],'gold',5200)},700)};g.tip=tip;
 const show=ui.show.bind(ui);ui.show=(name,...a)=>{if(name==='menu'&&cfg().tut==null&&!ui._ta){ui._ta=1;name='tutask';a=[]}show(name,...a);if(P('tips')[name])tip(name);if(name===''&&g.mode==='roam'&&g.state==='run')tip('roam')};
 const how=ui.how.bind(ui);ui.how=()=>{how();ui.root.querySelector('.pan').append(ui.btn(P('tutB')+' ›',()=>tutGo(),'b p'))};
 const menu=ui.menu.bind(ui);ui.menu=()=>{menu();const f=ui.root.querySelector('.ft');if(f)f.prepend(ui.btn(P('vs'),()=>ui.show('vs'),'lk'))};

 // ===== 14-15: zorluk ve sürüş yardımı =====
 const DF=[.9,1,1.07];
 const read=inp.read.bind(inp);inp.read=()=>{const r=read(),c=cfg(),p=g.p;if(!c.assist||!p||g.state!=='run'||g.done)return r;const o={...r},v=Math.abs(p.v);
  o.steer=(o.steer||0)*(1-.32*clamp((v-18)/45,0,1));
  if(!o.drift&&Math.abs(o.steer)<.08){if(!p.w){let b=0,bd=9;LANES.forEach((x,i)=>{const d=Math.abs(x-p.x);if(d<bd){bd=d;b=i}});o.steer=clamp((LANES[b]-p.x)*.3-p.phi*2.6,-.55,.55);o.analog=true;if(Math.abs(p.x)>6.6&&p.vx*Math.sign(p.x)>2)o.brake=Math.max(o.brake||0,.5)}
   else if(v>7){const n=near(p.X,p.Z);if(n.r&&n.d<8){const q=rp(n.r,n.s);let ty=Math.atan2(-q.tx,-q.tz),d=((ty-p.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;if(Math.abs(d)>Math.PI/2){ty+=Math.PI;d=((ty-p.yaw+Math.PI*3)%(Math.PI*2))-Math.PI}o.steer=clamp(d*SG*1.6,-.5,.5);o.analog=true}}}
  return o};
 let SG=-1;g._sg=v=>SG=v;

 // ===== 16, 20: çarpma hissi ve kopan parçalar =====
 const parts=[];const dmg=g.damage.bind(g);g.damage=(a,where,sg)=>{const p=g.p;if(p.inv>0||g.done||(tut.on&&g.opt&&g.opt.tut))return;if(g.info().cls==='heavy')a*=.85;const hp=p.hp;dmg(a,where,sg);const hit=hp-p.hp;if(hit<=0)return;
  g.shake=Math.max(g.shake,Math.min(1.1,.08+hit*.03));g.rumble&&g.rumble(Math.min(1,.2+hit/30),120+Math.min(500,hit*12));const e=$('#hurt');e.style.setProperty('--hk',Math.min(1,.35+hit/30));if(hit>14){g.au.tone(46,'sine',.45,Math.min(.8,hit/45),24);if(hit>26&&g.mode!=='race')g.slow=Math.min(g.slow,.55)}
  p.lost=p.lost||[0,0,0,0,0];const w=where??0;if(hit>=12&&p.dmg[w]>=.55&&!p.lost[w]&&g.state!=='menu'){p.lost[w]=1;piece(p,w,sg);ui.toast(P('lost')[w],'red',1800)}else if(w===0&&p.lost[0]&&!p.lost[4]&&hit>=14&&p.dmg[0]>=.8){p.lost[4]=1;piece(p,4,sg);ui.toast(P('hood'),'red',1800)}};
 const pg=new T.BoxGeometry(1,1,1);const piece=(p,w,sg)=>{const col=new T.Color(g.colorOf(g.info().id));const m=new T.Mesh(pg,new T.MeshStandardMaterial({color:col,roughness:.4,metalness:.3,transparent:true}));const hd=w===4,side=w>1&&!hd;m.scale.set(hd?p.wid*.75:side?.12:p.wid*.8,hd?.06:side?.7:.32,hd?1.2:side?1.5:.4);const z=hd?-p.len/2+.9:w===0?-p.len/2:w===1?p.len/2:0,x=side?(w===2?-1:1)*p.wid/2:0;const q=g.local(p,x,hd?1.05:.5,z);m.position.copy(q);if(hd)m.userData_hd=1;const f=g.hd(p),v=Math.abs(p.v);m.userData={vx:-Math.sin(f)*v*.55+(Math.random()-.5)*4+x*3,vy:3+Math.random()*3,vz:-Math.cos(f)*v*.55+(Math.random()-.5)*4,gy:q.y-.48,ra:(Math.random()-.5)*12,rb:(Math.random()-.5)*12,t:6};m.castShadow=g.q>0;g.scene.add(m);parts.push(m)};
 const stepParts=dt=>{for(let i=parts.length-1;i>=0;i--){const m=parts[i],u=m.userData;u.t-=dt;u.vy-=19*dt;m.position.x+=u.vx*dt;m.position.y+=u.vy*dt;m.position.z+=u.vz*dt;m.rotation.x+=u.ra*dt;m.rotation.z+=u.rb*dt;if(m.position.y<u.gy){m.position.y=u.gy;u.vy=Math.abs(u.vy)*.35;u.vx*=.6;u.vz*=.6;u.ra*=.5;u.rb*=.5}if(u.t<1)m.material.opacity=Math.max(0,u.t);if(u.t<=0||g.state==='menu'){m.removeFromParent();m.material.dispose();parts.splice(i,1)}}};

 // ===== 18: kıl payında ağır çekim =====
 const stat=g.stat.bind(g);g.stat=(k,n)=>{stat(k,n);if(k==='near'&&cfg().slowmo!==0&&g.state==='run')g.slow=Math.min(g.slow,.42)};

 // ===== 21-25 ekranları =====
 ui.vs=()=>{const r=ui.root;r.append(ui.head(P('vs'),()=>ui.show('menu')));const w=h('div','us'),a=h('div','pan'),b=h('div','pan');const e=dailyDef(),o=save.d.ev[e.id];
  a.append(h('h3','',P('daily')),h('p','nt',P('dailyH')+(o?'  '+L('best')+': '+(limits(e)?L('medal')[Math.min(3,o.k-1)]:o.k+'.')+' · '+fmt(o.t):'')),ui.btn('⚑ '+P('daily')+' ›',()=>ui.show('evd',e),'b p'));
  a.append(h('h3','',P('hot')),h('p','nt',P('hotH')));const hs=h('div','seg');for(const n of[2,3,4])hs.append(ui.btn(P('hotN').replace('#',n),()=>{ui.hot={n,i:0,res:[],e:EVX.find(x=>x.t==='time')};ui.show('hotgo')},'sg'));a.append(hs);
  b.append(h('h3','',P('code')),h('p','nt',P('codeH')));const ta=h('textarea','tx code');ta.rows=4;ta.spellcheck=false;ta.setAttribute('aria-label',P('code'));b.append(ta,ui.btn(P('codeGo'),()=>openCode(ta.value),'b p'));w.append(a,b);r.append(w)};
 ui.hotgo=()=>{const H=ui.hot,p=ui.pan(P('hot'),()=>{ui.hot=null;ui.show('vs')});p.append(h('h3','gold',P('hotP').replace('#',H.i+1)),h('p','nt',P('hotTurn').replace('#',H.i+1)),h('p','nt gl',ui.goal(H.e)));if(H.res.length)p.append(hotTable(H));p.append(ui.btn(P('start'),()=>ui.play('race',{...H.e,back:0,hot:1}),'b p big'),ui.btn(L('leave'),()=>{ui.hot=null;ui.show('vs')},'b'))};
 const hotTable=H=>{const o=h('ol','cupt');const L_=H.res.map((t,i)=>[i,t]).sort((x,y)=>x[1]-y[1]);L_.forEach(([i,t],j)=>{const e=h('li',j?'':'gold');e.append(h('span','',P('hotP').replace('#',i+1)),h('b','',isFinite(t)?fmt(t):P('dnf')));o.append(e)});return o};
 ui.chalgo=(e,s)=>{const p=ui.pan(P('chal'),()=>ui.show('vs'));p.append(h('h3','',evName(e)),h('p','nt',P('chalH').replace('#',num(s))),ui.btn(P('start'),()=>ui.play('race',{...e,back:0,chal:s}),'b p big'),ui.btn(L('leave'),()=>ui.show('vs'),'b'))};
 ui.codeshow=(code,back)=>{const p=ui.pan(P('codeT'),back);const ta=h('textarea','tx code');ta.rows=5;ta.readOnly=true;ta.value=code;p.append(ta,ui.btn(P('copy'),async()=>{let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(e){ta.select();try{ok=document.execCommand('copy')}catch(x){}}ui.toast(ok?P('copied'):P('codeT'),'gold',1500)},'b p'));if(navigator.share&&g.in.touch)p.append(ui.btn('↗',()=>navigator.share({text:code}).catch(()=>{}),'b'));p.append(ui.btn(P('close'),back,'b'))};
 const openCode=async s=>{let r=null;try{r=await decode(s)}catch(e){}if(!r)return ui.toast(P('codeBad'),'red');const o=r.o;
  if(r.tag==='FLKG'){if(!okGhost(o))return ui.toast(P('codeBad'),'red');const e=o.e&&o.k.startsWith('dd')?dailyDef(+o.k.slice(2)):findEv(o.k);if(!e)return ui.toast(P('codeBad'),'red');const G=ghostDB();G[o.k]={t:+o.t,k:o.c,a:o.a.map(Math.round),f:1};ghostPut();ui.toast(P('ghAdd').replace('#',evName(e)+' · '+fmt(o.t)),'gold',3000);if(cfg().ghost===0){cfg().ghost=1;save.put()}if(e.daily)ui.show('evd',e);else if(e.cls)ui.show('quick');else ui.show('evp',e,1)}
  else{const e=typeof o.k==='string'&&findEv(o.k);if(!e||e.t!=='drift'||!Number.isFinite(o.s)||o.s<0||o.s>1e7)return ui.toast(P('codeBad'),'red');ui.show('chalgo',e,Math.round(o.s))}};
 // sonuç ekranına paylaşım düğmeleri, sırayla kapışma ve meydan okuma
 const res=ui.res.bind(ui);ui.res=x=>{res(x);const p=ui.root.querySelector('.pan.mid');if(!p||x.mode!=='race')return addShot(p,x);const o=x.opt,k=o.id||'e'+o.i,G=ghostDB()[k];
  if(o.hot&&ui.hot){const H=ui.hot;H.res[H.i]=x.why==='finish'?x.time:Infinity;H.i++;[...p.querySelectorAll('button')].forEach(b=>b.remove());p.append(hotTable(H));if(H.i<H.n)p.append(ui.btn(P('hotNext').replace('#',H.i+1),()=>ui.show('hotgo'),'b p big'));else{const best=H.res.indexOf(Math.min(...H.res));p.append(h('p','rec',P('hotEnd')+': '+P('hotW').replace('#',P('hotP').replace('#',best+1))),ui.btn(L('quit'),()=>{ui.hot=null;ui.home()},'b p big'))}return}
  if(o.chal!=null){const s=x.tr?x.tr.dr:0;p.insertBefore(h('p','rec',(s>o.chal?P('chalW'):P('chalL'))+'  ('+num(s)+' / '+num(o.chal)+')'),p.querySelector('button'))}
  if(G&&!G.f&&x.why==='finish')p.append(ui.btn(P('ghShare'),async()=>{const c=await encode('FLKG',{k,t:G.t,c:G.k,a:G.a,e:o.daily?1:0});ui.show('codeshow',c,()=>ui.show('res',x))},'b'));
  if(x.tr&&x.tr.type==='drift'&&x.why==='finish'&&o.id)p.append(ui.btn(P('dShare'),async()=>{const c=await encode('FLKD',{k:o.id,s:x.tr.dr});ui.show('codeshow',c,()=>ui.show('res',x))},'b'));addShot(p,x)};
 const addShot=(p,x)=>{if(!p)return;p.append(ui.btn('📷 '+P('shot'),()=>shot(p,x),'b'))};
 const shot=(p,x)=>{g.draw(0);const src=g.R.r.domElement,W_=1200,H_=675,cv=document.createElement('canvas');cv.width=W_;cv.height=H_;const c=cv.getContext('2d');const k=Math.max(W_/src.width,H_/src.height);c.drawImage(src,(W_-src.width*k)/2,(H_-src.height*k)/2,src.width*k,src.height*k);const gr=c.createLinearGradient(0,0,W_*.62,0);gr.addColorStop(0,'rgba(14,6,24,.88)');gr.addColorStop(1,'rgba(14,6,24,0)');c.fillStyle=gr;c.fillRect(0,0,W_,H_);
  c.fillStyle='#ffc94a';c.font='italic 800 34px Arial';c.fillText('FAST LANE KINGS',48,70);c.fillStyle='#fff';c.font='800 64px Arial';c.fillText(p.querySelector('h2')?.textContent||'',48,160);c.font='600 26px Arial';c.fillStyle='#e9dfd2';c.fillText(g.info().name+(x.mode==='race'?'  ·  '+evName(x.opt):''),48,206);
  const dts=[...p.querySelectorAll('dt')],dds=[...p.querySelectorAll('dd')];dts.slice(0,7).forEach((d,i)=>{c.fillStyle='#bfb3cc';c.font='600 26px Arial';c.fillText(d.textContent,48,272+i*48);c.fillStyle='#fff';c.font='800 30px Arial';c.fillText(dds[i].textContent,330,272+i*48)});
  cv.toBlob(b=>{if(!b)return;const n='flk-sonuc-'+Date.now()+'.png',f=new File([b],n,{type:'image/png'});const dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};if(g.in.touch&&navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')dl()});else dl();ui.toast(L('snapOk'),'gold',1500)},'image/png')};
 ui.cmp=null;

 // yarış başlarken: sırayla kapışmada hayalet yok, meydan okumada hedef, günün yarışında eski kayıtlar silinir
 const begin=g.begin.bind(g);g.begin=(mode,o)=>{begin(mode,o);const X=g.extra;if(o&&(o.hot||o.tut)&&X.gm){X.gm.removeFromParent();X.gm.geometry.dispose();X.gm.material.dispose();X.gm=null;X.gh=null}if(o&&o.tut){g.radar=1e12}if(o&&o.chal!=null)ui.toast(P('chalH').replace('#',num(o.chal)),'gold',3600);if(o&&o.daily)for(const k in save.d.ev)if(k.startsWith('dd')&&k!==o.id)delete save.d.ev[k];for(const p of parts){p.removeFromParent()}parts.length=0;tut.on=!!(o&&o.tut)};
 const sR2=g.startRoam;g.startRoam=o=>{tut.on=false;sR2(o)};

 // ===== garaj stüdyosu: menü ve garaj ekranlarında araba karanlık, spot ışıklı bir stüdyoda =====
 const ST={on:false,G:null,rt:null};
 const buildStudio=()=>{const G=new T.Group(),M=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.6,...o});
  const fl=canvasTex(512,512,(c,n)=>{const gr=c.createRadialGradient(n/2,n/2,10,n/2,n/2,n/2);gr.addColorStop(0,'#2a2a30');gr.addColorStop(.55,'#16161b');gr.addColorStop(1,'#0b0b0e');c.fillStyle=gr;c.fillRect(0,0,n,n);c.strokeStyle='rgba(255,255,255,.035)';c.lineWidth=2;for(let i=1;i<8;i++){c.beginPath();c.arc(n/2,n/2,i*32,0,7);c.stroke()}});
  const floor=new T.Mesh(new T.CircleGeometry(16,64),M(0xffffff,{map:fl,roughness:.16,metalness:.1}));floor.rotation.x=-Math.PI/2;floor.position.y=.07;floor.receiveShadow=true;G.add(floor);
  const wl=canvasTex(1024,256,(c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#050507');gr.addColorStop(.7,'#141419');gr.addColorStop(1,'#1d1d23');c.fillStyle=gr;c.fillRect(0,0,W,H);c.fillStyle='rgba(255,201,74,.10)';c.font='italic 900 64px Arial';c.textAlign='center';c.fillText('FAST LANE KINGS',W*.25,H*.62);c.fillText('FAST LANE KINGS',W*.75,H*.62)});
  const wall=new T.Mesh(new T.CylinderGeometry(16,16,10,64,1,true),new T.MeshStandardMaterial({map:wl,side:T.BackSide,roughness:.9}));wall.position.y=5;G.add(wall);
  const cap=new T.Mesh(new T.CircleGeometry(16,48),M(0x060608,{roughness:1}));cap.rotation.x=Math.PI/2;cap.position.y=9.9;G.add(cap);
  const em=new T.MeshBasicMaterial({color:new T.Color(2.2,2.1,1.95),fog:false});for(const x of[-2.6,0,2.6]){const b=new T.Mesh(new T.BoxGeometry(.35,.06,9),em);b.position.set(x,8.2,0);G.add(b)}
  const ring=new T.Mesh(new T.TorusGeometry(3.6,.02,6,96),new T.MeshBasicMaterial({color:new T.Color(1.2,.7,.2),fog:false}));ring.rotation.x=Math.PI/2;ring.position.y=.085;G.add(ring);
  const ring2=new T.Mesh(new T.RingGeometry(3.3,3.58,96),new T.MeshBasicMaterial({color:new T.Color(.5,.28,.06),transparent:true,opacity:.22,fog:false}));ring2.rotation.x=-Math.PI/2;ring2.position.y=.08;G.add(ring2);
  G.traverse(o=>{o.userData.nowarm=1});G.visible=false;g.scene.add(G);ST.G=G;
  const e=new T.Scene(),bx=(a,b,c,k,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshBasicMaterial({color:new T.Color(...k),side:2,fog:false}));o.position.set(x,y,z);e.add(o)};bx(40,.1,40,[.03,.03,.035],0,-1,0);bx(40,.1,40,[.01,.01,.012],0,9,0);bx(40,10,.1,[.12,.12,.14],0,4,-16);bx(40,10,.1,[.12,.12,.14],0,4,16);bx(.1,10,40,[.16,.155,.15],-16,4,0);bx(.1,10,40,[.12,.13,.16],16,4,0);bx(6.4,.1,11,[4.2,4.0,3.7],0,8,0);bx(30,1.2,.1,[1.4,1.3,1.2],0,3,-15.8);ST.rt=g.sky.pm.fromScene(e,.02);e.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})};
 const wv=v=>{const W=g.world;if(!W)return;W.g.visible=v;for(const k in W.pools||{})W.pools[k].m.visible=v};
 const studio=()=>{const want=g.mode==='menu'&&g.state==='menu';if(want&&!ST.on){if(!ST.G)buildStudio();const p=g.p,q=g.local(p,0,0,0),y=g.hd(p);ST.G.position.set(q.x,q.y-.02,q.z);ST.G.rotation.y=y;ST.G.visible=true;ST.env=g.scene.environment;g.scene.environment=ST.rt.texture;ST.si=g.sky.sun.intensity;ST.hi=g.sky.hemi.intensity;ST.den=S.den.value;S.den.value=0;ST.on=true;wv(false)}
  else if(!want&&ST.on){ST.G.visible=false;g.scene.environment=ST.env;g.sky.sun.intensity=ST.si;g.sky.hemi.intensity=ST.hi;S.den.value=ST.den;ST.on=false;wv(true);for(const l of g.pl)l.intensity=0;g.spot.intensity=0}
  if(ST.on){g.sky.sun.intensity=.15;g.sky.hemi.intensity=.85;S.den.value=0;const p=g.p,a=g.local(p,-3.2,4.6,-2.4),b=g.local(p,3.4,2.2,3.2);g.pl[0].position.copy(a);g.pl[0].color.setRGB(1,.93,.84);g.pl[0].intensity=210;g.pl[0].distance=24;g.pl[1].position.copy(b);g.pl[1].color.setRGB(.62,.78,1);g.pl[1].intensity=130;g.pl[1].distance=20;const t=g.local(p,0,8,0),c=g.local(p,0,0,0);g.spot.position.copy(t);g.spot.target.position.copy(c);g.spot.target.updateMatrixWorld();g.spot.intensity=220;g.spot.angle=.55;g.spot.penumbra=.7;g.spot.distance=20}};
 // ===== kare başına: ustalık, hedef oku, hava koridoru, hız çizgileri, alıştırma =====
 const goalE=$('#goal'),slipE=$('#slip'),spl=$('#spl');let gn=0,gT=null;goalE.onclick=()=>{if(gT&&g.roam&&g.mode==='roam'){g.roam.setDest(gT.ex,gT.ez);ui.toast(L('dest')+' '+gT.lab,'',1600)}};
 const pickGoal=()=>{const R=g.roam,p=g.p;let best=null,bd=1e18;const cl=save.d.ev;for(const r of R.ring){if(r.hide)continue;let want=false,lab='';if(r.cd){want=!((cl[r.cd.id]||{}).k<=3);lab=r.lab?r.lab():''}else if(r.k==='event'&&r.ex_){want=!((cl[r.ex_.id]||{}).k<=3);lab=r.lab()}else if(r.k==='boss'&&r.ex_){want=!((cl[r.ex_.id]||{}).k===1);lab=r.lab()}else if(r.k==='race'&&r.ev!=null){want=!((cl[r.ev]||{}).k<=3);lab=(lang.i?'Race ':'Yarış ')+(r.ev+1)}if(!want)continue;const d=(r.ex-p.X)**2+(r.ez-p.Z)**2+(r.k==='cboss'||r.k==='boss'?4e5:0);if(d<bd){bd=d;best={ex:r.ex,ez:r.ez,lab}}}return best};
 const frame=g.frame.bind(g);g.frame=dt=>{frame(dt);studio();if(g.p&&g.p.lost&&g.p.hp>=99.9)g.p.lost=null;if(++cn%6===0)cull();const p=g.p;if(!p)return;stepParts(dt);const run=g.state==='run'&&!g.done,v=Math.abs(p.v);
  // zorluk: rakip ve polis hızı
  {const f=DF[cfg().diff??1];if(f!==1)for(const o of g.cars)if((o.type==='rival'||o.type==='police')&&!o._df){o._df=1;if(o.vm)o.vm*=f;if(o.acc)o.acc*=f}}
  // ustalık
  if(run&&!g.trial&&!(g.opt&&g.opt.tut)){const id=g.info().id,d=save.d;d.mk=d.mk||{};const was=mlv(id);d.mk[id]=(d.mk[id]||0)+v*dt/1000;const now=mlv(id);if(now>was){ui.toast(P('mastUp').replace('#',now)+g.info().name+(now===3?' · '+P('gold'):''),'gold',3400);save.put()}}
  // hedef
  if(++gn%15===0){const show_=ui.scr===''&&run&&p.w&&g.mode==='roam'&&!g.crr.on&&!g.trial;if(show_){gT=pickGoal();if(gT){const dx=gT.ex-p.X,dz=gT.ez-p.Z,s=Math.sin(p.yaw),c=Math.cos(p.yaw),fw=-dx*s-dz*c,sd=dx*c-dz*s;goalE.querySelector('i').style.transform=`rotate(${Math.atan2(sd,fw)}rad)`;goalE.querySelector('span').textContent=P('goal')+': '+gT.lab+' · '+(Math.hypot(dx,dz)/1000).toFixed(1)+' km'}else goalE.querySelector('span').textContent=P('goalNone');goalE.querySelector('i').style.display=gT?'':'none'}goalE.style.display=show_?'':'none';if(g.heat>0&&g.mode==='roam')tip('police');if(cfg().gear===1&&run)tip('man')}
  // hava koridoru
  let sl=0;if(run&&v>18){for(const o of g.cars){if(o.type!=='rival'&&!(o.type==='traffic'&&!p.w&&o.dir>0))continue;let ds,dx;if(p.w){if(!o.w)continue;const a=o.X-p.X,b=o.Z-p.Z,s=Math.sin(p.yaw),c=Math.cos(p.yaw);ds=-a*s-b*c;dx=a*c-b*s}else{ds=o.s-p.s;dx=o.x-p.x}if(ds>4&&ds<34&&Math.abs(dx)<1.7){sl=Math.max(sl,1-ds/40)}}if(sl>0){p.v+=dt*2.4*sl;p.nitro=Math.min(1,(p.nitro||0)+dt*.035*sl)}}
  if(sl>0&&slipE.textContent!==P('slip'))slipE.textContent=P('slip');slipE.style.display=sl>0&&ui.scr===''?'':'none';
  // hız çizgileri
  const kh=v*3.6,sp=ui.scr===''&&run?(p.nOn?clamp(.55+(kh-120)/300,.5,.9):clamp((kh-220)/200,0,.4)):0;if(Math.abs(sp-(spl._o||0))>.03){spl._o=sp;spl.style.opacity=sp}
  // alıştırma
  if(tut.on&&g.opt&&g.opt.tut&&g.mode==='endless'){if(g.state!=='run'||g.done){box.style.display='none'}else{p.inv=1;g.radar=1e12;const st=P('tut')[tut.i];if(st){const touch=g.in.touch&&g.in.last!=='pad';box.querySelector('b').textContent=(tut.i+1)+' / 5';box.querySelector('span').textContent=st[0].replace('#',touch?st[2]:st[1]);box.style.display='';
    const nx=()=>{tut.i++;tut.k=0;tut.x0=p.x;g.au.tone(880,'sine',.12,.15);if(tut.i===3)p.nitro=1};
    if(tut.i===0&&v*3.6>90)nx();else if(tut.i===1){if(Math.abs(p.st)>.35)tut.k+=dt;if(tut.k>.4&&Math.abs(p.x-tut.x0)>2.5)nx()}else if(tut.i===2){if(p.drift)tut.k+=dt;if(tut.k>.9)nx()}else if(tut.i===3){if(p.nOn)tut.k+=dt;else if(p.nitro<.3)p.nitro=1;if(tut.k>.8)nx()}else if(tut.i===4){if(p.brake>.5&&v*3.6<40){tut.i=5;tut.done=true}}}
   else if(!tut.fin){tut.fin=true;box.style.display='none';if(cfg().tut!==2){cfg().tut=2;save.d.money+=1000;save.put()}ui.toast(P('tutOk'),'gold',2600);g.au.cash();setTimeout(()=>{tut.on=false;tut.fin=false;ui.home()},2400)}}}else box.style.display='none'};
}
