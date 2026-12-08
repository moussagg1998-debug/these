import type { Business } from './types';

/**
 * Commerce fictif utilisé par la démo. Pour un vrai client, copier cet objet,
 * remplacer les infos et l'ajouter à `BUSINESSES` avec son `phoneNumberId`.
 */
export const DEMO_BUSINESS: Business = {
  slug: 'chez-awa',
  nom: 'Chez Awa',
  description:
    'Burgers, chawarmas et plats sénégalais faits maison à Sacré-Cœur. Livraison partout à Dakar 🛵',
  adresse: 'Sacré-Cœur 3, en face de la pharmacie, Dakar',
  horaires: 'Tous les jours de 11 h à 23 h',
  paiement:
    'Wave ou Orange Money au 77 000 00 00 (Chez Awa), ou en espèces à la livraison. Envoyez la capture du paiement ici 🙏',
  devise: 'FCFA',
  categories: [
    {
      id: 'burgers',
      nom: '🍔 Burgers',
      items: [
        {
          id: 'burger-poulet',
          nom: 'Burger poulet',
          prix: 2500,
          description: 'Poulet pané, salade, sauce maison',
        },
        {
          id: 'burger-boeuf',
          nom: 'Burger bœuf',
          prix: 3000,
          description: 'Steak haché, cheddar, oignons',
        },
        {
          id: 'burger-double',
          nom: 'Double cheese',
          prix: 4000,
          description: '2 steaks, double cheddar',
        },
      ],
    },
    {
      id: 'chawarmas',
      nom: '🌯 Chawarmas',
      items: [
        {
          id: 'chawarma-poulet',
          nom: 'Chawarma poulet',
          prix: 2000,
          description: 'Poulet mariné, crudités',
        },
        {
          id: 'chawarma-viande',
          nom: 'Chawarma viande',
          prix: 2500,
          description: 'Viande, frites, sauce',
        },
      ],
    },
    {
      id: 'plats',
      nom: '🍛 Plats du jour',
      items: [
        { id: 'thieb', nom: 'Thiéboudienne', prix: 2500, description: 'Riz au poisson, légumes' },
        { id: 'yassa', nom: 'Yassa poulet', prix: 2500, description: 'Poulet, oignons, citron' },
        { id: 'mafe', nom: 'Mafé', prix: 2500, description: "Viande, sauce d'arachide" },
      ],
    },
    {
      id: 'accompagnements',
      nom: '🍟 Accompagnements',
      items: [
        { id: 'frites', nom: 'Frites', prix: 1000 },
        { id: 'alloco', nom: 'Alloco', prix: 1000, description: 'Banane plantain frite' },
      ],
    },
    {
      id: 'boissons',
      nom: '🥤 Boissons',
      items: [
        { id: 'bissap', nom: 'Bissap 50 cl', prix: 500 },
        { id: 'bouye', nom: 'Bouye 50 cl', prix: 500 },
        { id: 'gingembre', nom: 'Gingembre 50 cl', prix: 500 },
        { id: 'eau', nom: 'Eau 50 cl', prix: 300 },
      ],
    },
  ],
  zones: [
    { id: 'z1', nom: 'Sacré-Cœur, Mermoz', frais: 500 },
    { id: 'z2', nom: 'Plateau, Médina, Fann', frais: 1000 },
    { id: 'z3', nom: 'Parcelles, Grand Yoff', frais: 1500 },
    { id: 'z4', nom: 'Pikine, Guédiawaye', frais: 2000 },
    { id: 'z0', nom: 'Je viens chercher', frais: 0 },
  ],
  faq: [
    {
      motsCles: ['horaire', 'heure', 'ouvert', 'ferme'],
      reponse: '⏰ Nous sommes ouverts tous les jours de 11 h à 23 h.',
    },
    {
      motsCles: ['adresse', 'ou etes', 'situe', 'localisation', 'position'],
      reponse: '📍 Nous sommes à Sacré-Cœur 3, en face de la pharmacie, Dakar.',
    },
    {
      motsCles: ['livr', 'delai', 'combien de temps'],
      reponse:
        '🛵 Nous livrons partout à Dakar en 30 à 60 minutes. Frais : 500 à 2 000 F selon le quartier.',
    },
    {
      motsCles: ['wave', 'orange money', 'payer', 'paiement', 'om'],
      reponse:
        '💳 Paiement par Wave ou Orange Money au 77 000 00 00 (Chez Awa), ou en espèces à la livraison.',
    },
    {
      motsCles: ['piment', 'epice', 'pimente'],
      reponse:
        '🌶️ Nos plats ne sont pas pimentés par défaut. Précisez « pimenté » dans votre adresse de livraison si vous le souhaitez !',
    },
  ],
};

/** Tous les commerces servis par ce serveur. */
export const BUSINESSES: Business[] = [DEMO_BUSINESS];

/** Trouve le commerce associé à un numéro WhatsApp (Phone number ID de Meta). */
export function businessForPhoneNumberId(phoneNumberId: string): Business | null {
  const match = BUSINESSES.find((b) => b.phoneNumberId === phoneNumberId);
  if (match) return match;
  // Un seul commerce configuré sans phoneNumberId : on le sert par défaut.
  const envDefault = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (envDefault && envDefault === phoneNumberId) return DEMO_BUSINESS;
  return null;
}
