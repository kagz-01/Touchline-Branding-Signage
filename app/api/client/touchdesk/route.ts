import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { normalizeEmail } from '@/lib/account-auth';
import { getTouchDeskCustomerPortal, TouchDeskIntakeError } from '@/lib/touchdesk-intake';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const snapshot = await getTouchDeskCustomerPortal(normalizeEmail(session.user.email));
    return NextResponse.json(snapshot, {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (error) {
    if (error instanceof TouchDeskIntakeError) {
      if (error.status >= 500) console.error('[client-touchdesk] Live tracking unavailable:', error.message);
      return NextResponse.json(
        { error: 'Live TouchDesk tracking is temporarily unavailable.' },
        { status: error.status, headers: { 'Cache-Control': 'private, no-store' } },
      );
    }

    console.error('[client-touchdesk] Unexpected tracking failure.');
    return NextResponse.json(
      { error: 'Live TouchDesk tracking is temporarily unavailable.' },
      { status: 502, headers: { 'Cache-Control': 'private, no-store' } },
    );
  }
}
