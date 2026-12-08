import { DEFAULT_CONTACT_PHONE } from '@/config/brands';

export function buildWhatsAppMessage(request: string, brandName = 'Touchline'): string {
  return `Hi ${brandName}, ${request.trim()}`;
}

export function buildWhatsAppUrl(
  message: string,
  phoneNumber: string = DEFAULT_CONTACT_PHONE,
): string {
  const digits = phoneNumber.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message.trim())}`;
}
