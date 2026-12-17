# Découpage en plans de 10 s, et montage

## Un plan = 10 secondes pleines
Muse fait toujours 10 s. Un plan écrit pour 6 s laisse 4 s vides : Muse les remplit de
grimaces, ou coupe ailleurs.
- **Gros plan, une voix** : une longue phrase de 0 à 7-8 s (15 à 28 mots), puis un regard daté.
- **Plan à deux** : réplique 1 de 0 à 4,5 s, 1 s de silence, réplique 2 de 5,5 à 9,5 s
  (25 à 34 mots en tout).
- **Plan muet** (arrivée, réaction, objet) : un geste daté qui va jusqu'à 9-10 s.
- Compter ~2,5 mots par seconde de parole.
- Toujours **une seule phrase par tour** (pas de « Non. Écoute-moi. » : c'est deux phrases).

## La grammaire d'une scène
1. **Arrivée** muette dans le lieu (le personnage marche, entre) — la voix off peut passer dessus.
2. **Plan large à deux** pour la 1re réplique : on comprend qui est où.
3. **Gros plans alternés** de celui qui parle (champ / contrechamp). En gros plan il n'y a
   qu'une bouche : Muse ne peut pas se tromper de locuteur.
4. **Réaction muette** en gros plan.
5. **Gros plans d'objets** (l'objet de l'histoire, une main, un papier) — seules les mains visibles.
6. **Plan de fin** de la scène.
- Un **plan de lieu / de ville** sans personne à chaque changement de lieu ou de jour
  (ceux-là peuvent se faire sur un autre générateur).
- Pour les gros plans, l'image de départ se fait **en chargeant l'image du plan large** de la
  même scène (`"base": "A1-01"` dans le projet) : même lumière, mêmes vêtements, mêmes objets.
- Garder l'axe : celui qui est à gauche dans le large regarde vers la droite dans son gros plan.
- Environ 30 à 36 plans pour 5 minutes de film.

## Le montage des clips Muse
- **Début du clip** : les 0,3 à 1 premières secondes sont figées ou glissent (c'est l'image de
  départ). Plan muet → l'image commence à 1,0 s. Plan parlé → l'image commence vers 0,8 s ; si la
  voix commence avant, on garde le son entier et on fait démarrer la voix sur la fin du plan
  précédent, avec un fondu de 0,2 s.
- **Fin du clip** : couper ~0,35 s après le dernier mot (repéré par transcription). Ne pas
  laisser les grimaces de fin.
- **Jamais couper le premier mot** d'une réplique. Si un plan est trop court pour sa voix off,
  on ralentit l'image, jamais la voix.
- Un blanc de 3 s entre deux répliques d'un même clip : y glisser un plan de réaction.
- Changement de lieu : fondu enchaîné doux de 0,4 s, sans noir.
- Chaque segment doit faire un nombre entier d'images (24 i/s) pour que le son ne dérive pas.
- Le clip sort en 720p : agrandir en 1920×1080 (lanczos).
- Une voix décalée des lèvres **dans le clip lui-même** se corrige en décalant le son de la
  phrase concernée (de 0,2 à 0,5 s), sans couper de mot.
