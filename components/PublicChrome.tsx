'use client';

import { usePathname } from 'next/navigation';

function isWithinPath(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export default function PublicChrome({
  children,
  header,
  footer,
  bottomNav,
  whatsAppButton,
  commandPalette,
  analytics,
  initialPathname,
}: {
  children: React.ReactNode;
  header: React.ReactNode;
  footer: React.ReactNode;
  bottomNav: React.ReactNode;
  whatsAppButton: React.ReactNode;
  commandPalette: React.ReactNode;
  analytics: React.ReactNode;
  initialPathname: string;
}) {
  const pathname = usePathname() ?? initialPathname;
  const normalizedPathname = pathname.replace(/\/+$/, '') || '/';
  const hidePublicChrome = ['/admin', '/account', '/client-dashboard']
    .some((route) => isWithinPath(normalizedPathname, route));

  if (hidePublicChrome) return children;

  return (
    <div className="pb-16 md:pb-0">
      <div className="gradient-bg" aria-hidden="true" />
      <div className="noise-overlay" aria-hidden="true" />
      {header}
      <main>{children}</main>
      {normalizedPathname === '/' && footer}
      {bottomNav}
      {whatsAppButton}
      {commandPalette}
      {analytics}
    </div>
  );
}
