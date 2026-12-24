export const CARS=[
 {id:'coupe',name:'Ember GT',price:0,vmax:262,acc:7.6,grip:.62,armor:.5,color:'#a00a12'},
 {id:'hatch',name:'Pico RS',price:9000,vmax:246,acc:8.3,grip:.80,armor:.42,color:'#e0a008'},
 {id:'suv',name:'Nomad X',price:18000,vmax:252,acc:7.4,grip:.56,armor:.92,color:'#23404a'},
 {id:'muscle',name:'Brutus V8',price:32000,vmax:290,acc:9.6,grip:.52,armor:.72,color:'#101216'},
 {id:'sedan',name:'Regal S',price:48000,vmax:300,acc:9.2,grip:.72,armor:.62,color:'#c9ccd0'},
 {id:'hyper',name:'Zenith One',price:95000,vmax:348,acc:11.6,grip:.88,armor:.5,color:'#1466b8'}];
export const COLORS=['#a00a12','#e0a008','#d4501a','#1466b8','#0e7a6a','#23404a','#4b1f7a','#c9ccd0','#f2f1ec','#101216'];
// r: bölge, m: zaman
export const EV=[
 {r:0,m:'sunset',rain:0,len:3200,d:.00,p:2500},{r:1,m:'night',rain:0,len:3400,d:.05,p:3000},{r:3,m:'day',rain:0,len:3800,d:.10,p:3600},{r:2,m:'sunset',rain:0,len:3800,d:.15,p:4200},
 {r:1,m:'night',rain:1,len:4000,d:.22,p:5200},{r:0,m:'day',rain:0,len:4300,d:.28,p:6000},{r:3,m:'sunset',rain:0,len:4600,d:.34,p:7000},{r:2,m:'day',rain:1,len:4600,d:.42,p:8200},
 {r:0,m:'night',rain:0,len:5000,d:.50,p:9600},{r:3,m:'night',rain:0,len:5200,d:.60,p:11500},{r:2,m:'night',rain:1,len:5400,d:.72,p:14000},{r:1,m:'sunset',rain:0,len:6000,d:.85,p:20000}];
const t={
 reg:[['Sahil','Şehir','Dağ','Çöl'],['Coast','City','Mountains','Desert']],regN:[['Sahil Yolu','Merkez Cadde','Dağ Geçidi','Çöl Hattı'],['Coast Road','Main Avenue','Mountain Pass','Desert Line']],
 mood:[{sunset:'Gün batımı',day:'Gündüz',night:'Gece'},{sunset:'Sunset',day:'Day',night:'Night'}],rain:['Yağmur','Rain'],dry:['Kuru','Dry'],
 career:['Kariyer','Career'],endless:['Sonsuz yol','Endless road'],escape:['Polisten kaç','Police escape'],garage:['Garaj','Garage'],settings:['Ayarlar','Settings'],how:['Nasıl oynanır','How to play'],
 sCareer:['7 rakip, 12 yarış','7 rivals, 12 races'],sEndless:['Trafikte ne kadar gidersin?','How far can you go in traffic?'],sEscape:['Yakalanmadan izini kaybettir','Lose them before they box you in'],sGarage:['Araba al, boya, güçlendir','Buy, paint, upgrade'],
 back:['Geri','Back'],start:['Yarışa başla','Start race'],go:['Yola çık','Drive'],locked:['Önceki yarışta ilk 3 olmalısın','Finish top 3 in the previous race'],prize:['Ödül','Prize'],best:['En iyi','Best'],length:['Mesafe','Distance'],
 buy:['Satın al','Buy'],use:['Seçili','Selected'],need:['Yetersiz para','Not enough cash'],paint:['Renk','Colour'],full:['Tam','Max'],
 st:[['Hız','Hızlanma','Yol tutuş','Dayanıklılık'],['Top speed','Acceleration','Handling','Armour']],up:[['Motor','Nitro','Lastik','Zırh'],['Engine','Nitro','Tyres','Armour']],
 quality:['Grafik','Graphics'],q:[['Düşük','Orta','Yüksek'],['Low','Medium','High']],sound:['Ses efektleri','Sound effects'],music:['Müzik','Music'],ctrl:['Dokunmatik direksiyon','Touch steering'],c:[{btn:'Düğmeler',slide:'Kaydırma',tilt:'Telefonu eğ'},{btn:'Buttons',slide:'Slider',tilt:'Tilt phone'}],auto:['Otomatik gaz','Auto throttle'],traffic:['Trafik','Traffic'],tr:[['Az','Normal','Yoğun'],['Light','Normal','Heavy']],lang:['Dil','Language'],on:['Açık','On'],off:['Kapalı','Off'],reset:['Kaydı sıfırla','Reset progress'],reset2:['Emin misin? Tekrar bas','Sure? Press again'],resetOk:['Kayıt sıfırlandı','Progress reset'],
 pause:['Duraklatıldı','Paused'],resume:['Devam et','Resume'],restart:['Yeniden başla','Restart'],quit:['Ana menü','Main menu'],next:['Sonraki yarış','Next race'],
 pos:['Sıra','Position'],drift:['drift','drift'],near:['Kıl payı','Near miss'],crash:['Kaza!','Crash!'],go2:['BAŞLA','GO'],wrong:['Ters şerit bonusu','Oncoming lane bonus'],police:['Polis peşinde!','Police on your tail!'],lost:['İzini kaybettirdin','You lost them'],busted:['Yakalandın','Busted'],wreck:['Araba dağıldı','Car wrecked'],win:['Kazandın!','You won!'],fin:['Yarış bitti','Race finished'],over:['Yol bitti','Run over'],free:['Kaçtın!','Escaped!'],
 score:['Puan','Score'],time:['Süre','Time'],earned:['Kazanç','Earned'],top:['En yüksek hız','Top speed'],rec:['Yeni rekor','New record'],gear:['VİTES','GEAR'],rotate:['Telefonu yan çevir','Turn your phone sideways'],load:['Yol hazırlanıyor','Preparing the road'],
 dmg:['Hasar','Damage'],place:['. sıra','th place'],cams:[['Takip','Uzak','Kokpit','Kaput'],['Chase','Far','Cockpit','Hood']],copy:["Telif hakları Qulvaris Studios'a aittir",'© Qulvaris Studios. All rights reserved'],nogl:['Bu tarayıcı 3D grafikleri (WebGL2) açamadı. Chrome, Safari veya Firefox’un güncel sürümünü dene.','This browser could not start 3D graphics (WebGL2). Try a current version of Chrome, Safari or Firefox.'],install:['Ana ekrana ekle','Add to home screen'],insIos:['Safari’de Paylaş düğmesine bas, sonra “Ana Ekrana Ekle”yi seç.','In Safari tap Share, then “Add to Home Screen”.'],insAny:['Tarayıcı menüsünden “Ana ekrana ekle” veya “Yükle”yi seç.','Open the browser menu and choose “Add to Home screen” or “Install”.'],autoq:['Akıcı olsun diye grafik düşürüldü','Graphics lowered to keep it smooth'],
 help:[[['W / ↑','Gaz'],['S / ↓','Fren'],['A D / ← →','Direksiyon'],['Boşluk','Drift (el freni)'],['Shift','Nitro'],['C','Kamera değiştir'],['R','Arkaya bak'],['H','Korna'],['P / Esc','Duraklat']],[['W / ↑','Throttle'],['S / ↓','Brake'],['A D / ← →','Steer'],['Space','Drift (handbrake)'],['Shift','Nitro'],['C','Change camera'],['R','Look back'],['H','Horn'],['P / Esc','Pause']]],
 tips:['Drift, kıl payı geçiş ve ters şerit nitro doldurur. Telefonda ekrandaki tuşları kullan. Oyun kolu da çalışır.','Drifts, near misses and the oncoming lane fill your nitro. On a phone use the on-screen buttons. Gamepads work too.']};
export const lang={i:0};export const L=(k)=>t[k][lang.i];
export const num=n=>Math.round(n).toLocaleString(lang.i?'en-US':'tr-TR');
export const money=n=>Math.round(n).toLocaleString(lang.i?'en-US':'tr-TR')+' $';
const KEY='flk1';const def=()=>({money:3000,cars:['coupe'],car:'coupe',col:{},up:{},ev:{},best:0,esc:0,cfg:{}});
export const save={d:def(),load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object'){const b=def();this.d={...b,...s,cfg:s.cfg||{}};if(!Array.isArray(this.d.cars)||!this.d.cars.includes('coupe'))this.d.cars=['coupe'];if(!CARS.some(c=>c.id===this.d.car)||!this.d.cars.includes(this.d.car))this.d.car='coupe';if(!Number.isFinite(this.d.money))this.d.money=0}}catch(e){}},put(){try{localStorage.setItem(KEY,JSON.stringify(this.d))}catch(e){}},reset(){const c=this.d.cfg;this.d=def();this.d.cfg=c;this.put()}};
