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
});

export type TouchDeskRequest = z.infer<typeof TouchDeskActivitySchema>['requests'][number];
export type TouchDeskQuote = z.infer<typeof TouchDeskActivitySchema>['quotes'][number];

export function useTouchDeskActivity() {
  const [requests, setRequests] = useState<TouchDeskRequest[]>([]);
  const [quotes, setQuotes] = useState<TouchDeskQuote[]>([]);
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

  return { requests, quotes, loading, error, retry };
}
