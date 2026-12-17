# Les pièges déjà rencontrés (et le correctif qui est dans la méthode)

| Ce qui s'est passé | Pourquoi | Correctif |
|---|---|---|
| Muse invente les visages (une femme de 48 ans rendue à 60 ans) | vidéo en texte seul, références « en mémoire » | une image de départ ChatGPT par vidéo |
| La 2e phrase d'un personnage dite par l'autre | deux phrases dans le même tour ; l'autre visage était plus visible | une seule phrase par tour ; celui qui parle tourné vers la caméra |
| À 3 répliques, la dernière va à la mauvaise bouche et l'émotion déteint | trop de tours dans 10 s | 2 répliques maximum, 2 personnes différentes ; émotions verrouillées par personne |
| Le visage dérive vers la 4e seconde | la tête tourne | une seule orientation du visage par clip, têtes immobiles |
| Muse coupe vers un gros plan à 7-8 s | la fin du clip était vide | remplir les 10 s ; décrire la dernière image = la première |
| Le décor change pendant la scène | rien ne le verrouillait | bloc THE SET IS LOCKED |
| Le personnage bégaie, répète un mot | — | bloc SMOOTH, FLUENT SPEECH |
| Tous les personnages ont la même voix | fiche de voix trop courte | fiche en 7 traits + contraste, répétée 3 fois |
| Un pied ou une main entre par le bas | zone vide en bord de cadre | bloc FRAME EDGES |
| Un objet apparaît en double | l'objet tenu était aussi dans le décor | retirer l'objet tenu de la liste du décor |
| Des objets apparaissent ou disparaissent | le prompt listait des objets absents de l'image (ou l'inverse) | corriger l'inventaire d'après l'image de départ réelle |
| Un verre « tombe » alors qu'il n'est pas sur l'image | le prompt fait bouger un objet invisible | le faire entendre hors champ |
| En 3D, les gros plans deviennent photoréalistes | Muse amplifie le grain de l'image | 3D ANIMATION LOCK + contrôler le style des images de gros plan |
| Une grosse femme, main sur le ventre, a l'air enceinte | pose ambiguë | préciser où est la main libre |
| Image figée 0,3-1 s au début, grimaces à la fin | comportement normal de Muse | couper au montage (début ~0,8-1 s, fin +0,35 s après le dernier mot) |
| « Reprends les références d'avant » ne marche pas | Muse ne garde rien entre conversations | joindre les images à chaque lot, nouvelle conversation |
| Un double fantôme ou un autre homme apparaît en cours de clip | génération ratée | contrôle de chaque clip AVANT le montage, et le signaler tout de suite |
