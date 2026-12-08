import { describe, expect, it, vi } from 'vitest';
import {
  HUMAN_MODE_MS,
  handleMessage,
  money,
  newSession,
  normalize,
  orderForMerchant,
} from './bot';
import { DEMO_BUSINESS as b } from './business';
import type { Input, Reply, Session } from './types';

const now = 1_800_000_000_000;
const text = (t: string): Input => ({ type: 'text', text: t });
const choice = (id: string): Input => ({ type: 'choice', id });

async function run(inputs: Input[], start: Session = newSession()) {
  let session = start;
  let last = await handleMessage(b, session, inputs[0]!, { now });
  session = last.session;
  for (const input of inputs.slice(1)) {
    last = await handleMessage(b, session, input, { now });
    session = last.session;
  }
  return last;
}

const ids = (r: Reply): string[] =>
  r.type === 'buttons'
    ? r.buttons.map((x) => x.id)
    : r.type === 'list'
      ? r.sections.flatMap((s) => s.rows.map((x) => x.id))
      : [];

describe('whatsapp bot', () => {
  it('normalise les accents et la casse', () => {
    expect(normalize("  Où ÊTES-vous l'adresse ")).toBe('ou etes-vous l adresse');
  });

  it('formate les montants en FCFA', () => {
    expect(money(12500, b)).toBe('12 500 F');
  });

  it('accueille avec le menu principal', async () => {
    const r = await run([text('Bonjour')]);
    expect(r.replies[0]?.type).toBe('list');
    expect(ids(r.replies[0]!)).toContain('main:menu');
  });

  it('prend une commande complète avec livraison', async () => {
    const r = await run([
      text('salut'),
      choice('main:menu'),
      choice('cat:burgers'),
      choice('item:burger-poulet'),
      choice('qty:2'),
      choice('cart:more'),
      choice('cat:boissons'),
      choice('item:bissap'),
      text('3'),
      choice('cart:checkout'),
      choice('zone:z2'),
      text('Médina rue 11 x 22, près de la mosquée'),
    ]);
    expect(r.session.step).toBe('confirm');
    expect(r.replies[0]?.text).toContain('Total : 7 500 F'); // 2×2500 + 3×500 + 1000

    const done = await handleMessage(b, r.session, choice('confirm:yes'), { now });
    expect(done.order).toMatchObject({
      sousTotal: 6500,
      livraison: 1000,
      total: 7500,
      zone: 'Plateau, Médina, Fann',
    });
    expect(done.order?.ref).toMatch(/^CMD-[A-Z0-9]{5}$/);
    expect(done.session.cart).toEqual([]);
    expect(done.session.zoneId).toBeUndefined();
    expect(orderForMerchant(b, done.order!, 'Fatou (+221770000000)')).toContain(
      'Nouvelle commande',
    );
  });

  it('cumule les quantités du même article', async () => {
    const r = await run([
      choice('item:frites'),
      choice('qty:1'),
      choice('item:frites'),
      choice('qty:2'),
    ]);
    expect(r.session.cart).toEqual([{ itemId: 'frites', qty: 3 }]);
  });

  it("saute l'adresse pour un retrait sur place", async () => {
    const r = await run([
      choice('item:eau'),
      choice('qty:1'),
      choice('cart:checkout'),
      choice('zone:z0'),
    ]);
    expect(r.session.step).toBe('confirm');
    expect(r.session.address).toContain('emporter');
  });

  it('refuse de valider un panier vide', async () => {
    const r = await run([choice('cart:checkout')]);
    expect(r.replies[0]?.text).toContain('vide');
  });

  it('répond aux questions fréquentes sans IA', async () => {
    const r = await run([text('Vous êtes ouverts à quelle heure ?')]);
    expect(r.replies[0]?.text).toContain('11 h à 23 h');
  });

  it("utilise l'IA pour les questions inconnues, avec l'historique", async () => {
    const ai = vi.fn().mockResolvedValue('Oui, le thiéboudienne est disponible ce soir 🍛');
    const r = await handleMessage(b, newSession(), text('vous avez du thieb rouge ?'), { now, ai });
    expect(ai).toHaveBeenCalledWith('vous avez du thieb rouge ?', b, []);
    expect(r.replies[0]?.text).toContain('thiéboudienne');
    expect(r.session.history).toHaveLength(2);
  });

  it("retombe sur le menu si l'IA échoue", async () => {
    const r = await handleMessage(b, newSession(), text('blabla xyz'), {
      now,
      ai: async () => null,
    });
    expect(r.replies[0]?.text).toContain('pas bien compris');
  });

  it('se tait en mode humain puis reprend avec « menu »', async () => {
    const h = await run([choice('main:human')]);
    expect(h.handoff).toBe(true);
    const silent = await handleMessage(b, h.session, text('allo ?'), { now: now + 1000 });
    expect(silent.replies).toEqual([]);
    const back = await handleMessage(b, h.session, text('Menu'), { now: now + 1000 });
    expect(back.session.step).toBe('idle');
    expect(back.replies).toHaveLength(1);
    const later = await handleMessage(b, h.session, text('bonjour'), {
      now: now + HUMAN_MODE_MS + 1,
    });
    expect(later.session.step).toBe('idle');
    expect(later.session.humanUntil).toBeUndefined();
  });

  it('respecte les limites WhatsApp des listes et boutons', async () => {
    const screens = await Promise.all(
      ['main:menu', ...b.categories.map((c) => `cat:${c.id}`)].map((id) =>
        handleMessage(b, newSession(), choice(id), { now }),
      ),
    );
    for (const { replies } of screens) {
      for (const r of replies) {
        if (r.type === 'list') {
          for (const row of r.sections.flatMap((s) => s.rows)) {
            expect(row.title.length).toBeLessThanOrEqual(24);
            expect((row.description ?? '').length).toBeLessThanOrEqual(72);
          }
        }
        if (r.type === 'buttons') expect(r.buttons.length).toBeLessThanOrEqual(3);
      }
    }
  });
});
