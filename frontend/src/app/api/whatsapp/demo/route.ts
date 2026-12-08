/**
 * Simulateur du chatbot pour faire la démo aux commerçants, sans WhatsApp ni
 * compte Meta : la page /demo/whatsapp envoie ici les messages, le même moteur
 * que le vrai webhook répond. Commerce fictif « Chez Awa ».
 *
 * L'IA n'est utilisée que si WHATSAPP_DEMO_AI=1 (et ANTHROPIC_API_KEY défini),
 * pour ne pas laisser une page publique consommer des crédits sans le vouloir.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { verifyCsrf } from '@/lib/server/auth';
import { makeRequestContext, withRequestContext } from '@/lib/server/observability/request-context';
import {
  MemoryRateLimitStore,
  RedisRateLimitStore,
  type RateLimitStore,
} from '@/lib/server/rate-limit-store';
import { getRedis } from '@/lib/server/redis';
import { aiEnabled, claudeResponder } from '@/lib/server/whatsapp/ai';
import { handleMessage } from '@/lib/server/whatsapp/bot';
import { DEMO_BUSINESS } from '@/lib/server/whatsapp/business';
import { loadSession, saveSession } from '@/lib/server/whatsapp/session-store';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 120;

let limiter: RateLimitStore | null = null;
function getLimiter(): RateLimitStore {
  if (!limiter) {
    const redis = getRedis();
    limiter = redis
      ? new RedisRateLimitStore({ redis, prefix: 'rl:wa-demo:', windowMs: WINDOW_MS })
      : new MemoryRateLimitStore({ windowMs: WINDOW_MS });
  }
  return limiter;
}

function clientIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0]!.trim();
  return req.headers.get('x-real-ip') ?? 'unknown';
}

const Body = z.object({
  sessionId: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/),
  input: z.discriminatedUnion('type', [
    z.object({ type: z.literal('text'), text: z.string().trim().min(1).max(500) }),
    z.object({ type: z.literal('choice'), id: z.string().min(1).max(64) }),
  ]),
});

export async function POST(req: NextRequest) {
  const ctx = makeRequestContext(req.headers);
  return withRequestContext(ctx, async () => {
    const csrf = verifyCsrf(req);
    if (csrf) return csrf;

    const { totalHits } = await getLimiter().increment(clientIp(req));
    if (totalHits > MAX_PER_WINDOW) {
      return NextResponse.json(
        { error: 'Trop de messages, réessayez dans quelques minutes.', code: 'RATE_LIMITED' },
        { status: 429 },
      );
    }

    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success)
      return NextResponse.json(
        { error: 'Requête invalide', code: 'VALIDATION_ERROR' },
        { status: 400 },
      );

    const { sessionId, input } = parsed.data;
    const session = await loadSession('demo', sessionId);
    const result = await handleMessage(DEMO_BUSINESS, session, input, {
      now: Date.now(),
      ...(aiEnabled(process.env.WHATSAPP_DEMO_AI) ? { ai: claudeResponder } : {}),
    });
    await saveSession('demo', sessionId, result.session);

    return NextResponse.json({
      business: { nom: DEMO_BUSINESS.nom, description: DEMO_BUSINESS.description },
      replies: result.replies,
      order: result.order ?? null,
      handoff: result.handoff ?? false,
    });
  });
}
