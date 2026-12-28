// Page RICOCHET : films par langue, images par langue, cartes des mondes, mini-démo de ricochet
(function(){
  const tr=k=>{const l=document.documentElement.lang.slice(0,2);return (typeof PAGE_T!=='undefined'&&(PAGE_T[l]||PAGE_T.fr)[k])||''};
  const film=document.getElementById('rc-film'), tabs=[...document.querySelectorAll('.rc-tabs button')];
  let kind='45', lang='fr';
  function setFilm(){
    const v=lang==='fr'?'fr':'en', src='ricochet-media/bande'+kind+'_'+v+'.mp4';
    if(film.getAttribute('src')!==src){ film.pause(); film.poster='ricochet-media/affiche'+kind+'_'+v+'.jpg'; film.src=src; film.load(); }
  }
  tabs.forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.film;tabs.forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b);});setFilm();}));
  function setLang(l){
    lang=l; setFilm();
    const v=l==='fr'?'fr':'en';
    document.querySelectorAll('img[data-shot]').forEach(i=>{i.src='ricochet-media/'+i.dataset.shot+'_'+v+'.jpg'; i.alt=tr(i.dataset.i18nAlt)||i.alt;});
    msg.textContent='';
  }
  document.addEventListener('okalam:lang',e=>setLang(e.detail&&e.detail.lang||e.detail||'fr'));

  const zoom=document.getElementById('rc-zoom');
  document.querySelectorAll('.rc-world').forEach(b=>b.addEventListener('click',()=>{
    zoom.querySelector('img').src='ricochet-media/m'+b.dataset.m+'.webp';
    zoom.querySelector('p').textContent=b.querySelector('[data-i18n]').textContent;
    zoom.showModal();
  }));
  zoom.addEventListener('click',e=>{if(e.target.tagName!=='IMG') zoom.close();});

  // mini-démo : un obus rebondit 4 fois, touche les chars rouges… ou le tien
  const cv=document.getElementById('rc-arena'), cx=cv.getContext('2d'), msg=document.getElementById('rc-msg');
  const W=720,H=520,R=7, me={x:80,y:430,a:-0.7};
  const walls=[[200,150,40,200],[340,90,200,40],[360,330,200,40],[600,170,40,110]];
  let foes, shell=null, bits=[], aim={x:420,y:250}, raf=0, visible=false, dead=0;
  function reset(){ foes=[{x:290,y:60},{x:460,y:230},{x:670,y:450}].map(f=>({...f,ok:true})); shell=null; bits=[]; dead=0; msg.textContent=''; }
  function solid(x,y){ return x<R||x>W-R||y<R||y>H-R||walls.some(w=>x>w[0]-R&&x<w[0]+w[2]+R&&y>w[1]-R&&y<w[1]+w[3]+R); }
  // avance d'un petit pas ; renvoie true s'il y a eu rebond
  function move(s){
    let hit=false;
    if(solid(s.x+s.vx,s.y)){s.vx=-s.vx;hit=true;} s.x+=s.vx;
    if(solid(s.x,s.y+s.vy)){s.vy=-s.vy;hit=true;} s.y+=s.vy;
    return hit;
  }
  function launch(){ const a=me.a; return {x:me.x+Math.cos(a)*34,y:me.y+Math.sin(a)*34,vx:Math.cos(a)*3,vy:Math.sin(a)*3,b:0,t:0,trail:[]}; }
  function boom(x,y,c){ for(let i=0;i<26;i++){const a=i/26*6.283,v=1+(i%5)*.8;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:40,c});} }
  function step(){
    if(shell) for(let i=0;i<3&&shell;i++){
      if(move(shell)) shell.b++;
      shell.t++; shell.trail.push([shell.x,shell.y]); if(shell.trail.length>34) shell.trail.shift();
      const f=foes.find(f=>f.ok&&Math.hypot(f.x-shell.x,f.y-shell.y)<24);
      if(f){ f.ok=false; boom(f.x,f.y,'#ff6b6b'); shell=null; msg.textContent=tr('rc_try_win')+' '+foes.filter(f=>!f.ok).length+' / '+foes.length; }
      else if(shell.t>14&&Math.hypot(me.x-shell.x,me.y-shell.y)<22){ boom(me.x,me.y,'#56b4f5'); shell=null; dead=90; msg.textContent=tr('rc_try_self'); }
      else if(shell.b>4) shell=null;
    }
    if(dead&&!--dead) reset();
    bits.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.l--;}); bits=bits.filter(p=>p.l>0);
  }
  function tank(x,y,a,body,dark){
    cx.save();cx.translate(x,y);
    cx.fillStyle='rgba(0,0,0,.18)';cx.beginPath();cx.ellipse(3,6,24,20,0,0,6.283);cx.fill();
    cx.rotate(a);cx.fillStyle=dark;cx.fillRect(-21,-20,42,9);cx.fillRect(-21,11,42,9);
    cx.fillStyle=body;cx.beginPath();cx.roundRect(-19,-14,38,28,7);cx.fill();
    cx.fillStyle=dark;cx.fillRect(4,-4,30,8);cx.beginPath();cx.arc(0,0,11,0,6.283);cx.fill();
    cx.fillStyle=body;cx.beginPath();cx.arc(0,0,8,0,6.283);cx.fill();
    cx.restore();
  }
  function draw(){
    for(let y=0;y<H;y+=40)for(let x=0;x<W;x+=40){cx.fillStyle=(x+y)/40%2?'#D9B87E':'#D3B076';cx.fillRect(x,y,40,40);}
    walls.forEach(w=>{for(let y=w[1];y<w[1]+w[3];y+=40)for(let x=w[0];x<w[0]+w[2];x+=40){cx.fillStyle='#8E4A32';cx.beginPath();cx.roundRect(x+1,y+1,38,38,6);cx.fill();cx.fillStyle='#B9684A';cx.beginPath();cx.roundRect(x+1,y+1,38,30,6);cx.fill();}});
    if(!shell&&!dead){ const s=launch(); let b=0; cx.fillStyle='rgba(255,255,255,.85)';
      for(let i=1;i<600&&b<3;i++){ if(move(s)) b++; if(i%9===0){cx.beginPath();cx.arc(s.x,s.y,2.6,0,6.283);cx.fill();} } }
    foes.forEach(f=>{if(f.ok)tank(f.x,f.y,Math.atan2(me.y-f.y,me.x-f.x),'#E4574F','#7A2420');});
    if(!dead) tank(me.x,me.y,me.a,'#3F8FE0','#1D3F6E');
    if(shell){ shell.trail.forEach((p,i)=>{cx.fillStyle='rgba(120,230,255,'+(i/shell.trail.length*.6)+')';cx.beginPath();cx.arc(p[0],p[1],2+i/8,0,6.283);cx.fill();});
      cx.fillStyle='#fff';cx.beginPath();cx.arc(shell.x,shell.y,R,0,6.283);cx.fill(); }
    bits.forEach(p=>{cx.globalAlpha=p.l/40;cx.fillStyle=p.c;cx.fillRect(p.x-3,p.y-3,6,6);});cx.globalAlpha=1;
  }
  let last=0;
  function loop(t){ const n=last?Math.max(1,Math.min(12,Math.round((t-last)/16.7))):1; last=t; for(let i=0;i<n;i++) step(); draw(); raf=visible?requestAnimationFrame(loop):0; }
  function point(e){ const r=cv.getBoundingClientRect(); aim={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}; me.a=Math.atan2(aim.y-me.y,aim.x-me.x); }
  cv.addEventListener('pointermove',point);
  cv.addEventListener('pointerdown',e=>{ point(e); if(shell||dead) return; if(foes.every(f=>!f.ok)) reset(); shell=launch(); });
  document.getElementById('rc-reset').addEventListener('click',reset);
  reset(); me.a=Math.atan2(aim.y-me.y,aim.x-me.x); draw();
  new IntersectionObserver(es=>{visible=es[0].isIntersecting; if(visible&&!raf){ last=0; raf=requestAnimationFrame(loop); }}).observe(cv);
  const hero=document.querySelector('.rc-bg');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) hero.pause();
})();
