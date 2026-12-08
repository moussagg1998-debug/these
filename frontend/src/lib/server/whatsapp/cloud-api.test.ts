import { describe, expect, it } from 'vitest';
import { toWhatsAppPayload } from './cloud-api';

describe('toWhatsAppPayload', () => {
  it('coupe les titres trop longs et limite à 3 boutons', () => {
    const p = toWhatsAppPayload('221770000000', {
      type: 'buttons',
      text: 'Choix',
      buttons: [
        { id: 'a', title: 'Un titre beaucoup trop long pour WhatsApp' },
        { id: 'b', title: 'B' },
        { id: 'c', title: 'C' },
        { id: 'd', title: 'D' },
      ],
    }) as { interactive: { action: { buttons: { reply: { title: string } }[] } } };
    expect(p.interactive.action.buttons).toHaveLength(3);
    expect(p.interactive.action.buttons[0]!.reply.title.length).toBeLessThanOrEqual(20);
  });

  it('construit un message liste', () => {
    const p = toWhatsAppPayload('221', {
      type: 'list',
      text: 'Menu',
      button: 'Voir',
      sections: [{ title: 'S', rows: [{ id: 'x', title: 'X' }] }],
    });
    expect(p).toMatchObject({
      type: 'interactive',
      interactive: { type: 'list', action: { button: 'Voir' } },
    });
  });
});
