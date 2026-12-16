'use client';

import { useCallback, useEffect, useState } from 'react';
import { z } from 'zod';

const TouchDeskActivitySchema = z.object({
  requests: z.array(z.object({
    id: z.string(),
    referenceNumber: z.string(),
    title: z.string(),
    quantity: z.string(),
    division: z.enum(['branding', 'signage']),
    status: z.string(),
    requestType: z.enum(['quote', 'rate_card', 'invoice', 'delivery_note', 'general']).default('quote'),
    createdAt: z.string(),
    quoteId: z.string(),
  })),
  quotes: z.array(z.object({
    id: z.string(),
    number: z.string(),
    title: z.string(),
    division: z.enum(['branding', 'signage']),
    status: z.string(),
    sharePath: z.string().regex(/^\/d\/[0-9a-f]{36}$/).nullable(),
  })),
  invoices: z.array(z.object({
    id: z.string(),
    number: z.string(),
    title: z.string(),
    division: z.enum(['branding', 'signage']),
    status: z.string(),
    docDate: z.string(),
    dueDate: z.string(),
    totalCents: z.number().int().nonnegative(),
    balanceCents: z.number(),
    sharePath: z.string().regex(/^\/d\/[0-9a-f]{36}$/).nullable(),
  })).default([]),
  deliveries: z.array(z.object({
    id: z.string(),
    number: z.string(),
    status: z.string(),
    docDate: z.string(),
    jobId: z.string(),
    sharePath: z.string().regex(/^\/d\/[0-9a-f]{36}$/).nullable(),
  })).default([]),
  jobs: z.array(z.object({
    id: z.string(),
    number: z.string(),
    title: z.string(),
    division: z.enum(['branding', 'signage']),
    status: z.string(),
    updatedAt: z.string(),
    deliveryNumbers: z.array(z.string()),
  })).default([]),
  sharedDocuments: z.array(z.object({
    id: z.string(),
    kind: z.enum(['ratecard', 'receipt', 'statement', 'jobcard']),
    number: z.string(),
    title: z.string(),
    division: z.enum(['branding', 'signage', 'all']),
    status: z.string(),
    date: z.string(),
    sharePath: z.string().regex(/^\/d\/[0-9a-f]{36}$/),
  })).default([]),
});

export type TouchDeskRequest = z.infer<typeof TouchDeskActivitySchema>['requests'][number];
export type TouchDeskQuote = z.infer<typeof TouchDeskActivitySchema>['quotes'][number];
export type TouchDeskInvoice = z.infer<typeof TouchDeskActivitySchema>['invoices'][number];
export type TouchDeskDelivery = z.infer<typeof TouchDeskActivitySchema>['deliveries'][number];
export type TouchDeskJob = z.infer<typeof TouchDeskActivitySchema>['jobs'][number];
export type TouchDeskSharedDocument = z.infer<typeof TouchDeskActivitySchema>['sharedDocuments'][number];

export function useTouchDeskActivity() {
  const [requests, setRequests] = useState<TouchDeskRequest[]>([]);
  const [quotes, setQuotes] = useState<TouchDeskQuote[]>([]);
  const [invoices, setInvoices] = useState<TouchDeskInvoice[]>([]);
  const [deliveries, setDeliveries] = useState<TouchDeskDelivery[]>([]);
  const [jobs, setJobs] = useState<TouchDeskJob[]>([]);
  const [sharedDocuments, setSharedDocuments] = useState<TouchDeskSharedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadActivity() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/client/touchdesk', {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!response.ok) throw new Error('Live updates are temporarily unavailable.');

        const body: unknown = await response.json().catch(() => null);
        const result = TouchDeskActivitySchema.safeParse(body);
        if (!result.success) throw new Error('TouchDesk returned an invalid response.');

        setRequests(result.data.requests);
        setQuotes(result.data.quotes);
        setInvoices(result.data.invoices);
        setDeliveries(result.data.deliveries);
        setJobs(result.data.jobs);
        setSharedDocuments(result.data.sharedDocuments);
      } catch (loadError) {
        if (loadError instanceof DOMException && loadError.name === 'AbortError') return;
        setError('Live TouchDesk updates are temporarily unavailable. Your team can still contact you as usual.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadActivity();
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  return { requests, quotes, invoices, deliveries, jobs, sharedDocuments, loading, error, retry };
}
