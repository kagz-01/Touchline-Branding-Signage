import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getBrandFromHeaders } from '@/lib/get-brand-server';
import { getBrandBaseUrl } from '@/lib/brand';
import { headers } from 'next/headers';
import ClientDashboardShell from '@/components/client-dashboard/Shell';

export const metadata = { title: 'My Account — Touchline' };

export default async function ClientDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const hostHeaders = headers();
  const host = hostHeaders.get('x-forwarded-host') || hostHeaders.get('host') || '';
  if (!session?.user?.email) {
    redirect(`/account/login?division=${getBrandFromHeaders()}`);
  }

  return (
    <ClientDashboardShell session={session} returnHref={getBrandBaseUrl(getBrandFromHeaders(), host)}>
      {children}
    </ClientDashboardShell>
  );
}
