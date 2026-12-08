import { describe, expect, it } from 'vitest';
import { parseWebhook } from './parse';

const wrap = (messages: unknown[], contacts: unknown[] = []) => ({
  object: 'whatsapp_business_account',
  entry: [
    {
      id: 'WABA',
      changes: [
        {
          field: 'messages',
          value: {
            messaging_product: 'whatsapp',
            metadata: { phone_number_id: 'PNID' },
            contacts,
            messages,
          },
        },
      ],
    },
  ],
});

describe('parseWebhook', () => {
  it('extrait texte, bouton et ligne de liste', () => {
    const { messages } = parseWebhook(
      wrap(
        [
          { id: 'm1', from: '221770000000', type: 'text', text: { body: 'Bonjour' } },
          {
            id: 'm2',
            from: '221770000000',
            type: 'interactive',
            interactive: { type: 'button_reply', button_reply: { id: 'qty:2', title: '2' } },
          },
          {
            id: 'm3',
            from: '221770000000',
            type: 'interactive',
            interactive: {
              type: 'list_reply',
              list_reply: { id: 'cat:burgers', title: 'Burgers' },
            },
          },
        ],
        [{ wa_id: '221770000000', profile: { name: 'Fatou' } }],
      ),
    );
    expect(messages).toEqual([
      {
        id: 'm1',
        from: '221770000000',
        name: 'Fatou',
        phoneNumberId: 'PNID',
        input: { type: 'text', text: 'Bonjour' },
      },
      {
        id: 'm2',
        from: '221770000000',
        name: 'Fatou',
        phoneNumberId: 'PNID',
        input: { type: 'choice', id: 'qty:2' },
      },
      {
        id: 'm3',
        from: '221770000000',
        name: 'Fatou',
        phoneNumberId: 'PNID',
        input: { type: 'choice', id: 'cat:burgers' },
      },
    ]);
  });

  it('met de côté les images et ignore les accusés de lecture', () => {
    const payload = wrap([{ id: 'm4', from: '221', type: 'image', image: { id: 'x' } }]);
    const { messages, unsupported } = parseWebhook(payload);
    expect(messages).toEqual([]);
    expect(unsupported.map((m) => m.id)).toEqual(['m4']);
    expect(
      parseWebhook({
        object: 'whatsapp_business_account',
        entry: [{ changes: [{ value: { statuses: [{}] } }] }],
      }).messages,
    ).toEqual([]);
  });

  it('ignore les charges inattendues', () => {
    expect(parseWebhook(null).messages).toEqual([]);
    expect(parseWebhook({ object: 'page' }).messages).toEqual([]);
  });
});
