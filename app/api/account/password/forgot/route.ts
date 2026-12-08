import { NextResponse } from 'next/server';
import { z } from 'zod';
import { consumeAccountRateLimit, escapeHtml, getAccountBaseUrl, getClientIp, normalizeEmail } from '@/lib/account-auth';
import { sendConfiguredEmail, isEmailConfigured } from '@/lib/email';
import { createOneTimeToken, hashOneTimeToken } from '@/lib/password';
import { getSupabaseAdmin } from '@/lib/supabase';

const schema = z.object({
  email: z.string().trim().email().max(254),
  division: z.enum(['hub', 'branding', 'signage']).default('hub'),
});

const genericResponse = {
  message: 'If a verified account exists for this email, password reset instructions will arrive shortly.',
};

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 422 });

  if (!isEmailConfigured()) {
    return NextResponse.json({ error: 'Password recovery is not configured. Please contact Touchline.' }, { status: 503 });
  }
  let accountBaseUrl: URL;
  try {
    accountBaseUrl = getAccountBaseUrl();
  } catch (error) {
    console.error('[account-password-reset] Account URL is not configured correctly:', error);
    return NextResponse.json({ error: 'Password recovery is temporarily unavailable.' }, { status: 503 });
  }

  const email = normalizeEmail(parsed.data.email);
  let ipAllowed: boolean;
  let emailAllowed: boolean;
  try {
    ipAllowed = await consumeAccountRateLimit('password-reset:ip', getClientIp(req.headers), 5, 900);
    emailAllowed = ipAllowed
      ? await consumeAccountRateLimit('password-reset:email', email, 3, 3600)
      : false;
  } catch (error) {
    console.error('[account-password-reset] Protection check failed:', error);
    return NextResponse.json({ error: 'Password recovery is temporarily unavailable.' }, { status: 503 });
  }
  if (!ipAllowed || !emailAllowed) {
    return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Account storage is unavailable.' }, { status: 503 });

  const { data: credentials, error: lookupError } = await supabase
    .from('client_password_credentials')
    .select('email')
    .eq('email', email)
    .not('email_verified_at', 'is', null)
    .maybeSingle();

  if (lookupError) {
    console.error('[account-password-reset] Account lookup failed:', lookupError.message);
    return NextResponse.json({ error: 'Password recovery is temporarily unavailable.' }, { status: 503 });
  }
  if (!credentials) return NextResponse.json(genericResponse);

  const token = createOneTimeToken();
  const tokenHash = hashOneTimeToken(token);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const { error: updateError } = await supabase
    .from('client_password_credentials')
    .update({
      password_reset_token_hash: tokenHash,
      password_reset_expires_at: expiresAt,
      updated_at: new Date().toISOString(),
    })
    .eq('email', email);

  if (updateError) {
    console.error('[account-password-reset] Reset token save failed:', updateError.message);
    return NextResponse.json({ error: 'Password recovery is temporarily unavailable.' }, { status: 503 });
  }

  const resetUrl = new URL('/account/reset-password', accountBaseUrl);
  resetUrl.searchParams.set('token', token);
  resetUrl.searchParams.set('division', parsed.data.division);

  try {
    await sendConfiguredEmail({
      to: email,
      subject: 'Reset your Touchline password',
      text: `Reset your Touchline password using this link:\n${resetUrl.toString()}\n\nThis link expires in one hour. If you did not request a reset, you can ignore this email.`,
      html: `<p>Reset your Touchline password using the link below. It expires in one hour.</p><p><a href="${resetUrl.toString()}">Reset password</a></p><p>If you did not request a reset, you can ignore this email.</p>`,
    });
  } catch (error) {
    console.error('[account-password-reset] Reset email failed:', error);
    return NextResponse.json({ error: 'We could not send reset instructions. Please try again.' }, { status: 503 });
  }

  return NextResponse.json(genericResponse);
}
