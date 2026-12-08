import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyMetaSignature } from './signature';

const secret = 'app-secret';
const body = Buffer.from('{"object":"whatsapp_business_account"}');
const sign = (b: Buffer, s = secret) => `sha256=${createHmac('sha256', s).update(b).digest('hex')}`;

describe('verifyMetaSignature', () => {
  it('accepte une signature valide', () => {
    expect(verifyMetaSignature(body, sign(body), secret)).toBe(true);
  });
  it('refuse un corps modifié, un autre secret ou un en-tête absent', () => {
    expect(verifyMetaSignature(Buffer.from(`${body} `), sign(body), secret)).toBe(false);
    expect(verifyMetaSignature(body, sign(body, 'other'), secret)).toBe(false);
    expect(verifyMetaSignature(body, null, secret)).toBe(false);
    expect(verifyMetaSignature(body, 'sha1=abc', secret)).toBe(false);
  });
});
