// RICOCHET mini : bruitages et fanfares fabriqués sur place, musique en boucle. Effets et musique se coupent à part.
(function(root){
'use strict';
const MORCEAU='ricochet-media/musique.mp3', VOL_MUS=.3;
let ac=null, sortie=null, volMus=null, bruit=null, dernier={}, tampon=null, source=null, demande=false, niveau=1;
const lire=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
const ecrire=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
const muet=()=>lire('rcm_muet')==='1', sansMusique=()=>lire('rcm_musique')==='0';
function contexte(){
  if(!ac){
    const A=window.AudioContext||window.webkitAudioContext; if(!A) return null;
    ac=new A(); sortie=ac.createGain(); sortie.gain.value=.5; sortie.connect(ac.destination);
    volMus=ac.createGain(); volMus.gain.value=VOL_MUS*niveau; volMus.connect(ac.destination);
    bruit=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate); const d=bruit.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  }
  if(ac.state!=='running'&&!document.hidden) ac.resume().catch(()=>{});
  return ac;
}
function ton(f0,f1,duree,forme,vol,retard){
  const t=ac.currentTime+(retard||0), o=ac.createOscillator(), g=ac.createGain();
  o.type=forme||'square'; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+duree);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+duree);
  o.connect(g); g.connect(sortie); o.start(t); o.stop(t+duree+.02);
}
// une note de clairon : deux dents de scie à peine désaccordées, adoucies
function cuivre(f,retard,duree,vol,fin){
  const t=ac.currentTime+retard, g=ac.createGain(), p=ac.createBiquadFilter();
  p.type='lowpass'; p.frequency.value=2400;
  g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(vol,t+.02);
  g.gain.setValueAtTime(vol,t+duree*.7); g.gain.exponentialRampToValueAtTime(.001,t+duree);
  p.connect(g); g.connect(sortie);
  for(const d of [-6,6]){ const o=ac.createOscillator(); o.type='sawtooth'; o.detune.value=d; o.frequency.setValueAtTime(f,t); if(fin) o.frequency.linearRampToValueAtTime(fin,t+duree); o.connect(p); o.start(t); o.stop(t+duree+.02); }
}
function souffle(duree,vol,f0,f1,retard,type){
  const t=ac.currentTime+(retard||0), s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain();
  s.buffer=bruit; f.type=type||'lowpass'; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+duree);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+duree);
  s.connect(f); f.connect(g); g.connect(sortie); s.start(t); s.stop(t+duree+.02);
}
const roulement=(retard,n,vol)=>{ for(let k=0;k<n;k++) souffle(.05,vol*(.6+.4*k/n),3200,1800,retard+k*.045,'highpass'); };
// la musique s'efface le temps d'une fanfare
function baisser(duree){
  const t=ac.currentTime; volMus.gain.cancelScheduledValues(t);
  volMus.gain.setTargetAtTime(VOL_MUS*niveau*.2,t,.04); volMus.gain.setTargetAtTime(VOL_MUS*niveau,t+duree,.25);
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
  // mine déclenchée : des bips de plus en plus serrés
  alerte:()=>{ [0,.26,.46,.62,.74,.84].forEach(r=>ton(1760,1760,.05,'square',.16,r)); },
  bouclier:()=>ton(500,1400,.18,'sine',.3),
  touche:()=>ton(300,120,.15,'square',.2),
  bonus:()=>{ [660,880,1320].forEach((f,i)=>ton(f,f,.09,'square',.14,i*.07)); },
  bip:()=>ton(520,520,.09,'square',.14),
  go:()=>ton(1040,1040,.2,'square',.16),
  // victoire : roulement de caisse claire puis sonnerie de clairon
  gagne:()=>{ baisser(1.8); roulement(0,6,.16); [[392,.28,.12],[523,.4,.12],[659,.52,.12],[784,.64,.24],[659,.9,.12],[784,1.02,.6]].forEach(([f,r,d])=>cuivre(f,r,d,.16)); ton(131,131,.6,'triangle',.22,1.02); },
  vie:()=>{ [1047,1319,1568,2093].forEach((f,i)=>ton(f,f,.14,'sine',.22,.5+i*.08)); },
  // on perd une vie : « ouin ouin » qui retombe
  perdu:()=>{ baisser(1.2); souffle(.2,.3,900,120); cuivre(311,.02,.22,.15); cuivre(294,.26,.22,.15); cuivre(277,.5,.55,.16,247); },
  // partie terminée : un air de clairon lent, à la sonnerie aux morts
  fin:()=>{ baisser(3.2); [[392,0,.4],[392,.44,.18],[523,.66,.8],[392,1.56,.4],[523,2,.18],[659,2.22,1]].forEach(([f,r,d])=>cuivre(f,r+.1,d,.13)); }
};
function jouer(nom){
  if(!SONS[nom]||muet()||!contexte()) return;
  const t=performance.now(); if(t-(dernier[nom]||0)<45) return; dernier[nom]=t;
  SONS[nom]();
}
// boucle sans blanc : on saute le silence que laisse l'encodage au début et à la fin
function bornes(b){ const d=b.getChannelData(0), s=.004; let i=0, j=d.length-1; while(i<j&&Math.abs(d[i])<s) i++; while(j>i&&Math.abs(d[j])<s) j--; return [i/b.sampleRate,(j+1)/b.sampleRate]; }
function musique(){
  if(sansMusique()||source||!ac) return;
  if(!tampon){
    if(demande) return; demande=true;
    // fichier absent ou illisible : on n'insiste pas ; réseau coupé : on réessaiera
    fetch(MORCEAU).then(r=>r.ok?r.arrayBuffer():null)
      .then(a=>a&&new Promise((ok,ko)=>ac.decodeAudioData(a,ok,ko))).then(b=>{ if(b){ tampon=b; musique(); } }).catch(e=>{ if(e instanceof TypeError) demande=false; });
    return;
  }
  const [a,z]=bornes(tampon); source=ac.createBufferSource(); source.buffer=tampon; source.loop=true; source.loopStart=a; source.loopEnd=z;
  source.connect(volMus); source.start(0,a);
}
function taire(){ if(source){ source.stop(); source.disconnect(); source=null; } }
root.RicochetSon={jouer,muet,sansMusique,
  // à appeler sur un vrai geste (clic, touche, doigt) : sans ça les navigateurs gardent le son fermé
  debloquer(){ if(muet()&&sansMusique()) return; if(contexte()) musique(); },
  couper(v){ ecrire('rcm_muet',v?'1':'0'); if(!v) contexte(); },
  couperMusique(v){ ecrire('rcm_musique',v?'0':'1'); if(v) taire(); else if(contexte()) musique(); },
  volumeMusique(n){ niveau=n; if(volMus) volMus.gain.setTargetAtTime(VOL_MUS*n,ac.currentTime,.15); },
  veille(v){ if(!ac) return; if(v) ac.suspend().catch(()=>{}); else ac.resume().catch(()=>{}); }
};
})(this);
