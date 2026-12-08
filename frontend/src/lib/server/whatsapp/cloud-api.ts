import 'server-only';
import { createLogger } from '@/lib/server/logger';
import { LIMITS } from './bot';
import type { Reply } from './types';

const log = createLogger();

const cut = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1)}…`);

/** Transforme une réponse du bot en message WhatsApp Cloud API, limites comprises. */
export function toWhatsAppPayload(to: string, reply: Reply): Record<string, unknown> {
  const base = { messaging_product: 'whatsapp', recipient_type: 'individual', to };
  switch (reply.type) {
    case 'text':
      return { ...base, type: 'text', text: { body: cut(reply.text, 4096), preview_url: false } };
    case 'buttons':
      return {
        ...base,
        type: 'interactive',
        interactive: {
          type: 'button',
          body: { text: cut(reply.text, 1024) },
          action: {
            buttons: reply.buttons.slice(0, LIMITS.maxButtons).map((b) => ({
              type: 'reply',
              reply: { id: b.id, title: cut(b.title, LIMITS.buttonTitle) },
            })),
          },
        },
      };
    case 'list':
      return {
        ...base,
        type: 'interactive',
        interactive: {
          type: 'list',
          body: { text: cut(reply.text, 1024) },
          action: {
            button: cut(reply.button, LIMITS.buttonTitle),
            sections: reply.sections.map((s) => ({
              title: cut(s.title, LIMITS.rowTitle),
              rows: s.rows.slice(0, LIMITS.maxRows).map((r) => ({
                id: r.id,
                title: cut(r.title, LIMITS.rowTitle),
                ...(r.description
                  ? { description: cut(r.description, LIMITS.rowDescription) }
                  : {}),
              })),
            })),
          },
        },
      };
  }
}

export function cloudApiConfigured(): boolean {
  return Boolean(process.env.WHATSAPP_ACCESS_TOKEN);
}

/** Envoie les réponses une par une, dans l'ordre. Renvoie false au premier échec. */
export async function sendReplies(
  phoneNumberId: string,
  to: string,
  replies: Reply[],
): Promise<boolean> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!token) {
    log.warn('whatsapp.send.not_configured', {});
    return false;
  }
  const version = process.env.WHATSAPP_GRAPH_VERSION || 'v23.0';
  const url = `https://graph.facebook.com/${version}/${encodeURIComponent(phoneNumberId)}/messages`;
  for (const reply of replies) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(toWhatsAppPayload(to, reply)),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) {
        const detail = (await res.text()).slice(0, 500);
        log.error('whatsapp.send.failed', { status: res.status, detail });
        return false;
      }
    } catch (error) {
      log.error('whatsapp.send.error', {
        message: error instanceof Error ? error.message : String(error),
      });
      return false;
    }
  }
  return true;
}
