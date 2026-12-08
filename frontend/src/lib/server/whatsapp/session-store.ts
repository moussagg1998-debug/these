import 'server-only';
import { getRedis } from '@/lib/server/redis';
import { newSession } from './bot';
import type { Session } from './types';

// Une conversation sans message pendant 24 h repart de zéro (même durée que
// la fenêtre de service de WhatsApp).
const SESSION_TTL_S = 24 * 60 * 60;
const DEDUP_TTL_S = 48 * 60 * 60;
const MAX_MEMORY_ENTRIES = 5_000;

// Repli en mémoire si Upstash Redis n'est pas configuré : suffisant pour la
// démo, mais perdu à chaque redémarrage et non partagé entre instances.
const memSessions = new Map<string, { session: Session; expiresAt: number }>();
const memSeen = new Map<string, number>();

function prune<V>(map: Map<string, V>) {
  if (map.size <= MAX_MEMORY_ENTRIES) return;
  const oldest = map.keys().next().value;
  if (oldest !== undefined) map.delete(oldest);
}

const key = (scope: string, id: string) => `wa:session:${scope}:${id}`;

export async function loadSession(scope: string, id: string): Promise<Session> {
  const redis = getRedis();
  if (redis) {
    const stored = await redis.get<Session>(key(scope, id));
    return stored ?? newSession();
  }
  const hit = memSessions.get(key(scope, id));
  return hit && hit.expiresAt > Date.now() ? hit.session : newSession();
}

export async function saveSession(scope: string, id: string, session: Session): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.set(key(scope, id), session, { ex: SESSION_TTL_S });
    return;
  }
  memSessions.delete(key(scope, id));
  memSessions.set(key(scope, id), { session, expiresAt: Date.now() + SESSION_TTL_S * 1000 });
  prune(memSessions);
}

/**
 * Renvoie true la première fois qu'on voit ce message, false ensuite : Meta
 * renvoie parfois le même webhook, il ne faut pas répondre deux fois.
 */
export async function firstTimeSeen(messageId: string): Promise<boolean> {
  const redis = getRedis();
  if (redis) {
    const res = await redis.set(`wa:seen:${messageId}`, 1, { nx: true, ex: DEDUP_TTL_S });
    return res === 'OK';
  }
  if (memSeen.has(messageId)) return false;
  memSeen.set(messageId, Date.now());
  prune(memSeen);
  return true;
}
