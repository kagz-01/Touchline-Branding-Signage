import { NextResponse } from 'next/server';
import { z } from 'zod';
import { consumeAccountRateLimit, getClientIp } from '@/lib/account-auth';
import { hashOneTimeToken, hashPassword } from '@/lib/password';
import { getSupabaseAdmin } from '@/lib/supabase';

const schema = z.object({
  token: z.string().min(32).max(128),
  password: z.string().min(12).max(128),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Check the details and try again.' },
      { status: 422 },
    );
  }

  let allowed: boolean;
  try {
    allowed = await consumeAccountRateLimit('password-reset-complete:ip', getClientIp(req.headers), 10, 900);
  } catch (error) {
    console.error('[account-password-reset] Protection check failed:', error);
    return NextResponse.json({ error: 'Password reset is temporarily unavailable.' }, { status: 503 });
  }
  if (!allowed) return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Account storage is unavailable.' }, { status: 503 });

  const tokenHash = hashOneTimeToken(parsed.data.token);
  const { data: credentials, error: lookupError } = await supabase
    .from('client_password_credentials')
    .select('email')
    .eq('password_reset_token_hash', tokenHash)
    .gt('password_reset_expires_at', new Date().toISOString())
    .maybeSingle();

  if (lookupError) {
    console.error('[account-password-reset] Token lookup failed:', lookupError.message);
    return NextResponse.json({ error: 'Password reset is temporarily unavailable.' }, { status: 503 });
  }
  if (!credentials) return NextResponse.json({ error: 'This reset link is invalid or expired.' }, { status: 400 });

  let passwordHash: string;
  try {
    passwordHash = await hashPassword(parsed.data.password);
  } catch (error) {
    console.error('[account-password-reset] Password hashing failed:', error);
    return NextResponse.json({ error: 'Password reset is temporarily unavailable.' }, { status: 500 });
  }

  const { data: updated, error: updateError } = await supabase
    .from('client_password_credentials')
    .update({
      password_hash: passwordHash,
      password_reset_token_hash: null,
      password_reset_expires_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq('email', credentials.email)
    .eq('password_reset_token_hash', tokenHash)
    .select('email')
    .maybeSingle();

  if (updateError) {
    console.error('[account-password-reset] Password update failed:', updateError.message);
    return NextResponse.json({ error: 'We could not reset your password. Please try again.' }, { status: 500 });
  }
  if (!updated) return NextResponse.json({ error: 'This reset link is invalid or expired.' }, { status: 400 });

  return NextResponse.json({ ok: true });
}
