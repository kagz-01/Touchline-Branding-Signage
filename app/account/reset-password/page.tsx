import { headers } from 'next/headers';
import { getBrandBaseUrl, type BrandId } from '@/lib/brand';
import AccountAccessFlow from '@/components/client-account/AccountAccessFlow';

function isBrandId(value: string | undefined): value is BrandId {
  return value === 'branding' || value === 'signage' || value === 'hub';
}

export const metadata = { title: 'Choose a New Password — Touchline', referrer: 'no-referrer' as const };

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams?: { division?: string; token?: string };
}) {
  const host = headers().get('x-forwarded-host') || headers().get('host') || '';
  const division = isBrandId(searchParams?.division) ? searchParams.division : 'hub';

  return (
    <AccountAccessFlow
      mode="reset"
      division={division}
      token={searchParams?.token}
      backHref={getBrandBaseUrl(division, host)}
    />
  );
}
