import { NextResponse } from 'next/server';
import { z } from 'zod';
import { consumeAccountRateLimit, escapeHtml, getAccountBaseUrl, getClientIp, normalizeEmail } from '@/lib/account-auth';
import { sendConfiguredEmail, isEmailConfigured } from '@/lib/email';
import { createOneTimeToken, hashOneTimeToken, hashPassword } from '@/lib/password';
import { getSupabaseAdmin } from '@/lib/supabase';
import { isAdminEmail } from '@/lib/auth';

const schema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  division: z.enum(['hub', 'branding', 'signage']).default('hub'),
});

const genericResponse = {
  message: 'If this email can be registered, a verification link will arrive shortly.',
};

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

  if (!isEmailConfigured()) {
    return NextResponse.json(
      { error: 'Email verification is not configured. Please use Google sign-in or contact Touchline.' },
      { status: 503 },
    );
  }
  let accountBaseUrl: URL;
  try {
    accountBaseUrl = getAccountBaseUrl();
  } catch (error) {
    console.error('[account-register] Account URL is not configured correctly:', error);
    return NextResponse.json({ error: 'Registration is temporarily unavailable.' }, { status: 503 });
  }

  const email = normalizeEmail(parsed.data.email);
  let ipAllowed: boolean;
  let emailAllowed: boolean;
  try {
    ipAllowed = await consumeAccountRateLimit('register:ip', getClientIp(req.headers), 5, 3600);
    emailAllowed = ipAllowed
      ? await consumeAccountRateLimit('register:email', email, 3, 3600)
      : false;
  } catch (error) {
    console.error('[account-register] Protection check failed:', error);
    return NextResponse.json({ error: 'Registration is temporarily unavailable.' }, { status: 503 });
  }
  if (!ipAllowed || !emailAllowed) {
    return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
  }
  if (isAdminEmail(email)) return NextResponse.json(genericResponse, { status: 202 });

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Account storage is unavailable.' }, { status: 503 });

  const { data: existing, error: lookupError } = await supabase
    .from('client_password_credentials')
    .select('email_verified_at')
    .eq('email', email)
    .maybeSingle();

  if (lookupError) {
    console.error('[account-register] Account lookup failed:', lookupError.message);
    return NextResponse.json({ error: 'Registration is temporarily unavailable.' }, { status: 503 });
  }
  if (existing?.email_verified_at) return NextResponse.json(genericResponse, { status: 202 });

  const token = createOneTimeToken();
  const tokenHash = hashOneTimeToken(token);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  let passwordHash: string;
  try {
    passwordHash = await hashPassword(parsed.data.password);
  } catch (error) {
    console.error('[account-register] Password hashing failed:', error);
    return NextResponse.json({ error: 'Registration is temporarily unavailable.' }, { status: 500 });
  }

  const { error: credentialError } = await supabase
    .from('client_password_credentials')
    .upsert({
      email,
      pending_full_name: parsed.data.fullName,
      password_hash: passwordHash,
      email_verified_at: null,
      verification_token_hash: tokenHash,
      verification_expires_at: expiresAt,
      password_reset_token_hash: null,
      password_reset_expires_at: null,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'email' });

  if (credentialError) {
    console.error('[account-register] Credential creation failed:', credentialError.message);
    return NextResponse.json({ error: 'Registration is temporarily unavailable.' }, { status: 503 });
  }

  const verificationUrl = new URL('/account/verify', accountBaseUrl);
  verificationUrl.searchParams.set('token', token);
  verificationUrl.searchParams.set('division', parsed.data.division);

  try {
    await sendConfiguredEmail({
      to: email,
      subject: 'Verify your Touchline account',
      text: `Hello ${parsed.data.fullName},\n\nVerify your Touchline account by opening this link:\n${verificationUrl.toString()}\n\nThis link expires in 24 hours. If you did not request an account, you can ignore this email.`,
      html: `<p>Hello ${escapeHtml(parsed.data.fullName)},</p><p>Verify your Touchline account using the link below. It expires in 24 hours.</p><p><a href="${verificationUrl.toString()}">Verify email address</a></p><p>If you did not request an account, you can ignore this email.</p>`,
    });
  } catch (error) {
    console.error('[account-register] Verification email failed:', error);
    return NextResponse.json({ error: 'We could not send the verification email. Please try again.' }, { status: 503 });
  }

  return NextResponse.json(genericResponse, { status: 202 });
}
