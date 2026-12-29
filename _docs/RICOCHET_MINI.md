# RICOCHET mini (le mini-jeu du site) — pour l'intégrer au jeu plus tard

Demande de Gabriel (29/12/2026) : un mini-jeu de chars façon Tanks de Wii Play, 100 missions, à intégrer éventuellement dans RICOCHET.

- En ligne : ricochet-mini.html (moteur ricochet-mini-moteur.js, dessin -vue.js, sons -son.js, écrans ricochet-mini.js).
- Les 100 missions : `_docs/RICOCHET_MINI_niveaux.txt`, au format exact de `Assets/Resources/niveaux.txt` du jeu
  (22×16 ; `#` increvable, `x` mine seulement, `b` brique, `t` baril, `?` bonus, `P` joueur, lettres S R M C F B G Z K = types du jeu).
- Chiffres des chars repris de `Assets/Scripts/Sim.cs` (vitesse, recharge, rebonds, mines, PV).
- Vérification : un robot (ricochet-mini-robot.js) joue chaque mission dans node ; les 100 sont gagnables.
