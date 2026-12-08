import { headers } from 'next/headers';
import { getBrandBaseUrl, type BrandId } from '@/lib/brand';
import AccountAccessFlow from '@/components/client-account/AccountAccessFlow';

function isBrandId(value: string | undefined): value is BrandId {
  return value === 'branding' || value === 'signage' || value === 'hub';
}

export const metadata = { title: 'Create Account — Touchline' };

export default function AccountRegisterPage({
  searchParams,
}: {
  searchParams?: { division?: string };
}) {
  const host = headers().get('x-forwarded-host') || headers().get('host') || '';
  const division = isBrandId(searchParams?.division) ? searchParams.division : 'hub';

  return (
    <AccountAccessFlow
      mode="register"
      division={division}
      backHref={getBrandBaseUrl(division, host)}
    />
  );
}
