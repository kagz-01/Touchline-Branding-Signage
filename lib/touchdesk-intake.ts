export type TouchDeskRequestSource = 'website' | 'client_portal';

export interface TouchDeskRequestPayload {
  requestId: string;
  source: TouchDeskRequestSource;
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
