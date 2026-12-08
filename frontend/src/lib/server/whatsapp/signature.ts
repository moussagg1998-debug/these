import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Vérifie l'en-tête `X-Hub-Signature-256` envoyé par Meta :
 * `sha256=` + HMAC-SHA256(app secret, corps brut). Le corps doit être lu en
 * octets bruts AVANT tout JSON.parse, sinon la signature ne correspond plus.
 */
export function verifyMetaSignature(
  rawBody: Buffer,
  header: string | null,
  appSecret: string,
): boolean {
  if (!header || !header.startsWith('sha256=')) return false;
  const expected = Buffer.from(
    `sha256=${createHmac('sha256', appSecret).update(rawBody).digest('hex')}`,
  );
  const received = Buffer.from(header);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
