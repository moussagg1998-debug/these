// Moteur du chatbot : reçoit un message, renvoie les réponses et la nouvelle
// session. Pur (pas d'I/O) sauf l'appel optionnel à l'IA : il est donc testé
// sans WhatsApp, et partagé par le webhook Meta et le simulateur de démo.
import type {
  AiResponder,
  BotResult,
  Business,
  ButtonOption,
  CartLine,
  Input,
  MenuItem,
  OrderSummary,
  Reply,
  Session,
} from './types';

export const HUMAN_MODE_MS = 2 * 60 * 60 * 1000;
const MAX_HISTORY = 10;

// Limites imposées par WhatsApp aux messages interactifs.
export const LIMITS = {
  buttonTitle: 20,
  rowTitle: 24,
  rowDescription: 72,
  maxButtons: 3,
  maxRows: 10,
};

export function newSession(): Session {
  return { step: 'idle', cart: [], history: [] };
}

export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function money(n: number, b: Business): string {
  const digits = String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${digits} ${b.devise === 'FCFA' ? 'F' : b.devise}`;
}

const cut = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1)}…`);

function findItem(b: Business, id: string): MenuItem | undefined {
  for (const c of b.categories) {
    const it = c.items.find((i) => i.id === id);
    if (it) return it;
  }
  return undefined;
}

function cartTotal(b: Business, cart: CartLine[]): number {
  return cart.reduce((sum, l) => sum + (findItem(b, l.itemId)?.prix ?? 0) * l.qty, 0);
}

function cartLines(b: Business, cart: CartLine[]): string {
  return cart
    .map((l) => {
      const it = findItem(b, l.itemId);
      return it ? `• ${l.qty} × ${it.nom} — ${money(it.prix * l.qty, b)}` : null;
    })
    .filter(Boolean)
    .join('\n');
}

// ── Écrans ────────────────────────────────────────────────────────────────

function mainMenu(b: Business, intro?: string): Reply {
  return {
    type: 'list',
    text:
      intro ??
      `Bonjour 👋 Bienvenue chez *${b.nom}* !\n${b.description}\n\nQue souhaitez-vous faire ?`,
    button: 'Choisir',
    sections: [
      {
        title: 'Menu principal',
        rows: [
          { id: 'main:menu', title: '🍔 Voir le menu', description: 'Nos plats et nos prix' },
          { id: 'main:cart', title: '🛒 Mon panier', description: 'Voir ou valider ma commande' },
          { id: 'main:info', title: '📍 Horaires et adresse' },
          { id: 'main:delivery', title: '🛵 Livraison, paiement' },
          {
            id: 'main:human',
            title: "🙋 Parler à quelqu'un",
            description: "Un membre de l'équipe vous répond",
          },
        ],
      },
    ],
  };
}

function categoriesMenu(b: Business): Reply {
  return {
    type: 'list',
    text: '📋 Voici notre menu. Choisissez une catégorie :',
    button: 'Voir le menu',
    sections: [
      {
        title: 'Catégories',
        rows: b.categories.slice(0, LIMITS.maxRows).map((c) => ({
          id: `cat:${c.id}`,
          title: cut(c.nom, LIMITS.rowTitle),
          description: `${c.items.length} choix`,
        })),
      },
    ],
  };
}

function categoryItems(b: Business, catId: string): Reply | null {
  const c = b.categories.find((x) => x.id === catId);
  if (!c) return null;
  return {
    type: 'list',
    text: `${c.nom}\nTouchez un article pour l'ajouter à votre panier :`,
    button: 'Choisir',
    sections: [
      {
        title: cut(c.nom.replace(/^\P{L}+/u, ''), LIMITS.rowTitle),
        rows: c.items.slice(0, LIMITS.maxRows).map((i) => ({
          id: `item:${i.id}`,
          title: cut(i.nom, LIMITS.rowTitle),
          description: cut(
            [money(i.prix, b), i.description].filter(Boolean).join(' · '),
            LIMITS.rowDescription,
          ),
        })),
      },
    ],
  };
}

function afterAddButtons(): ButtonOption[] {
  return [
    { id: 'cart:checkout', title: '✅ Commander' },
    { id: 'cart:more', title: '➕ Autre chose' },
    { id: 'main:cart', title: '🛒 Voir le panier' },
  ];
}

function cartView(b: Business, s: Session): Reply {
  if (s.cart.length === 0) {
    return {
      type: 'buttons',
      text: '🛒 Votre panier est vide pour le moment.',
      buttons: [{ id: 'main:menu', title: '🍔 Voir le menu' }],
    };
  }
  return {
    type: 'buttons',
    text: `🛒 *Votre panier*\n${cartLines(b, s.cart)}\n\nSous-total : *${money(cartTotal(b, s.cart), b)}*`,
    buttons: [
      { id: 'cart:checkout', title: '✅ Commander' },
      { id: 'cart:more', title: '➕ Autre chose' },
      { id: 'cart:clear', title: '🗑️ Vider' },
    ],
  };
}

function zonesMenu(b: Business): Reply {
  return {
    type: 'list',
    text: '🛵 Où faut-il livrer ?',
    button: 'Choisir la zone',
    sections: [
      {
        title: 'Zones de livraison',
        rows: b.zones.slice(0, LIMITS.maxRows).map((z) => ({
          id: `zone:${z.id}`,
          title: cut(z.nom, LIMITS.rowTitle),
          description: z.frais > 0 ? `Livraison : ${money(z.frais, b)}` : 'Gratuit',
        })),
      },
    ],
  };
}

function summarize(b: Business, s: Session, ref: string): OrderSummary | null {
  const zone = b.zones.find((z) => z.id === s.zoneId);
  if (!zone || s.cart.length === 0) return null;
  const lines = s.cart.flatMap((l) => {
    const it = findItem(b, l.itemId);
    return it ? [{ nom: it.nom, qty: l.qty, total: it.prix * l.qty }] : [];
  });
  const sousTotal = lines.reduce((x, l) => x + l.total, 0);
  return {
    ref,
    lines,
    sousTotal,
    livraison: zone.frais,
    total: sousTotal + zone.frais,
    zone: zone.nom,
    adresse: s.address ?? '',
  };
}

function recap(b: Business, s: Session): Reply {
  const o = summarize(b, s, '');
  const body = o
    ? `🧾 *Récapitulatif*\n${cartLines(b, s.cart)}\n\nSous-total : ${money(o.sousTotal, b)}\nLivraison (${o.zone}) : ${money(
        o.livraison,
        b,
      )}\n*Total : ${money(o.total, b)}*\n📍 ${o.adresse}\n\nOn valide ?`
    : 'Votre panier est vide.';
  return {
    type: 'buttons',
    text: body,
    buttons: [
      { id: 'confirm:yes', title: '✅ Confirmer' },
      { id: 'confirm:edit', title: '✏️ Modifier' },
      { id: 'confirm:cancel', title: '❌ Annuler' },
    ],
  };
}

/** Résumé envoyé au commerçant quand une commande est confirmée. */
export function orderForMerchant(b: Business, o: OrderSummary, client: string): string {
  const lines = o.lines.map((l) => `• ${l.qty} × ${l.nom} — ${money(l.total, b)}`).join('\n');
  return `🔔 *Nouvelle commande ${o.ref}*\nClient : ${client}\n${lines}\nLivraison (${o.zone}) : ${money(
    o.livraison,
    b,
  )}\n*Total : ${money(o.total, b)}*\n📍 ${o.adresse}`;
}

// Copie de la session sans certains champs facultatifs (exactOptionalPropertyTypes).
function without(
  s: Session,
  ...keys: ('pendingItemId' | 'zoneId' | 'address' | 'humanUntil')[]
): Session {
  const copy = { ...s };
  for (const k of keys) delete copy[k];
  return copy;
}

// ── Moteur ────────────────────────────────────────────────────────────────

const GREETING =
  /^(bonjour|bonsoir|salut|slt|bjr|hello|hi|coucou|cc|salam|asalamalekoum|salamalekoum|nanga def|menu|accueil|start|0)\b/;

export interface HandleOptions {
  now: number;
  ai?: AiResponder;
}

export async function handleMessage(
  b: Business,
  session: Session,
  input: Input,
  opts: HandleOptions,
): Promise<BotResult> {
  let s: Session = { ...session, cart: [...session.cart], history: [...session.history] };

  // Mode humain : le bot se tait, sauf si le client tape « menu » ou si le délai est passé.
  if (s.step === 'human') {
    const wantsBot = input.type === 'text' && normalize(input.text) === 'menu';
    if (!wantsBot && s.humanUntil !== undefined && opts.now < s.humanUntil)
      return { session: s, replies: [] };
    s = { ...without(s, 'humanUntil'), step: 'idle' };
    if (wantsBot) return { session: s, replies: [mainMenu(b)] };
  }

  if (input.type === 'choice') return handleChoice(b, s, input.id, opts);
  return handleText(b, s, input.text, opts);
}

function handleChoice(b: Business, s: Session, id: string, opts: HandleOptions): BotResult {
  const [kind, value = ''] = id.split(':', 2) as [string, string | undefined];

  switch (
    `${kind}:${kind === 'cat' || kind === 'item' || kind === 'qty' || kind === 'zone' ? '*' : value}`
  ) {
    case 'main:menu':
    case 'cart:more':
      return { session: { ...s, step: 'idle' }, replies: [categoriesMenu(b)] };
    case 'main:cart':
    case 'confirm:edit':
      return { session: { ...s, step: 'idle' }, replies: [cartView(b, s)] };
    case 'main:info':
      return {
        session: s,
        replies: [
          {
            type: 'buttons',
            text: `📍 ${b.adresse}\n⏰ ${b.horaires}`,
            buttons: [{ id: 'main:menu', title: '🍔 Voir le menu' }],
          },
        ],
      };
    case 'main:delivery': {
      const zones = b.zones
        .map((z) => `• ${z.nom} : ${z.frais > 0 ? money(z.frais, b) : 'gratuit'}`)
        .join('\n');
      return {
        session: s,
        replies: [
          {
            type: 'buttons',
            text: `🛵 *Livraison*\n${zones}\n\n💳 *Paiement*\n${b.paiement}`,
            buttons: [{ id: 'main:menu', title: '🍔 Voir le menu' }],
          },
        ],
      };
    }
    case 'main:human':
      return {
        session: { ...s, step: 'human', humanUntil: opts.now + HUMAN_MODE_MS },
        replies: [
          {
            type: 'text',
            text: "🙋 Très bien ! Un membre de l'équipe vous répond ici dès que possible.\n(Tapez *menu* pour revenir à l'assistant.)",
          },
        ],
        handoff: true,
      };
    case 'cat:*': {
      const r = categoryItems(b, value);
      return { session: s, replies: [r ?? categoriesMenu(b)] };
    }
    case 'item:*': {
      const it = findItem(b, value);
      if (!it) return { session: s, replies: [categoriesMenu(b)] };
      return {
        session: { ...s, step: 'qty', pendingItemId: it.id },
        replies: [
          {
            type: 'buttons',
            text: `${it.nom} — ${money(it.prix, b)}\nCombien en voulez-vous ? (ou tapez un nombre)`,
            buttons: [
              { id: 'qty:1', title: '1' },
              { id: 'qty:2', title: '2' },
              { id: 'qty:3', title: '3' },
            ],
          },
        ],
      };
    }
    case 'qty:*':
      return addToCart(b, s, Number(value));
    case 'cart:clear':
      return {
        session: { ...s, cart: [], step: 'idle' },
        replies: [
          {
            type: 'buttons',
            text: '🗑️ Panier vidé.',
            buttons: [{ id: 'main:menu', title: '🍔 Voir le menu' }],
          },
        ],
      };
    case 'cart:checkout':
      if (s.cart.length === 0) return { session: s, replies: [cartView(b, s)] };
      return { session: { ...s, step: 'idle' }, replies: [zonesMenu(b)] };
    case 'zone:*': {
      const z = b.zones.find((x) => x.id === value);
      if (!z || s.cart.length === 0) return { session: s, replies: [cartView(b, s)] };
      if (z.frais === 0) {
        const next: Session = {
          ...s,
          zoneId: z.id,
          address: 'À emporter (retrait sur place)',
          step: 'confirm',
        };
        return { session: next, replies: [recap(b, next)] };
      }
      return {
        session: { ...s, zoneId: z.id, step: 'address' },
        replies: [
          {
            type: 'text',
            text: '📍 Envoyez votre adresse précise (quartier, rue, repère) et un numéro joignable si différent de celui-ci.',
          },
        ],
      };
    }
    case 'confirm:yes': {
      const ref = `CMD-${opts.now.toString(36).slice(-5).toUpperCase()}`;
      const order = summarize(b, s, ref);
      if (!order) return { session: s, replies: [cartView(b, s)] };
      return {
        session: { ...without(s, 'pendingItemId', 'zoneId', 'address'), cart: [], step: 'idle' },
        replies: [
          {
            type: 'text',
            text: `🎉 Commande *${ref}* confirmée ! Total : *${money(order.total, b)}*.\n\n💳 ${b.paiement}\n\nNous vous prévenons dès qu'elle part. Merci pour votre confiance 🙏`,
          },
        ],
        order,
      };
    }
    case 'confirm:cancel':
      return {
        session: { ...s, cart: [], step: 'idle' },
        replies: [mainMenu(b, '❌ Commande annulée. Autre chose ?')],
      };
    default:
      return { session: s, replies: [mainMenu(b)] };
  }
}

function addToCart(b: Business, s: Session, qty: number): BotResult {
  const it = s.pendingItemId ? findItem(b, s.pendingItemId) : undefined;
  if (!it || !Number.isInteger(qty) || qty < 1 || qty > 50) {
    return { session: { ...s, step: 'idle' }, replies: [categoriesMenu(b)] };
  }
  const existing = s.cart.find((l) => l.itemId === it.id);
  const cart = existing
    ? s.cart.map((l) => (l.itemId === it.id ? { ...l, qty: l.qty + qty } : l))
    : [...s.cart, { itemId: it.id, qty }];
  const next: Session = { ...without(s, 'pendingItemId'), cart, step: 'idle' };
  return {
    session: next,
    replies: [
      {
        type: 'buttons',
        text: `✅ ${qty} × ${it.nom} ajouté${qty > 1 ? 's' : ''} au panier.\nSous-total : *${money(cartTotal(b, cart), b)}*`,
        buttons: afterAddButtons(),
      },
    ],
  };
}

const MAIN_BY_DIGIT: Record<string, string> = {
  '1': 'main:menu',
  '2': 'main:cart',
  '3': 'main:info',
  '4': 'main:delivery',
  '5': 'main:human',
};

async function handleText(
  b: Business,
  s: Session,
  raw: string,
  opts: HandleOptions,
): Promise<BotResult> {
  const text = raw.trim().slice(0, 500);
  const n = normalize(text);

  if (s.step === 'qty' && /^\d{1,2}$/.test(n)) return addToCart(b, s, Number(n));

  if (GREETING.test(n)) return { session: { ...s, step: 'idle' }, replies: [mainMenu(b)] };

  if (s.step === 'address' && n.length >= 5) {
    const next: Session = { ...s, address: text, step: 'confirm' };
    return { session: next, replies: [recap(b, next)] };
  }

  if (s.step === 'idle' && MAIN_BY_DIGIT[n]) return handleChoice(b, s, MAIN_BY_DIGIT[n]!, opts);

  if (/^(je veux |)command/.test(n) || n === 'carte' || n.includes('voir le menu')) {
    return { session: s, replies: [categoriesMenu(b)] };
  }

  const faq = b.faq.find((f) => f.motsCles.some((k) => n.includes(k)));
  const history = [...s.history, { role: 'user' as const, text }].slice(-MAX_HISTORY);

  if (!faq && opts.ai) {
    const answer = await opts.ai(text, b, s.history);
    if (answer) {
      return {
        session: {
          ...s,
          history: [...history, { role: 'assistant' as const, text: answer }].slice(-MAX_HISTORY),
        },
        replies: [
          {
            type: 'buttons',
            text: answer,
            buttons: [
              { id: 'main:menu', title: '🍔 Voir le menu' },
              { id: 'main:human', title: '🙋 Un humain' },
            ],
          },
        ],
      };
    }
  }

  if (faq) {
    const buttons: ButtonOption[] = [{ id: 'main:menu', title: '🍔 Voir le menu' }];
    if (s.cart.length > 0) buttons.push({ id: 'cart:checkout', title: '✅ Commander' });
    return {
      session: {
        ...s,
        history: [...history, { role: 'assistant' as const, text: faq.reponse }].slice(
          -MAX_HISTORY,
        ),
      },
      replies: [{ type: 'buttons', text: faq.reponse, buttons }],
    };
  }

  return {
    session: { ...s, history },
    replies: [mainMenu(b, "🤔 Je n'ai pas bien compris. Voici ce que je peux faire pour vous :")],
  };
}
