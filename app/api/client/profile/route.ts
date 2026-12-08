import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { normalizeEmail } from '@/lib/account-auth';
import type { ClientProfile } from '@/lib/client-profile';
import { getSupabaseAdmin } from '@/lib/supabase';

const optionalText = (max: number) => z.string().trim().max(max).optional().transform((value) => value || null);
const optionalPhone = z.union([
  z.literal(''),
  z.string().trim().regex(/^\+?[0-9()\-\s]{7,20}$/, 'Enter a valid phone number.'),
]).optional().transform((value) => value || null);

const profileSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter your full name.').max(100),
  phone: optionalPhone,
  company_name: optionalText(120),
  job_title: optionalText(100),
  department: optionalText(100),
  address_line_1: optionalText(160),
  address_line_2: optionalText(160),
  city: optionalText(100),
  county: optionalText(100),
  postal_code: optionalText(24),
  country: z.string().trim().max(80).optional().transform((value) => value || 'Kenya'),
  preferred_contact: z.enum(['email', 'phone', 'whatsapp']),
});

async function getAccountEmail() {
  const session = await getServerSession(authOptions);
  return session?.user?.email ? normalizeEmail(session.user.email) : null;
}

export async function GET() {
  const email = await getAccountEmail();
  if (!email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Account storage is unavailable.' }, { status: 503 });

  const { data, error } = await supabase
    .from('client_profiles')
    .select('email,full_name,phone,company_name,job_title,department,address_line_1,address_line_2,city,county,postal_code,country,preferred_contact')
    .eq('email', email)
    .maybeSingle();

  if (error) {
    console.error('[client-profile] Profile load failed:', error.message);
    return NextResponse.json({ error: 'We could not load your profile.' }, { status: 500 });
  }

  const session = await getServerSession(authOptions);
  const profile: ClientProfile = data ?? {
    email,
    full_name: session?.user?.name ?? '',
    phone: null,
    company_name: null,
    job_title: null,
    department: null,
    address_line_1: null,
    address_line_2: null,
    city: null,
    county: null,
    postal_code: null,
    country: 'Kenya',
    preferred_contact: 'email',
  };

  return NextResponse.json({ profile });
}

export async function PATCH(req: Request) {
  const email = await getAccountEmail();
  if (!email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid profile details.' }, { status: 422 });
  }
  if (parsed.data.preferred_contact !== 'email' && !parsed.data.phone) {
    return NextResponse.json({ error: 'Add a phone number before choosing Phone or WhatsApp follow-up.' }, { status: 422 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Account storage is unavailable.' }, { status: 503 });

  const profile = {
    email,
    ...parsed.data,
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase
    .from('client_profiles')
    .upsert(profile, { onConflict: 'email' })
    .select('email,full_name,phone,company_name,job_title,department,address_line_1,address_line_2,city,county,postal_code,country,preferred_contact')
    .single();

  if (error) {
    console.error('[client-profile] Profile save failed:', error.message);
    return NextResponse.json({ error: 'We could not save your profile. Please try again.' }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}
