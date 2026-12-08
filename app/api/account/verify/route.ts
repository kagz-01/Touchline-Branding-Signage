import { NextResponse } from 'next/server';
import { z } from 'zod';
import { consumeAccountRateLimit, getClientIp } from '@/lib/account-auth';
import { hashOneTimeToken } from '@/lib/password';
import { getSupabaseAdmin } from '@/lib/supabase';

const schema = z.object({
  token: z.string().min(32).max(128),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'This verification link is invalid or expired.' }, { status: 400 });

  let allowed: boolean;
  try {
    allowed = await consumeAccountRateLimit('verify:ip', getClientIp(req.headers), 10, 900);
  } catch (error) {
    console.error('[account-verify] Protection check failed:', error);
    return NextResponse.json({ error: 'Verification is temporarily unavailable.' }, { status: 503 });
  }
  if (!allowed) return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Account storage is unavailable.' }, { status: 503 });

  const { data: credentials, error: lookupError } = await supabase
    .from('client_password_credentials')
    .select('email,pending_full_name')
    .eq('verification_token_hash', hashOneTimeToken(parsed.data.token))
    .gt('verification_expires_at', new Date().toISOString())
    .maybeSingle();

  if (lookupError) {
    console.error('[account-verify] Token lookup failed:', lookupError.message);
    return NextResponse.json({ error: 'Verification is temporarily unavailable.' }, { status: 503 });
  }
  if (!credentials) return NextResponse.json({ error: 'This verification link is invalid or expired.' }, { status: 400 });

  const { data: updated, error: updateError } = await supabase
    .from('client_password_credentials')
    .update({
      email_verified_at: new Date().toISOString(),
      verification_token_hash: null,
      verification_expires_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq('email', credentials.email)
    .eq('verification_token_hash', hashOneTimeToken(parsed.data.token))
    .select('email')
    .maybeSingle();

  if (updateError) {
    console.error('[account-verify] Email verification failed:', updateError.message);
    return NextResponse.json({ error: 'We could not verify this email. Please try again.' }, { status: 500 });
  }
  if (!updated) return NextResponse.json({ error: 'This verification link is invalid or expired.' }, { status: 400 });

  if (credentials.pending_full_name) {
    const { error: profileError } = await supabase
      .from('client_profiles')
      .upsert(
        { email: credentials.email, full_name: credentials.pending_full_name },
        { onConflict: 'email', ignoreDuplicates: true },
      );

    if (profileError) {
      console.error('[account-verify] Initial profile creation failed:', profileError.message);
      return NextResponse.json({ error: 'Your email is verified, but your profile could not be initialized. Please try signing in and saving your profile.' }, { status: 503 });
    }

    const { error: clearPendingNameError } = await supabase
      .from('client_password_credentials')
      .update({ pending_full_name: null, updated_at: new Date().toISOString() })
      .eq('email', credentials.email);
    if (clearPendingNameError) {
      console.error('[account-verify] Pending profile name cleanup failed:', clearPendingNameError.message);
    }
  }

  return NextResponse.json({ ok: true });
}
