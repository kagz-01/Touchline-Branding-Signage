import { headers } from 'next/headers';
import { getBrandBaseUrl, type BrandId } from '@/lib/brand';
import AccountAccessFlow from '@/components/client-account/AccountAccessFlow';

function isBrandId(value: string | undefined): value is BrandId {
  return value === 'branding' || value === 'signage' || value === 'hub';
}

export const metadata = { title: 'Reset Password — Touchline' };

export default function ForgotPasswordPage({
  searchParams,
}: {
  searchParams?: { division?: string };
}) {
  const host = headers().get('x-forwarded-host') || headers().get('host') || '';
  const division = isBrandId(searchParams?.division) ? searchParams.division : 'hub';

  return (
    <AccountAccessFlow
      mode="forgot"
      division={division}
      backHref={getBrandBaseUrl(division, host)}
    />
  );
}
