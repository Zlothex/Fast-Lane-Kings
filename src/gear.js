// Manuel vites, patinaj ve lastik/süspansiyon ayarları
import {clamp,lerp} from './util.js';
import {perf,save} from './data.js';
// dört ileri vites
export const NG=4,GTOP=[.28,.52,.77,1.03];
export const gearOf=(v,vm)=>{const r=v/vm;let g=1;while(g<NG&&r>GTOP[g-1]*.93)g++;return[g,clamp((g===1?.16:.40)+(r-(g>1?GTOP[g-2]*.93:0))/(GTOP[g-1]*.93-(g>1?GTOP[g-2]*.93:0))*(g===1?.78:.54),0,1)]};
export const manual=()=>save.d.cfg.gear===1;
// vites kutusu: motor gücü çarpanını döndürür
export function gearbox(g,p,c,dt,vm){if(!manual()){p.mg=0;return 1}const v=Math.max(0,p.v);if(!p.mg)p.mg=gearOf(v,vm)[0];const up=c.up&&!p.gu,dn=c.dn&&!p.gd;p.gu=c.up;p.gd=c.dn;p.sc=Math.max(0,(p.sc||0)-dt);
 if(up&&p.mg<NG){p.mg++;p.sc=.12;g.au.tone(150,'triangle',.07,.16,90)}else if(dn&&p.mg>1){if(v/(GTOP[p.mg-2]*vm)<1.08){p.mg--;p.sc=.08;g.au.tone(120,'triangle',.07,.16,170)}else g.au.tone(90,'square',.06,.06)}
 if(v<.5&&!up)p.mg=1;const r=p.mr=v/(GTOP[p.mg-1]*vm);return p.sc>0?.15:r>=1?0:Math.max(p.mg===1?.95:0,lerp(.3,1.1,clamp(r/.55,0,1)))}
// güç yola tam aktarılamazsa tekerlek döner, duman çıkar
export function traction(g,p,a,f,c,dt,G){if(p.mg){if(c.gas&&a>0)a*=f;if(p.mr>1)a-=(p.mr-1)*26;else if(!c.gas)a-=p.mr*1.6}const lim=5+8*G;p.slip=0;if(c.gas>.8&&p.v<15&&a>lim){p.slip=clamp((a-lim)/lim*(1-p.v/18),0,1);a=lerp(a,lim,.6);p.spin+=p.slip*dt*34;if(p.slip>.06){if(Math.random()<dt*46)for(const x of[-.8,.8])g.smoke(p,x,1.4,.2+p.slip*.5);g.mark(p,.7)}}return a}
// parça ve ayarlar arabaya işlenir. lastik: sokak, yarış, yağmur, arazi. yükseklik: standart, alçak, yüksek
export function tune(g,p,c){const f=g.pf(c.id),u=perf(c,f),m=g.trial?{}:g.modOf(c.id),t=m.tyre||0,r=m.ride||0;p.vm=u.vmax/3.6;p.acc=u.acc;p.grip=u.grip+[0,.09,-.03,-.06][t]+[0,.03,-.03][r];p.arm=u.arm;p.nk=u.nk;p.brk=u.brk;p.wg=[.24,.36,.08,.20][t];p.og=[.62,.50,.64,.84][t]+[0,-.06,.06][r];p.ov=[0,-4,0,8][t]+[0,-3,5][r];p.rf=(1-.16*(f.su||0))*[1,.75,1.2][r];p.bodyY=[0,-.045,.07][r];p.noN=save.car&&!g.trial&&!f.ni}
