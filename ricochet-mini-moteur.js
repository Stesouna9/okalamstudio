// RICOCHET mini : le moteur. Chars vus de dessus, obus qui rebondissent, mines, briques, boss.
// Sans écran ni son, déterministe (graine) : il tourne aussi dans node, pour vérifier les 100 missions au robot.
// Arène 22×16, mêmes lettres de niveaux et mêmes chiffres que le jeu (Assets/Scripts/Sim.cs) : les missions y sont reprenables telles quelles.
(function(root){
'use strict';
const W=22, H=16, R=0.38, RK=0.48, RS=0.11, PAS=0.05;
// mines du terrain ('o') : distance qui les déclenche, mèche, souffle (plus court que celui d'une mine posée : on peut s'en sortir)
const DECL=.95, MECHE_SOL=1, RAYON_SOL=1.35;
const TYPES={
  P:{couleur:'#3FA9F5',v:2.7,rot:99,recharge:.22,vo:6.2,err:0,obus:5,reb:1,mines:2,pv:1},
  S:{couleur:'#B8997A',v:0,rot:1.1,recharge:2.8,vo:4.2,err:.28,obus:1,reb:1,mines:0,pv:1},
  R:{couleur:'#98B2C4',v:1.1,rot:1.6,recharge:2.4,vo:4.4,err:.2,obus:1,reb:1,mines:0,pv:1},
  M:{couleur:'#F6C945',v:2.3,rot:2.0,recharge:2.2,vo:4.6,err:.2,obus:1,reb:1,mines:3,pv:1,esquive:true},
  C:{couleur:'#2FA35F',v:1.9,rot:2.6,recharge:1.7,vo:5.4,err:.12,obus:2,reb:1,mines:0,pv:1,anticipe:true,esquive:true},
  F:{couleur:'#F4655A',v:1.4,rot:2.4,recharge:2.0,vo:8.6,err:.07,obus:1,reb:0,mines:0,pv:1,anticipe:true,esquive:true},
  B:{couleur:'#45D0C0',v:0,rot:2.4,recharge:2.4,vo:5.8,err:.03,obus:1,reb:2,mines:0,pv:1,banque:true},
  G:{couleur:'#FF9A3C',v:1.5,rot:3.0,recharge:.55,vo:5.4,err:.16,obus:4,reb:1,mines:0,pv:1,anticipe:true,esquive:true},
  Z:{couleur:'#F4F0E8',v:1.7,rot:2.4,recharge:1.8,vo:5.8,err:.09,obus:3,reb:1,mines:2,pv:1,anticipe:true,esquive:true,invisible:true},
  K:{couleur:'#A879E6',v:1.2,rot:2.0,recharge:1.1,vo:6.6,err:.05,obus:4,reb:2,mines:2,pv:3,banque:true,anticipe:true,esquive:true}
};
const SOLIDE=c=>c==='#'||c==='x'||c==='b'||c==='t'||c==='?';
const BONUS=['bouclier','rapide','turbo'];

function hasard(graine){ let a=graine>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
const wrap=a=>{ while(a>Math.PI) a-=2*Math.PI; while(a<-Math.PI) a+=2*Math.PI; return a; };
const tourner=(de,vers,max)=>{ const d=wrap(vers-de); return Math.abs(d)<=max?vers:wrap(de+Math.sign(d)*max); };
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

function creer(def, opts){
  opts=opts||{};
  const lignes=def.rows;
  const g={W,H,cases:new Array(W*H).fill('.'),chars:[],obus:[],mines:[],evts:[],temps:0,fini:null,graine:opts.graine||1};
  g.alea=hasard(g.graine*7919+13);
  const n=def.mission||1, d=Math.min(1,(n-1)/99);
  // la difficulté monte avec la mission : moins d'erreur, recharge plus courte, plus de tirs en bande
  g.diff={err:1.55-.85*d, rech:1.35-.45*d, banque:.12+.6*d, pense:.22-.1*d, grace:1.6};
  let id=0;
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){
    const c=lignes[j][i];
    if(c==='P'||TYPES[c]){ g.chars.push(nouveauChar(g,id++,c,i+.5,j+.5)); }
    else if(SOLIDE(c)) g.cases[j*W+i]=c;
    else if(c==='o') g.mines.push({x:i+.5,y:j+.5,qui:null,age:9,meche:Infinity,alerte:false,sol:true});
  }
  g.joueur=g.chars.find(t=>t.l==='P');
  if(opts.bouclier) g.joueur.bouclier=true;
  // les adversaires regardent le joueur, à peu près, et commencent désynchronisés
  for(const t of g.chars){
    if(t===g.joueur) continue;
    const direct=Math.atan2(g.joueur.y-t.y,g.joueur.x-t.x);
    let a=direct+(g.alea()-.5)*1.6;
    // en vue dès le départ : il commence le canon tourné ailleurs, le joueur a le temps de bouger
    if(vueDirecte(g,t,g.joueur)) a=direct+(g.alea()<.5?-1:1)*Math.PI*(.6+g.alea()*.3);
    t.corps=t.tour=t.ia.vise=wrap(a); t.recharge=.4+g.alea()*1.2; t.ia.t=g.alea()*.3;
  }
  g.joueur.corps=g.joueur.tour=0;
  return g;
}
function nouveauChar(g,id,l,x,y){
  const T=TYPES[l];
  return {id,l,T,x,y,vx:0,vy:0,r:l==='K'?RK:R,corps:0,tour:0,pv:T.pv,vivant:true,equipe:l==='P'?0:1,recharge:0,nObus:0,nMines:0,
    attenteMine:0,bouclier:false,rapide:0,turbo:0,invul:0,vu:2,
    ia:{t:0,vise:0,tirer:false,err:0,chemin:[],but:null,butT:0,fuite:0,fx:0,fy:0}};
}
const caseEn=(g,x,y)=>{ const i=Math.floor(x), j=Math.floor(y); if(i<0||j<0||i>=W||j>=H) return 'bord'; const c=g.cases[j*W+i]; return c==='.'?null:c; };

// Un pas d'obus ou de rayon : avance de `d`, renvoie les cases touchées (avec l'axe), sans les modifier.
function avancer(g,s,d){
  const touches=[];
  let nx=s.x+s.dx*d;
  const ex=nx+Math.sign(s.dx)*RS;
  let h=null, hy=s.y;
  for(const o of [0,-RS*.6,RS*.6]){ h=caseEn(g,ex,s.y+o); if(h){ hy=s.y+o; break; } }
  if(h){ touches.push({c:h,i:Math.floor(ex),j:Math.floor(hy),axe:'x'}); s.dx=-s.dx; } else s.x=nx;
  let ny=s.y+s.dy*d;
  const ey=ny+Math.sign(s.dy)*RS;
  h=null; let hx=s.x;
  for(const o of [0,-RS*.6,RS*.6]){ h=caseEn(g,s.x+o,ey); if(h){ hx=s.x+o; break; } }
  if(h){ touches.push({c:h,i:Math.floor(hx),j:Math.floor(ey),axe:'y'}); s.dy=-s.dy; } else s.y=ny;
  // le coin pris pile en diagonale
  if(!touches.length){
    const cx=s.x+Math.sign(s.dx)*RS*.7, cy=s.y+Math.sign(s.dy)*RS*.7, c=caseEn(g,cx,cy);
    if(c){ touches.push({c,i:Math.floor(cx),j:Math.floor(cy),axe:'xy'}); s.dx=-s.dx; s.dy=-s.dy; }
  }
  return touches;
}

// Suit un tir imaginaire : quel char touche-t-il en premier ? (sert à viser en bande et à ne pas se tirer dessus)
function tracer(g,tireur,angle,rebonds,opts){
  const o=opts||{}, max=o.max||38, pas=o.pas||.1;
  const s=bouche(g,tireur,angle);
  let longueur=0, reste=rebonds, pts=o.points?[[s.x,s.y]]:null;
  while(longueur<max){
    const t=avancer(g,s,pas); longueur+=pas;
    if(t.length){
      if(t.some(h=>h.c==='b'||h.c==='t'||h.c==='?')){ if(pts) pts.push([s.x,s.y]); return {qui:null,longueur,brique:t[0],points:pts}; }
      if(reste<=0){ if(pts) pts.push([s.x,s.y]); return {qui:null,longueur,points:pts}; }
      reste--; if(pts) pts.push([s.x,s.y]);
    }
    for(const c of g.chars){
      if(!c.vivant) continue;
      if(c===tireur&&longueur<.9) continue;
      if(Math.hypot(c.x-s.x,c.y-s.y)<c.r+RS*.4){ if(pts) pts.push([s.x,s.y]); return {qui:c,longueur,points:pts}; }
    }
  }
  if(pts) pts.push([s.x,s.y]);
  return {qui:null,longueur,points:pts};
}
function bouche(g,t,angle){
  const dx=Math.cos(angle), dy=Math.sin(angle);
  let x=t.x+dx*(t.r+.16), y=t.y+dy*(t.r+.16);
  if(caseEn(g,x,y)){ x=t.x; y=t.y; }
  return {x,y,dx,dy};
}
// un mur juste devant le canon : le tir reviendrait aussitôt dans la figure
function rebondProche(g,t,angle){ const r=tracer(g,t,angle,0,{max:1.4,pas:.05}); return !r.qui&&!r.brique&&r.longueur<1.4; }
// l'obus d'un adversaire doit-il passer sur une mine du terrain proche de lui ou d'un camarade ?
function surUneMine(g,t,pts){
  for(const m of g.mines){
    if(!m.sol||!g.chars.some(o=>o.vivant&&o.equipe===t.equipe&&Math.hypot(o.x-m.x,o.y-m.y)<1.7)) continue;
    for(let k=1;k<pts.length;k++){ const [ax,ay]=pts[k-1], [bx,by]=pts[k], dx=bx-ax, dy=by-ay, l2=dx*dx+dy*dy||1e-9, u=Math.max(0,Math.min(1,((m.x-ax)*dx+(m.y-ay)*dy)/l2));
      if(Math.hypot(ax+dx*u-m.x,ay+dy*u-m.y)<.32) return true; }
  }
  return false;
}
function vueDirecte(g,t,c){ return tracer(g,t,Math.atan2(c.y-t.y,c.x-t.x),0,{max:dist(t,c)+1}).qui===c; }

// Cherche un angle (au besoin avec rebonds) qui atteint `cible`, en commençant par les plus proches du tir direct.
function chercherTir(g,t,cible,rebonds,n){
  const base=Math.atan2(cible.y-t.y,cible.x-t.x), pas=2*Math.PI/n;
  let mieux=null;
  for(let k=0;k<n;k++){
    const a=wrap(base+(k%2?1:-1)*Math.ceil(k/2)*pas);
    const r=tracer(g,t,a,rebonds,{pas:.12,max:34});
    if(r.qui===cible){
      if(!mieux||r.longueur<mieux.longueur) mieux={a,longueur:r.longueur};
      if(k>n*.5) break;
      if(r.longueur<dist(t,cible)+2) break;
    }
  }
  return mieux;
}

function tirer(g,t){
  const max=t.rapide>0?8:t.T.obus;
  if(t.recharge>0||t.nObus>=max||!t.vivant) return false;
  const s=bouche(g,t,t.tour);
  g.obus.push({x:s.x,y:s.y,dx:s.dx,dy:s.dy,v:t.T.vo,reb:t.T.reb,qui:t,age:0,mort:false,fusee:t.l==='F'});
  t.nObus++; t.recharge=t.rapide>0?.11:t.T.recharge*(t===g.joueur?1:g.diff.rech*(.8+g.alea()*.4));
  t.vu=Math.max(t.vu,.7);
  g.evts.push({type:'tir',x:s.x,y:s.y,a:t.tour,qui:t.id,fusee:t.l==='F'});
  return true;
}
function poserMine(g,t){
  if(!t.vivant||t.nMines>=t.T.mines||t.attenteMine>0) return false;
  if(g.mines.some(m=>Math.hypot(m.x-t.x,m.y-t.y)<.6)) return false;
  g.mines.push({x:t.x,y:t.y,qui:t,age:0,meche:10,alerte:false});
  t.nMines++; t.attenteMine=.45; g.evts.push({type:'mine',x:t.x,y:t.y});
  return true;
}

function abimer(g,t,source){
  if(!t.vivant||t.invul>0) return;
  if(t.bouclier){ t.bouclier=false; t.invul=.9; g.evts.push({type:'bouclier',x:t.x,y:t.y}); return; }
  t.pv--;
  if(t.pv>0){ t.invul=.5; g.evts.push({type:'touche',x:t.x,y:t.y,qui:t.id}); return; }
  t.vivant=false; g.evts.push({type:'mort',x:t.x,y:t.y,qui:t.id,l:t.l,couleur:t.T.couleur});
}
function casser(g,i,j,tireur){
  const k=j*W+i, c=g.cases[k];
  if(c==='b'){ g.cases[k]='.'; g.evts.push({type:'brique',x:i+.5,y:j+.5,i,j}); }
  else if(c==='t'){ g.cases[k]='.'; g.mines.push({x:i+.5,y:j+.5,qui:null,age:9,meche:.05,alerte:true,tonneau:true}); }
  else if(c==='?'){
    g.cases[k]='.'; g.evts.push({type:'brique',x:i+.5,y:j+.5,i,j,bonus:true});
    if(tireur===g.joueur&&g.joueur.vivant){
      const b=BONUS[Math.floor(g.alea()*BONUS.length)];
      if(b==='bouclier') g.joueur.bouclier=true; else if(b==='rapide') g.joueur.rapide=8; else g.joueur.turbo=8;
      g.evts.push({type:'bonus',b,x:i+.5,y:j+.5});
    }
  }
}
function exploser(g,x,y,rayon){
  g.evts.push({type:'boom',x,y,rayon});
  for(const t of g.chars) if(t.vivant&&Math.hypot(t.x-x,t.y-y)<rayon+t.r*.4) abimer(g,t,'mine');
  for(let j=Math.floor(y-rayon);j<=Math.floor(y+rayon);j++) for(let i=Math.floor(x-rayon);i<=Math.floor(x+rayon);i++){
    if(i<0||j<0||i>=W||j>=H) continue;
    const px=Math.max(i,Math.min(x,i+1)), py=Math.max(j,Math.min(y,j+1));
    if(Math.hypot(px-x,py-y)>rayon*.85) continue;
    const c=g.cases[j*W+i];
    if(c==='x'){ g.cases[j*W+i]='.'; g.evts.push({type:'brique',x:i+.5,y:j+.5,i,j,dure:true}); }
    else if(c!=='#') casser(g,i,j,null);
  }
  for(const m of g.mines) if(m.meche>.12&&Math.hypot(m.x-x,m.y-y)<rayon) m.meche=.12;
  for(const o of g.obus) if(Math.hypot(o.x-x,o.y-y)<rayon*.7){ o.mort=true; }
}

function murs(g,t){
  for(let tour=0;tour<2;tour++){
    const ci=Math.floor(t.x), cj=Math.floor(t.y), r=t.r*.95;
    for(let j=cj-1;j<=cj+1;j++) for(let i=ci-1;i<=ci+1;i++){
      if(i>=0&&j>=0&&i<W&&j<H&&g.cases[j*W+i]==='.') continue;
      const px=Math.max(i,Math.min(t.x,i+1)), py=Math.max(j,Math.min(t.y,j+1));
      const dx=t.x-px, dy=t.y-py, d=Math.hypot(dx,dy);
      if(d<r){
        if(d>1e-6){ t.x+=dx/d*(r-d); t.y+=dy/d*(r-d); }
        else { const ox=t.x-(i+.5), oy=t.y-(j+.5); if(Math.abs(ox)>Math.abs(oy)) t.x=ox>0?i+1+r:i-r; else t.y=oy>0?j+1+r:j-r; }
      }
    }
    t.x=Math.max(r,Math.min(W-r,t.x)); t.y=Math.max(r,Math.min(H-r,t.y));
  }
}

// ---------- chemins ----------
const libre=(g,i,j)=>i>=0&&j>=0&&i<W&&j<H&&g.cases[j*W+i]==='.';
function chemin(g,de,vers,cout){
  // BFS 4 directions (et diagonales si les deux côtés sont libres) ; cout(i,j) peut autoriser à traverser des briques
  const depart=Math.floor(de.y)*W+Math.floor(de.x), but=Math.floor(vers.y)*W+Math.floor(vers.x);
  const prev=new Int16Array(W*H).fill(-1); prev[depart]=depart;
  const file=[depart];
  const passe=(i,j)=>cout?cout(i,j):libre(g,i,j);
  while(file.length){
    const k=file.shift(); if(k===but) break;
    const i=k%W, j=(k-i)/W;
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const a=i+di, b=j+dj;
      if(a<0||b<0||a>=W||b>=H) continue;
      const v=b*W+a; if(prev[v]>=0||!passe(a,b)) continue;
      if(di&&dj&&(!passe(a,j)||!passe(i,b))) continue;
      prev[v]=k; file.push(v);
    }
  }
  if(prev[but]<0) return null;
  const route=[]; for(let k=but;k!==depart;k=prev[k]) route.unshift({x:k%W+.5,y:Math.floor(k/W)+.5});
  return route;
}

// Un obus va-t-il passer par ce char dans la seconde ? renvoie le côté où s'écarter
function menace(g,t,horizon){
  for(const o of g.obus){
    if(o.mort||(o.qui===t&&o.age<.3)) continue;
    const s={x:o.x,y:o.y,dx:o.dx,dy:o.dy}; let reste=o.reb;
    for(let ms=0;ms<horizon;ms+=.05){
      const touches=avancer(g,s,o.v*.05);
      if(touches.length){ if(reste<=0) break; reste--; }
      if(Math.hypot(t.x-s.x,t.y-s.y)<t.r+.3){
        const cote=Math.sign((t.x-s.x)*-s.dy+(t.y-s.y)*s.dx)||1;
        return {x:-s.dy*cote,y:s.dx*cote,dans:ms};
      }
    }
  }
  return null;
}
function mineProche(g,t,marge){
  let pire=null, dm=1e9;
  for(const m of g.mines){
    if(m.sol&&!m.alerte) continue;
    const d=Math.hypot(m.x-t.x,m.y-t.y);
    if(d<(m.tonneau?1.6:1.65)+marge&&d<dm){ dm=d; pire=m; }
  }
  return pire;
}

// ---------- les adversaires ----------
function penser(g,t){
  const c=g.joueur, T=t.T, ia=t.ia;
  if(!c.vivant){ ia.tirer=false; return; }
  const d=dist(t,c), direct=vueDirecte(g,t,c);
  const anticipe=()=>{
    if(!T.anticipe) return Math.atan2(c.y-t.y,c.x-t.x);
    const tps=d/T.vo; return Math.atan2(c.y+c.vy*tps*.8-t.y,c.x+c.vx*tps*.8-t.x);
  };
  if(direct){ ia.vise=wrap(anticipe()+ia.err); ia.tirer=d>1.1; return; }
  // pas en vue : tir en bande (les ricocheurs toujours, les autres de temps en temps)
  if(T.reb>0&&(T.banque||g.alea()<g.diff.banque*.55)){
    const f=chercherTir(g,t,c,T.reb,T.banque?64:40);
    if(f){ ia.vise=wrap(f.a+ia.err*.4); ia.tirer=true; return; }
  }
  ia.vise=wrap(Math.atan2(c.y-t.y,c.x-t.x)+ia.err);
  ia.tirer=T.reb>0&&g.alea()<.06;
}
function choisirBut(g,t){
  const c=g.joueur, T=t.T;
  const vise={M:[3,8],R:[3,9],C:[3.5,6],F:[6,10],G:[3,5.5],Z:[3.5,7],K:[4,6]}[t.l]||[3,7];
  let meilleur=null, note=-1e9;
  for(let k=0;k<18;k++){
    const i=Math.floor(g.alea()*W), j=Math.floor(g.alea()*H);
    if(!libre(g,i,j)) continue;
    const p={x:i+.5,y:j+.5};
    let v=-Math.abs(dist(t,p)-4)*.3;
    if(t.l==='R'||t.l==='M') v+=g.alea()*3;
    else {
      const dj=dist(p,c);
      v+=-(dj<vise[0]?vise[0]-dj:dj>vise[1]?dj-vise[1]:0);
      if(vueDirecte(g,{x:p.x,y:p.y,r:t.r,l:t.l},c)) v+=2.5;
      v+=g.alea();
    }
    if(g.mines.some(m=>(!m.sol||m.alerte)&&Math.hypot(m.x-p.x,m.y-p.y)<2.2)) v-=6;
    if(v>note){ note=v; meilleur=p; }
  }
  return meilleur;
}
function conduire(g,t,dt){
  const T=t.T, ia=t.ia;
  t.vx=t.vy=0;
  if(!T.v) return;
  let mx=0,my=0, urgent=false;
  if(T.esquive){
    if(ia.fuite<=0){ const m=menace(g,t,.55); if(m&&g.alea()<.3+g.diff.banque){ ia.fuite=.25; ia.fx=m.x; ia.fy=m.y; } else ia.fuite=-.08; }
    if(ia.fuite>0){ mx=ia.fx; my=ia.fy; urgent=true; }
  }
  if(!urgent){
    const m=mineProche(g,t,.35);
    if(m){ mx=t.x-m.x; my=t.y-m.y; const l=Math.hypot(mx,my)||1; mx/=l; my/=l; urgent=true; }
  }
  if(!urgent){
    ia.butT-=dt;
    if(!ia.but||ia.butT<=0||Math.hypot(ia.but.x-t.x,ia.but.y-t.y)<.35){
      ia.but=choisirBut(g,t); ia.butT=1.4+g.alea()*1.8;
      ia.chemin=ia.but?chemin(g,t,ia.but)||[]:[];
    }
    while(ia.chemin.length&&Math.hypot(ia.chemin[0].x-t.x,ia.chemin[0].y-t.y)<.22) ia.chemin.shift();
    if(ia.chemin.length){ mx=ia.chemin[0].x-t.x; my=ia.chemin[0].y-t.y; const l=Math.hypot(mx,my)||1; mx/=l; my/=l; }
    else ia.butT=0;
  }
  if(mx||my){
    const a=Math.atan2(my,mx);
    let ecart=wrap(a-t.corps); const arriere=Math.abs(ecart)>Math.PI*.6; const cap=arriere?wrap(a+Math.PI):a;
    t.corps=tourner(t.corps,cap,5*dt);
    ecart=Math.abs(wrap(cap-t.corps));
    const v=T.v*(ecart>1?.35:1)*(urgent?1.15:1);
    t.vx=mx*v; t.vy=my*v;
  }
}
function agir(g,t,dt){
  const ia=t.ia, T=t.T;
  if(g.temps<g.diff.grace) return;   // le temps du « Prêt ? », personne ne bouge
  ia.t-=dt; ia.fuite-=dt;
  if(ia.t<=0){ ia.t=g.diff.pense*(.7+g.alea()*.6); penser(g,t); }
  t.tour=tourner(t.tour,ia.vise,T.rot*dt);
  if(!T.v) t.corps=tourner(t.corps,t.tour,dt*.4);
  if(ia.tirer&&g.temps>g.diff.grace&&t.recharge<=0&&Math.abs(wrap(t.tour-ia.vise))<.09){
    // on ne se tire pas dessus, ni sur un camarade
    const r=tracer(g,t,t.tour,T.reb,{pas:.12,max:26,points:true});
    if(r.qui!==t&&!(r.qui&&r.qui.equipe===t.equipe)&&!rebondProche(g,t,t.tour)&&!surUneMine(g,t,r.points)){
      if(tirer(g,t)){ ia.err=(g.alea()*2-1)*T.err*g.diff.err; ia.t=Math.min(ia.t,.05); ia.tirer=false; }
    } else ia.tirer=false;
  }
  conduire(g,t,dt);
  if(T.mines&&g.temps>g.diff.grace&&t.attenteMine<=0&&t.nMines<T.mines&&(t.vx||t.vy)){
    const d=dist(t,g.joueur);
    if((d<4.5&&g.alea()<dt*.9)||g.alea()<dt*.12){
      if(!g.chars.some(o=>o!==t&&o.vivant&&o.equipe===1&&Math.hypot(o.x-t.x,o.y-t.y)<2.4)){ if(poserMine(g,t)){ ia.butT=0; } }
    }
  }
}

// ---------- un pas de simulation ----------
// entree (le joueur) : {mx,my (déplacement, -1..1), vise (angle), tir (bool), mine (bool)}
function pas(g,entree,dt){
  g.evts=[];
  if(g.fini) { vieillir(g,dt); return g; }
  g.temps+=dt;
  const j=g.joueur;
  for(const t of g.chars){
    t.recharge-=dt; t.attenteMine-=dt; t.invul-=dt; t.rapide-=dt; t.turbo-=dt; t.vu-=dt;
  }
  if(j.vivant&&entree){
    let mx=entree.mx||0, my=entree.my||0; const l=Math.hypot(mx,my); if(l>1){ mx/=l; my/=l; }
    j.vx=j.vy=0;
    if(l>.08){
      const a=Math.atan2(my,mx); const arriere=Math.abs(wrap(a-j.corps))>Math.PI*.62;
      j.corps=tourner(j.corps,arriere?wrap(a+Math.PI):a,11*dt);
      const v=j.T.v*(j.turbo>0?1.35:1); j.vx=mx*v; j.vy=my*v;
    }
    if(entree.vise!=null&&isFinite(entree.vise)) j.tour=entree.vise;
    if(entree.tir) tirer(g,j);
    if(entree.mine) poserMine(g,j);
  }
  for(const t of g.chars) if(t.vivant&&t!==j) agir(g,t,dt);
  for(const t of g.chars){ if(!t.vivant) continue; t.x+=t.vx*dt; t.y+=t.vy*dt; }
  // les chars ne se montent pas dessus
  for(let a=0;a<g.chars.length;a++) for(let b=a+1;b<g.chars.length;b++){
    const p=g.chars[a], q=g.chars[b]; if(!p.vivant||!q.vivant) continue;
    const dx=q.x-p.x, dy=q.y-p.y, d=Math.hypot(dx,dy), m=(p.r+q.r)*.98;
    if(d<m){ const k=d>1e-6?(m-d)/d/2:0, ux=d>1e-6?dx*k:m/2, uy=dy*k;
      const fp=p.T.v?1:0, fq=q.T.v||q===j?1:0, s=fp+fq||1;
      p.x-=ux*2*fp/s; p.y-=uy*2*fp/s; q.x+=ux*2*fq/s; q.y+=uy*2*fq/s; }
  }
  for(const t of g.chars) if(t.vivant) murs(g,t);
  // obus
  for(const o of g.obus){
    if(o.mort) continue;
    o.age+=dt;
    let reste=o.v*dt;
    while(reste>1e-6&&!o.mort){
      const d=Math.min(PAS,reste); reste-=d;
      const touches=avancer(g,o,d);
      if(touches.length){
        const cassable=touches.find(h=>h.c==='b'||h.c==='t'||h.c==='?');
        if(cassable){ casser(g,cassable.i,cassable.j,o.qui); o.mort=true; g.evts.push({type:'eclat',x:o.x,y:o.y}); }
        else if(o.reb<=0){ o.mort=true; g.evts.push({type:'eclat',x:o.x,y:o.y}); }
        else { o.reb--; g.evts.push({type:'rebond',x:o.x,y:o.y}); }
      }
      if(o.mort) break;
      for(const t of g.chars){
        if(!t.vivant||(t===o.qui&&o.age<.18)) continue;
        if(Math.hypot(t.x-o.x,t.y-o.y)<t.r+RS*.4){ o.mort=true; abimer(g,t,'obus'); g.evts.push({type:'eclat',x:o.x,y:o.y}); break; }
      }
      if(o.mort) break;
      for(const p of g.obus){
        if(p===o||p.mort) continue;
        if(Math.hypot(p.x-o.x,p.y-o.y)<RS*2){ p.mort=o.mort=true; g.evts.push({type:'choc',x:(o.x+p.x)/2,y:(o.y+p.y)/2}); break; }
      }
      if(o.mort) break;
      for(const m of g.mines){
        if(Math.hypot(m.x-o.x,m.y-o.y)<.3&&m.meche>.02){ m.meche=.01; o.mort=true; break; }
      }
    }
  }
  for(const o of g.obus) if(o.mort&&o.qui) o.qui.nObus--;
  g.obus=g.obus.filter(o=>!o.mort);
  // mines
  for(const m of g.mines){
    m.age+=dt; m.meche-=dt;
    // mine du terrain : seul le joueur la déclenche en roulant dessus, le souffle touche tout le monde
    if(m.sol){ if(!m.alerte&&j.vivant&&Math.hypot(j.x-m.x,j.y-m.y)<DECL){ m.alerte=true; m.meche=MECHE_SOL; g.evts.push({type:'alerte',x:m.x,y:m.y}); } }
    else if(!m.tonneau&&!m.alerte&&m.age>1.1&&g.chars.some(t=>t.vivant&&t!==m.qui&&Math.hypot(t.x-m.x,t.y-m.y)<1.15)){ m.alerte=true; m.meche=Math.min(m.meche,.65); g.evts.push({type:'alerte',x:m.x,y:m.y}); }
    if(!m.alerte&&m.meche<2) m.alerte=true;
  }
  let sautent=g.mines.filter(m=>m.meche<=0);
  if(sautent.length){
    g.mines=g.mines.filter(m=>m.meche>0);
    for(const m of sautent){ if(m.qui) m.qui.nMines--; exploser(g,m.x,m.y,m.tonneau?1.6:m.sol?RAYON_SOL:1.65); }
  }
  // issue
  if(!j.vivant){ g.fini='perdu'; }
  else if(!g.chars.some(t=>t.equipe===1&&t.vivant)){ g.fini='gagne'; }
  return g;
}
// après la fin, les obus finissent leur course (pour le décor) sans rien changer
function vieillir(g,dt){
  for(const o of g.obus){ o.age+=dt; const t=avancer(g,o,o.v*dt); if(t.length){ if(o.reb<=0) o.mort=true; else o.reb--; } if(o.age>4) o.mort=true; }
  g.obus=g.obus.filter(o=>!o.mort);
}

const API={W,H,R,RS,TYPES,SOLIDE,creer,pas,avancer,tracer,chercherTir,vueDirecte,rebondProche,chemin,menace,mineProche,wrap,libre,hasard};
if(typeof module!=='undefined'&&module.exports) module.exports=API; else root.RicochetMoteur=API;
})(this);
