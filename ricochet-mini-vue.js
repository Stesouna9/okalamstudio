// RICOCHET mini : le dessin. Arène vue de dessus, jouets en volume, traces de chenilles, éclats et secousses.
(function(root){
'use strict';
const M=root.RicochetMoteur, BORD=.42;
// dix ambiances, une toutes les dix missions : sol clair/foncé, bord, mur, brique, ombre, nuit
const THEMES=[
  {a:'#E9C98C',b:'#E2BF80',bord:'#8A5A32',mur:'#3E8FB8',brique:'#C9704A',nuit:false,grain:'#B98F55'},
  {a:'#8FC25C',b:'#86BA54',bord:'#5B4127',mur:'#6E5A3A',brique:'#C08A45',nuit:false,grain:'#5E8E3A'},
  {a:'#DD9660',b:'#D58C56',bord:'#6E3A26',mur:'#7E5142',brique:'#B55F3C',nuit:false,grain:'#A8643C'},
  {a:'#EDD390',b:'#E6CA85',bord:'#9A7340',mur:'#B78A4C',brique:'#D0A766',nuit:false,grain:'#BF9C5C'},
  {a:'#BDB87E',b:'#B3AE74',bord:'#4E5E33',mur:'#5E7C4C',brique:'#A0915A',nuit:false,grain:'#86824F'},
  {a:'#E2EFF8',b:'#D6E7F3',bord:'#4C6E99',mur:'#5B87BC',brique:'#9EC6E4',nuit:false,grain:'#AFC9DE'},
  {a:'#2B2253',b:'#30265C',bord:'#140F30',mur:'#7C52F5',brique:'#E04C9C',nuit:true,grain:'#4A3B86'},
  {a:'#F8CADD',b:'#F3BED5',bord:'#B23A6E',mur:'#D94A85',brique:'#6FCFC0',nuit:false,grain:'#DE93B2'},
  {a:'#24314D',b:'#29385A',bord:'#0E1526',mur:'#8796BF',brique:'#56709F',nuit:true,grain:'#44578A'},
  {a:'#3D2020',b:'#452525',bord:'#1C0C0C',mur:'#A84E2C',brique:'#DE7830',nuit:true,grain:'#6E362A'}
];
const clair=(h,p)=>{ const n=parseInt(h.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255; const f=v=>Math.max(0,Math.min(255,Math.round(p>0?v+(255-v)*p:v*(1+p)))); return 'rgb('+f(r)+','+f(g)+','+f(b)+')'; };

function RicochetVue(canvas){
  const cx=canvas.getContext('2d');
  let T=32, W=22, H=16, theme=THEMES[0], sol=null, traces=null, tx=null;
  let parts=[], anneaux=[], flashs=[], secousse=0, temps=0, mission=1;
  const chenilles=new Map(), trainees=new Map(), dernieres=new Map();

  // debout : l'arène pivote d'un quart de tour (le joueur en bas, les adversaires en haut)
  let debout=false;
  function taille(largeurCss,portrait){
    debout=!!portrait;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const l=Math.max(200,Math.round(largeurCss*dpr)), large=debout?H:W, haut=debout?W:H, k=(haut+2*BORD)/(large+2*BORD);
    canvas.width=l; canvas.height=Math.round(l*k);
    canvas.style.width=largeurCss+'px'; canvas.style.height=(largeurCss*k)+'px';
    T=l/(large+2*BORD);
    fabriquerSol();
  }
  // texte toujours droit à l'écran
  function ecrireDroit(x,y,texte,contour){ cx.save(); cx.translate(x,y); if(debout) cx.rotate(Math.PI/2); if(contour) cx.strokeText(texte,0,0); cx.fillText(texte,0,0); cx.restore(); }
  function preparer(g,n){
    mission=n||1; theme=THEMES[Math.floor((mission-1)/10)%10];
    parts=[]; anneaux=[]; flashs=[]; secousse=0; chenilles.clear(); trainees.clear(); dernieres.clear();
    fabriquerSol();
  }
  function fabriquerSol(){
    sol=document.createElement('canvas'); sol.width=Math.ceil(W*T); sol.height=Math.ceil(H*T);
    const s=sol.getContext('2d');
    for(let j=0;j<H;j++) for(let i=0;i<W;i++){ s.fillStyle=(i+j)%2?theme.a:theme.b; s.fillRect(Math.floor(i*T),Math.floor(j*T),Math.ceil(T),Math.ceil(T)); }
    // grain : quelques cailloux et brins, toujours les mêmes pour une mission donnée
    const al=M.hasard(mission*977+5);
    s.fillStyle=theme.grain;
    for(let k=0;k<420;k++){ s.globalAlpha=.12+al()*.25; const x=al()*W*T, y=al()*H*T, r=T*(.02+al()*.06); s.beginPath(); s.ellipse(x,y,r,r*(.5+al()*.6),al()*3,0,7); s.fill(); }
    s.globalAlpha=1;
    const v=s.createRadialGradient(W*T/2,H*T/2,H*T*.3,W*T/2,H*T/2,W*T*.68);
    v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,theme.nuit?'rgba(0,0,0,.42)':'rgba(40,10,0,.22)');
    s.fillStyle=v; s.fillRect(0,0,sol.width,sol.height);
    if(!traces||traces.width!==sol.width){ const ancien=traces; traces=document.createElement('canvas'); traces.width=sol.width; traces.height=sol.height; tx=traces.getContext('2d'); if(ancien&&dernieres.size) tx.drawImage(ancien,0,0,sol.width,sol.height); }
    else if(!dernieres.size) tx.clearRect(0,0,traces.width,traces.height);
  }
  const rr=(c,x,y,w,h,r)=>{ c.beginPath(); c.roundRect(x,y,w,h,r); };

  function bloc(i,j,c){
    const x=i*T, y=j*T, h=T*.2;
    if(c==='#'||c==='x'||c==='b'){
      const base=c==='#'?theme.mur:c==='x'?clair(theme.mur,.28):theme.brique;
      cx.fillStyle=clair(base,-.32); rr(cx,x+T*.03,y+h*.4,T*.94,T*.94-h*.4,T*.16); cx.fill();
      cx.fillStyle=base; rr(cx,x+T*.03,y+T*.02,T*.94,T-h-T*.04,T*.16); cx.fill();
      cx.fillStyle=clair(base,.28); rr(cx,x+T*.12,y+T*.09,T*.76,T*.13,T*.06); cx.fill();
      cx.strokeStyle=clair(base,-.28); cx.lineWidth=T*.045;
      if(c==='b'){ cx.beginPath(); cx.moveTo(x+T*.06,y+T*.42); cx.lineTo(x+T*.94,y+T*.42); cx.moveTo(x+T*.5,y+T*.24); cx.lineTo(x+T*.5,y+T*.42); cx.moveTo(x+T*.27,y+T*.42); cx.lineTo(x+T*.27,y+T*.68); cx.moveTo(x+T*.73,y+T*.42); cx.lineTo(x+T*.73,y+T*.68); cx.stroke(); }
      else if(c==='x'){ cx.beginPath(); cx.moveTo(x+T*.22,y+T*.2); cx.lineTo(x+T*.46,y+T*.44); cx.lineTo(x+T*.36,y+T*.6); cx.moveTo(x+T*.46,y+T*.44); cx.lineTo(x+T*.78,y+T*.55); cx.stroke(); }
      else { cx.beginPath(); cx.rect(x+T*.28,y+T*.28,T*.44,T*.32); cx.stroke(); }
    } else if(c==='t'){
      cx.fillStyle='#7E1E1B'; cx.beginPath(); cx.arc(x+T*.5,y+T*.56,T*.4,0,7); cx.fill();
      cx.fillStyle='#D5423B'; cx.beginPath(); cx.arc(x+T*.5,y+T*.45,T*.39,0,7); cx.fill();
      cx.strokeStyle='#FFD166'; cx.lineWidth=T*.07; cx.beginPath(); cx.arc(x+T*.5,y+T*.45,T*.26,0,7); cx.stroke();
      cx.fillStyle='#FFD166'; cx.font='700 '+T*.42+'px Fredoka, sans-serif'; cx.textAlign='center'; cx.textBaseline='middle'; ecrireDroit(x+T*.5,y+T*.45,'!');
    } else if(c==='?'){
      const b=Math.sin(temps*3+i+j)*.04;
      cx.fillStyle='#9A6B14'; rr(cx,x+T*.08,y+T*.16,T*.84,T*.8,T*.14); cx.fill();
      cx.fillStyle='#F2B827'; rr(cx,x+T*.08,y+T*(.05+b),T*.84,T*.76,T*.14); cx.fill();
      cx.fillStyle='#FFF4CC'; cx.font='700 '+T*.56+'px Fredoka, sans-serif'; cx.textAlign='center'; cx.textBaseline='middle'; ecrireDroit(x+T*.5,y+T*(.43+b),'?');
    }
  }

  function trace(t,dt){
    // empreintes des chenilles sur le sol, même pour les chars invisibles
    const d=dernieres.get(t.id);
    if(!d){ dernieres.set(t.id,{x:t.x,y:t.y}); return; }
    const dist=Math.hypot(t.x-d.x,t.y-d.y);
    if(dist<.2) return;
    d.x=t.x; d.y=t.y;
    tx.save(); tx.translate(t.x*T,t.y*T); tx.rotate(t.corps);
    tx.fillStyle=theme.nuit?'rgba(0,0,0,.34)':'rgba(70,35,10,.17)';
    tx.fillRect(-T*.06,-t.r*T*.95,T*.12,t.r*T*.36); tx.fillRect(-T*.06,t.r*T*.59,T*.12,t.r*T*.36);
    tx.restore();
  }
  function char(t,g,dt){
    const moi=t===g.joueur;
    let a=1;
    if(t.T.invisible){ a=g.temps<g.diff.grace+.8?1:Math.max(0,Math.min(1,t.vu*1.6)); }
    if(a<=.02) return;
    const r=t.r*T*1.13, roule=(chenilles.get(t.id)||0)+Math.hypot(t.vx,t.vy)*dt*T*1.2; chenilles.set(t.id,roule%(r*.42));
    const coul=t.T.couleur, fonce=clair(coul,-.45), trait='rgba(22,14,30,.85)';
    cx.save(); cx.globalAlpha=a;
    cx.fillStyle='rgba(0,0,0,.26)'; cx.beginPath(); cx.ellipse(t.x*T+T*.1,t.y*T+T*.16,r*1.18,r*1.02,0,0,7); cx.fill();
    cx.translate(t.x*T,t.y*T); cx.rotate(t.corps);
    // liseré sombre autour de la silhouette : on voit le char sur tous les sols
    cx.strokeStyle=trait; cx.lineWidth=Math.max(2,T*.13); cx.lineJoin='round';
    rr(cx,-r*1.16,-r*1.05,r*2.32,r*2.1,r*.26); cx.stroke();
    // chenilles
    for(const s of [-1,1]){
      const y=s*r*.78;
      cx.fillStyle='#2A2733'; rr(cx,-r*1.16,y-r*.27,r*2.32,r*.54,r*.18); cx.fill();
      cx.fillStyle='#56505F';
      for(let x=-r*1.05+roule;x<r*1.05;x+=r*.42) cx.fillRect(x,y-r*.24,r*.16,r*.48);
    }
    // caisse
    cx.fillStyle=fonce; rr(cx,-r*.98,-r*.66,r*1.96,r*1.32,r*.28); cx.fill();
    cx.fillStyle=coul; rr(cx,-r*.94,-r*.62,r*1.8,r*1.16,r*.26); cx.fill();
    cx.fillStyle=clair(coul,.35); rr(cx,-r*.8,-r*.52,r*1.3,r*.2,r*.1); cx.fill();
    cx.rotate(t.tour-t.corps);
    // canon
    const recul=Math.max(0,t.recharge-(t.T.recharge*.7))*T*.5;
    const long=t.l==='F'?r*1.7:r*1.55;
    cx.strokeStyle=trait; cx.lineWidth=Math.max(1.5,T*.09); rr(cx,-recul,-r*.2,long,r*.4,r*.12); cx.stroke();
    cx.fillStyle=fonce; rr(cx,-recul,-r*.2,long,r*.4,r*.12); cx.fill();
    cx.fillStyle=clair(coul,.12); rr(cx,-recul,-r*.14,long-r*.08,r*.2,r*.08); cx.fill();
    cx.fillStyle=fonce; rr(cx,long-recul-r*.24,-r*.25,r*.28,r*.5,r*.08); cx.fill();
    // tourelle
    cx.strokeStyle=trait; cx.beginPath(); cx.arc(0,0,r*.6,0,7); cx.stroke();
    cx.fillStyle=fonce; cx.beginPath(); cx.arc(0,0,r*.6,0,7); cx.fill();
    cx.fillStyle=coul; cx.beginPath(); cx.arc(-r*.03,-r*.03,r*.52,0,7); cx.fill();
    cx.fillStyle=clair(coul,.5); cx.beginPath(); cx.arc(-r*.18,-r*.18,r*.17,0,7); cx.fill();
    if(moi){ cx.fillStyle='#fff'; cx.beginPath(); for(let k=0;k<10;k++){ const an=k*Math.PI/5-Math.PI/2, ra=k%2?r*.1:r*.23; cx[k?'lineTo':'moveTo'](Math.cos(an)*ra+r*.06,Math.sin(an)*ra+r*.04);} cx.fill(); }
    if(t.l==='K'){ cx.fillStyle='#FFD166'; cx.beginPath(); cx.moveTo(-r*.3,r*.2); cx.lineTo(-r*.34,-r*.24); cx.lineTo(-r*.12,-r*.04); cx.lineTo(0,-r*.3); cx.lineTo(r*.12,-r*.04); cx.lineTo(r*.34,-r*.24); cx.lineTo(r*.3,r*.2); cx.fill(); }
    cx.restore();
    if(t.bouclier){ cx.save(); cx.strokeStyle='rgba(120,230,255,'+(.6+.3*Math.sin(temps*6))+')'; cx.lineWidth=T*.08; cx.beginPath(); cx.arc(t.x*T,t.y*T,r*1.5,0,7); cx.stroke(); cx.restore(); }
    if(t.l==='K'&&t.pv<t.T.pv){ for(let k=0;k<t.T.pv;k++){ cx.fillStyle=k<t.pv?'#FF5A5A':'rgba(0,0,0,.35)'; cx.beginPath(); cx.arc(t.x*T+(k-(t.T.pv-1)/2)*T*.26,t.y*T-r*1.55,T*.09,0,7); cx.fill(); } }
  }

  function eclats(x,y,n,coul,v,taille,vie){
    for(let k=0;k<n;k++){ const a=Math.random()*7, s=v*(.35+Math.random()); parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,vie:vie*(.6+Math.random()*.8),s:taille*(.5+Math.random()),c:coul,rot:Math.random()*3,carre:true}); }
  }
  function fumee(x,y,n,taille){ for(let k=0;k<n;k++){ parts.push({x:x+(Math.random()-.5)*.6,y:y+(Math.random()-.5)*.6,vx:(Math.random()-.5)*.6,vy:-.2-Math.random()*.6,t:0,vie:.6+Math.random()*.9,s:taille*(.6+Math.random()),c:'rgba(70,60,70,.55)',fume:true}); } }
  function evenements(g){
    for(const e of g.evts){
      if(e.type==='tir'){ flashs.push({x:e.x,y:e.y,t:0,vie:.09,r:.42}); fumee(e.x,e.y,2,.16); }
      else if(e.type==='rebond'){ eclats(e.x,e.y,6,'#FFF6D8',3,.07,.25); }
      else if(e.type==='eclat'){ eclats(e.x,e.y,8,'#FFD98A',3.5,.08,.3); }
      else if(e.type==='choc'){ eclats(e.x,e.y,12,'#BFF2FF',4,.09,.35); anneaux.push({x:e.x,y:e.y,t:0,vie:.25,r:.8,c:'#BFF2FF'}); }
      else if(e.type==='brique'){ eclats(e.x,e.y,14,e.dure?theme.mur:e.bonus?'#F2B827':theme.brique,4,.17,.6); fumee(e.x,e.y,3,.3); secousse=Math.max(secousse,.12); }
      else if(e.type==='boom'){ anneaux.push({x:e.x,y:e.y,t:0,vie:.45,r:e.rayon*1.25,c:'#FFE3A0'}); flashs.push({x:e.x,y:e.y,t:0,vie:.22,r:e.rayon*1.1}); eclats(e.x,e.y,34,'#FF9A3C',7,.16,.6); fumee(e.x,e.y,14,.5); brulure(e.x,e.y,e.rayon*.8); secousse=Math.max(secousse,.45); }
      else if(e.type==='mort'){ flashs.push({x:e.x,y:e.y,t:0,vie:.25,r:1.5}); eclats(e.x,e.y,30,e.couleur,6,.2,.9); eclats(e.x,e.y,18,'#FFB23F',5,.14,.5); fumee(e.x,e.y,16,.45); anneaux.push({x:e.x,y:e.y,t:0,vie:.4,r:1.6,c:'#fff'}); brulure(e.x,e.y,.7); croix(e.x,e.y,e.couleur); secousse=Math.max(secousse,.4); }
      else if(e.type==='bouclier'||e.type==='touche'){ anneaux.push({x:e.x,y:e.y,t:0,vie:.35,r:1.2,c:'#8FE8FF'}); eclats(e.x,e.y,14,'#fff',5,.1,.35); secousse=Math.max(secousse,.2); }
      else if(e.type==='mine'){ anneaux.push({x:e.x,y:e.y,t:0,vie:.25,r:.6,c:'#FFD166'}); }
      else if(e.type==='alerte'){ anneaux.push({x:e.x,y:e.y,t:0,vie:.35,r:1,c:'#FF5A3D'}); }
      else if(e.type==='bonus'){ anneaux.push({x:e.x,y:e.y,t:0,vie:.6,r:1.4,c:'#FFD166'}); parts.push({x:e.x,y:e.y-.4,vx:0,vy:-.8,t:0,vie:1.3,texte:e.b,s:.6,c:'#fff'}); }
    }
  }
  function brulure(x,y,r){ const g=tx.createRadialGradient(x*T,y*T,0,x*T,y*T,r*T); g.addColorStop(0,'rgba(20,8,4,.55)'); g.addColorStop(1,'rgba(20,8,4,0)'); tx.fillStyle=g; tx.beginPath(); tx.arc(x*T,y*T,r*T,0,7); tx.fill(); }
  function croix(x,y,c){ tx.save(); tx.translate(x*T,y*T); tx.rotate(.78); tx.fillStyle=clair(c,-.35); tx.globalAlpha=.75; tx.fillRect(-T*.34,-T*.07,T*.68,T*.14); tx.fillRect(-T*.07,-T*.34,T*.14,T*.68); tx.restore(); }

  function visee(g){
    const j=g.joueur; if(!j.vivant) return;
    const r=M.tracer(g,j,j.tour,1,{points:true,max:30,pas:.08}), pts=r.points;
    if(!pts) return;
    const s=Math.cos(j.tour), c=Math.sin(j.tour); let avant=[j.x+s*(j.r+.2),j.y+c*(j.r+.2)], reste=(temps*1.2)%.42;
    const total=[avant,...pts.slice(1)];
    cx.fillStyle=theme.nuit?'rgba(255,255,255,.8)':'rgba(255,255,255,.92)';
    let fait=0;
    for(let k=1;k<total.length&&fait<14;k++){
      const [x0,y0]=total[k-1],[x1,y1]=total[k]; const l=Math.hypot(x1-x0,y1-y0); if(!l) continue;
      let d=reste;
      while(d<l&&fait<14){ const u=d/l; cx.globalAlpha=Math.max(.15,1-fait/14); cx.beginPath(); cx.arc((x0+(x1-x0)*u)*T,(y0+(y1-y0)*u)*T,T*.065,0,7); cx.fill(); d+=.42; fait+=.42; }
      reste=d-l;
    }
    cx.globalAlpha=1;
  }

  function obus(g,dt){
    const vivants=new Set(g.obus);
    for(const o of g.obus){
      let tr=trainees.get(o); if(!tr){ tr=[]; trainees.set(o,tr); }
      if(dt>0){ tr.push([o.x,o.y]); if(tr.length>(o.fusee?22:16)) tr.shift(); }
      const teinte=o.qui===g.joueur?'120,230,255':o.fusee?'255,120,80':'255,214,120';
      for(let k=1;k<tr.length;k++){ cx.strokeStyle='rgba('+teinte+','+(k/tr.length*.65)+')'; cx.lineWidth=T*.2*(k/tr.length); cx.lineCap='round'; cx.beginPath(); cx.moveTo(tr[k-1][0]*T,tr[k-1][1]*T); cx.lineTo(tr[k][0]*T,tr[k][1]*T); cx.stroke(); }
      const gl=cx.createRadialGradient(o.x*T,o.y*T,0,o.x*T,o.y*T,T*.42); gl.addColorStop(0,'rgba('+teinte+',.9)'); gl.addColorStop(1,'rgba('+teinte+',0)');
      cx.fillStyle=gl; cx.beginPath(); cx.arc(o.x*T,o.y*T,T*.42,0,7); cx.fill();
      cx.fillStyle='#fff'; cx.beginPath(); cx.arc(o.x*T,o.y*T,T*.12,0,7); cx.fill();
      if(dt>0&&o.fusee&&Math.random()<.7) parts.push({x:o.x-o.dx*.2,y:o.y-o.dy*.2,vx:-o.dx+(Math.random()-.5),vy:-o.dy+(Math.random()-.5),t:0,vie:.25,s:.1,c:'#FF7A45',carre:true,rot:0});
    }
    for(const k of trainees.keys()) if(!vivants.has(k)) trainees.delete(k);
  }
  function mines(g){
    for(const m of g.mines){
      if(m.tonneau) continue;
      if(m.sol){ mineSol(m); continue; }
      const vite=m.alerte?18:4, allume=Math.sin(temps*vite)>0;
      cx.fillStyle='rgba(0,0,0,.25)'; cx.beginPath(); cx.arc(m.x*T+T*.05,m.y*T+T*.08,T*.3,0,7); cx.fill();
      cx.fillStyle='#2B2730'; cx.beginPath(); cx.arc(m.x*T,m.y*T,T*.3,0,7); cx.fill();
      cx.fillStyle=m.alerte&&allume?'#FF5A3D':'#F6C945'; cx.beginPath(); cx.arc(m.x*T,m.y*T,T*.21,0,7); cx.fill();
      cx.fillStyle=allume?'#FF2A2A':'#7A1010'; cx.beginPath(); cx.arc(m.x*T,m.y*T,T*.08,0,7); cx.fill();
    }
  }
  // mine du terrain : verte, à picots, petit feu rouge ; déclenchée, elle clignote et montre la zone de souffle
  function mineSol(m){
    const x=m.x*T, y=m.y*T, arme=m.alerte, feu=arme?Math.sin(temps*26)>0:Math.sin(temps*2.4+m.x*3+m.y*5)>.55;
    const rond=(r,c,dx,dy)=>{ cx.fillStyle=c; cx.beginPath(); cx.arc(x+(dx||0),y+(dy||0),r,0,7); cx.fill(); };
    if(arme){ cx.strokeStyle='rgba(255,80,50,'+(.45+.3*Math.sin(temps*26))+')'; cx.lineWidth=T*.08; cx.setLineDash([T*.24,T*.18]); cx.beginPath(); cx.arc(x,y,T*1.5,0,7); cx.stroke(); cx.setLineDash([]); }
    rond(T*.38,'rgba(0,0,0,.3)',T*.05,T*.08);
    cx.strokeStyle='#262C1B'; cx.lineWidth=T*.11; cx.lineCap='round'; cx.beginPath();
    for(let k=0;k<6;k++){ const a=k*Math.PI/3+.3; cx.moveTo(x+Math.cos(a)*T*.22,y+Math.sin(a)*T*.22); cx.lineTo(x+Math.cos(a)*T*.38,y+Math.sin(a)*T*.38); }
    cx.stroke();
    rond(T*.31,'#3E4A29'); rond(T*.22,'#66763F',-T*.02,-T*.02);
    rond(T*.1,feu?'#FF3B2F':'#7A1A12');
    if(feu) rond(T*.04,'#FFD9D4',-T*.02,-T*.02);
  }
  function effets(dt){
    for(const a of anneaux){ a.t+=dt; const u=a.t/a.vie; if(u>=1) continue; cx.strokeStyle=a.c; cx.globalAlpha=1-u; cx.lineWidth=T*.16*(1-u)+1; cx.beginPath(); cx.arc(a.x*T,a.y*T,a.r*T*(.25+.75*Math.sqrt(u)),0,7); cx.stroke(); }
    for(const f of flashs){ f.t+=dt; const u=f.t/f.vie; if(u>=1) continue; const g=cx.createRadialGradient(f.x*T,f.y*T,0,f.x*T,f.y*T,f.r*T); g.addColorStop(0,'rgba(255,255,235,'+(1-u)+')'); g.addColorStop(.45,'rgba(255,180,60,'+(.75*(1-u))+')'); g.addColorStop(1,'rgba(255,120,30,0)'); cx.globalAlpha=1; cx.fillStyle=g; cx.beginPath(); cx.arc(f.x*T,f.y*T,f.r*T,0,7); cx.fill(); }
    for(const p of parts){
      p.t+=dt; const u=p.t/p.vie; if(u>=1) continue;
      p.x+=p.vx*dt; p.y+=p.vy*dt;
      cx.globalAlpha=u<.7?1:(1-u)/.3;
      if(p.texte){ cx.fillStyle=p.c; cx.strokeStyle='rgba(0,0,0,.55)'; cx.lineWidth=T*.14; cx.font='700 '+T*p.s+'px Fredoka, sans-serif'; cx.textAlign='center'; const s={bouclier:'BOUCLIER',rapide:'TIR RAPIDE',turbo:'TURBO'}[p.texte]; const t2=(RicochetVue.noms&&RicochetVue.noms[p.texte])||s; ecrireDroit(p.x*T,p.y*T,t2,true); }
      else if(p.fume){ cx.globalAlpha=(1-u)*.8; cx.fillStyle=p.c; cx.beginPath(); cx.arc(p.x*T,p.y*T,p.s*T*(.6+u),0,7); cx.fill(); }
      else if(p.confetti){ p.x+=Math.sin(temps*5+p.rot*7)*dt*1.4; cx.save(); cx.translate(p.x*T,p.y*T); cx.rotate(p.rot+p.t*6); cx.scale(1,Math.abs(Math.sin(p.t*9+p.rot))+.2); cx.fillStyle=p.c; cx.fillRect(-p.s*T/2,-p.s*T/2,p.s*T,p.s*T*1.4); cx.restore(); }
      else { p.vx*=1-3.5*dt; p.vy*=1-3.5*dt; cx.save(); cx.translate(p.x*T,p.y*T); cx.rotate(p.rot+p.t*9); cx.fillStyle=p.c; cx.fillRect(-p.s*T/2,-p.s*T/2,p.s*T,p.s*T); cx.restore(); }
    }
    cx.globalAlpha=1;
    anneaux=anneaux.filter(a=>a.t<a.vie); flashs=flashs.filter(f=>f.t<f.vie); parts=parts.filter(p=>p.t<p.vie);
  }
  function confettis(){ const c=['#56B4F5','#FF6B6B','#FFD166','#4FD6C4','#F58BD0','#A78BFA']; for(let k=0;k<160;k++) parts.push({x:Math.random()*W,y:-1-Math.random()*4,vx:(Math.random()-.5)*2,vy:5+Math.random()*5,t:0,vie:3.4,s:.14+Math.random()*.14,c:c[k%6],carre:true,rot:Math.random()*3,confetti:true}); }

  function dessiner(g,dt,o){
    o=o||{}; temps+=dt;
    W=g.W; H=g.H;
    cx.setTransform(1,0,0,1,0,0);
    cx.fillStyle=theme.bord; cx.fillRect(0,0,canvas.width,canvas.height);
    cx.fillStyle=clair(theme.bord,.22); rr(cx,T*.08,T*.08,canvas.width-T*.16,canvas.height-T*.16,T*.3); cx.fill();
    cx.fillStyle=theme.bord; rr(cx,T*.22,T*.22,canvas.width-T*.44,canvas.height-T*.44,T*.22); cx.fill();
    let sx=0,sy=0; if(secousse>0&&dt>0){ sx=(Math.random()-.5)*secousse*T*.5; sy=(Math.random()-.5)*secousse*T*.5; secousse=Math.max(0,secousse-dt*1.6); }
    if(debout){ cx.translate(0,canvas.height); cx.rotate(-Math.PI/2); }
    cx.translate(BORD*T+sx,BORD*T+sy);
    cx.drawImage(sol,0,0);
    for(const t of g.chars) if(t.vivant) trace(t,dt);
    cx.drawImage(traces,0,0);
    // ombres puis blocs, rangée par rangée
    cx.fillStyle='rgba(0,0,0,.2)';
    for(let j=0;j<H;j++) for(let i=0;i<W;i++) if(g.cases[j*W+i]!=='.'){ rr(cx,i*T+T*.14,j*T+T*.2,T*.94,T*.9,T*.18); cx.fill(); }
    mines(g);
    for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const c=g.cases[j*W+i]; if(c!=='.') bloc(i,j,c); }
    if(o.visee) visee(g);
    for(const t of g.chars) if(t.vivant) char(t,g,dt);
    obus(g,dt);
    effets(dt);
    if(o.viseur){ const v=o.viseur; cx.strokeStyle='#fff'; cx.lineWidth=Math.max(2,T*.07); cx.beginPath(); cx.arc(v.x*T,v.y*T,T*.26,0,7); cx.stroke(); cx.beginPath(); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ cx.moveTo((v.x+a*.18)*T,(v.y+b*.18)*T); cx.lineTo((v.x+a*.42)*T,(v.y+b*.42)*T); } cx.stroke(); }
    cx.setTransform(1,0,0,1,0,0);
  }
  function versArene(clientX,clientY){
    const r=canvas.getBoundingClientRect(), u=(clientX-r.left)/r.width, v=(clientY-r.top)/r.height;
    if(debout) return {x:(1-v)*(W+2*BORD)-BORD, y:u*(H+2*BORD)-BORD};
    return {x:u*(W+2*BORD)-BORD, y:v*(H+2*BORD)-BORD};
  }
  // un vecteur de l'écran (manche) vers l'arène
  const versVecteur=(dx,dy)=>debout?[-dy,dx]:[dx,dy];
  return {taille,preparer,dessiner,evenements,confettis,versArene,versVecteur,get debout(){ return debout; },get theme(){ return theme; }};
}
RicochetVue.THEMES=THEMES;
RicochetVue.ratio=(22+2*BORD)/(16+2*BORD);
root.RicochetVue=RicochetVue;
})(this);
