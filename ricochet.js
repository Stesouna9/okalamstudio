// Page RICOCHET : l'ouverture, les boucles, les trois mots, la bande-annonce, les images, le mini-jeu en vitrine
(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const doux=matchMedia('(prefers-reduced-motion: reduce)').matches;
const debout=matchMedia('(max-aspect-ratio: 4/5)').matches;

/* boucles vidéo : la version verticale sur téléphone, chargées et jouées seulement à l'écran */
const videos=$$('video.rc-video');
for(const v of videos){ const base=v.dataset.src+(debout?'_m':''); v.poster=base+'.jpg'; v.dataset.mp4=base+'.mp4'+(v.dataset.src.endsWith('hero')?'?v=0102':''); v.muted=true; v.defaultMuted=true; }
const charger=v=>{ if(!v.src){ v.src=v.dataset.mp4; } };
const vo=new IntersectionObserver(es=>es.forEach(e=>{
  const v=e.target;
  if(e.isIntersecting){ charger(v); if(!doux) v.play().catch(()=>{}); }
  else if(!v.paused) v.pause();
}),{rootMargin:'60% 0px'});
videos.forEach(v=>vo.observe(v));

/* les lettres du titre et l'arrivée de l'entête */
const hero=$('.rc-hero'), titre=$('.rc-titre');
const lancerTitre=()=>{ titre.classList.add('go'); hero.classList.add('go'); setTimeout(()=>{ titre.classList.add('pose'); hero.classList.add('pose'); },2600); };

/* ── l'ouverture : un obus traverse l'écran, ricoche trois fois et explose sur le titre ── */
(function ouverture(){
  const boite=$('#rc-intro');
  let vu=false; try{ vu=sessionStorage.getItem('rc_intro')==='1'; }catch(e){}
  if(doux||vu||!boite||location.hash){ lancerTitre(); return; }
  try{ sessionStorage.setItem('rc_intro','1'); }catch(e){}
  boite.classList.add('on');
  const cv=boite.querySelector('canvas'), cx=cv.getContext('2d');
  const dpr=Math.min(2,devicePixelRatio||1), W=cv.width=innerWidth*dpr, H=cv.height=innerHeight*dpr;
  // trajet : entre par la gauche, rebondit en haut, en bas, à droite, puis file au centre
  const pts=[[-.05,.62],[.22,0],[.55,1],[1,.3],[.5,.56]].map(p=>[p[0]*W,p[1]*H]);
  const longueurs=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));
  const total=longueurs.reduce((a,b)=>a+b,0);
  const pos=d=>{ let i=0; while(i<longueurs.length-1&&d>longueurs[i]){ d-=longueurs[i]; i++; } const u=Math.min(1,d/longueurs[i]); return [pts[i][0]+(pts[i+1][0]-pts[i][0])*u,pts[i][1]+(pts[i+1][1]-pts[i][1])*u,i]; };
  const eclats=[]; let t0=null, dernier=0, fini=false, boum=0;
  const R=Math.max(6,W*.006);
  function sortir(){ if(fini) return; fini=true; boite.classList.add('fin'); lancerTitre(); setTimeout(()=>boite.classList.remove('on','fin'),480); ['pointerdown','keydown','wheel','touchmove'].forEach(n=>removeEventListener(n,sortir)); }
  ['pointerdown','keydown','wheel','touchmove'].forEach(n=>addEventListener(n,sortir,{passive:true}));
  function image(ms){
    if(!t0) t0=ms; const t=(ms-t0)/1000;
    const u=Math.min(1,t/1.25), d=total*(u*u*.35+u*.65);
    cx.fillStyle='rgba(8,6,26,.22)'; cx.fillRect(0,0,W,H);
    if(u<1){
      const [x,y,seg]=pos(d);
      if(seg>dernier){ dernier=seg; const q=pts[seg]; for(let k=0;k<26;k++){ const a=Math.random()*7, v=(.2+Math.random())*W*.012; eclats.push({x:q[0],y:q[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v,v:1,c:['#7FE8FF','#FFD166','#fff'][k%3]}); } }
      for(let k=0;k<14;k++){ const [a,b]=pos(Math.max(0,d-k*R*1.6)); cx.fillStyle='rgba(127,232,255,'+(.5-k*.035)+')'; cx.beginPath(); cx.arc(a,b,R*(1-k/18),0,7); cx.fill(); }
      cx.shadowColor='#7FE8FF'; cx.shadowBlur=R*5; cx.fillStyle='#fff'; cx.beginPath(); cx.arc(x,y,R,0,7); cx.fill(); cx.shadowBlur=0;
    } else if(!boum){ boum=t; const [x,y]=pts[pts.length-1]; for(let k=0;k<140;k++){ const a=Math.random()*7, v=(.3+Math.random()*1.4)*W*.018; eclats.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,v:1,c:['#FF8A3D','#FFD166','#fff','#56B4F5','#F58BD0','#4FD6C4'][k%6]}); } }
    for(const e of eclats){ e.x+=e.vx; e.y+=e.vy; e.vx*=.94; e.vy*=.94; e.v-=.022; if(e.v>0){ cx.globalAlpha=e.v; cx.fillStyle=e.c; const s=R*(.35+e.v*.7); cx.fillRect(e.x-s/2,e.y-s/2,s,s); } }
    cx.globalAlpha=1;
    if(boum){ const k=t-boum, [x,y]=pts[pts.length-1]; const g=cx.createRadialGradient(x,y,0,x,y,W*(.08+k*1.4)); g.addColorStop(0,'rgba(255,255,255,'+Math.max(0,.95-k*2.2)+')'); g.addColorStop(.4,'rgba(255,170,80,'+Math.max(0,.6-k*1.6)+')'); g.addColorStop(1,'rgba(255,138,61,0)'); cx.fillStyle=g; cx.fillRect(0,0,W,H); if(k>.3) return sortir(); }
    if(!fini) requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
  setTimeout(sortir,3200);   // jamais bloqué, même si l'animation est ralentie
})();

/* ── les trois mots ── */
const mots=$$('.rc-mot');
function decouper(){ for(const m of mots){ const txt=m.textContent; m.textContent=''; m.setAttribute('aria-label',txt); [...txt].forEach((c,k)=>{ const s=document.createElement('span'); s.textContent=c; s.style.setProperty('--k',k); s.setAttribute('aria-hidden','true'); m.appendChild(s); }); } }
decouper();
const mo=new IntersectionObserver(es=>es.forEach(e=>{ e.target.querySelector('.rc-mot').classList.toggle('vu',e.isIntersecting); }),{threshold:.55});
$$('.rc-acte').forEach(a=>mo.observe(a));

/* ── au défilement : zoom des actes, rangées d'images ── */
const actes=$$('.rc-acte'), section=$('.rc-images'), rangees=$$('.rc-rangee');
let prevu=false;
function defiler(){
  prevu=false;
  const h=innerHeight;
  actes.forEach(a=>{
    const r=a.getBoundingClientRect(); if(r.bottom<0||r.top>h) return;
    const p=Math.max(0,Math.min(1,1-r.top/h));      // 0 : arrive par le bas, 1 : en place
    a.style.setProperty('--zoom',(1.3-.22*p).toFixed(3));
    a.querySelector('.rc-mot').style.setProperty('--monte',((1-p)*h*.28).toFixed(1)+'px');
  });
  if(section&&!doux){
    const r=section.getBoundingClientRect();
    if(r.bottom>0&&r.top<h){
      const p=(h-r.top)/(h+r.height);
      rangees.forEach((g,i)=>{ const reste=Math.max(0,g.scrollWidth-innerWidth); const q=i%2?1-p:p; g.style.transform='translate3d('+(-reste*Math.max(0,Math.min(1,q))).toFixed(1)+'px,0,0)'; });
    }
  }
}
const prevoir=()=>{ if(!prevu){ prevu=true; requestAnimationFrame(defiler); } };
// au clavier : l'image qui reçoit le focus vient à l'écran
if(section) section.addEventListener('focusin',e=>{ const b=e.target.closest('.rc-img'); if(!b||doux) return; const g=b.parentElement, r=b.getBoundingClientRect(); if(r.left>=0&&r.right<=innerWidth) return;
  const x=(new DOMMatrixReadOnly(getComputedStyle(g).transform)).m41-(r.left-(innerWidth-r.width)/2); g.style.transform='translate3d('+Math.min(0,Math.max(innerWidth-g.scrollWidth,x)).toFixed(1)+'px,0,0)'; });
addEventListener('scroll',prevoir,{passive:true}); addEventListener('resize',prevoir); prevoir();

/* ── la bande-annonce : YouTube, chargé seulement au clic (rien n'est envoyé à Google avant) ── */
const FILMS={fr:'x7_OUl5BNJc',en:'hJEDT9jf4LU'};
let langue='fr';
const vf=()=>langue==='fr'?'fr':'en';
const salle=$('#bande-annonce'), affiche=salle.querySelector('.rc-affiche');
function projeter(){
  let f=salle.querySelector('iframe');
  if(!f){
    f=document.createElement('iframe');
    f.className='rc-film'; f.title='SUPER RICOCHET'; f.dataset.vo=vf();
    f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen=true;
    f.referrerPolicy='strict-origin-when-cross-origin';
    f.src='https://www.youtube-nocookie.com/embed/'+FILMS[vf()]+'?autoplay=1&rel=0&playsinline=1&hl='+langue;
    affiche.hidden=true; salle.append(f);
  }
  f.focus({preventScroll:true});
}
affiche.addEventListener('click',projeter);
$$('.rc-btns [data-film]').forEach(b=>b.addEventListener('click',()=>{
  projeter(); salle.scrollIntoView({behavior:doux?'auto':'smooth',block:'center'});
}));
const zoom=$('#rc-zoom');
$$('.rc-img').forEach(b=>b.addEventListener('click',()=>{ zoom.querySelector('img').src='ricochet-media/'+b.dataset.n+'.webp'; zoom.showModal(); }));
zoom.querySelector('.rc-fermer').addEventListener('click',()=>zoom.close());
zoom.addEventListener('click',e=>{ if(e.target===zoom) zoom.close(); });
zoom.addEventListener('close',()=>{ videos.forEach(v=>{ vo.unobserve(v); vo.observe(v); }); });

/* ── le mini-jeu en vitrine : le robot joue tout seul ── */
(function vitrine(){
  const toile=$('#rc-demo'); if(!toile||!window.RicochetMoteur) return;
  const M=window.RicochetMoteur, N=window.RicochetMissions, vue=window.RicochetVue(toile);
  const liste=[9,27,18,13,62,44,70,6,38,57]; let i=0, g=null, robot=null, visible=false, avant=0, acc=0, apres=0, boucle=0;
  function nouvelle(){ const n=liste[i++%liste.length]; g=M.creer(N.mission(n),{graine:i*911+7}); robot=window.RicochetRobot({obus:2}); vue.preparer(g,n); g.temps=1.2; apres=0; }
  function taille(){ const l=toile.parentElement.clientWidth-2*parseFloat(getComputedStyle(toile.parentElement).paddingLeft); vue.taille(Math.max(260,l)); toile.style.width='100%'; toile.style.height='auto'; if(g) vue.dessiner(g,0,{}); }
  function image(ms){
    const dt=Math.min(.1,(ms-(avant||ms))/1000); avant=ms; acc+=dt; let k=0;
    while(acc>=1/60&&k++<6){ acc-=1/60; M.pas(g,robot(g,1/60),1/60); vue.evenements(g); }
    if(k>=6) acc=0;
    vue.dessiner(g,dt,{});
    if(g.fini){ if(!apres&&g.fini==='gagne') vue.confettis(); apres+=dt; if(apres>2.4) nouvelle(); }
    boucle=visible?requestAnimationFrame(image):0;
  }
  nouvelle(); taille(); addEventListener('resize',taille);
  new IntersectionObserver(es=>{ visible=es[0].isIntersecting; if(visible&&!boucle&&!doux){ avant=0; boucle=requestAnimationFrame(image); } },{threshold:.05}).observe(toile);
  // la borne suit la souris
  const borne=$('.rc-borne'), ecran=$('.rc-ecran');
  borne.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse'||doux) return; const r=borne.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; ecran.style.setProperty('--ry',(x*14).toFixed(2)+'deg'); ecran.style.setProperty('--rx',(-y*10).toFixed(2)+'deg'); });
  borne.addEventListener('pointerleave',()=>{ ecran.style.removeProperty('--rx'); ecran.style.removeProperty('--ry'); });
})();

/* ── un clic dans le vide tire un obus qui ricoche sur les bords de l'écran ── */
(function tirs(){
  const cv=$('#rc-tirs'), cx=cv.getContext('2d'); if(doux) return;
  let W=0,H=0,dpr=1, obus=[], etincelles=[], boucle=0;
  const taille=()=>{ dpr=Math.min(2,devicePixelRatio||1); W=cv.width=innerWidth*dpr; H=cv.height=innerHeight*dpr; };
  taille(); addEventListener('resize',taille);
  const gerbe=(x,y,n,c)=>{ for(let k=0;k<n;k++){ const a=Math.random()*7, v=(1+Math.random()*5)*dpr; etincelles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,v:1,c}); } };
  function image(){
    cx.clearRect(0,0,W,H);
    for(const o of obus){
      for(let k=0;k<2;k++){ o.x+=o.vx; o.y+=o.vy; let choc=false; if(o.x<6||o.x>W-6){ o.vx=-o.vx; choc=true; } if(o.y<6||o.y>H-6){ o.vy=-o.vy; choc=true; } if(choc){ o.b++; gerbe(o.x,o.y,12,'#FFF3C4'); } }
      o.q.push([o.x,o.y]); if(o.q.length>16) o.q.shift();
      for(let k=1;k<o.q.length;k++){ cx.strokeStyle='rgba(127,232,255,'+(k/o.q.length*.7)+')'; cx.lineWidth=9*dpr*(k/o.q.length); cx.lineCap='round'; cx.beginPath(); cx.moveTo(o.q[k-1][0],o.q[k-1][1]); cx.lineTo(o.q[k][0],o.q[k][1]); cx.stroke(); }
      cx.fillStyle='#fff'; cx.beginPath(); cx.arc(o.x,o.y,5*dpr,0,7); cx.fill();
    }
    for(const o of obus) if(o.b>3) gerbe(o.x,o.y,22,'#FF8A3D');
    obus=obus.filter(o=>o.b<=3);
    for(const e of etincelles){ e.x+=e.vx; e.y+=e.vy; e.vy+=.12*dpr; e.v-=.035; if(e.v>0){ cx.globalAlpha=e.v; cx.fillStyle=e.c; cx.fillRect(e.x,e.y,3*dpr,3*dpr); } }
    cx.globalAlpha=1; etincelles=etincelles.filter(e=>e.v>0);
    boucle=(obus.length||etincelles.length)?requestAnimationFrame(image):0;
    if(!boucle) cx.clearRect(0,0,W,H);
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('a,button,dialog,video,input,canvas,nav,footer,.flag-picker-sidebar,.ok-nav-dropdown')) return;
    const x=e.clientX*dpr, y=e.clientY*dpr, a=-Math.PI/2+(Math.random()-.5)*2.4, v=11*dpr;
    obus.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,b:0,q:[]}); if(obus.length>8) obus.shift();
    gerbe(x,y,10,'#7FE8FF'); if(!boucle) boucle=requestAnimationFrame(image);
  });
})();

/* ── la langue : la bande-annonce en français ou en anglais, les trois mots redécoupés ── */
document.addEventListener('okalam:lang',e=>{
  langue=e.detail||'fr';
  const f=salle.querySelector('iframe');
  if(f&&f.dataset.vo!==vf()){ f.remove(); affiche.hidden=false; }
  decouper();
});
})();
