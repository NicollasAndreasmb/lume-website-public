import { getContactEmailConfig, isContactConfigured, sendContactEmail, type ContactEnv } from './email';
import type { RateLimiter } from './rate-limit';
import { collectFieldErrors, contactSubmissionSchema } from './schema';

export const MAX_BODY_BYTES = 10_000;
export const MIN_FILL_TIME_MS = 3_000;
export const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;

export type ContactErrorCode =
  | 'forbidden_origin'
  | 'unsupported_media_type'
  | 'rate_limited'
  | 'payload_too_large'
  | 'invalid_json'
  | 'invalid_fields'
  | 'rejected'
  | 'not_configured'
  | 'send_failed';

export type ContactHandlerDeps = {
  limiter: RateLimiter;
  env: ContactEnv;
  fetchImpl?: typeof fetch;
  now?: () => number;
};

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });
}

const fail = (error: ContactErrorCode, status: number, extra: Record<string, unknown> = {}, headers?: Record<string, string>) =>
  json({ ok: false, error, ...extra }, status, headers);

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === (request.headers.get('x-forwarded-host') ?? request.headers.get('host'));
  } catch {
    return false;
  }
}

/**
 * GET /api/contact: informa se o envio está disponível no ambiente em execução,
 * só como booleano. A página /contato é estática e já traz esse estado do
 * build; o formulário confere aqui para seguir o que o POST de fato fará.
 */
export function handleContactStatus(env: ContactEnv): Response {
  return json({ configured: isContactConfigured(env) }, 200);
}

export async function handleContactRequest(request: Request, deps: ContactHandlerDeps): Promise<Response> {
  const now = deps.now?.() ?? Date.now();

  if (!isSameOrigin(request)) return fail('forbidden_origin', 403);
  if (!request.headers.get('content-type')?.includes('application/json')) return fail('unsupported_media_type', 415);

  const limit = deps.limiter.check(clientKey(request), now);
  if (!limit.allowed) {
    return fail('rate_limited', 429, {}, { 'Retry-After': String(limit.retryAfterSeconds) });
  }

  // Recusa cedo pelo cabeçalho; o tamanho real do corpo é conferido em seguida.
  const declaredLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) return fail('payload_too_large', 413);

  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return fail('payload_too_large', 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail('invalid_json', 400);
  }

  const parsed = contactSubmissionSchema.safeParse(body);
  if (!parsed.success) return fail('invalid_fields', 400, { fields: collectFieldErrors(parsed.error) });

  const { website, startedAt, ...data } = parsed.data;
  const elapsed = now - startedAt;
  if (website !== '' || elapsed < MIN_FILL_TIME_MS || elapsed > MAX_FORM_AGE_MS) return fail('rejected', 400);

  const config = getContactEmailConfig(deps.env);
  if (!config) return fail('not_configured', 503);

  const result = await sendContactEmail(data, config, deps.fetchImpl);
  if (!result.ok) {
    console.error(`contact: falha no envio pelo provedor de e-mail (status ${result.status})`);
    return fail('send_failed', 502);
  }

  return json({ ok: true }, 200);
}
