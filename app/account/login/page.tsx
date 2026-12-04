import { headers } from 'next/headers';
import { getBrandBaseUrl, type BrandId } from '@/lib/brand';
import AccountLogin from '@/components/client-account/AccountLogin';

function isBrandId(value: string | undefined): value is BrandId {
  return value === 'branding' || value === 'signage' || value === 'hub';
}

export default function AccountLoginPage({
  searchParams,
}: {
  searchParams?: { division?: string; error?: string };
}) {
  const host = headers().get('x-forwarded-host') || headers().get('host') || '';
  const division = isBrandId(searchParams?.division) ? searchParams.division : 'hub';

  return (
    <AccountLogin
      division={division}
      backHref={getBrandBaseUrl(division, host)}
      googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)}
      authError={searchParams?.error}
    />
  );
}
