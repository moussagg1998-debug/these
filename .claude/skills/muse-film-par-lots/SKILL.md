---
name: muse-film-par-lots
description: Tourner un film (drama 16:9 ou 9:16 vertical TikTok, dialogues, personnages récurrents) avec MUSE (le générateur vidéo de Meta AI) par LOTS DE 6 vidéos, chacune partie d'une IMAGE DE DÉPART faite dans ChatGPT. Utilise ce skill dès que l'utilisateur parle de Muse, de lots, de prompts Muse, d'images de départ, de feuilles de personnages, de clips de 10 s qui parlent, ou veut faire un film / une série IA avec des visages qui restent les mêmes. Couvre : références, images de départ, prompts de lot, contrôle des clips reçus, règles de montage.
---

# Tourner un film avec Muse, par lots de 6

Méthode éprouvée sur plusieurs films longs (20 min, 100 à 200 clips). Elle règle les trois
problèmes de Muse en texte seul : **les visages inventés**, **la réplique donnée à la mauvaise
bouche**, **le décor ou les objets qui changent pendant le clip**.

Le principe en une phrase : **chaque vidéo démarre sur une image déjà parfaite** (faite dans
ChatGPT à partir des feuilles de personnages), et Muse reçoit **6 images + un seul message**
qui décrit chaque vidéo de façon verrouillée.

Toi (Claude) tu écris tout, tu contrôles tout. L'utilisateur fait seulement les générations
(ChatGPT pour les images, Muse pour les vidéos) et te prévient quand c'est fait.

---

## Ce qu'on sait de Muse (mesuré)

- Chaque vidéo dure **10 secondes**, sort en **≈ 1248×704 (720p)**, 24 i/s, **avec le son** (voix
  et ambiance). On l'agrandit en 1080 au montage.
- Muse **parle la langue demandée mot pour mot** si la réplique est écrite entre « ».
- Muse accepte **6 images + un message très long** (plus de 6 000 mots passent) et rend 6 vidéos
  séparées, chacune partie de son image. Ne pas découper les messages « par prudence ».
- Muse **ne garde pas** les références d'une conversation à l'autre : « reprends les images
  d'avant » ne marche pas. D'où : une **nouvelle conversation par lot**, avec ses 6 images.
- Limite d'usage ≈ 55 vidéos par compte et par période (à vérifier chez l'utilisateur).

---

## Le déroulé (8 étapes)

### 1. La fiche du film
Avec l'utilisateur : l'histoire, les personnages, les décors, le découpage en actes.
Pour chaque personnage, remplis tous les champs (voir `exemple/projet-exemple.json`) :
- `format` (dans le projet) : `"16:9"` (défaut) ou `"9:16"` pour TikTok / Reels / Shorts.
- `moteur` (dans le projet) : `"muse"` (défaut, lots de 6 en un message) ou `"omni"` (Gemini Omni Flash dans
  Google Flow : un prompt court par vidéo, générée une par une, image de départ en premier cadre).
- `etiquette` : ce qu'on VOIT, en anglais, en majuscules, avec le prénom entre parenthèses :
  « THE WOMAN IN THE YELLOW HEADSCARF (AWA) ». Muse suit mieux une étiquette visuelle qu'un prénom.
- `visage` trait par trait, avec **un signe distinctif placé à gauche ou à droite** (grain de
  beauté, cicatrice, tache) : c'est lui qui permet de vérifier que le visage n'a pas dérivé.
- `cheveux`, `tenue` (une tenue par jour de l'histoire), `objet` toujours porté.
- `voix` : la **fiche de voix** en 7 traits, et `contraste` (voir `references/fiches-de-voix.md`).
  C'est indispensable : sans elle, Muse retombe sur ses 2-3 voix par défaut.

### 2. Le découpage en plans de 10 s
Lis `references/decoupage-et-montage.md`. En bref :
- Chaque plan **remplit ses 10 secondes** (sinon Muse comble avec des grimaces ou coupe).
- **2 répliques au plus** par plan, par **2 personnes différentes**, **une seule phrase** par tour.
- Plan à deux : réplique 1 de 0 à 4,5 s, silence, réplique 2 de 5,5 à 9,5 s.
- Gros plan à une voix : une longue phrase de 0 à 7-8 s (15 à 28 mots).
- Plan muet : un geste daté jusqu'à 9-10 s.
- Grammaire d'une scène : arrivée muette (voix off possible) → plan large à deux → gros plans
  alternés de celui qui parle → réaction muette → gros plans d'objets → plan de fin.
  Un plan de ville / de lieu à chaque changement de lieu ou de jour.
- Environ 30 à 36 plans pour 5 minutes de film.

### 3. Écrire les prompts avec le script
Mets la fiche dans un fichier projet JSON (format de `exemple/projet-exemple.json`), puis :

```bash
python3 scripts/muse_lots.py projet.json ACTE1
```

Il écrit `1-REFERENCES-A-FAIRE.txt`, `2-IMAGES-A-FAIRE.txt`, `LOT-n/PROMPT-LOT-n.txt` et
`COMMENT-FAIRE.txt`. Il refuse les plans qui cassent les règles (2 phrases dans un tour, 3
répliques, même personne deux fois). Il n'écrase jamais un fichier : pour refaire, change de
dossier ou supprime d'abord.

Si tu écris un prompt à la main, garde **tous les blocs** et leur ordre : voir
`references/blocs-du-prompt-muse.md`.

### 4. Les références (ChatGPT)
L'utilisateur colle `1-REFERENCES-A-FAIRE.txt` dans ChatGPT (ou Codex) :
- une **feuille de 8 vues** par personnage et par tenue (4 visages en haut, 4 corps entiers en
  bas, fond blanc) ;
- une image **vide** par décor.
Ensuite tu découpes la rangée du haut de chaque feuille → `REFERENCES/<NOM>-VISAGE.png` (le
gros plan du visage, celui que ChatGPT copie le mieux).

**Contrôle** (tu regardes chaque image) : même personne sur les 8 vues, bon âge, signe distinctif
du bon côté, tenue complète, décor avec tous ses objets. Fais refaire ce qui ne va pas.

### 5. Les images de départ (ChatGPT)
L'utilisateur colle `2-IMAGES-A-FAIRE.txt` : **une image par plan**, enregistrée dans le dossier
de son lot avec son numéro d'ordre (`LOT-1/1-A1-01.png`, `LOT-1/2-A1-02.png`…). Chaque prompt
dit quelles images charger (feuilles + -VISAGE + décor, et pour un gros plan, l'image du plan
large de la même scène).

**Contrôle, une image par une** — c'est l'étape qui fait gagner le plus :
- visages = feuilles, même âge ; signe distinctif au bon endroit ;
- bon nombre de personnes, **bouches fermées**, personne ne regarde la caméra ;
- chacun à sa place (gauche/droite) et tourné vers la bonne personne, pour que les regards
  raccordent au montage ;
- objets présents une fois, à leur place ; texte écrit lisible.

**Si ChatGPT a ajouté quelque chose** (tableaux, plantes, une larme, une pancarte) : soit on
refait l'image, soit **tu corriges le prompt Muse pour qu'il décrive l'image telle qu'elle est**.
Un prompt qui contredit son image fait apparaître ou disparaître des objets. Exemple : l'image
montre déjà une larme → le prompt dit « la larme reste », pas « une larme retenue ».
Si l'image ne montre pas un objet que le prompt fait bouger (un verre qui tombe) → on l'entend
hors champ au lieu de le faire apparaître.

### 6. Muse, un lot à la fois
Pour chaque lot :
1. **Nouvelle conversation Muse.**
2. Joindre les 6 images **dans l'ordre** (1-…, 2-…, …, 6-…).
3. Coller **tout** `PROMPT-LOT-n.txt` en **un seul message**.
4. Muse rend 6 vidéos ; l'utilisateur les range dans `LOT-n/` en gardant l'ordre.

### 7. Le contrôle des clips, AVANT tout montage
Ne valide jamais un clip sans l'avoir regardé. Lance :

```bash
python3 scripts/controle_lot.py ACTE1/LOT-1 --bouches
```

puis regarde **chaque planche** et lis le rapport. Liste de contrôle complète :
`references/controle-des-clips.md`. Les défauts à chercher :
- **coupure** (Muse saute vers un autre plan ou un autre visage en cours de clip) ;
- **double en transparence** (un 2e personnage fantôme qui apparaît puis disparaît) ;
- **visage qui dérive** quand la tête tourne ;
- **mauvaise bouche** qui parle, réplique manquante ou répétée, bégaiement ;
- **voix** qui change d'un clip à l'autre ou qui ressemble à celle d'un autre personnage ;
- **objet** qui apparaît, disparaît, bouge tout seul ; **pied ou main** qui entre par un bord ;
- **voix décalée** des lèvres.
Donne à l'utilisateur la liste des clips **à refaire** (avec la raison) et ceux qu'on peut
**sauver au montage** (couper avant le défaut, décaler le son). Pour refaire un clip : nouvelle
conversation, sa seule image, son seul bloc de prompt (en remplaçant « 6 videos » par « 1 video »).

### 8. Le montage
Voir `references/decoupage-et-montage.md`. Les trois règles Muse :
- **Début** : Muse fige ou fait glisser l'image de départ 0,3 à 1 s. Plan muet → l'image commence
  à 1,0 s ; plan parlé → l'image commence vers 0,8 s **sans jamais couper le premier mot**.
- **Fin** : après la dernière réplique, Muse fait des grimaces. Couper 0,35 s après le dernier mot.
- **Jamais couper le début d'une réplique.** On ralentit l'image si besoin, jamais la voix.

---

## Les règles d'or (à ne jamais casser)

1. Une **image de départ** par vidéo. Jamais de vidéo en texte seul pour un plan avec visage.
2. **Nouvelle conversation Muse par lot**, images jointes à chaque fois.
3. **≤ 2 répliques par clip, 2 personnes différentes, 1 phrase par tour.** À 3 répliques, Muse
   donne la dernière à la mauvaise bouche ; avec 2 phrases dans un tour, il donne la 2e à l'autre.
4. Tout est **verrouillé** dans le prompt : décor, cadre jusqu'aux bords, inventaire fermé des
   objets, casting fermé, têtes immobiles, caméra fixe, émotions par personne.
5. **Les consignes positives d'abord** (ce qui doit être là), les interdits ensuite, jamais à la place.
6. **Une fiche de voix détaillée par personnage**, identique dans tous les clips, avec le contraste.
7. **Contrôler les images de départ, puis chaque clip, avant de monter.** Signaler tôt ce qu'il
   faut refaire : découvert au visionnage du film monté, c'est trop tard.
8. Demander à l'utilisateur avant toute dépense de crédits (refaire un clip = un crédit).

## Les fichiers de ce skill

- `scripts/muse_lots.py` — écrit les prompts (références, images de départ, lots).
- `scripts/controle_lot.py` — planches, coupures, transcription des clips reçus.
- `references/blocs-du-prompt-muse.md` — chaque bloc du prompt vidéo, et pourquoi il existe.
- `references/fiches-de-voix.md` — écrire des voix que Muse ne confond pas.
- `references/decoupage-et-montage.md` — plans de 10 s, grammaire des scènes, coupes.
- `references/controle-des-clips.md` — la liste de contrôle et quoi faire de chaque défaut.
- `references/pieges-connus.md` — les échecs déjà rencontrés et leur correctif.
- `exemple/projet-exemple.json` — un petit projet complet (3 plans) à copier.
