# CV Studio : guide de design et de fabrication des CV

Ce guide décrit **comment fabriquer un CV professionnel** pour un client :
le style visuel, les règles de rédaction, le format des données et les
commandes. Il s'inspire de 10 modèles de CV modernes (Canva / Pinterest)
choisis comme référence, déclinés en **6 modèles** prêts à l'emploi.

---

## 1. Ce qui rend ces CV « pros » (règles tirées des modèles)

Points communs aux 10 modèles de référence :

| Règle | Détail |
|---|---|
| **Deux colonnes** | Une colonne latérale colorée (~1/3) pour le contact, les compétences, les langues ; une colonne principale claire (~2/3) pour le profil, les expériences et la formation. |
| **Photo ronde** | Grande, avec un anneau de couleur (doré, blanc ou bleu). Sans photo : les initiales dans le cercle. |
| **Nom très grand** | En MAJUSCULES, souvent sur deux tons (prénom foncé, nom en couleur d'accent) ou sur deux lignes. |
| **Titre du poste sous le nom** | En majuscules espacées (ex. `A S S I S T A N T E`). C'est le poste **visé**. |
| **Une seule couleur d'accent** | Doré, bleu marine ou turquoise. On l'utilise pour les titres, les puces, les dates, les icônes. Jamais plus de 2 couleurs fortes. |
| **Titres de section marqués** | Soulignés d'un filet fin, ou dans une « pilule » arrondie. |
| **Icônes** | Téléphone, e-mail, adresse, diplôme, langue, ordinateur, dans un cercle de la couleur d'accent. |
| **Frise chronologique** | Une ligne verticale avec un point par expérience, ou des dates dans une étiquette colorée. |
| **Langues en visuel** | Cercles de progression, points (●●●○○) ou barres. |
| **Beaucoup d'espace** | Des marges généreuses, des interlignes aérés. Un CV chargé fait amateur. |
| **2 polices maximum** | Une pour les titres (Montserrat, Poppins, Raleway), une pour le texte (Lato, Open Sans). |
| **1 page** | Idéalement. 2 pages seulement si le parcours est vraiment riche. |

---

## 2. Les 6 modèles disponibles

### `elegant` : sombre et doré
*Inspiré de « Jemima Kifukidi » et « Sania Sajid ».*
- Colonne gauche anthracite, filet doré, très grande photo ronde cerclée d'or.
- Nom en deux tons (`PRÉNOM` foncé + `NOM` doré).
- Expériences sur une frise dorée, formation en 2 colonnes avec icônes.
- **Pour :** accueil, commerce, santé, administration, hôtellerie, et le choix par défaut.
- **Le plus compact :** c'est celui qui tient le mieux sur 1 page.

### `corporate` : bleu marine et blocs arrondis
*Inspiré de « Adeline Palmerston » et « Jonathan Patterson ».*
- Bloc photo bleu marine arrondi, nom en très grand sur deux lignes.
- Barre de contact en forme de pilule sur toute la largeur.
- Colonne gauche arrondie : formation, compétences, langues en cercles de progression.
- Qualités en « étiquettes », section Références.
- **Pour :** banque, finance, management, marketing, postes de bureau.

### `dynamique` : bandeau sombre et turquoise
*Inspiré du modèle turquoise « Prénom Nom » et de « Connor Hamilton ».*
- Bandeau sombre en haut avec photo, nom, titre et profil, puis une vague turquoise.
- Titres de section dans des pilules turquoise dégradées.
- Dates dans des étiquettes, langues en points (●●●●○).
- **Pour :** jeunes diplômés, informatique, communication, profils créatifs.

### `vague` : vagues bleu nuit et cyan
*Inspiré de « Adrian Rafael ».*
- Page blanche encadrée de vagues en haut et en bas, photo ronde à bord blanc qui chevauche la vague.
- Prénom en cyan et nom en blanc sur le fond bleu nuit.
- Colonne gauche blanche avec des titres centrés, des icônes dans des ronds cyan et des **barres de niveau** (langues, compétences notées).
- Titres de section dans des bandeaux bleu nuit avec une pointe cyan, et les dates dans une colonne à gauche.
- Loisirs en **icônes** devinées automatiquement (voyage, musique, lecture, sport, cuisine…).
- **Pour :** informatique, technique, ingénierie, et tous les profils « modernes et propres ».

### `prestige` : bleu roi et grand cartouche
*Inspiré de « Charlotte Newman ».*
- Grand cartouche arrondi bordé de blanc, nom en lettres à empattements (style magazine), titre dans une pilule blanche.
- Très grande photo ronde à droite, colonne gauche en dégradé bleu roi.
- Frise verticale avec un petit cercle à chaque section.
- **Pour :** communication, marketing, commerce, postes où l'image compte.

### `ocean` : ardoise et rubans bleu-vert
*Inspiré de « Jhony Killer ».*
- Colonne ardoise avec une bande bleu-vert sur le bord, photo ronde et bulles décoratives.
- Titres de la colonne en **rubans** qui débordent sur la gauche, avec un pli.
- En-tête en dégradé arrondi, titres de section en pilules avec une icône.
- Niveaux de langue en petits blocs (▬▬▬▬▭), loisirs en icônes blanches.
- **Pour :** design, créatifs, technique, logistique.

### Choisir rapidement

| Métier du client | Modèle conseillé |
|---|---|
| Accueil, santé, administration, hôtellerie | `elegant` |
| Banque, finance, comptabilité | `corporate` |
| Jeune diplômé, communication | `dynamique` ou `prestige` |
| Informatique, technique, ingénierie | `vague` |
| Créatif, design, logistique | `ocean` |

En cas de doute, générer les 6 (`--modele tous`) et laisser le client choisir sur les aperçus.

### Changer les couleurs
Dans le JSON du client, ajouter par exemple :
```json
"couleurs": { "fond": "#1f272d", "accent": "#c49a5a" }
```
Palettes qui marchent bien :
- **Doré :** fond `#1f272d`, accent `#c49a5a`
- **Bordeaux :** fond `#3b1f2b`, accent `#c9a27e`
- **Vert santé :** fond `#0e4d45`, accent `#4fb79a`
- **Bleu marine :** fond `#26364f`
- **Turquoise :** accent `#1597a8`, accent2 `#0b6f86`
- **Orange chaud :** accent `#e07a2f`, accent2 `#b85a1c`
- **Vague verte :** fond `#1e3d34`, accent `#2fbf71` (modèle `vague`)
- **Prestige bordeaux :** fond `#6b1d34`, fond2 `#3d0f1d` (modèle `prestige`)

---

## 3. Règles de rédaction

1. **Profil : 3 ou 4 phrases.** Qui je suis + mon expérience + mes points forts + ce que je cherche.
2. **3 ou 4 tâches par expérience**, chacune commençant par un nom d'action
   (« Accueil… », « Gestion… », « Suivi… ») ou un verbe (« Assurer… »).
3. **Un résultat chiffré** quand c'est possible (champ `resultat`, mis en valeur) :
   « 80 appels par jour », « retards réduits de 30 % », « 15 clients suivis ».
4. **Expériences de la plus récente à la plus ancienne.**
5. **Regrouper si le parcours est varié** avec le champ `rubrique`
   (ex. « Expérience en officine » / « Stages à l'hôpital »).
6. **Compétences = savoir-faire concrets du métier**, et **qualités = savoir-être**. Ne pas les mélanger.
7. **Dates homogènes** : `Mars 2023 – aujourd'hui`, `Juin – Août 2020`.
8. **Orthographe des noms propres** vérifiée (villes, écoles, entreprises).

### Interdits
- ❌ **Ne jamais inventer** un diplôme, une expérience, un chiffre ou une compétence.
  On améliore la présentation, pas la vérité.
- ❌ Pas de « en toute autonomie » pour un stagiaire dans un métier réglementé
  (pharmacie, santé, comptabilité) : écrire « sous la responsabilité de… ».
- ❌ Pas d'âge, de religion, de situation familiale ni de numéro d'identité.
- ❌ Pas d'adresse e-mail fantaisiste. Si besoin, conseiller au client d'en créer une sérieuse.

### À vérifier avant livraison
- [ ] Aucune expérience ne **chevauche** une autre (sinon, demander au client).
- [ ] Le **titre** correspond au poste visé.
- [ ] Téléphone et e-mail **corrects** : les relire avec le client.
- [ ] Le CV tient sur **1 page**, ou sur 2 pages bien remplies, jamais une 2e page presque vide.
- [ ] Le client a **relu et validé** avant la version finale.

---

## 4. Format des données (JSON)

Un fichier par client. Exemple complet : [`exemples/exemple.json`](exemples/exemple.json).

```jsonc
{
  "modele": "elegant",              // elegant | corporate | dynamique | vague | prestige | ocean
  "prenom": "Mariama",
  "nom": "SARR",                     // en majuscules
  "titre": "Assistante administrative",
  "photo": "photo.jpg",              // chemin relatif au JSON, ou null
  "profil": "3-4 phrases…",
  "contact": {
    "telephone": "+221 77 000 00 00",
    "email": "…",
    "adresse": "Quartier, Ville",
    "linkedin": "…",                 // facultatif
    "site": "…",                     // facultatif
    "permis": "Permis B"             // facultatif
  },
  "competences": ["…", { "nom": "Excel", "score": 80 }],  // texte, ou nom + score (barres dans vague/ocean)
  "qualites": ["…"],
  "logiciels": ["Word", "Excel"],
  "informatiqueAGauche": true,       // facultatif (modèle elegant) : logiciels dans la colonne sombre
  "languesAGauche": true,            // facultatif (modèle elegant) : langues dans la colonne sombre
  "langues": [{ "nom": "Français", "niveau": "Courant", "score": 85 }],  // score facultatif (0-100)
  "interets": ["…"],
  "experiences": [{
    "rubrique": "Expérience en officine",   // facultatif : regroupe les expériences
    "poste": "…", "entreprise": "…", "lieu": "…", "dates": "…",
    "taches": ["…", "…"],
    "resultat": "…"                          // facultatif, mis en valeur
  }],
  "formation": [{ "diplome": "…", "etablissement": "…", "lieu": "…", "dates": "…", "mention": "…" }],
  "certifications": ["…"],                   // facultatif
  "references": [{ "nom": "…", "fonction": "…", "telephone": "…" }],  // facultatif
  "couleurs": { "fond": "…", "accent": "…" }  // facultatif
}
```

Les sections vides n'apparaissent pas : on peut omettre tout champ facultatif.

---

## 5. Fabriquer un CV

```bash
# 1 modèle (celui indiqué dans le JSON)
node cv-studio/generate.js cv-studio/clients/prenom-nom/prenom-nom.json

# Les 6 modèles d'un coup, pour laisser le client choisir
node cv-studio/generate.js cv-studio/clients/prenom-nom/prenom-nom.json --modele tous
```

Pour chaque modèle, le script produit dans le dossier du JSON :
- `cv-prenom-nom-<modele>.pdf` : **à livrer au client** (A4, prêt à imprimer) ;
- `cv-prenom-nom-<modele>.png` : aperçu de la page 1, pratique pour l'envoyer sur WhatsApp ;
- `cv-prenom-nom-<modele>.html` : la source, pour faire des retouches.

**Mise en page automatique :** le texte est réduit jusqu'à 8,4 pt pour tenir
sur 1 page. S'il y a vraiment trop de contenu, le CV passe proprement sur
2 pages : la colonne de couleur continue sur la page 2.

Prérequis : Node.js et Playwright (déjà installés dans l'environnement
Claude Code). Les polices viennent de Google Fonts (connexion Internet nécessaire).

---

## 6. Déroulé avec un client

1. **Collecter les infos.** Envoyer le message type : identité, poste visé,
   formation, expériences (poste, entreprise, dates, tâches, résultat),
   compétences, langues, logiciels, centres d'intérêt et photo.
   Les vocaux sont acceptés.
2. **Encaisser l'acompte** (50 %, Wave ou Orange Money).
3. **Créer** `cv-studio/clients/prenom-nom/prenom-nom.json` (+ la photo dans le même dossier).
4. **Générer les 6 modèles** (`--modele tous`) et envoyer les aperçus PNG pour que le client choisisse.
5. **Lister au client les points à vérifier** : dates qui se chevauchent, infos manquantes, formulations adoucies.
6. **Corriger le JSON** et régénérer le modèle choisi.
7. **Livrer le PDF** après le solde.

### Confidentialité
Le dossier `cv-studio/clients/` est **exclu de Git** (`.gitignore`) :
les données des clients (téléphone, e-mail, adresse, photo) ne doivent
jamais être publiées sur GitHub. Seuls les exemples fictifs de
`cv-studio/exemples/` sont versionnés.
