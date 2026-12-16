import type { ReactNode } from 'react';

export type AccountIconName =
  | 'overview'
  | 'request'
  | 'document'
  | 'project'
  | 'message'
  | 'support'
  | 'profile'
  | 'quote'
  | 'invoice'
  | 'delivery'
  | 'ratecard'
  | 'general'
  | 'phone'
  | 'mail'
  | 'plus'
  | 'chevron'
  | 'home'
  | 'signout'
  | 'download'
  | 'clock'
  | 'menu'
  | 'check'
  | 'send';

const iconShapes: Record<AccountIconName, ReactNode> = {
  overview: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
    </>
  ),
  request: (
    <>
      <path d="M14 2.75H6.5a2 2 0 0 0-2 2v14.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8.25z" />
      <path d="M14 2.75v5.5h5.5M8 13h8M8 16.5h8" />
    </>
  ),
  document: (
    <>
      <path d="M5 3.5h9l5 5v12H5z" />
      <path d="M14 3.5v5h5M8 13h8M8 16.5h8" />
    </>
  ),
  project: (
    <>
      <path d="M3 19.5h18M5 16V9.5h4V16M10 16V5h4v11M15 16v-4h4v4" />
    </>
  ),
  message: <path d="M20.5 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2v-6a7.5 7.5 0 1 1 17.5-3.5Z" />,
  support: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9a2.5 2.5 0 1 1 4.7 1.2c-.8 1.2-2.3 1.4-2.3 3.3M12 17h.01" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  quote: (
    <>
      <path d="M4 5.5h16v13H4zM8 9h8M8 12.5h5" />
      <path d="M7 3v2.5M17 3v2.5" />
    </>
  ),
  invoice: (
    <>
      <path d="M6 3.5h12v17l-3-1.8-3 1.8-3-1.8-3 1.8z" />
      <path d="M9 8h6M9 11.5h6M9 15h3" />
    </>
  ),
  delivery: (
    <>
      <path d="m3.5 7 8.5-4 8.5 4v10l-8.5 4-8.5-4z" />
      <path d="M3.5 7 12 11l8.5-4M12 11v10M8 5l8.5 4" />
    </>
  ),
  ratecard: (
    <>
      <path d="M4 5.5h16v13H4z" />
      <path d="M8 9h8M8 12h5M8 15h3M16.5 15h.01" />
    </>
  ),
  general: (
    <>
      <path d="M20.5 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2v-6a7.5 7.5 0 1 1 17.5-3.5Z" />
      <path d="M8.5 11.5h7" />
    </>
  ),
  phone: <path d="M7 3.5H5.5a2 2 0 0 0-2 2c0 8.3 6.7 15 15 15a2 2 0 0 0 2-2V17l-4-2-2 2a12.5 12.5 0 0 1-6-6l2-2z" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  home: (
    <>
      <path d="m3.5 10 8.5-7 8.5 7v10.5H3.5z" />
      <path d="M9 20.5v-6h6v6" />
    </>
  ),
  signout: (
    <>
      <path d="M10 4H5.5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2H10M14 8l4 4-4 4M8 12h10" />
    </>
  ),
  download: (
    <>
      <path d="M12 3.5v11M8 10.5l4 4 4-4M4 17v3h16v-3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  check: <path d="m5 12 4 4L19 6" />,
  send: <path d="m21 3-7.5 18-3.5-7-7-3.5zM21 3 10 14" />,
};

export default function AccountIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: AccountIconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {iconShapes[name]}
    </svg>
  );
}
