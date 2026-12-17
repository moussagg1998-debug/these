# Les blocs du prompt vidéo Muse (dans cet ordre)

Le script `muse_lots.py` les écrit tous. Si tu écris à la main, garde-les tous, en anglais,
dans cet ordre. Chaque bloc existe parce que Muse a raté quelque chose sans lui.

## En tête du lot (une fois par message)
- « I am sending you 6 images and 6 video prompts… 6 SEPARATE videos, one per image, in this
  order » + **une ligne de description par image** (« image 1, A1-01: … »). Muse associe mieux
  image et prompt quand il sait ce que montre chaque image.
- Les règles communes (même décor, pas de coupe, pas de zoom, chaque phrase une fois, rien
  n'apparaît, pas de musique).
- **VOICE CAST** : la fiche de voix de chaque personne qui parle dans le lot.

## Dans chaque vidéo (« ========== VIDEO n OF 6 — IMAGE n (A1-0n) ========== »)
1. **ANIMATE THE ATTACHED IMAGE …: it is the FIRST FRAME** — le style, 16:9, 10 s, une prise.
2. **THE FACES COME FROM THE IMAGE** — l'image passe avant tout le reste. (En texte seul,
   Muse inventait les visages et les âges.)
3. **CAST, CLOSED** — exactement N personnes, nommées par leur étiquette ; le fond vide ;
   « exactly two hands and two arms ». (Contre les passants et les mains en trop.)
4. **OBJECTS, CLOSED INVENTORY** — la liste de TOUS les objets visibles, chacun une fois, à sa
   place, + « these are the only objects ». L'objet tenu par quelqu'un est retiré du décor,
   sinon il apparaît en double.
5. **FRAME EDGES, LOCKED** — ce que coupe chaque bord (« the bottom edge cuts at the waist; the
   left edge is the white wall »). (Contre le pied ou la main qui entre par le bas.)
6. **THE SET IS LOCKED** — même décor, même lumière, pas de coupe, pas de zoom, « the frame at
   9.9 s shows the same place as the frame at 0.0 s ». (Muse changeait le décor en cours de scène.)
7. **PLACES AND HEADS, LOCKED** — gauche/droite, debout/assis, tête tournée vers qui. La tête ne
   bouge pas : le visage dérive quand la tête tourne. Celui qui parle a le visage le plus tourné
   vers la caméra. Pour un plan où quelqu'un marche : PLACES AT THE FIRST FRAME + mouvement écrit.
8. **SPEAKS FROM THE VERY FIRST FRAME** — la bouche est ouverte sur le 1er mot à 0,0 s.
   (Sinon 1 à 2 s de vide au début.) Ou **SILENCE** pour un plan muet.
9. **VOICES** — la fiche de voix de chaque personne qui parle + le contraste.
10. **SMOOTH, FLUENT SPEECH** — chaque mot une fois, sans bégaiement. (Muse bégayait.)
11. **DIALOGUE, WORD FOR WORD** — « SENTENCE 1, owner X, [0-4.5 s]: … says, <ton>, from X's own
    moving mouth: « … » ». La réplique entre guillemets, dans la langue du film.
12. **WHICH MOUTH MOVES, SECOND BY SECOND** — de a à b, SEULE la bouche de X bouge, les lèvres des
    autres restent serrées.
13. **TURN-TAKING, STRICT ORDER** — X dit la phrase 1 en entier, 1 s de silence, Y dit la phrase 2 ;
    personne ne répète ni ne finit la phrase de l'autre. (Ou ONE SPEAKER ONLY.)
14. **WHILE LISTENING** — ce que fait celui qui écoute, **bouche fermée** (« lips pressed
    together, eyes down »). Une action fermée vaut mieux que « il ne parle pas ».
15. **EMOTIONS, LOCKED PER PERSON** — « ONLY Awa has tears; Moussa has completely DRY eyes ».
    (Sinon l'émotion déteint d'un visage sur l'autre.)
16. **WHAT MOVES** — les seuls mouvements, datés ; « heads stay in the same position ».
17. **NOTHING NEW APPEARS** — pas de personne, main, objet, animal, véhicule nouveaux ; pas de coupe.
18. **AFTER THE LAST SENTENCE** — bouches fermées jusqu'à 10 s, personne ne reparle.
19. **THE LAST IMAGE at 10 seconds** — la dernière image décrite = la même que la première.
    (Quand la fin est vide, Muse coupe vers un gros plan.)
20. **CAMERA** — le cadre, « perfectly still like a photograph on a tripod ».
21. **SOUND** — l'ambiance précise ; « the voices are clear and in front » ; pas de musique.
22. **FINAL CHECK** — le compte : N personnes, objets, chaque phrase une fois par son propriétaire,
    voix conformes, une prise.

## Style 3D (personnages d'animation)
Mettre `"style": "3d"` dans le projet : le script ajoute le **3D ANIMATION LOCK, EVEN IN
CLOSE-UP**. En gros plan, Muse pousse les visages vers le photoréalisme (surtout les personnages
âgés ou forts) : contrôler le style des images de départ des gros plans AVANT de lancer Muse.
