import { z } from 'zod';

export type TouchDeskRequestSource = 'website' | 'client_portal';

export interface TouchDeskRequestPayload {
  requestId: string;
  source: TouchDeskRequestSource;
  requestType?: 'quote' | 'rate_card' | 'invoice' | 'delivery_note' | 'general';
  contactName: string;
  companyName?: string;
  phone?: string;
  email?: string;
  product: string;
  quantity?: string;
  deadline?: string;
  message?: string;
  division?: 'branding' | 'signage';
}

export class TouchDeskIntakeError extends Error {
  constructor(
    message: string,
    readonly status: 502 | 503,
  ) {
    super(message);
    this.name = 'TouchDeskIntakeError';
  }
}

const DEFAULT_ENDPOINT = 'https://desk.touchlineltd.co.ke/api/public/request';
const REQUEST_TIMEOUT_MS = 10_000;

const CustomerPortalResponseSchema = z.object({
  requests: z.array(z.object({
    id: z.string().uuid(),
    referenceNumber: z.string(),
    title: z.string(),
    description: z.string(),
    quantity: z.string(),
    division: z.enum(['branding', 'signage']),
    status: z.string(),
    requestType: z.enum(['quote', 'rate_card', 'invoice', 'delivery_note', 'general']).default('quote'),
    createdAt: z.string(),
    quoteId: z.string(),
  })),
  quotes: z.array(z.object({
    id: z.string().min(1).max(100),
    number: z.string(),
    title: z.string(),
    division: z.enum(['branding', 'signage']),
    status: z.enum(['approved', 'sent', 'viewed', 'accepted']),
    validUntil: z.string(),
    updatedAt: z.string(),
    sharePath: z.string().regex(/^\/d\/[0-9a-f]{36}$/).nullable(),
  })),
  invoices: z.array(z.object({
    id: z.string().min(1).max(100),
    number: z.string(),
    title: z.string(),
    division: z.enum(['branding', 'signage']),
    status: z.string(),
    docDate: z.string(),
    dueDate: z.string(),
    totalCents: z.number().int().nonnegative(),
    balanceCents: z.number().int(),
    sharePath: z.string().regex(/^\/d\/[0-9a-f]{36}$/).nullable(),
  })).default([]),
  deliveries: z.array(z.object({
    id: z.string().min(1).max(100),
    number: z.string(),
    status: z.string(),
    docDate: z.string(),
    jobId: z.string(),
    sharePath: z.string().regex(/^\/d\/[0-9a-f]{36}$/).nullable(),
  })).default([]),
  jobs: z.array(z.object({
    id: z.string().min(1).max(100),
    number: z.string(),
    title: z.string(),
    division: z.enum(['branding', 'signage']),
    status: z.string(),
    updatedAt: z.string(),
    deliveryNumbers: z.array(z.string()),
  })).default([]),
  sharedDocuments: z.array(z.object({
    id: z.string().min(1).max(100),
    kind: z.enum(['ratecard', 'receipt', 'statement', 'jobcard']),
    number: z.string(),
    title: z.string(),
    division: z.enum(['branding', 'signage', 'all']),
    status: z.string(),
    date: z.string(),
    sharePath: z.string().regex(/^\/d\/[0-9a-f]{36}$/),
  })).default([]),
});

export type TouchDeskCustomerPortal = z.infer<typeof CustomerPortalResponseSchema>;

function getIntakeConfig() {
  const token = process.env.TOUCHDESK_PUBLIC_REQUEST_TOKEN?.trim();
  if (!token) {
    throw new TouchDeskIntakeError('TouchDesk request intake is not configured.', 503);
  }

  const configuredUrl = process.env.TOUCHDESK_PUBLIC_REQUEST_URL?.trim();
  if (process.env.NODE_ENV !== 'production' && !configuredUrl) {
    throw new TouchDeskIntakeError('TouchDesk request intake is not configured for this environment.', 503);
  }

  let endpoint: URL;
  try {
    endpoint = new URL(configuredUrl || DEFAULT_ENDPOINT);
  } catch {
    throw new TouchDeskIntakeError('TouchDesk request intake URL is invalid.', 503);
  }

  const localHttpAllowed =
    process.env.NODE_ENV !== 'production'
    && endpoint.protocol === 'http:'
    && ['localhost', '127.0.0.1', '::1'].includes(endpoint.hostname);

  if (
    (endpoint.protocol !== 'https:' && !localHttpAllowed)
    || endpoint.pathname !== '/api/public/request'
    || endpoint.search
    || endpoint.hash
    || endpoint.username
    || endpoint.password
  ) {
    throw new TouchDeskIntakeError('TouchDesk request intake URL is not allowed.', 503);
  }

  return { endpoint, token };
}

export async function sendRequestToTouchDesk(
  payload: TouchDeskRequestPayload,
  clientIp?: string,
): Promise<{ id: string; duplicate: boolean }> {
  const { endpoint, token } = getIntakeConfig();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-touchline-token': token,
  };
  if (clientIp) headers['x-forwarded-for'] = clientIp.slice(0, 128);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
      cache: 'no-store',
      redirect: 'error',
    });

    const result: unknown = await response.json().catch(() => null);
    if (
      !response.ok
      || !result
      || typeof result !== 'object'
      || !('id' in result)
      || typeof result.id !== 'string'
      || result.id !== payload.requestId
    ) {
      throw new TouchDeskIntakeError(
        response.status === 503
          ? 'TouchDesk request intake is temporarily unavailable.'
          : 'TouchDesk could not accept this request.',
        response.status === 503 ? 503 : 502,
      );
    }

    if (!('ok' in result) || result.ok !== true) {
      throw new TouchDeskIntakeError('TouchDesk could not accept this request.', 502);
    }

    return {
      id: result.id,
      duplicate: 'duplicate' in result && result.duplicate === true,
    };
  } catch (error) {
    if (error instanceof TouchDeskIntakeError) throw error;
    throw new TouchDeskIntakeError('Could not reach TouchDesk. Please try again.', 502);
  } finally {
    clearTimeout(timeout);
  }
}

export async function getTouchDeskCustomerPortal(
  email: string,
): Promise<TouchDeskCustomerPortal> {
  const { endpoint, token } = getIntakeConfig();
  const portalToken = process.env.TOUCHDESK_CUSTOMER_PORTAL_TOKEN?.trim();
  if (!portalToken) {
    throw new TouchDeskIntakeError('TouchDesk customer tracking is not configured.', 503);
  }

  const portalEndpoint = new URL('/api/public/customer-portal', endpoint.origin);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(portalEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-touchline-token': token,
        'x-touchline-portal-token': portalToken,
      },
      body: JSON.stringify({ email }),
      signal: controller.signal,
      cache: 'no-store',
      redirect: 'error',
    });

    if (!response.ok) {
      throw new TouchDeskIntakeError(
        'TouchDesk customer tracking is temporarily unavailable.',
        response.status === 503 ? 503 : 502,
      );
    }

    const result: unknown = await response.json().catch(() => null);
    const parsed = CustomerPortalResponseSchema.safeParse(result);
    if (!parsed.success) {
      throw new TouchDeskIntakeError(
        'TouchDesk returned an invalid customer tracking response.',
        502,
      );
    }

    return parsed.data;
  } catch (error) {
    if (error instanceof TouchDeskIntakeError) throw error;
    throw new TouchDeskIntakeError(
      'Could not load live customer tracking from TouchDesk.',
      502,
    );
  } finally {
    clearTimeout(timeout);
  }
}
