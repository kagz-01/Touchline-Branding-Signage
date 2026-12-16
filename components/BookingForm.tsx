'use client';

import { useState, useRef, useCallback, useEffect, useId } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import type { BrandConfig } from '@/config/brands';
import { BRANDS } from '@/config/brands';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';
import { trackHciEvent } from '@/lib/hci-analytics';
import type { BrandingCartItem } from './BrandingCart';

type Step = 1 | 2 | 3;
type Status = 'idle' | 'submitting' | 'sent' | 'error';

const STEPS = [
  { id: 1, label: 'Project', description: 'What you need' },
  { id: 2, label: 'Details', description: 'Specs & timeline' },
  { id: 3, label: 'Contact', description: 'How to reach you' },
] as const;

const QUANTITY_OPTIONS = [
  '1-10 units',
  '11-50 units',
  '51-100 units',
  '101-500 units',
  '500+ units',
  'Not sure yet',
];
const BRANDING_QUOTE_CART_KEY = 'touchline-branding-quote-cart';

function quantityRangeFor(value: string | null): string {
  const quantity = Number(value);
  if (!value || !Number.isSafeInteger(quantity) || quantity < 1) return '';
  if (quantity <= 10) return '1-10 units';
  if (quantity <= 50) return '11-50 units';
  if (quantity <= 100) return '51-100 units';
  if (quantity <= 500) return '101-500 units';
  return '500+ units';
}

function isBrandingQuoteItem(value: unknown): value is BrandingCartItem {
  if (!value || typeof value !== 'object') return false;
  return (
    'id' in value
    && typeof value.id === 'string'
    && 'sku' in value
    && typeof value.sku === 'string'
    && 'title' in value
    && typeof value.title === 'string'
    && 'priceKes' in value
    && typeof value.priceKes === 'number'
    && Number.isFinite(value.priceKes)
    && value.priceKes > 0
    && 'quantity' in value
    && typeof value.quantity === 'number'
    && Number.isInteger(value.quantity)
    && value.quantity > 0
  );
}

export function BookingForm({ brand }: { brand: BrandConfig }) {
  const searchParams = useSearchParams();
  const preselectedService = searchParams?.get('service') || '';
  const prefilledBrief = searchParams?.get('brief')?.slice(0, 1200) || '';
  const preselectedQuantity = quantityRangeFor(searchParams?.get('quantity') ?? null);
  const isCartQuote = searchParams?.get('fromCart') === '1';
  const isMerchandisePlannerQuote =
    searchParams?.get('source') === 'merchandise-budget-planner';
  const isTenderChecklistQuote = searchParams?.get('source') === 'tender-readiness-checklist';
  const isBrandingClimateQuote = searchParams?.get('source') === 'branding-climate-guide';
  const isBrandingMethodQuote = searchParams?.get('source') === 'branding-method-guide';
  const isApparelSpecificationQuote =
    searchParams?.get('source') === 'apparel-specification-guide';
  const isBrandingColorPreviewQuote =
    searchParams?.get('source') === 'branding-color-preview';
  const isBrandingDeliveryQuote =
    searchParams?.get('source') === 'branding-delivery-planner';

  const initialDivision = (brand.id === 'signage' ? 'signage' : 'branding') as 'branding' | 'signage';
  const [division, setDivision] = useState<'branding' | 'signage'>(initialDivision);
  const activeBrand = BRANDS[division] || brand;

  const [step, setStep] = useState<Step>(1);
  const [status, setStatus] = useState<Status>('idle');
  const [submittedRequestId, setSubmittedRequestId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const formRef = useRef<HTMLFormElement>(null);
  const renderedAt = useRef(Date.now());
  const pendingRequest = useRef<{ fingerprint: string; id: string } | null>(null);
  const previousStep = useRef(step);
  const quoteStarted = useRef(false);
  const contactStepCompleted = useRef(false);
  const formErrorId = useId();

  const trackQuoteStart = useCallback(() => {
    if (quoteStarted.current) return;

    quoteStarted.current = true;
    trackHciEvent({ name: 'quote_started', division });
  }, [division]);

  useEffect(() => {
    if (preselectedService || prefilledBrief || isCartQuote) {
      trackQuoteStart();
    }
    if (isMerchandisePlannerQuote) {
      trackHciEvent({ name: 'merchandise_planner_quote_started' });
    }
    if (isTenderChecklistQuote) {
      trackHciEvent({ name: 'tender_checklist_quote_started' });
    }
    if (isBrandingClimateQuote) {
      trackHciEvent({ name: 'branding_climate_quote_started' });
    }
    if (isBrandingMethodQuote) {
      trackHciEvent({ name: 'branding_method_quote_started' });
    }
    if (isApparelSpecificationQuote) {
      trackHciEvent({ name: 'apparel_specification_quote_started' });
    }
    if (isBrandingColorPreviewQuote) {
      trackHciEvent({ name: 'branding_color_preview_quote_started' });
    }
    if (isBrandingDeliveryQuote) {
      trackHciEvent({ name: 'branding_delivery_quote_started' });
    }
  }, [
    preselectedService,
    prefilledBrief,
    isCartQuote,
    isMerchandisePlannerQuote,
    isTenderChecklistQuote,
    isBrandingClimateQuote,
    isBrandingMethodQuote,
    isApparelSpecificationQuote,
    isBrandingColorPreviewQuote,
    isBrandingDeliveryQuote,
    trackQuoteStart,
  ]);

  useEffect(() => {
    if (previousStep.current !== step) {
      formRef.current
        ?.querySelector<HTMLElement>('[data-booking-step-heading]')
        ?.focus();
      previousStep.current = step;
    }
  }, [step]);

  const [formData, setFormData] = useState({
    fullName: '',
    companyName: '',
    phone: '',
    email: '',
    service: preselectedService,
    quantity: preselectedQuantity,
    preferredDate: '',
    location: '',
    message: prefilledBrief,
  });

  // Update service if query param changes
  useEffect(() => {
    if (preselectedService && !formData.service) {
      setFormData((prev) => ({ ...prev, service: preselectedService }));
    }
  }, [preselectedService, formData.service]);

  useEffect(() => {
    if (prefilledBrief && !formData.message) {
      setFormData((prev) => ({ ...prev, message: prefilledBrief }));
    }
  }, [prefilledBrief, formData.message]);

  useEffect(() => {
    if (!isCartQuote) return;

    try {
      const saved = window.sessionStorage.getItem(BRANDING_QUOTE_CART_KEY);
      if (!saved) throw new Error('Cart quote details are missing.');

      const parsed: unknown = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error('Cart quote details are invalid.');
      const items = parsed.filter(isBrandingQuoteItem);
      if (items.length === 0) throw new Error('The cart has no valid products to quote.');

      const productLines = items.map((item) => (
        `${item.quantity} × ${item.title} (SKU ${item.sku}) — KES ${item.priceKes.toLocaleString()} each`
      ));
      setFormData((previous) => ({
        ...previous,
        service: 'Branding products basket',
        message: [
          previous.message,
          'Products requested:',
          ...productLines,
          'Please confirm final pricing, branding options and delivery.',
        ].filter(Boolean).join('\n'),
      }));
      window.sessionStorage.removeItem(BRANDING_QUOTE_CART_KEY);
    } catch (error) {
      console.error('[booking-form] unable to load cart quote details:', error);
      setStatus('error');
      setErrorMsg('We could not load the products in your quote request. Return to the cart and try again, or list the products in the request details.');
    }
  }, [isCartQuote]);

  const updateField = (field: string, value: string) => {
    if (value.trim()) trackQuoteStart();
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const canProceed = useCallback((): boolean => {
    if (step === 1) return Boolean(formData.service.trim());
    if (step === 3) return Boolean(formData.fullName.trim() && formData.phone.trim());
    return true;
  }, [step, formData]);

  const goNext = () => {
    if (step < 3 && canProceed()) {
      if (step === 1) {
        trackHciEvent({ name: 'quote_step_completed', division, step: 1 });
      } else if (step === 2) {
        trackHciEvent({ name: 'quote_step_completed', division, step: 2 });
      }
      setDirection('forward');
      setStep((s) => (s + 1) as Step);
    }
  };

  const goBack = () => {
    if (step > 1) {
      setDirection('back');
      setStep((s) => (s - 1) as Step);
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 3) {
      goNext();
      return;
    }

    if (!contactStepCompleted.current) {
      contactStepCompleted.current = true;
      trackHciEvent({ name: 'quote_step_completed', division, step: 3 });
    }

    setStatus('submitting');
    setErrorMsg('');

    const payload = {
      brand: division,
      ...formData,
      website: '',
      renderedAt: renderedAt.current,
    };
    const fingerprint = JSON.stringify(payload);
    const requestId = pendingRequest.current?.fingerprint === fingerprint
      ? pendingRequest.current.id
      : crypto.randomUUID();
    pendingRequest.current = { fingerprint, id: requestId };

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, requestId }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Something went wrong.');
      }

      pendingRequest.current = null;
      trackHciEvent({ name: 'quote_submitted', division });
      if (isMerchandisePlannerQuote) {
        trackHciEvent({ name: 'merchandise_planner_quote_submitted' });
      }
      if (isTenderChecklistQuote) {
        trackHciEvent({ name: 'tender_checklist_quote_submitted' });
      }
      if (isBrandingClimateQuote) {
        trackHciEvent({ name: 'branding_climate_quote_submitted' });
      }
      if (isBrandingMethodQuote) {
        trackHciEvent({ name: 'branding_method_quote_submitted' });
      }
      if (isApparelSpecificationQuote) {
        trackHciEvent({ name: 'apparel_specification_quote_submitted' });
      }
      if (isBrandingColorPreviewQuote) {
        trackHciEvent({ name: 'branding_color_preview_quote_submitted' });
      }
      if (isBrandingDeliveryQuote) {
        trackHciEvent({ name: 'branding_delivery_quote_submitted' });
      }
      setSubmittedRequestId(requestId);
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      setErrorMsg(
        err instanceof TypeError
          ? "We couldn't send your request. Check your connection and try again, or contact us using the options on this page."
          : err instanceof Error
            ? err.message
            : "We couldn't send your request. Please try again or contact us using the options on this page.",
      );
    }
  }

  if (status === 'sent') {
    return <SuccessState brand={activeBrand} formData={formData} requestId={submittedRequestId} />;
  }

  return (
    <div className="grid md:grid-cols-12 gap-12 w-full min-w-0">
      {/* Form */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        aria-describedby={status === 'error' ? formErrorId : undefined}
        className="min-w-0 md:col-span-8"
      >
        {/* Step indicator */}
        <div className="mb-10 flex min-w-0 items-center gap-1 sm:gap-2">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                aria-label={`${s.label}, ${step === s.id ? 'current step' : step > s.id ? 'completed' : 'upcoming'}`}
                aria-current={step === s.id ? 'step' : undefined}
                disabled={s.id >= step}
                onClick={() => {
                  if (s.id < step) {
                    setDirection('back');
                    setStep(s.id);
                  }
                }}
                className={`w-11 h-11 min-w-11 rounded-full flex items-center justify-center text-xs font-mono transition-all duration-300 ${
                  step === s.id
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] scale-110'
                    : step > s.id
                    ? 'bg-[var(--accent)]/10 text-[var(--accent-text)]'
                    : 'bg-[var(--bg-soft)] text-[var(--text-muted)] border border-[var(--border)]'
                }`}
              >
                {step > s.id ? '✓' : s.id}
              </button>
              {i < STEPS.length - 1 && (
                <div className={`w-6 sm:w-12 h-px transition-colors duration-500 ${
                  step > s.id ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
                }`} />
              )}
            </div>
          ))}
          <span className="ml-1 whitespace-nowrap text-mono-label text-[9px] sm:ml-3">
            {STEPS[step - 1].label}
          </span>
        </div>

        {/* Step content */}
        <div className="glass rounded-[var(--radius-lg)] p-8 md:p-10 min-h-[340px]">
          <div className={`animate-${direction === 'forward' ? 'fade-in-up' : 'fade-in'}`}>
            {step === 1 && (
              <ProjectStep
                formData={formData}
                updateField={updateField}
                brand={activeBrand}
                division={division}
                setDivision={setDivision}
              />
            )}
            {step === 2 && <DetailsStep formData={formData} updateField={updateField} />}
            {step === 3 && <ContactStep formData={formData} updateField={updateField} />}
          </div>
        </div>

        {/* Error */}
        {status === 'error' && (
          <div
            id={formErrorId}
            role="alert"
            aria-atomic="true"
            className="mt-4 glass rounded-[var(--radius-md)] p-4 border border-red-500/20"
          >
            <p className="text-sm text-red-800 dark:text-red-300">{errorMsg}</p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 1}
            aria-hidden={step === 1}
            className={`btn-ghost disabled:cursor-not-allowed ${step === 1 ? 'opacity-0 pointer-events-none' : ''}`}
          >
            ← Back
          </button>

          <button
            type="submit"
            disabled={!canProceed() || status === 'submitting'}
            className="btn-primary glow-accent disabled:cursor-not-allowed disabled:opacity-60 disabled:pointer-events-none"
          >
            {status === 'submitting' ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Sending...
              </span>
            ) : step < 3 ? (
              step === 1 ? 'Continue to details →' : 'Continue to contact →'
            ) : (
              'Send Quote Request →'
            )}
          </button>
        </div>
      </form>

      {/* Sidebar */}
      <div className="md:col-span-4 hidden md:block">
        <div className="sticky top-32 space-y-6">
          {/* Process card */}
          <div className="glass rounded-[var(--radius-lg)] p-8">
            <h4 className="font-display text-lg mb-6 text-[var(--text)]">What happens next</h4>
            <div className="space-y-5 relative">
              <div className="absolute left-[11px] top-4 bottom-4 w-px bg-[var(--border)]" />
              {[
                { step: 1, title: 'Request received', desc: 'We review the information you shared.' },
                { step: 2, title: 'Team follow-up', desc: 'We contact you within one business day with any questions or next steps.' },
                { step: 3, title: 'Quotation', desc: 'Once requirements are confirmed, we prepare an itemized quote with confirmed pricing and timing.' },
              ].map((item) => (
                <div key={item.step} className="relative flex items-start gap-4">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-500 ${
                    step > item.step
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : step === item.step
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] scale-110 glow-accent'
                      : 'bg-[var(--bg)] text-[var(--text-muted)] border border-[var(--border)]'
                  }`}>
                    <span className="font-mono text-[10px]">{item.step}</span>
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-[var(--text)] block">{item.title}</span>
                    <span className="text-xs text-[var(--text-muted)]">{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact card */}
          <div className="glass rounded-[var(--radius-lg)] p-6">
            <p className="text-mono-label text-[9px] mb-3">Prefer to talk?</p>
            <a
              href={`tel:${brand.contactPhone}`}
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-full bg-[var(--accent)]/10 flex items-center justify-center group-hover:bg-[var(--accent)]/20 transition-colors">
                <svg className="w-4 h-4 text-[var(--accent-text)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div>
                <span className="text-sm font-semibold text-[var(--text)] block group-hover:text-[var(--accent-text)] transition-colors">
                  {brand.contactPhone}
                </span>
                <span className="text-xs text-[var(--text-muted)]">Call us directly</span>
              </div>
            </a>
          </div>

          {/* WhatsApp card */}
          <div className="glass rounded-[var(--radius-lg)] p-6">
            <p className="text-mono-label text-[9px] mb-3">Quick chat?</p>
            <a
              href={buildWhatsAppUrl(
                buildWhatsAppMessage("I'd like help with a quote. Please advise me on the next steps.", brand.name),
                brand.contactPhone,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
                <svg className="w-4 h-4 text-green-500" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </div>
              <div>
                <span className="text-sm font-semibold text-[var(--text)] block group-hover:text-green-500 transition-colors">
                  WhatsApp Us
                </span>
                <span className="text-xs text-[var(--text-muted)]">Opens a ready-to-send message</span>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step Components                                                      */
/* ------------------------------------------------------------------ */

function ContactStep({ formData, updateField }: { formData: Record<string, string>; updateField: (f: string, v: string) => void }) {
  return (
    <div className="space-y-8">
      <div>
        <span className="text-mono-label text-[9px] block mb-2">Step 3 of 3</span>
        <h3
          data-booking-step-heading
          tabIndex={-1}
          className="font-display text-2xl text-[var(--text)] mb-1"
        >
          Your contact details
        </h3>
        <p className="text-sm text-[var(--text-muted)]">How can our team follow up on your quote?</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Field
          label="Full name"
          name="fullName"
          required
          placeholder="Jane Wanjiru"
          value={formData.fullName}
          onChange={(v) => updateField('fullName', v)}
        />
        <Field
          label="Phone number"
          name="phone"
          type="tel"
          required
          placeholder="07XX XXX XXX"
          value={formData.phone}
          onChange={(v) => updateField('phone', v)}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Field
          label="Email address (optional)"
          name="email"
          type="email"
          placeholder="jane@company.co.ke"
          value={formData.email}
          onChange={(v) => updateField('email', v)}
        />
        <Field
          label="Company / Organisation (optional)"
          name="companyName"
          placeholder="e.g. Safari Enterprises"
          value={formData.companyName}
          onChange={(v) => updateField('companyName', v)}
        />
      </div>

      <div className="glass-subtle rounded-[var(--radius-md)] p-5">
        <p className="text-mono-label text-[9px] mb-3">Your request summary</p>
        <div className="space-y-2 text-sm">
          {formData.fullName && (
            <div className="flex justify-between gap-4">
              <span className="text-[var(--text-muted)]">Name</span>
              <span className="text-right font-medium text-[var(--text)]">{formData.fullName}</span>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="text-[var(--text-muted)]">Service</span>
            <span className="text-right font-medium text-[var(--text)]">{formData.service}</span>
          </div>
          {formData.quantity && (
            <div className="flex justify-between gap-4">
              <span className="text-[var(--text-muted)]">Quantity</span>
              <span className="text-right font-medium text-[var(--text)]">{formData.quantity}</span>
            </div>
          )}
          {formData.location && (
            <div className="flex justify-between gap-4">
              <span className="text-[var(--text-muted)]">Location</span>
              <span className="text-right font-medium text-[var(--text)]">{formData.location}</span>
            </div>
          )}
          {formData.preferredDate && (
            <div className="flex justify-between gap-4">
              <span className="text-[var(--text-muted)]">Timeline</span>
              <span className="text-right font-medium text-[var(--text)]">{formData.preferredDate}</span>
            </div>
          )}
          {formData.message && (
            <p className="pt-1 text-xs text-[var(--text-muted)]">Your project brief is included.</p>
          )}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-[var(--text-muted)]">
        We use these details to respond to your quote request. Read our{' '}
        <Link
          href="/privacy"
          target="_blank"
          rel="noreferrer"
          className="text-[var(--accent-text)] underline underline-offset-2"
        >
          Privacy Policy
          <span className="sr-only"> (opens in a new tab)</span>
        </Link>{' '}
        for information about data use, retention, and your rights.
      </p>
    </div>
  );
}

function ProjectStep({
  formData,
  updateField,
  brand,
  division,
  setDivision,
}: {
  formData: Record<string, string>;
  updateField: (f: string, v: string) => void;
  brand: BrandConfig;
  division: 'branding' | 'signage';
  setDivision: (d: 'branding' | 'signage') => void;
}) {
  const isCustomService = Boolean(formData.service)
    && formData.service !== 'Branding products basket'
    && formData.service !== 'Not sure / other'
    && !brand.serviceCategories.some((category) =>
      category.services.some((service) => service.name === formData.service)
    );

  return (
    <div className="space-y-8">
      <div>
        <span className="text-mono-label text-[9px] block mb-2">Step 1 of 3</span>
        <h3
          data-booking-step-heading
          tabIndex={-1}
          className="font-display text-2xl text-[var(--text)] mb-1"
        >
          What do you need?
        </h3>
        <p className="text-sm text-[var(--text-muted)]">Choose a division and service. You can add project details next.</p>
      </div>

      {/* Division Selector Tabs */}
      <div>
        <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-2.5">
          Choose Specialism Division
        </span>
        <div className="inline-flex p-1 rounded-xl bg-[var(--bg-soft)] border border-[var(--border)] gap-1 w-full sm:w-auto">
          <button
            type="button"
            aria-pressed={division === 'branding'}
            onClick={() => {
              if (division !== 'branding') {
                setDivision('branding');
                updateField('service', '');
              }
            }}
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-xs transition-all flex items-center justify-center gap-2 ${
              division === 'branding'
                ? 'bg-[#c8960c] text-[var(--accent-ink)] shadow-md font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-200" />
            <span className="text-center leading-tight">
              <span className="block">Branding</span>
              <span className="block text-[10px]">Apparel &amp; merch</span>
            </span>
          </button>
          <button
            type="button"
            aria-pressed={division === 'signage'}
            onClick={() => {
              if (division !== 'signage') {
                setDivision('signage');
                updateField('service', '');
              }
            }}
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-xs transition-all flex items-center justify-center gap-2 ${
              division === 'signage'
                ? 'bg-[#0070f3] text-white shadow-md font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-cyan-200" />
            <span className="text-center leading-tight">
              <span className="block">Signage</span>
              <span className="block text-[10px]">Signs &amp; fabrication</span>
            </span>
          </button>
        </div>
      </div>

      <label className="flex flex-col gap-3 group">
        <span className="text-sm font-medium text-[var(--text-muted)] group-focus-within:text-[var(--accent-text)] transition-colors">
          Service required <span className="text-[var(--accent-text)]">*</span>
        </span>
        <select
          name="service"
          required
          value={formData.service}
          onChange={(e) => updateField('service', e.target.value)}
          className="min-h-11 w-full appearance-auto rounded-none border-b border-[var(--border)] bg-transparent py-2 text-[var(--text)] transition-colors focus:border-[var(--accent-focus)] focus:outline-none"
        >
          <option value="" className="bg-[var(--bg)]">Select a {division} service</option>
          {formData.service === 'Branding products basket' && (
            <option value="Branding products basket" className="bg-[var(--bg)]">
              Branding products basket
            </option>
          )}
          {isCustomService && (
            <option value={formData.service} className="bg-[var(--bg)]">
              {formData.service}
            </option>
          )}
          {brand.serviceCategories.map((cat) => (
            <optgroup key={cat.name} label={cat.name}>
              {cat.services.map((s) => (
                <option key={s.name} value={s.name} className="bg-[var(--bg)]">
                  {s.name}
                </option>
              ))}
            </optgroup>
          ))}
          <option value="Not sure / other" className="bg-[var(--bg)]">Not sure / other</option>
        </select>
      </label>

    </div>
  );
}

function DetailsStep({ formData, updateField }: { formData: Record<string, string>; updateField: (f: string, v: string) => void }) {
  const hasProjectDetails = Boolean(
    formData.message || formData.quantity || formData.preferredDate || formData.location,
  );
  const [detailsOpen, setDetailsOpen] = useState(hasProjectDetails);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-mono-label text-[9px] block mb-2">Step 2 of 3</span>
        <h3
          data-booking-step-heading
          tabIndex={-1}
          className="font-display text-2xl text-[var(--text)] mb-1"
        >
          Add project details
        </h3>
        <p className="text-sm text-[var(--text-muted)]">Optional details can help us prepare a more accurate quote. You can skip this step.</p>
      </div>

      {formData.message && (
        <p className="text-sm text-[var(--text-muted)]">
          Your project brief is already included. Open the optional details to review or edit it.
        </p>
      )}

      <details
        open={detailsOpen}
        onToggle={(event) => setDetailsOpen(event.currentTarget.open)}
        className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-soft)]"
      >
        <summary className="cursor-pointer p-4 text-sm font-medium text-[var(--text)] marker:text-[var(--accent-text)]">
          Share more about the project <span className="text-[var(--text-muted)]">(optional)</span>
        </summary>
        <div className="space-y-8 border-t border-[var(--border)] p-4 sm:p-5">
          <label className="flex flex-col gap-3 group">
            <span className="text-sm font-medium text-[var(--text-muted)] group-focus-within:text-[var(--accent-text)] transition-colors">
              Estimated quantity (optional)
            </span>
            <select
              name="quantity"
              value={formData.quantity}
              onChange={(e) => updateField('quantity', e.target.value)}
              className="min-h-11 w-full appearance-auto rounded-none border-b border-[var(--border)] bg-transparent py-2 text-[var(--text)] transition-colors focus:border-[var(--accent-focus)] focus:outline-none"
            >
              <option value="" className="bg-[var(--bg)]">Select quantity range</option>
              {QUANTITY_OPTIONS.map((option) => (
                <option key={option} value={option} className="bg-[var(--bg)]">
                  {option}
                </option>
              ))}
            </select>
          </label>

          <Field
            label="Preferred timeline (optional)"
            name="preferredDate"
            type="date"
            value={formData.preferredDate}
            onChange={(value) => updateField('preferredDate', value)}
          />

          <Field
            label="Site / delivery location (optional)"
            name="location"
            placeholder="e.g. Westlands, Nairobi — or a building name"
            value={formData.location}
            onChange={(value) => updateField('location', value)}
          />

          <label className="flex flex-col gap-3 group">
            <span className="text-sm font-medium text-[var(--text-muted)] group-focus-within:text-[var(--accent-text)] transition-colors">
              Specifications & notes (optional)
            </span>
            <textarea
              name="message"
              rows={4}
              value={formData.message}
              onChange={(e) => updateField('message', e.target.value)}
              placeholder="Colours, sizes, deadline, logo file, tender reference — anything that helps us quote accurately."
              className="bg-transparent border-b border-[var(--border)] pb-3 text-[var(--text)] placeholder:text-[var(--border)] focus:border-[var(--accent-focus)] focus:outline-none transition-colors resize-none rounded-none"
            />
          </label>
        </div>
      </details>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Success State                                                        */
/* ------------------------------------------------------------------ */

function SuccessState({
  brand,
  formData,
  requestId,
}: {
  brand: BrandConfig;
  formData: Record<string, string>;
  requestId: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const whatsappMessage = buildWhatsAppMessage(
    `I submitted a quote request.\n\nService: ${formData.service}\nQuantity: ${formData.quantity || 'Not specified'}\nLocation: ${formData.location || 'Not specified'}\n\nPlease advise me on the next steps.`,
    brand.name,
  );
  const whatsappUrl = buildWhatsAppUrl(whatsappMessage, brand.contactPhone);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="max-w-2xl mx-auto text-center py-12 animate-fade-in-up">
      {/* Checkmark */}
      <div className="w-20 h-20 rounded-full bg-[var(--accent)]/10 flex items-center justify-center mx-auto mb-8 glow-accent">
        <svg className="w-10 h-10 text-[var(--accent-text)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-display text-3xl md:text-4xl mb-4 text-balance"
      >
        Request <span className="accent-word">received.</span>
      </h2>

      <p className="text-editorial-lg max-w-lg mx-auto mb-12">
        Our team will review your request and contact you within one business day to clarify details or confirm next steps.
      </p>

      {/* Timeline */}
      <div className="glass rounded-[var(--radius-lg)] p-8 text-left mb-8">
        <p className="text-mono-label text-[9px] mb-6">What happens next</p>
        <div className="space-y-6 relative">
          <div className="absolute left-[15px] top-6 bottom-6 w-px bg-[var(--border)]" />

          {[
            {
              step: 1,
              title: 'Request received',
              desc: 'Your request is logged for review.',
              status: 'complete',
              time: 'Now',
            },
            {
              step: 2,
              title: 'Review & follow-up',
              desc: 'We’ll contact you with any questions or next steps.',
              status: 'current',
              time: 'Within one business day',
            },
            {
              step: 3,
              title: 'Quotation',
              desc: 'We’ll prepare an itemized quote after confirming your requirements.',
              status: 'upcoming',
              time: 'Timing confirmed after review',
            },
          ].map((item) => (
            <div key={item.step} className="relative flex items-start gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-500 ${
                item.status === 'complete'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : item.status === 'current'
                  ? 'bg-[var(--accent)]/10 text-[var(--accent-text)] animate-pulse-subtle'
                  : 'bg-[var(--bg)] text-[var(--text-muted)] border border-[var(--border)]'
              }`}>
                {item.status === 'complete' ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className="font-mono text-[10px]">{item.step}</span>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-[var(--text)]">{item.title}</span>
                  <span className="text-mono-label text-[8px]">{item.time}</span>
                </div>
                <span className="text-xs text-[var(--text-muted)]">{item.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reference number */}
      <div className="glass-subtle rounded-[var(--radius-md)] p-4 inline-flex flex-col sm:flex-row items-center gap-3 mb-8">
        <span className="text-mono-label text-[9px] uppercase tracking-wider text-[var(--accent-text)]">TouchDesk Reference</span>
        <span className="font-mono text-sm font-semibold text-[var(--text)]">
          TD-{requestId.slice(0, 8).toUpperCase()}
        </span>
      </div>

      {formData.email?.trim() && (
        <div className="glass rounded-[var(--radius-lg)] p-6 text-left mb-8">
          <h3 className="text-lg font-semibold text-[var(--text)]">Keep this request easy to track</h3>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Create a free Touchline account with {formData.email.trim()} to see this request and any linked quotation alongside your other updates. Your team will still contact you as usual, and no account is needed to continue.
          </p>
          <Link
            href={`/account/register?division=${brand.id}#email=${encodeURIComponent(formData.email.trim())}`}
            className="btn-primary mt-4 inline-flex min-h-11 items-center justify-center rounded-full px-5"
          >
            Create a free account
          </Link>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap justify-center gap-4">
        <a href={brand.id === 'signage' ? '/signage' : '/branding'} className="btn-secondary glass-subtle">
          ← Back to {brand.name}
        </a>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Confirm on WhatsApp →
        </a>
        <a href={`tel:${brand.contactPhone}`} className="btn-primary">
          Call Us Now →
        </a>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Field Component                                                      */
/* ------------------------------------------------------------------ */

function Field({
  label,
  name,
  type = 'text',
  required,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-3 group">
      <span className="text-sm font-medium text-[var(--text-muted)] group-focus-within:text-[var(--accent-text)] transition-colors">
        {label}
        {required && <span className="text-[var(--accent-text)]"> *</span>}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-none border-b border-[var(--border)] bg-transparent py-2 text-[var(--text)] placeholder:text-[var(--border)] transition-colors focus:border-[var(--accent-focus)] focus:outline-none"
      />
    </label>
  );
}
