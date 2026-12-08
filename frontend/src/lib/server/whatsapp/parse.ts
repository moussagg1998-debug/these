import type { Input } from './types';

/** Un message entrant, extrait du webhook Meta et ramené à ce que le bot comprend. */
export interface IncomingMessage {
  /** Identifiant Meta du message (sert à ignorer les doublons). */
  id: string;
  /** Numéro du client, format international sans « + ». */
  from: string;
  /** Prénom affiché sur le profil WhatsApp du client, s'il existe. */
  name?: string;
  /** « Phone number ID » du numéro du commerce qui a reçu le message. */
  phoneNumberId: string;
  input: Input;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string | undefined =>
  typeof v === 'string' && v.length > 0 ? v : undefined;

function toInput(m: Obj): Input | null {
  switch (m.type) {
    case 'text': {
      const body = isObj(m.text) ? str(m.text.body) : undefined;
      return body ? { type: 'text', text: body } : null;
    }
    case 'interactive': {
      const i = isObj(m.interactive) ? m.interactive : {};
      const reply = isObj(i.button_reply)
        ? i.button_reply
        : isObj(i.list_reply)
          ? i.list_reply
          : null;
      const id = reply ? str(reply.id) : undefined;
      return id ? { type: 'choice', id } : null;
    }
    case 'button': {
      // Bouton d'un message modèle (template).
      const b = isObj(m.button) ? m.button : {};
      const text = str(b.payload) ?? str(b.text);
      return text ? { type: 'text', text } : null;
    }
    default:
      // Images, audios, positions… : non gérés par la démo.
      return null;
  }
}

/**
 * Extrait les messages d'un webhook WhatsApp Cloud API. Ignore les accusés
 * de lecture (« statuses ») et les types non gérés ; renvoie aussi les
 * messages non gérés à part pour pouvoir répondre « je ne lis que le texte ».
 */
export function parseWebhook(payload: unknown): {
  messages: IncomingMessage[];
  unsupported: IncomingMessage[];
} {
  const messages: IncomingMessage[] = [];
  const unsupported: IncomingMessage[] = [];
  if (!isObj(payload) || payload.object !== 'whatsapp_business_account')
    return { messages, unsupported };

  for (const entry of arr(payload.entry)) {
    if (!isObj(entry)) continue;
    for (const change of arr(entry.changes)) {
      if (!isObj(change) || !isObj(change.value)) continue;
      const value = change.value;
      const phoneNumberId = isObj(value.metadata) ? str(value.metadata.phone_number_id) : undefined;
      if (!phoneNumberId) continue;
      const contacts = arr(value.contacts).filter(isObj);
      for (const m of arr(value.messages)) {
        if (!isObj(m)) continue;
        const id = str(m.id);
        const from = str(m.from);
        if (!id || !from) continue;
        const contact = contacts.find((c) => c.wa_id === from);
        const name = contact && isObj(contact.profile) ? str(contact.profile.name) : undefined;
        const input = toInput(m);
        const base = { id, from, phoneNumberId, ...(name ? { name } : {}) };
        if (input) messages.push({ ...base, input });
        else unsupported.push({ ...base, input: { type: 'text', text: '' } });
      }
    }
  }
  return { messages, unsupported };
}
