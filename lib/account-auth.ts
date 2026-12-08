import { createHmac } from 'node:crypto';
import { getSupabaseAdmin } from '@/lib/supabase';

const RATE_LIMIT_SECRET = process.env.NEXTAUTH_SECRET || 'development-secret-change-me';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getClientIp(headers: Headers): string {
  return headers.get('x-real-ip')
    ?? headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? 'unknown';
}

export async function consumeAccountRateLimit(
  scope: string,
  identifier: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error('Account storage is not configured.');

  const keyHash = createHmac('sha256', RATE_LIMIT_SECRET)
    .update(`${scope}:${identifier}`)
    .digest('hex');
  const { data, error } = await supabase.rpc('consume_account_auth_rate_limit', {
    p_key_hash: keyHash,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    console.error('[account-auth] Rate limit check failed:', error.message);
    throw new Error('Account protection is temporarily unavailable.');
  }

  return data === true;
}

export function getAccountBaseUrl(): URL {
  const configuredUrl = process.env.NEXTAUTH_URL;
  if (!configuredUrl) throw new Error('NEXTAUTH_URL is not configured.');

  const url = new URL(configuredUrl);
  if (url.protocol !== 'https:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
    throw new Error('NEXTAUTH_URL must use HTTPS outside localhost.');
  }
  return url;
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character);
}
