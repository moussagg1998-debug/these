// Types partagés du chatbot WhatsApp (moteur, API Meta, simulateur).

export interface MenuItem {
  id: string;
  nom: string;
  /** Prix en FCFA (entier, pas de décimales). */
  prix: number;
  description?: string;
}

export interface MenuCategory {
  id: string;
  nom: string;
  items: MenuItem[];
}

export interface DeliveryZone {
  id: string;
  nom: string;
  /** Frais de livraison en FCFA (entier). */
  frais: number;
}

export interface FaqEntry {
  /** Mots-clés (sans accents, en minuscules) qui déclenchent la réponse. */
  motsCles: string[];
  reponse: string;
}

/** Configuration d'un commerce : tout ce que le bot sait et peut vendre. */
export interface Business {
  slug: string;
  nom: string;
  description: string;
  adresse: string;
  horaires: string;
  /** Instructions de paiement (Wave, Orange Money, espèces…). */
  paiement: string;
  devise: string;
  categories: MenuCategory[];
  zones: DeliveryZone[];
  faq: FaqEntry[];
  /** Identifiant du numéro WhatsApp chez Meta (« Phone number ID »). */
  phoneNumberId?: string;
  /** Numéro du commerçant (format international sans +) qui reçoit les commandes. */
  notifierNumero?: string;
}

export interface ButtonOption {
  id: string;
  title: string;
}

export interface ListRow {
  id: string;
  title: string;
  description?: string;
}

export interface ListSection {
  title: string;
  rows: ListRow[];
}

/** Ce que le bot envoie. Calqué sur les messages interactifs de WhatsApp. */
export type Reply =
  | { type: 'text'; text: string }
  | { type: 'buttons'; text: string; buttons: ButtonOption[] }
  | { type: 'list'; text: string; button: string; sections: ListSection[] };

/** Ce que le client envoie : du texte libre, ou un choix (bouton / ligne de liste). */
export type Input = { type: 'text'; text: string } | { type: 'choice'; id: string };

export interface CartLine {
  itemId: string;
  qty: number;
}

export type Step = 'idle' | 'qty' | 'address' | 'confirm' | 'human';

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface Session {
  step: Step;
  cart: CartLine[];
  pendingItemId?: string;
  zoneId?: string;
  address?: string;
  /** Mode « humain » : le bot se tait jusqu'à cette date (ms). */
  humanUntil?: number;
  /** Derniers échanges en texte libre, pour le contexte de l'IA. */
  history: ChatTurn[];
}

export interface OrderLine {
  nom: string;
  qty: number;
  total: number;
}

export interface OrderSummary {
  ref: string;
  lines: OrderLine[];
  sousTotal: number;
  livraison: number;
  total: number;
  zone: string;
  adresse: string;
}

export interface BotResult {
  session: Session;
  replies: Reply[];
  /** Présent quand le client vient de confirmer une commande. */
  order?: OrderSummary;
  /** Vrai quand le client demande à parler à quelqu'un. */
  handoff?: boolean;
}

/** Réponse libre générée par l'IA, ou null si l'IA est désactivée / en échec. */
export type AiResponder = (
  question: string,
  business: Business,
  history: ChatTurn[],
) => Promise<string | null>;
