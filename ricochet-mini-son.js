// RICOCHET mini : bruitages fabriqués sur place (aucun fichier). Coupés tant que le joueur le veut.
(function(root){
'use strict';
let ac=null, sortie=null, bruit=null, dernier={};
const muet=()=>{ try{ return localStorage.getItem('rcm_muet')==='1'; }catch(e){ return false; } };
function pret(){
  if(muet()) return false;
  if(!ac){
    const A=window.AudioContext||window.webkitAudioContext; if(!A) return false;
    ac=new A(); sortie=ac.createGain(); sortie.gain.value=.5; sortie.connect(ac.destination);
    bruit=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate); const d=bruit.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  }
  if(ac.state==='suspended') ac.resume();
  return true;
}
function ton(f0,f1,duree,forme,vol,retard){
  const t=ac.currentTime+(retard||0), o=ac.createOscillator(), g=ac.createGain();
  o.type=forme||'square'; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+duree);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+duree);
  o.connect(g); g.connect(sortie); o.start(t); o.stop(t+duree+.02);
}
function souffle(duree,vol,f0,f1){
  const t=ac.currentTime, s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain();
  s.buffer=bruit; f.type='lowpass'; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+duree);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+duree);
  s.connect(f); f.connect(g); g.connect(sortie); s.start(t); s.stop(t+duree+.02);
}
const SONS={
  tir:()=>{ souffle(.09,.35,3200,500); ton(420,110,.1,'square',.12); },
  rebond:()=>ton(1500,900,.06,'triangle',.18),
  eclat:()=>souffle(.07,.14,2400,900),
  choc:()=>{ ton(1900,600,.12,'triangle',.2); souffle(.1,.15,4000,1000); },
  brique:()=>souffle(.18,.34,1500,250),
  boom:()=>{ souffle(.55,.75,1800,70); ton(140,35,.5,'sine',.55); },
  mort:()=>{ souffle(.4,.6,2600,100); ton(220,45,.35,'sawtooth',.25); },
  mine:()=>{ ton(700,700,.05,'square',.14); ton(980,980,.05,'square',.14,.08); },
  bouclier:()=>ton(500,1400,.18,'sine',.3),
  touche:()=>ton(300,120,.15,'square',.2),
  bonus:()=>{ [660,880,1320].forEach((f,i)=>ton(f,f,.09,'square',.14,i*.07)); },
  bip:()=>ton(520,520,.09,'square',.14),
  go:()=>ton(1040,1040,.2,'square',.16),
  gagne:()=>{ [523,659,784,1047].forEach((f,i)=>ton(f,f,i===3?.38:.13,'square',.16,i*.11)); },
  perdu:()=>{ [392,330,262].forEach((f,i)=>ton(f,f*.96,.22,'sawtooth',.14,i*.16)); }
};
function jouer(nom){
  if(!SONS[nom]||!pret()) return;
  const t=performance.now(); if(t-(dernier[nom]||0)<45) return; dernier[nom]=t;
  SONS[nom]();
}
root.RicochetSon={jouer,muet,
  couper(v){ try{ localStorage.setItem('rcm_muet',v?'1':'0'); }catch(e){} if(v&&ac) ac.suspend(); }};
})(this);
