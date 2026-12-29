// RICOCHET mini : la partie (écrans, commandes, progression, langues)
(function(){
'use strict';
const M=window.RicochetMoteur, N=window.RicochetMissions, Son=window.RicochetSon;
const $=s=>document.querySelector(s);
const TXT={
fr:{jouer:'Jouer',continuer:'Continuer · mission {n}',missions:'Missions',mission:'Mission',sous:'Le mini-jeu · 100 missions',pret:'Prêt ?',go:'Go !',reussie:'Mission accomplie !',vieplus:'+1 vie',suivante:'Mission suivante',touche:'Touché !',perdu:'Partie terminée',recommencer:'Reprendre à la mission {n}',victoire:'Les 100 missions sont réussies !',pause:'Pause',reprendre:'Reprendre',menu:'Menu',retour:'RICOCHET',adversaires:'{n} adversaire(s)',boss:'Boss',
  aide_clavier:'ZQSD ou flèches : avancer · Souris : viser · Clic ou Espace : tirer · E ou clic droit : mine',aide_tactile:'Joystick pour avancer · Touche l’arène pour tirer · Bouton rouge : mine',visee:'Aide à la visée',son:'Son',plein:'Plein écran',retourner:'Tourne ton téléphone pour voir plus grand',bonus:{bouclier:'BOUCLIER',rapide:'TIR RAPIDE',turbo:'TURBO'}},
en:{jouer:'Play',continuer:'Continue · mission {n}',missions:'Missions',mission:'Mission',sous:'The mini-game · 100 missions',pret:'Ready?',go:'Go!',reussie:'Mission complete!',vieplus:'+1 life',suivante:'Next mission',touche:'Hit!',perdu:'Game over',recommencer:'Restart from mission {n}',victoire:'All 100 missions cleared!',pause:'Paused',reprendre:'Resume',menu:'Menu',retour:'RICOCHET',adversaires:'{n} enemy tank(s)',boss:'Boss',
  aide_clavier:'WASD or arrows: drive · Mouse: aim · Click or Space: fire · E or right click: mine',aide_tactile:'Joystick to drive · Tap the arena to fire · Red button: mine',visee:'Aim guide',son:'Sound',plein:'Full screen',retourner:'Rotate your phone for a bigger view',bonus:{bouclier:'SHIELD',rapide:'RAPID FIRE',turbo:'TURBO'}},
ja:{jouer:'プレイ',continuer:'続きから · ミッション {n}',missions:'ミッション',mission:'ミッション',sous:'ミニゲーム · 全100ミッション',pret:'よーい…',go:'スタート！',reussie:'ミッションクリア！',vieplus:'残機 +1',suivante:'次のミッション',touche:'被弾！',perdu:'ゲームオーバー',recommencer:'ミッション {n} から再開',victoire:'全100ミッションクリア！',pause:'ポーズ',reprendre:'再開',menu:'メニュー',retour:'RICOCHET',adversaires:'敵戦車 {n}両',boss:'ボス',
  aide_clavier:'WASD／矢印：移動 · マウス：照準 · クリック／スペース：発射 · E／右クリック：地雷',aide_tactile:'スティックで移動 · アリーナをタップで発射 · 赤いボタンで地雷',visee:'照準ガイド',son:'サウンド',plein:'全画面',retourner:'横向きにすると大きく表示できます',bonus:{bouclier:'シールド',rapide:'連射',turbo:'ターボ'}},
zh:{jouer:'开始游戏',continuer:'继续 · 第 {n} 关',missions:'关卡',mission:'任务',sous:'小游戏 · 100 个任务',pret:'准备…',go:'开始！',reussie:'任务完成！',vieplus:'生命 +1',suivante:'下一个任务',touche:'被击中！',perdu:'游戏结束',recommencer:'从第 {n} 关重新开始',victoire:'100 个任务全部完成！',pause:'暂停',reprendre:'继续',menu:'菜单',retour:'RICOCHET',adversaires:'{n} 辆敌方坦克',boss:'Boss',
  aide_clavier:'WASD／方向键：移动 · 鼠标：瞄准 · 点击／空格：开火 · E／右键：地雷',aide_tactile:'摇杆移动 · 点击场地开火 · 红色按钮放地雷',visee:'瞄准辅助',son:'声音',plein:'全屏',retourner:'横屏可以看得更大',bonus:{bouclier:'护盾',rapide:'连射',turbo:'加速'}},
es:{jouer:'Jugar',continuer:'Continuar · misión {n}',missions:'Misiones',mission:'Misión',sous:'El minijuego · 100 misiones',pret:'¿Listo?',go:'¡Ya!',reussie:'¡Misión cumplida!',vieplus:'+1 vida',suivante:'Siguiente misión',touche:'¡Tocado!',perdu:'Fin de la partida',recommencer:'Volver a la misión {n}',victoire:'¡Las 100 misiones superadas!',pause:'Pausa',reprendre:'Seguir',menu:'Menú',retour:'RICOCHET',adversaires:'{n} tanque(s) enemigo(s)',boss:'Jefe',
  aide_clavier:'WASD o flechas: avanzar · Ratón: apuntar · Clic o Espacio: disparar · E o clic derecho: mina',aide_tactile:'Joystick para avanzar · Toca la arena para disparar · Botón rojo: mina',visee:'Ayuda de puntería',son:'Sonido',plein:'Pantalla completa',retourner:'Gira el teléfono para verlo más grande',bonus:{bouclier:'ESCUDO',rapide:'TIRO RÁPIDO',turbo:'TURBO'}},
pt:{jouer:'Jogar',continuer:'Continuar · missão {n}',missions:'Missões',mission:'Missão',sous:'O minijogo · 100 missões',pret:'Pronto?',go:'Já!',reussie:'Missão cumprida!',vieplus:'+1 vida',suivante:'Missão seguinte',touche:'Atingido!',perdu:'Fim do jogo',recommencer:'Recomeçar na missão {n}',victoire:'As 100 missões concluídas!',pause:'Pausa',reprendre:'Continuar',menu:'Menu',retour:'RICOCHET',adversaires:'{n} tanque(s) inimigo(s)',boss:'Chefe',
  aide_clavier:'WASD ou setas: avançar · Rato: apontar · Clique ou Espaço: disparar · E ou clique direito: mina',aide_tactile:'Joystick para avançar · Toca na arena para disparar · Botão vermelho: mina',visee:'Ajuda de mira',son:'Som',plein:'Ecrã inteiro',retourner:'Roda o telefone para ver maior',bonus:{bouclier:'ESCUDO',rapide:'TIRO RÁPIDO',turbo:'TURBO'}}
};
const DRAPEAUX={en:'🇬🇧',fr:'🇫🇷',ja:'🇯🇵',zh:'🇨🇳',es:'🇪🇸',pt:'🇵🇹'};
const lire=(k,d)=>{ try{ const v=localStorage.getItem(k); return v==null?d:v; }catch(e){ return d; } };
const ecrire=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
let lang=lire('okalam_lang','')||(navigator.language||'fr').slice(0,2); if(!TXT[lang]) lang='en';
const t=(k,n)=>{ const v=TXT[lang][k]; return n==null?v:v.replace('{n}',n); };

// ---------- progression ----------
let prog; try{ prog=JSON.parse(lire('rcm_progres','')); }catch(e){ prog=null; }
if(!prog||!prog.max) prog={max:1,faites:[],mission:1,vies:3,visee:true};
const sauver=()=>ecrire('rcm_progres',JSON.stringify(prog));

// ---------- éléments ----------
const toile=$('#rcm-toile'), vue=window.RicochetVue(toile), scene=$('#rcm-scene');
const tactile=matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('tactile',tactile);
let libre=false, etat='titre', g=null, demo=null, robot=null, mission=prog.mission||1, vies=prog.vies||3, temps=0, acc=0, avant=0, attente=0, dernierBip=0, parJour=0;
let viseur=null, tirDemande=false, mineDemande=false;
const touches=new Set(), manche={id:null,x:0,y:0,cx:0,cy:0};

function dimensionner(){
  const r=scene.getBoundingClientRect(), portrait=r.height>r.width*1.05;
  const ratio=portrait?1/window.RicochetVue.ratio:window.RicochetVue.ratio;
  const l=Math.floor(Math.min(r.width-8,(r.height-8)*ratio));
  vue.taille(Math.max(160,l),portrait);
  document.body.classList.toggle('debout',portrait);
  const courante=etat==='titre'||etat==='choix'?demo:g; if(courante) vue.dessiner(courante,0,{});
}
if(window.ResizeObserver) new ResizeObserver(()=>dimensionner()).observe(scene);
function lancerDemo(){
  const liste=[9,18,27,13,44,6,62,38]; const n=liste[Math.floor(Math.random()*liste.length)];
  demo=M.creer(N.mission(n),{graine:(Math.random()*1e9)|0}); robot=window.RicochetRobot({obus:2}); vue.preparer(demo,n); demo.temps=1; parJour=0;
}
function lancer(n){
  mission=Math.max(1,Math.min(N.total,n)); if(libre&&mission>=prog.max) libre=false; if(!libre){ prog.mission=mission; prog.vies=vies; } sauver();
  g=M.creer(N.mission(mission),{graine:(Math.random()*1e9)|0});
  vue.preparer(g,mission); etat='jeu'; attente=0; dernierBip=0; viseur=null; tirDemande=mineDemande=false; acc=0;
  cacher(); hud();
  bandeau(t('mission')+' '+mission, g.chars.some(c=>c.l==='K')?t('boss'):t('adversaires',g.chars.length-1), 'intro');
}
function bandeau(titre,sous,classe){
  const b=$('#rcm-bandeau'); b.innerHTML=''; const h=document.createElement('strong'); h.textContent=titre; b.appendChild(h);
  if(sous){ const s=document.createElement('span'); s.textContent=sous; b.appendChild(s); }
  b.className='on '+(classe||'');
}
const sansBandeau=()=>{ $('#rcm-bandeau').className=''; };
let aideFin=0;
function aider(){ const a=$('#rcm-astuce'); a.textContent=t(tactile?'aide_tactile':'aide_clavier'); a.classList.add('on'); clearTimeout(aideFin); aideFin=setTimeout(()=>a.classList.remove('on'),7000); }

// ---------- écrans ----------
function cacher(){ document.querySelectorAll('.rcm-ecran').forEach(e=>e.classList.remove('on')); }
function montrer(id){ cacher(); $(id).classList.add('on'); }
function titre(){
  etat='titre'; sansBandeau(); hud(); lancerDemo();
  $('#rcm-jouer').textContent=(prog.mission>1&&prog.vies>0)?t('continuer',prog.mission):t('jouer');
  montrer('#rcm-titre');
}
function choix(){
  etat='choix'; const gr=$('#rcm-grille'); gr.innerHTML='';
  for(let n=1;n<=N.total;n++){
    const b=document.createElement('button'); b.type='button'; b.textContent=n;
    const fermee=n>prog.max; b.disabled=fermee; if(prog.faites.includes(n)) b.classList.add('faite');
    if(n%10===0) b.classList.add('boss');
    b.addEventListener('click',()=>{ libre=n<prog.mission; vies=n===prog.mission&&prog.vies>0?prog.vies:3; lancer(n); });
    gr.appendChild(b);
  }
  montrer('#rcm-choix');
}
function pause(){ if(etat!=='jeu'||(g&&g.fini)) return; etat='pause'; montrer('#rcm-pause'); }
function reprendre(){ if(etat!=='pause') return; etat='jeu'; cacher(); }
function finMission(){
  etat='gagne'; sansBandeau();
  if(!prog.faites.includes(mission)) prog.faites.push(mission);
  prog.max=Math.max(prog.max,Math.min(N.total,mission+1));
  const plus=mission%5===0&&vies<9; if(plus) vies++;
  if(!libre){ prog.mission=Math.min(N.total,mission+1); prog.vies=vies; } sauver(); hud();
  if(mission>=N.total){ $('#rcm-victoire p').textContent=t('victoire'); montrer('#rcm-victoire'); if(!libre){ prog.mission=1; prog.vies=3; } sauver(); return; }
  $('#rcm-gagne h2').textContent=t('reussie'); $('#rcm-gagne p').textContent=plus?t('vieplus'):''; montrer('#rcm-gagne');
}
function finEssai(){
  vies--; if(!libre) prog.vies=vies; sauver(); hud();
  if(vies<=0){
    const reprise=Math.floor((mission-1)/10)*10+1;
    if(!libre){ prog.mission=reprise; prog.vies=3; } sauver();
    etat='fini'; $('#rcm-perdu p').textContent=t('mission')+' '+mission; $('#rcm-reprise').textContent=t('recommencer',reprise); $('#rcm-reprise').onclick=()=>{ vies=3; lancer(reprise); }; montrer('#rcm-perdu');
  } else { etat='touche'; attente=1.5; bandeau(t('touche'),null,'mauvais'); }
}
function hud(){
  const enJeu=etat!=='titre'&&etat!=='choix';
  document.body.classList.toggle('en-jeu',enJeu);
  $('#rcm-num').textContent=enJeu?t('mission')+' '+mission+' / '+N.total:'';
  $('#rcm-vies').innerHTML=enJeu?'<i></i>'.repeat(Math.max(0,vies)):'';
  const e=$('#rcm-ennemis'); e.innerHTML='';
  if(enJeu&&g) for(const c of g.chars) if(c.equipe===1){ const i=document.createElement('i'); i.style.background=c.T.couleur; if(!c.vivant) i.className='mort'; e.appendChild(i); }
}

// ---------- commandes ----------
function entree(){
  let mx=0,my=0;
  if(touches.has('KeyA')||touches.has('ArrowLeft')) mx-=1;
  if(touches.has('KeyD')||touches.has('ArrowRight')) mx+=1;
  if(touches.has('KeyW')||touches.has('ArrowUp')) my-=1;
  if(touches.has('KeyS')||touches.has('ArrowDown')) my+=1;
  if(manche.id!=null){ const dx=manche.x-manche.cx, dy=manche.y-manche.cy, l=Math.hypot(dx,dy); if(l>8){ const k=Math.min(1,l/44); [mx,my]=vue.versVecteur(dx/l*k,dy/l*k); } }
  const j=g.joueur; let vise=j.tour;
  if(viseur) vise=Math.atan2(viseur.y-j.y,viseur.x-j.x);
  const pad=[...(navigator.getGamepads?navigator.getGamepads():[])].find(p=>p&&p.connected);
  if(pad){
    const [ax,ay,bx,by]=pad.axes; if(Math.hypot(ax,ay)>.25){ [mx,my]=vue.versVecteur(ax,ay); }
    if(Math.hypot(bx||0,by||0)>.35){ const [vx,vy]=vue.versVecteur(bx,by); vise=Math.atan2(vy,vx); viseur=null; }
    const tirer=pad.buttons[7]&&pad.buttons[7].pressed||pad.buttons[0]&&pad.buttons[0].pressed, poser=pad.buttons[6]&&pad.buttons[6].pressed||pad.buttons[1]&&pad.buttons[1].pressed;
    if(tirer&&!entree.a) tirDemande=true; entree.a=tirer; if(poser&&!entree.b) mineDemande=true; entree.b=poser;
  }
  const e={mx,my,vise,tir:tirDemande,mine:mineDemande}; tirDemande=mineDemande=false; return e;
}
addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&etat==='jeu') e.preventDefault();
  if(e.code==='KeyM'){ basculerSon(); return; }
  if(e.code==='Escape'||e.code==='KeyP'){ if(etat==='jeu') pause(); else if(etat==='pause') reprendre(); else if(etat==='choix') titre(); return; }
  if(e.code==='Enter'){ if(etat==='gagne'){ lancer(mission+1); e.preventDefault(); } return; }
  if(etat==='jeu'){
    if(e.code==='Space'&&!e.repeat) tirDemande=true;
    if((e.code==='KeyE'||e.code==='ShiftLeft')&&!e.repeat) mineDemande=true;
  }
  touches.add(e.code);
});
addEventListener('keyup',e=>touches.delete(e.code));
addEventListener('blur',()=>{ touches.clear(); pause(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden) pause(); });
toile.addEventListener('pointermove',e=>{ if(e.pointerType==='mouse') viseur=vue.versArene(e.clientX,e.clientY); });
toile.addEventListener('pointerdown',e=>{
  if(etat!=='jeu') return; e.preventDefault();
  viseur=vue.versArene(e.clientX,e.clientY);
  if(e.button===2) mineDemande=true; else tirDemande=true;
});
toile.addEventListener('contextmenu',e=>e.preventDefault());
const zone=$('#rcm-manche'), bouton=zone.querySelector('b');
zone.addEventListener('pointerdown',e=>{ e.preventDefault(); zone.setPointerCapture(e.pointerId); const r=zone.getBoundingClientRect(); manche.id=e.pointerId; manche.cx=r.left+r.width/2; manche.cy=r.top+r.height/2; manche.x=e.clientX; manche.y=e.clientY; pousser(); });
zone.addEventListener('pointermove',e=>{ if(e.pointerId!==manche.id) return; manche.x=e.clientX; manche.y=e.clientY; pousser(); });
['pointerup','pointercancel'].forEach(n=>zone.addEventListener(n,e=>{ if(e.pointerId!==manche.id) return; manche.id=null; bouton.style.transform=''; }));
function pousser(){ const dx=manche.x-manche.cx, dy=manche.y-manche.cy, l=Math.hypot(dx,dy)||1, k=Math.min(l,40)/l; bouton.style.transform='translate('+dx*k+'px,'+dy*k+'px)'; }
$('#rcm-mine').addEventListener('pointerdown',e=>{ e.preventDefault(); if(etat==='jeu') mineDemande=true; });

function basculerSon(){ Son.couper(!Son.muet()); majBoutons(); }
function majBoutons(){ $('#rcm-son').classList.toggle('off',Son.muet()); $('#rcm-visee').classList.toggle('off',!prog.visee); }
$('#rcm-son').addEventListener('click',basculerSon);
$('#rcm-visee').addEventListener('click',()=>{ prog.visee=!prog.visee; sauver(); majBoutons(); });
$('#rcm-pausebtn').addEventListener('click',()=>etat==='pause'?reprendre():pause());
const plein=$('#rcm-plein'); if(!document.documentElement.requestFullscreen) plein.hidden=true;
plein.addEventListener('click',()=>{ if(document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(()=>{}); });
$('#rcm-jouer').addEventListener('click',()=>{ libre=false; if(prog.mission>1&&prog.vies>0){ vies=prog.vies; lancer(prog.mission); } else { vies=3; lancer(1); } });
$('#rcm-ouvrir-choix').addEventListener('click',choix);
$('#rcm-reprendre').addEventListener('click',reprendre);
$('#rcm-suivante').addEventListener('click',()=>lancer(mission+1));
document.querySelectorAll('[data-menu]').forEach(b=>b.addEventListener('click',titre));

// ---------- langues ----------
function traduire(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(e=>{ e.textContent=t(e.dataset.t); });
  document.querySelectorAll('[data-t-titre]').forEach(e=>{ e.title=t(e.dataset.tTitre); e.setAttribute('aria-label',t(e.dataset.tTitre)); });
  $('#rcm-aide').textContent=t(tactile?'aide_tactile':'aide_clavier');
  window.RicochetVue.noms=TXT[lang].bonus;
  document.querySelectorAll('#rcm-langues button').forEach(b=>b.classList.toggle('on',b.dataset.l===lang));
  if(etat==='titre') $('#rcm-jouer').textContent=(prog.mission>1&&prog.vies>0)?t('continuer',prog.mission):t('jouer');
  hud();
}
const zoneLangues=$('#rcm-langues');
for(const l of Object.keys(TXT)){ const b=document.createElement('button'); b.type='button'; b.dataset.l=l; b.textContent=DRAPEAUX[l]; b.setAttribute('aria-label',l); b.addEventListener('click',()=>{ lang=l; ecrire('okalam_lang',l); traduire(); }); zoneLangues.appendChild(b); }

// ---------- la boucle ----------
function son(evts){ for(const e of evts) Son.jouer(e.type); }
let departAvant=false;
function image(ms){
  requestAnimationFrame(image);
  const dt=Math.min(.1,(ms-(avant||ms))/1000); avant=ms; temps+=dt;
  // bouton Start de la manette : pause et reprise
  const pad=navigator.getGamepads?[...navigator.getGamepads()].find(p=>p&&p.connected):null, depart=!!(pad&&pad.buttons[9]&&pad.buttons[9].pressed);
  if(depart&&!departAvant){ if(etat==='jeu') pause(); else if(etat==='pause') reprendre(); }
  departAvant=depart;
  if(etat==='titre'||etat==='choix'){
    acc+=dt; let k=0; while(acc>=1/60&&k++<6){ acc-=1/60; M.pas(demo,robot(demo,1/60),1/60); vue.evenements(demo); }
    vue.dessiner(demo,dt,{});
    if(demo.fini){ parJour+=dt; if(parJour>2.2) lancerDemo(); }
    return;
  }
  if(!g) return;
  if(etat==='pause'){ vue.dessiner(g,0,{visee:false}); return; }
  acc+=dt; let k=0;
  while(acc>=1/60&&k++<6){
    acc-=1/60;
    const avantFin=g.fini, enAttente=g.temps<g.diff.grace;
    M.pas(g,enAttente||etat!=='jeu'?null:entree(),1/60);
    vue.evenements(g);
    if(g.evts.length){ son(g.evts); if(g.evts.some(e=>e.type==='mort')) hud(); }
    if(enAttente){
      const reste=g.diff.grace-g.temps;
      if(reste<.75&&dernierBip<1){ dernierBip=1; bandeau(t('pret'),null,'pret'); Son.jouer('bip'); }
      if(g.temps>=g.diff.grace){ bandeau(t('go'),null,'go'); Son.jouer('go'); attente=.55; if(mission===1) aider(); }
      tirDemande=mineDemande=false;
    }
    if(!avantFin&&g.fini){ attente=g.fini==='gagne'?1.3:1.1; if(g.fini==='gagne'){ vue.confettis(); Son.jouer('gagne'); } else Son.jouer('perdu'); sansBandeau(); }
  }
  if(attente>0){ attente-=dt; if(attente<=0){ if(etat==='jeu'&&g.fini==='gagne') finMission(); else if(etat==='jeu'&&g.fini==='perdu') finEssai(); else if(etat==='touche') lancer(mission); else sansBandeau(); } }
  vue.dessiner(g,dt,{visee:prog.visee&&etat==='jeu'&&!g.fini,viseur:!tactile&&etat==='jeu'?viseur:null});
}

traduire(); majBoutons(); titre(); dimensionner();
addEventListener('resize',dimensionner); addEventListener('orientationchange',()=>setTimeout(dimensionner,200));
if(document.fonts) document.fonts.ready.then(dimensionner);
requestAnimationFrame(image);
window.__rcm={etat:()=>etat, partie:()=>g, mission:()=>mission, lancer:n=>{ vies=3; libre=false; lancer(n); }};
})();
