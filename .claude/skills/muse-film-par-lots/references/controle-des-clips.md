# Contrôler les clips d'un lot (avant tout montage)

Règle : **aucun clip n'entre au montage sans avoir été regardé.** Un défaut trouvé au
visionnage du film fini coûte bien plus cher qu'un clip refait tout de suite.

## Les outils
`python3 scripts/controle_lot.py LOT-1 --bouches` écrit dans `LOT-1/CONTROLE/` :
- `<clip>-planche.jpg` : 20 images (2 par seconde, de gauche à droite puis ligne par ligne) ;
- `<clip>-bouches.jpg` : 60 images (6 par seconde), pour voir quelle bouche bouge quand ;
- `RAPPORT.txt` : les coupures détectées et les paroles avec l'heure de chaque mot
  (si faster-whisper est installé).
Regarde chaque planche avec l'outil de lecture d'image. Pour un doute, extrais l'image exacte
(`ffmpeg -ss 3.5 -i clip.mp4 -frames:v 1 x.jpg`) et agrandis la zone (crop).

## La liste, clip par clip
| Défaut | Où le voir | Que faire |
|---|---|---|
| Coupure vers un autre plan / un autre visage | rapport (COUPURE à x s), planche | couper avant au montage si la réplique est finie ; sinon refaire |
| Double en transparence (2e personne fantôme) | planche : silhouette translucide | commencer l'image après le fantôme, ou refaire |
| Visage qui dérive (ce n'est plus la même personne) | planche, comparer à la feuille | refaire (souvent : la tête a tourné) |
| Mauvaise bouche qui parle | planche bouches + heure des mots | refaire |
| Réplique manquante, répétée, bégayée, mots inventés | rapport (paroles) vs le prompt | refaire, sauf si une coupe suffit |
| Voix différente du même personnage, ou deux voix pareilles | à l'oreille, d'un clip à l'autre | refaire, ou garder si léger |
| Voix décalée des lèvres | planche bouches vs heure des mots | décaler le son au montage |
| Objet qui apparaît / disparaît / bouge seul | planche | refaire si visible |
| Pied, main, passant qui entre par un bord | planche | couper avant, ou refaire |
| Signe distinctif au mauvais endroit | planche, zoom | refaire si le plan le montre |
| Image figée ou qui glisse au début | planche (1re seconde) | normal : on coupe le début au montage |
| Grimaces après la dernière réplique | planche (fin) | normal : on coupe la fin au montage |

## Le compte rendu à l'utilisateur
Pour chaque lot : les clips bons, les clips **sauvables au montage** (avec comment), et les
clips **à refaire** avec la raison en une ligne. Toujours demander avant de dépenser un crédit.
Pour refaire : nouvelle conversation Muse, la seule image du clip, son seul bloc de prompt
(« 1 video » au lieu de « 6 videos »), en corrigeant le bloc qui a lâché.
