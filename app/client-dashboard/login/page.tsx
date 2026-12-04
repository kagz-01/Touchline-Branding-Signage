import { redirect } from 'next/navigation';
import { getBrandFromHeaders } from '@/lib/get-brand-server';

export default function ClientLoginPage() {
  redirect(`/account/login?division=${getBrandFromHeaders()}`);
}

