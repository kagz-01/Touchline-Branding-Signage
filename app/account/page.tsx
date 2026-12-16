import { getServerSession } from 'next-auth/next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { getBrandBaseUrl, type BrandId } from '@/lib/brand';
import ClientDashboardShell from '@/components/client-dashboard/Shell';
import AccountHome from '@/components/client-account/AccountHome';

function isBrandId(value: string | undefined): value is BrandId {
  return value === 'branding' || value === 'signage' || value === 'hub';
}

export const metadata = { title: 'My Account — Touchline' };

export default async function AccountPage({
  searchParams,
}: {
  searchParams?: { division?: string };
}) {
  const host = headers().get('x-forwarded-host') || headers().get('host') || '';
  const division = isBrandId(searchParams?.division) ? searchParams.division : 'hub';
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect(`/account/login?division=${division}`);
  }

  return (
    <ClientDashboardShell session={session} division={division} returnHref={getBrandBaseUrl(division, host)}>
      <AccountHome
        user={{
          name: session.user.name ?? null,
          email: session.user.email,
          image: session.user.image ?? null,
        }}
        division={division}
        returnHref={getBrandBaseUrl(division, host)}
      />
    </ClientDashboardShell>
  );
}
