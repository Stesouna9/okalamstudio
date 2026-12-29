# Petit Ricochet (le mini-jeu du site) — pour l'intégrer au jeu plus tard

Demande de Gabriel (29/12/2026) : un mini-jeu de chars façon Tanks de Wii Play, 100 missions, à intégrer éventuellement dans RICOCHET. Nom choisi le 29/12 sur une idée de Saku : Petit Ricochet.

- En ligne : ricochet-mini.html (moteur ricochet-mini-moteur.js, dessin -vue.js, sons et musique -son.js, écrans et commandes ricochet-mini.js).
- Les 100 missions : `_docs/RICOCHET_MINI_niveaux.txt`, au format de `Assets/Resources/niveaux.txt` du jeu
  (22×16 ; `#` increvable, `x` mine seulement, `b` brique, `t` baril, `?` bonus, `P` joueur, lettres S R M C F B G Z K = types du jeu).
- `o` = mine au sol, propre au mini-jeu (le jeu ne la connaît pas encore) : seul le joueur la déclenche, mèche 1 s, souffle 1,35, un obus la fait sauter.
- Règles : 3 vies, +1 à chaque palier de 10 missions (9 au plus), reprise au début de la dizaine.
- Commandes : clavier/souris ; téléphone = joystick gauche (avancer), joystick droit (viser, relâcher = tir, toucher = tir sur le plus proche), bouton mine ; manette (menus compris).
- Musique : ricochet-media/musique.mp3, « The Sovereign Gate » (Gemini/Lyria) : intro 15,9 s puis boucle de 144 s (points BOUCLE dans ricochet-mini-son.js).
- Chiffres des chars repris de `Assets/Scripts/Sim.cs` (vitesse, recharge, rebonds, mines, PV).
- Vérification : un robot (ricochet-mini-robot.js) joue chaque mission dans node ; les 100 sont gagnables avec les mines.
