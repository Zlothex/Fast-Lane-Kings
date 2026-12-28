// CrazyGames sürümü: SDK varsa başlatır, oyun akışını bildirir. SDK yüklenmezse oyun aynen çalışır.
export const CG=typeof __CG__!=='undefined';
export async function crazy(g,ui,save){g.save=g.save||save;
 if(!CG)return;const S=window.CrazyGames&&window.CrazyGames.SDK;if(!S)return;
 try{await S.init()}catch(e){return}
 if(S.environment==='disabled')return;
 try{S.game.loadingStop&&S.game.loadingStop()}catch(e){}
 // sürüş başlayınca gameplayStart, menü/duraklatma/sonuçta gameplayStop
 let on=false;const set=v=>{if(v===on)return;on=v;try{v?S.game.gameplayStart():S.game.gameplayStop()}catch(e){}};
 setInterval(()=>set(g.state==='run'&&ui.scr===''&&!document.hidden),400);
 // platformun ses kapatma ayarı
 const mute=m=>{const c=g.save?g.save.d.cfg:null;if(m)g.au.vol(0,0);else if(c)g.au.vol(c.snd??.8,c.mus??.5)};
 try{const s=S.game.settings;if(s&&s.muteAudio)mute(true);S.game.addSettingsChangeListener&&S.game.addSettingsChangeListener(n=>mute(!!n.muteAudio))}catch(e){}
}
