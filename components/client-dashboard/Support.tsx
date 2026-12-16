import Link from 'next/link';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';
import AccountIcon, { type AccountIconName } from './AccountIcon';
import { AccountPageHeader } from './AccountUI';

const FAQS = [
  {
    q: 'How long does a quotation take?',
    a: 'The team reviews each request and contacts you to confirm the next steps. If timing is important, include your deadline in the request or contact us directly.',
  },
  {
    q: 'How do I get an update on a request?',
    a: 'Open the request from the Requests tab to review its status and message the Touchline team in the conversation.',
  },
  {
    q: 'Can I request changes after submitting?',
    a: "Yes — open the relevant request and send us a message in the conversation thread. We'll review and confirm any changes.",
  },
  {
    q: 'How do I get an invoice?',
    a: 'Request an invoice via the Requests tab. Select "Request Invoice" and provide the relevant details.',
  },
  {
    q: 'Where are my delivery notes?',
    a: 'Delivery notes are available under the Documents tab once your order has been dispatched.',
  },
];

export default function SupportView() {
  const supportOptions: Array<{
    title: string;
    description: string;
    href: string;
    icon: AccountIconName;
    external?: boolean;
  }> = [
    { title: 'Call Touchline', description: '+254 700 485400', href: 'tel:+254700485400', icon: 'phone' },
    {
      title: 'WhatsApp',
      description: 'Message our support team',
      href: buildWhatsAppUrl(buildWhatsAppMessage('I need help with my account. Please advise me on the next steps.')),
      icon: 'message',
      external: true,
    },
    { title: 'Email', description: 'info@touchlineltd.co.ke', href: 'mailto:info@touchlineltd.co.ke', icon: 'mail' },
    { title: 'Submit a request', description: 'Send a question or service request', href: '/client-dashboard/requests/new?type=general', icon: 'request' },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <AccountPageHeader
        title="Support"
        description="Choose the easiest way to reach the Touchline team or browse common questions."
      />

      {/* Quick contact */}
      <div className="grid gap-3 sm:grid-cols-2">
        {supportOptions.map((option) => {
          const content = (
            <>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]">
                <AccountIcon name={option.icon} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[var(--text)]">{option.title}</span>
                <span className="mt-1 block truncate text-xs text-[var(--text-muted)]">{option.description}</span>
              </span>
              <AccountIcon name="chevron" className="ml-auto h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            </>
          );
          const className = 'group flex min-h-20 items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-focus)] sm:p-5';

          return option.external ? (
            <a key={option.title} href={option.href} target="_blank" rel="noopener noreferrer" className={className}>
              {content}
            </a>
          ) : option.href.startsWith('/') ? (
            <Link key={option.title} href={option.href} className={className}>
              {content}
            </Link>
          ) : (
            <a key={option.title} href={option.href} className={className}>
              {content}
            </a>
          );
        })}
      </div>

      {/* FAQs */}
      <div>
        <h2 className="mb-4 text-sm font-semibold text-[var(--text)]">Frequently asked questions</h2>
        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <details key={i} className="group rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
              <summary className="flex items-center justify-between px-5 py-4 cursor-pointer list-none font-medium text-sm text-[var(--text)] hover:text-[var(--accent-text)] transition-colors">
                {faq.q}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4 shrink-0 text-[var(--text-muted)] group-open:rotate-180 transition-transform">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <div className="px-5 pb-4 text-sm text-[var(--text-muted)] border-t border-[var(--border)] pt-3">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>

      {/* Business hours */}
      <div className="p-5 rounded-2xl bg-[var(--bg-soft)] border border-[var(--border)]">
        <h3 className="font-semibold text-sm text-[var(--text)] mb-3">Business Hours</h3>
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-[var(--text)]">
            <span>Monday – Friday</span><span className="font-medium">8:00 AM – 6:00 PM EAT</span>
          </div>
          <div className="flex justify-between text-[var(--text)]">
            <span>Saturday</span><span className="font-medium">9:00 AM – 2:00 PM EAT</span>
          </div>
          <div className="flex justify-between text-[var(--text-muted)]">
            <span>Sunday</span><span>Closed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
