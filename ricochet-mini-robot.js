// RICOCHET mini : un robot qui joue. Il fait la démonstration sur la page, et il vérifie dans node que chaque mission est gagnable.
(function(root){
'use strict';
const M=(typeof module!=='undefined'&&module.exports)?require('./ricochet-mini-moteur.js'):root.RicochetMoteur;
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function robot(opts){
  const o=Object.assign({reflexe:.06,obus:3,esquive:.75},opts);
  const mem={t:0,tir:null,strafe:1,strafeT:0,route:[],routeT:0};
  return function(g,dt){
    const j=g.joueur;
    if(!j.vivant) return {mx:0,my:0,vise:j.tour};
    const eux=g.chars.filter(c=>c.equipe===1&&c.vivant).sort((a,b)=>d(j,a)-d(j,b));
    let mx=0,my=0,vise=j.tour,tir=false,mine=false, urgent=false;
    // 1. esquiver : on essaie les 8 directions (et rester sur place) contre la course de chaque obus, on garde la plus sûre
    const bloque=(x,y)=>{ const i=Math.floor(x), k=Math.floor(y); return i<0||k<0||i>=M.W||k>=M.H||g.cases[k*M.W+i]!=='.'; };
    // les mines du terrain pas encore déclenchées : ne pas rouler dessus
    const piege=(x,y,marge)=>g.mines.some(m=>m.sol&&!m.alerte&&Math.hypot(m.x-x,m.y-y)<marge);
    const interdit=(x,y)=>bloque(x,y)||piege(x,y,1.05);
    const courses=[];
    for(const ob of g.obus){ if(ob.mort||(ob.qui===j&&ob.age<.3)) continue; const s={x:ob.x,y:ob.y,dx:ob.dx,dy:ob.dy}; let reb=ob.reb; const pts=[];
      for(let k=0;k<14;k++){ const t=M.avancer(g,s,ob.v*.05); if(t.length){ if(reb<=0) break; reb--; } pts.push([s.x,s.y,(k+1)*.05]); } courses.push(pts); }
    const danger=(vx,vy)=>{ let pire=9, px=j.x, py=j.y, t0=0;
      for(let k=1;k<=14;k++){ const nx=px+vx*j.T.v*.05, ny=py+vy*j.T.v*.05; if(!bloque(nx+Math.sign(vx)*j.r*.8,py)) px=nx; if(!bloque(px,ny+Math.sign(vy)*j.r*.8)) py=ny;
        for(const c of courses){ const q=c[k-1]; if(q){ const e=Math.hypot(q[0]-px,q[1]-py)-j.r+k*.012; if(e<pire) pire=e; } }
        for(const mm of g.mines){ if(mm.sol&&!mm.alerte){ const e=Math.hypot(mm.x-px,mm.y-py)-1; if(e<pire) pire=e; continue; }
          if(mm.meche<k*.05+.5){ const e=Math.hypot(mm.x-px,mm.y-py)-1.75; if(e<pire) pire=e; } } }
      return pire; };
    const immobile=danger(0,0);
    if(immobile<.18){ let meilleur=immobile, choix=null;
      for(let a=0;a<8;a++){ const vx=Math.cos(a*Math.PI/4), vy=Math.sin(a*Math.PI/4), v=danger(vx,vy); if(v>meilleur){ meilleur=v; choix=[vx,vy]; } }
      if(choix){ mx=choix[0]; my=choix[1]; urgent=true; } }
    const mn=M.mineProche(g,j,.5);
    if(!urgent&&mn){ mx=j.x-mn.x; my=j.y-mn.y; const l=Math.hypot(mx,my)||1; mx/=l; my/=l;
      if(interdit(j.x+mx*.7,j.y+my*.7)){ const t=mx; mx=-my; my=t; if(interdit(j.x+mx*.7,j.y+my*.7)){ mx=-mx; my=-my; } } urgent=true; }
    // rester loin des barils : un tir ennemi peut les faire sauter
    if(!urgent){ const ci=Math.floor(j.x), cj=Math.floor(j.y);
      for(let k=cj-2;k<=cj+2&&!urgent;k++) for(let i=ci-2;i<=ci+2;i++) if(i>=0&&k>=0&&i<M.W&&k<M.H&&g.cases[k*M.W+i]==='t'&&Math.hypot(j.x-i-.5,j.y-k-.5)<1.9){
        mx=j.x-i-.5; my=j.y-k-.5; const l=Math.hypot(mx,my)||1; mx/=l; my/=l; if(!bloque(j.x+mx*.6,j.y+my*.6)) urgent=true; break; } }
    // 2. chercher un tir (direct, sinon en bande)
    mem.t-=dt;
    if(mem.t<=0){
      mem.t=o.reflexe; mem.tir=null;
      for(const e of eux.slice(0,4)) if(M.vueDirecte(g,j,e)){ const tps=d(j,e)/j.T.vo; mem.tir={a:Math.atan2(e.y+e.vy*tps*.7-j.y,e.x+e.vx*tps*.7-j.x),e}; break; }
      if(!mem.tir) for(const e of eux.slice(0,3)){ const f=M.chercherTir(g,j,e,1,96); if(f){ mem.tir={a:f.a,e}; break; } }
    }
    if(mem.tir&&mem.tir.e.vivant){
      vise=mem.tir.a;
      const r=M.tracer(g,j,vise,1,{max:32});
      if(r.qui&&r.qui.equipe===1&&j.nObus<o.obus&&j.recharge<=0&&!M.rebondProche(g,j,vise)) tir=true;
    }
    // 2 bis. un obus arrive droit dessus : on peut tirer dessus pour le détruire
    if(urgent&&!tir&&j.recharge<=0){ const o2=g.obus.find(q=>q.qui!==j&&Math.hypot(q.x-j.x,q.y-j.y)<3&&((j.x-q.x)*q.dx+(j.y-q.y)*q.dy)>0); if(o2){ vise=Math.atan2(o2.y-j.y,o2.x-j.x); tir=true; } }
    // 3. se placer
    if(!urgent&&eux.length){
      const e=eux[0], loin=d(j,e);
      mem.routeT-=dt; mem.strafeT-=dt;
      if(!mem.tir||loin>9){
        if(mem.routeT<=0){ mem.routeT=.5;
          const sur=(i,k)=>!piege(i+.5,k+.5,1.2);
          mem.route=M.chemin(g,j,e,(i,k)=>{ const c=g.cases[k*M.W+i]; return c!=='#'&&c!=='t'&&sur(i,k); })||M.chemin(g,j,e,(i,k)=>g.cases[k*M.W+i]!=='#'&&sur(i,k))||M.chemin(g,j,e,(i,k)=>g.cases[k*M.W+i]!=='#')||[];
          // coincé depuis un moment : aller ailleurs puis revenir
          mem.pos=mem.pos||[]; mem.pos.push([j.x,j.y]); if(mem.pos.length>6) mem.pos.shift();
          if(mem.pos.length>5&&Math.hypot(j.x-mem.pos[0][0],j.y-mem.pos[0][1])<.6){
            for(let k=0;k<20;k++){ const i=Math.floor(g.alea()*M.W), q=Math.floor(g.alea()*M.H); if(M.libre(g,i,q)){ mem.detour={x:i+.5,y:q+.5}; mem.detourT=2.5; break; } }
            mem.pos=[];
          }
          if(mem.detourT>0){ mem.route=M.chemin(g,j,mem.detour,(i,k)=>M.libre(g,i,k)&&sur(i,k))||mem.route; }
        }
        mem.detourT-=dt;
        while(mem.route.length&&Math.hypot(mem.route[0].x-j.x,mem.route[0].y-j.y)<.25) mem.route.shift();
        const p=mem.route[0];
        if(p){
          const c=g.cases[Math.floor(p.y)*M.W+Math.floor(p.x)];
          if(c==='.'){ mx=p.x-j.x; my=p.y-j.y; const l=Math.hypot(mx,my)||1; mx/=l; my/=l; }
          else if(Math.hypot(p.x-j.x,p.y-j.y)<1.3){
            if(c==='x'){ mine=true; }
            else if(c==='t'&&Math.hypot(p.x-j.x,p.y-j.y)<2.2){ mx=j.x-p.x; my=j.y-p.y; const l=Math.hypot(mx,my)||1; mx/=l; my/=l; }
            else { vise=Math.atan2(p.y-j.y,p.x-j.x); tir=j.recharge<=0&&j.nObus<1&&c!=='#'&&c!=='x'; }
          } else { mx=p.x-j.x; my=p.y-j.y; const l=Math.hypot(mx,my)||1; mx/=l; my/=l; }
        }
      } else if(loin<3.2){ mx=j.x-e.x; my=j.y-e.y; const l=Math.hypot(mx,my)||1; mx/=l; my/=l; }
      else {
        if(mem.strafeT<=0){ mem.strafeT=.6+g.alea()*.9; mem.strafe=-mem.strafe; }
        const a=Math.atan2(e.y-j.y,e.x-j.x)+Math.PI/2*mem.strafe; mx=Math.cos(a)*.6; my=Math.sin(a)*.6;
        if(interdit(j.x+mx,j.y+my)){ mem.strafe=-mem.strafe; mx=-mx; my=-my; }
      }
      if(j.nMines<j.T.mines&&loin<2.2&&g.alea()<dt*2) mine=true;
    }
    // dernier garde-fou : contourner une mine du terrain au lieu de s'en approcher
    const approche=(vx,vy)=>g.mines.some(m=>{ if(!m.sol||m.alerte) return false; const d2=Math.hypot(j.x+vx*.45-m.x,j.y+vy*.45-m.y); return d2<1.05&&d2<Math.hypot(j.x-m.x,j.y-m.y); });
    if((mx||my)&&approche(mx,my)){ const a0=Math.atan2(my,mx); mx=0; my=0;
      for(const da of [.8,-.8,1.6,-1.6,2.4,-2.4]){ const vx=Math.cos(a0+da), vy=Math.sin(a0+da); if(!approche(vx,vy)&&!bloque(j.x+vx*.45,j.y+vy*.45)){ mx=vx; my=vy; break; } } }
    return {mx,my,vise,tir,mine};
  };
}
if(typeof module!=='undefined'&&module.exports) module.exports=robot; else root.RicochetRobot=robot;
})(this);
