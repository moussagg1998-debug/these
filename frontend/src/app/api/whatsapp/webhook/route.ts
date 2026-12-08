/**
 * Webhook WhatsApp Cloud API (Meta) pour le chatbot de commande.
 *
 * - GET  : vérification de l'URL par Meta (hub.mode / hub.verify_token / hub.challenge).
 * - POST : messages des clients. Le corps est lu en octets bruts et la
 *   signature `X-Hub-Signature-256` est vérifiée AVANT tout JSON.parse.
 *
 * Inerte tant que WHATSAPP_APP_SECRET / WHATSAPP_VERIFY_TOKEN ne sont pas définis.
 * Répond toujours 200 une fois la signature valide : sinon Meta renvoie le même
 * webhook en boucle. Les doublons sont ignorés grâce à l'identifiant du message.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { createLogger } from '@/lib/server/logger';
import { makeRequestContext, withRequestContext } from '@/lib/server/observability/request-context';
import { aiEnabled, claudeResponder } from '@/lib/server/whatsapp/ai';
import { handleMessage, orderForMerchant } from '@/lib/server/whatsapp/bot';
import { businessForPhoneNumberId } from '@/lib/server/whatsapp/business';
import { sendReplies } from '@/lib/server/whatsapp/cloud-api';
import { parseWebhook } from '@/lib/server/whatsapp/parse';
import { firstTimeSeen, loadSession, saveSession } from '@/lib/server/whatsapp/session-store';
import { verifyMetaSignature } from '@/lib/server/whatsapp/signature';

const log = createLogger();

function sameSecret(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function GET(req: NextRequest) {
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;
  if (!expected) return NextResponse.json({ error: 'WHATSAPP_NOT_CONFIGURED' }, { status: 404 });
  const p = req.nextUrl.searchParams;
  const token = p.get('hub.verify_token') ?? '';
  if (p.get('hub.mode') === 'subscribe' && sameSecret(token, expected)) {
    return new NextResponse(p.get('hub.challenge') ?? '', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });
  }
  return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
}

export async function POST(req: NextRequest) {
  const ctx = makeRequestContext(req.headers);
  return withRequestContext(ctx, async () => {
    const appSecret = process.env.WHATSAPP_APP_SECRET;
    if (!appSecret) return NextResponse.json({ error: 'WHATSAPP_NOT_CONFIGURED' }, { status: 503 });

    // Octets bruts d'abord : la signature porte sur le corps exact.
    const raw = Buffer.from(await req.arrayBuffer());
    if (!verifyMetaSignature(raw, req.headers.get('x-hub-signature-256'), appSecret)) {
      log.warn('whatsapp.webhook.bad_signature', {});
      return NextResponse.json({ error: 'INVALID_SIGNATURE' }, { status: 401 });
    }

    let payload: unknown;
    try {
      payload = JSON.parse(raw.toString('utf8'));
    } catch {
      return NextResponse.json({ ok: true });
    }

    const { messages, unsupported } = parseWebhook(payload);

    for (const m of unsupported) {
      const b = businessForPhoneNumberId(m.phoneNumberId);
      if (!b || !(await firstTimeSeen(m.id))) continue;
      await sendReplies(m.phoneNumberId, m.from, [
        {
          type: 'text',
          text: "🙏 Je ne lis que les messages écrits pour l'instant. Tapez *menu* pour commencer.",
        },
      ]);
    }

    for (const m of messages) {
      try {
        const b = businessForPhoneNumberId(m.phoneNumberId);
        if (!b) {
          log.warn('whatsapp.webhook.unknown_number', { phoneNumberId: m.phoneNumberId });
          continue;
        }
        if (!(await firstTimeSeen(m.id))) continue;

        const session = await loadSession(b.slug, m.from);
        const result = await handleMessage(b, session, m.input, {
          now: Date.now(),
          ...(aiEnabled(process.env.WHATSAPP_AI) ? { ai: claudeResponder } : {}),
        });
        await saveSession(b.slug, m.from, result.session);
        if (result.replies.length > 0) await sendReplies(m.phoneNumberId, m.from, result.replies);

        // Prévenir le commerçant (fonctionne si son numéro a écrit au bot dans les 24 h).
        const client = `${m.name ?? 'Client'} (+${m.from})`;
        if (b.notifierNumero && result.order) {
          await sendReplies(m.phoneNumberId, b.notifierNumero, [
            { type: 'text', text: orderForMerchant(b, result.order, client) },
          ]);
        }
        if (b.notifierNumero && result.handoff) {
          await sendReplies(m.phoneNumberId, b.notifierNumero, [
            {
              type: 'text',
              text: `🙋 ${client} veut parler à quelqu'un. Répondez-lui directement sur WhatsApp.`,
            },
          ]);
        }
        if (result.order)
          log.info('whatsapp.order.confirmed', {
            ref: result.order.ref,
            total: result.order.total,
          });
      } catch (error) {
        log.error('whatsapp.webhook.message_failed', {
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }

    return NextResponse.json({ ok: true });
  });
}
