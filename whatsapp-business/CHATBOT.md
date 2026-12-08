# Offres 2 et 3 : le chatbot WhatsApp qui prend les commandes

**Ce que tu vends :** un assistant qui répond aux clients du commerçant 24 h/24
sur WhatsApp. Il affiche le menu et les prix, remplit le panier, demande la
zone et l'adresse, calcule le total avec la livraison, puis envoie la commande
toute prête au commerçant.

| Offre | Contenu | Prix conseillé |
|---|---|---|
| **2. Chatbot menus** | Menu, panier, livraison, questions fréquentes, transfert à un humain | 50 000 à 75 000 F d'installation + 10 000 à 15 000 F/mois |
| **3. Chatbot + IA** | Tout l'offre 2, plus des réponses libres par Claude (« vous avez du thieb rouge ce soir ? ») | 75 000 à 100 000 F d'installation + 20 000 à 30 000 F/mois |

L'abonnement mensuel couvre l'hébergement, les mises à jour du menu et des
prix, et le suivi. C'est ce revenu qui s'accumule client après client.

---

## 1. Montrer la démo (sans rien configurer)

La page **`/demo/whatsapp`** imite WhatsApp pour un restaurant fictif,
« Chez Awa ». Elle marche sans compte Meta ni clé d'IA.

```bash
pnpm dev
```

Puis ouvre `http://localhost:3000/demo/whatsapp`. Une fois le site en ligne
(Vercel), ouvre `https://ton-site/demo/whatsapp` sur ton téléphone et donne-le
au commerçant.

**Le déroulé qui convainc (2 minutes) :**
1. Toucher **Choisir → Voir le menu**, prendre un burger et des boissons.
2. **Commander**, choisir le quartier, taper une adresse, **Confirmer**.
3. Montrer l'encadré **« Ce que reçoit le commerçant »** : la commande arrive
   déjà calculée, sans faute, même à 23 h.
4. Taper une question : « vous livrez à Pikine ? », « c'est ouvert à quelle
   heure ? ».
5. Toucher **Parler à quelqu'un** : le bot se tait et laisse la main au
   commerçant pendant 2 h.

---

## 2. Adapter le bot à un vrai commerçant

Tout est dans
[`frontend/src/lib/server/whatsapp/business.ts`](../frontend/src/lib/server/whatsapp/business.ts).
Copie l'objet `DEMO_BUSINESS`, puis change :
- `nom`, `description`, `adresse`, `horaires`, `paiement` ;
- `categories` et leurs `items` : prix en **FCFA entiers**, `id` uniques ;
- `zones` de livraison et leurs frais ;
- `faq` : mots-clés **sans accents, en minuscules**, et la réponse ;
- `phoneNumberId` : le « Phone number ID » donné par Meta (voir plus bas) ;
- `notifierNumero` : le numéro du commerçant qui reçoit les commandes,
  format `221771234567`.

Ajoute ensuite l'objet à la liste `BUSINESSES`. **Un seul serveur peut servir
plusieurs commerçants** : chacun a son numéro WhatsApp et son `phoneNumberId`.

Limites de WhatsApp à respecter (sinon le texte est coupé) : 10 catégories,
10 articles par catégorie, des noms de 24 caractères au plus.

---

## 3. Brancher le vrai WhatsApp (API Cloud de Meta)

### Ce qu'il faut
- Un **numéro dédié** au bot. Un numéro déjà utilisé dans l'application
  WhatsApp doit d'abord en être retiré : prévoir une nouvelle puce si le
  commerçant veut garder son WhatsApp Business sur son téléphone.
- Un compte **Meta Business** (business.facebook.com) au nom du commerçant.
- Le site déployé en **HTTPS** (Vercel).

### Les étapes
1. Sur **developers.facebook.com** : *Mes apps → Créer une app → Business*,
   puis ajouter le produit **WhatsApp**.
2. Dans **WhatsApp → Configuration de l'API** : ajouter le numéro, le vérifier
   par SMS et noter le **Phone number ID**.
3. Créer un **utilisateur système** dans Meta Business (*Paramètres →
   Utilisateurs système*), lui donner accès à l'app et générer un **jeton
   permanent** avec les permissions `whatsapp_business_messaging` et
   `whatsapp_business_management`.
4. Dans **Paramètres de l'app → Général**, noter la **clé secrète de l'app**.
5. Remplir les variables dans Vercel (*Settings → Environment Variables*) :

| Variable | Valeur |
|---|---|
| `WHATSAPP_VERIFY_TOKEN` | Un mot de passe que tu inventes, par exemple `awa-2026-secret` |
| `WHATSAPP_APP_SECRET` | La clé secrète de l'app (étape 4) |
| `WHATSAPP_ACCESS_TOKEN` | Le jeton permanent (étape 3) |
| `WHATSAPP_PHONE_NUMBER_ID` | Le Phone number ID (étape 2) |

6. Dans **WhatsApp → Configuration → Webhook** :
   - URL de rappel : `https://ton-site/api/whatsapp/webhook`
   - Jeton de vérification : la même valeur que `WHATSAPP_VERIFY_TOKEN`
   - S'abonner au champ **messages**.
7. Écrire « Bonjour » au numéro du bot depuis ton téléphone : le menu doit
   s'afficher.

**Important :** le commerçant doit écrire **une fois par jour** au bot depuis
son propre numéro (« ok ») pour recevoir les commandes. WhatsApp n'autorise
une entreprise à écrire librement que dans les 24 h qui suivent le dernier
message de la personne. Au-delà, il faudrait un modèle de message approuvé par
Meta (évolution possible).

Pour garder les paniers entre deux messages en production, configure aussi
**Upstash Redis** (`UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN`).
Sans Redis, les paniers restent en mémoire et peuvent se perdre.

---

## 4. Activer l'IA (offre 3)

| Variable | Valeur |
|---|---|
| `ANTHROPIC_API_KEY` | Ta clé, créée sur **console.anthropic.com** |
| `WHATSAPP_AI` | `1` pour le vrai WhatsApp |
| `WHATSAPP_DEMO_AI` | `1` pour l'activer aussi sur la page de démo publique |
| `WHATSAPP_AI_MODEL` | Facultatif. Par défaut `claude-opus-5-5` (le plus capable). `claude-haiku-5-5` coûte bien moins cher et suffit souvent pour un menu. |

Comment l'IA est encadrée :
- Elle ne connaît **que** les infos de `business.ts` et a pour consigne de ne
  jamais inventer de prix, de promo ou de délai.
- Elle ne prend pas la commande elle-même : elle renvoie vers le menu, où les
  prix sont calculés par le code et non par l'IA.
- Les questions fréquentes (`faq`) sont traitées **sans IA**, donc sans coût.
- Avec les modèles qui le permettent, un **repli automatique** côté serveur
  (`fallbacks: "default"`) est activé : si le modèle refuse une réponse,
  Anthropic réessaie avec un autre modèle.
- En cas de panne ou de clé absente, le bot revient simplement au menu.

**Coûts :** les conversations ouvertes par un client sont actuellement
gratuites côté Meta (vérifie leurs tarifs du moment). Pour l'IA, chaque
question libre coûte une petite fraction de franc avec Haiku, un peu plus avec
Opus : surveille ta consommation dans la console Anthropic le premier mois,
puis fixe l'abonnement en conséquence.

---

## 5. Fichiers du projet

| Fichier | Rôle |
|---|---|
| `frontend/src/lib/server/whatsapp/bot.ts` | Le moteur : écrans, panier, livraison, commande |
| `frontend/src/lib/server/whatsapp/business.ts` | La configuration de chaque commerçant |
| `frontend/src/lib/server/whatsapp/ai.ts` | Les réponses libres par Claude |
| `frontend/src/lib/server/whatsapp/cloud-api.ts` | L'envoi des messages à Meta |
| `frontend/src/lib/server/whatsapp/parse.ts` et `signature.ts` | La lecture et la vérification des webhooks de Meta |
| `frontend/src/lib/server/whatsapp/session-store.ts` | Les paniers (Redis, sinon mémoire) et l'anti-doublon |
| `frontend/src/app/api/whatsapp/webhook/route.ts` | Le webhook Meta |
| `frontend/src/app/api/whatsapp/demo/route.ts` et `frontend/src/app/demo/whatsapp/page.tsx` | Le simulateur de démo |

Tests : `pnpm --filter frontend exec vitest run src/lib/server/whatsapp`.
