import { getServerSession } from 'next-auth/next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { getBrandBaseUrl, type BrandId } from '@/lib/brand';
import ClientDashboardShell from '@/components/client-dashboard/Shell';
import ProfileSettings from '@/components/client-account/ProfileSettings';

function isBrandId(value: string | undefined): value is BrandId {
  return value === 'branding' || value === 'signage' || value === 'hub';
}

export const metadata = { title: 'Profile Settings — Touchline' };

export default async function AccountProfilePage({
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
      <ProfileSettings
        user={{
          name: session.user.name ?? null,
          email: session.user.email,
        }}
      />
    </ClientDashboardShell>
  );
}
