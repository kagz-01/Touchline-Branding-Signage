import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getClientIp } from '@/lib/account-auth';
import { sendRequestToTouchDesk, TouchDeskIntakeError } from '@/lib/touchdesk-intake';

const schema = z.object({
  requestId: z.string().uuid().optional(),
  type: z.enum(['quote', 'rate_card', 'delivery_note', 'invoice', 'general']),
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(2000),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
  division: z.enum(['branding', 'signage', 'hub']).default('hub'),
});

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'DB unavailable' }, { status: 503 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const type   = searchParams.get('type');

  let query = supabase
    .from('client_requests')
    .select('*')
    .eq('client_email', session.user.email)
    .order('created_at', { ascending: false });

  if (status) query = query.eq('status', status);
  if (type)   query = query.eq('type', type);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ requests: data ?? [] });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'DB unavailable' }, { status: 503 });

  const requestId = parsed.data.requestId ?? crypto.randomUUID();
  const prefix = parsed.data.type === 'quote'
    ? 'QT'
    : parsed.data.type === 'rate_card'
      ? 'RC'
      : parsed.data.type === 'invoice'
        ? 'INV'
        : parsed.data.type === 'delivery_note'
          ? 'DN'
          : 'REQ';
  const ref = `${prefix}-${requestId.toUpperCase()}`;

  const { data: existing, error: existingError } = await supabase
    .from('client_requests')
    .select('*')
    .eq('id', requestId)
    .eq('client_email', session.user.email)
    .maybeSingle();
  if (existingError) {
    console.error('[client-requests] Existing request lookup failed:', existingError.message);
    return NextResponse.json({ error: 'Could not verify this request. Please try again.' }, { status: 500 });
  }
  if (existing) return NextResponse.json({ ok: true, request: existing }, { status: 200 });

  const division = parsed.data.division === 'hub' ? 'branding' : parsed.data.division;
  let touchDeskRequest: { id: string; duplicate: boolean };
  try {
    touchDeskRequest = await sendRequestToTouchDesk({
      requestId,
      source: 'client_portal',
      requestType: parsed.data.type,
      contactName: session.user.name || session.user.email,
      companyName: session.user.name || session.user.email,
      email: session.user.email,
      product: parsed.data.title,
      message: `[${parsed.data.type.toUpperCase()}] ${parsed.data.description}`,
      division,
    }, getClientIp(req.headers));
  } catch (error) {
    if (error instanceof TouchDeskIntakeError) {
      if (error.status >= 500) console.error('[client-requests] TouchDesk intake failed:', error.message);
      return NextResponse.json(
        { error: 'We could not deliver your request to TouchDesk. Please try again or contact us directly.' },
        { status: error.status },
      );
    }
    console.error('[client-requests] Unexpected TouchDesk intake failure.');
    return NextResponse.json(
      { error: 'We could not deliver your request to TouchDesk. Please try again or contact us directly.' },
      { status: 502 },
    );
  }

  // Insert into client_requests (client-facing table)
  const { data: inserted, error } = await supabase
    .from('client_requests')
    .insert({
      id: requestId,
      client_email: session.user.email,
      client_name:  session.user.name ?? '',
      type:         parsed.data.type,
      title:        parsed.data.title,
      description:  parsed.data.description,
      priority:     parsed.data.priority,
      division:     parsed.data.division,
      reference_number: ref,
      status:       'pending',
    })
    .select()
    .single();

  if (error) {
    const { data: concurrentRequest } = await supabase
      .from('client_requests')
      .select('*')
      .eq('id', requestId)
      .eq('client_email', session.user.email)
      .maybeSingle();
    if (concurrentRequest) {
      return NextResponse.json({ ok: true, request: concurrentRequest }, { status: 200 });
    }
    console.error('[client-requests] Request record insert failed:', error.message);
    return NextResponse.json(
      { error: 'TouchDesk received your request, but we could not update your portal. Please retry.' },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { ok: true, request: inserted, touchDeskRequestId: touchDeskRequest.id, duplicate: touchDeskRequest.duplicate },
    { status: 201 },
  );
}

