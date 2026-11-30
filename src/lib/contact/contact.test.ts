import { describe, expect, it, vi } from 'vitest';
import { buildContactEmail, getContactEmailConfig, isContactConfigured } from './email';
import { handleContactRequest, handleContactStatus, MIN_FILL_TIME_MS } from './handler';
import { createRateLimiter } from './rate-limit';
import { contactFormSchema, collectFieldErrors } from './schema';
import { escapeHtml, sanitizeMultiline, sanitizeSingleLine } from './sanitize';

const validForm = {
  name: '  Ana   Teste ',
  email: 'Ana@Exemplo.com.br',
  phone: '(11) 98765-4321',
  clinicName: 'Clínica Exemplo',
  city: 'Cidade Exemplo',
  state: 'SP',
  teamSize: '6 a 15',
  interest: 'Conhecer a plataforma',
  message: 'Gostaria de conhecer a plataforma.',
  consent: true,
};

const env = { RESEND_API_KEY: 're_test_key', CONTACT_FROM_EMAIL: 'L.U.M.E. <contato@example.com>', CONTACT_TO_EMAIL: 'equipe@example.com' };
const NOW = 1_800_000_000_000;

function request(body: unknown, headers: Record<string, string> = {}) {
  return new Request('https://site.example.com/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', host: 'site.example.com', origin: 'https://site.example.com', 'x-forwarded-for': '203.0.113.7', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const submission = (extra: Record<string, unknown> = {}) => ({ ...validForm, website: '', startedAt: NOW - 10_000, ...extra });

function deps(overrides: Partial<Parameters<typeof handleContactRequest>[1]> = {}) {
  return {
    limiter: createRateLimiter({ limit: 5, windowMs: 60_000 }),
    env,
    now: () => NOW,
    fetchImpl: vi.fn(async () => new Response('{}', { status: 200 })) as unknown as typeof fetch,
    ...overrides,
  };
}

describe('sanitize', () => {
  it('remove quebras de linha e caracteres invisíveis de campos de uma linha', () => {
    expect(sanitizeSingleLine('Clínica\r\nBcc: x@y.com\u202E\u200B ')).toBe('Clínica Bcc: x@y.com');
  });

  it('preserva parágrafos na mensagem, sem controles', () => {
    expect(sanitizeMultiline('Olá\r\n\r\n\r\n\r\nMundo\u0007  ')).toBe('Olá\n\nMundo');
  });

  it('escapa HTML', () => {
    expect(escapeHtml('<img src=x onerror="a()">&\'')).toBe('&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;&#39;');
  });
});

describe('contactFormSchema', () => {
  it('aceita e normaliza um envio válido', () => {
    const data = contactFormSchema.parse(validForm);
    expect(data.name).toBe('Ana Teste');
    expect(data.email).toBe('ana@exemplo.com.br');
    expect(data.phone).toBe('(11) 98765-4321');
  });

  it('aceita telefone com +55 e sem máscara', () => {
    expect(contactFormSchema.parse({ ...validForm, phone: '+55 11 3333-4444' }).phone).toBe('(11) 3333-4444');
  });

  it('aponta cada campo inválido', () => {
    const result = contactFormSchema.safeParse({ ...validForm, email: 'x', phone: '123', state: 'XX', teamSize: '', message: 'curta', consent: false });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(collectFieldErrors(result.error)).sort()).toEqual(['consent', 'email', 'message', 'phone', 'state', 'teamSize']);
    }
  });

  it('limita o tamanho da mensagem', () => {
    expect(contactFormSchema.safeParse({ ...validForm, message: 'a'.repeat(2001) }).success).toBe(false);
  });
});

describe('createRateLimiter', () => {
  it('bloqueia após o limite e libera quando a janela vence', () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(limiter.check('ip', 0).allowed).toBe(true);
    expect(limiter.check('ip', 10).allowed).toBe(true);
    const blocked = limiter.check('ip', 20);
    expect(blocked).toEqual({ allowed: false, retryAfterSeconds: 1 });
    expect(limiter.check('outro-ip', 20).allowed).toBe(true);
    expect(limiter.check('ip', 1001).allowed).toBe(true);
  });
});

describe('email', () => {
  it('só considera configurado com chave, remetente e destinatários válidos', () => {
    expect(getContactEmailConfig({})).toBeNull();
    expect(getContactEmailConfig({ ...env, CONTACT_TO_EMAIL: 'invalido' })).toBeNull();
    expect(getContactEmailConfig({ ...env, CONTACT_TO_EMAIL: 'a@example.com, b@example.com' })?.to).toEqual(['a@example.com', 'b@example.com']);
  });

  it('isContactConfigured segue a mesma regra do envio', () => {
    expect(isContactConfigured(env)).toBe(true);
    expect(isContactConfigured({})).toBe(false);
    expect(isContactConfigured({ ...env, RESEND_API_KEY: '  ' })).toBe(false);
    expect(isContactConfigured({ ...env, CONTACT_FROM_EMAIL: 'sem-arroba' })).toBe(false);
    expect(isContactConfigured({ ...env, CONTACT_TO_EMAIL: 'invalido' })).toBe(false);
  });

  it('escapa o conteúdo no HTML e mantém o assunto em uma linha', () => {
    const data = contactFormSchema.parse({ ...validForm, clinicName: 'Clínica <b>X</b>', message: '<script>alert(1)</script>' });
    const email = buildContactEmail(data);
    expect(email.html).not.toContain('<script>');
    expect(email.html).toContain('&lt;script&gt;');
    expect(email.html).not.toContain('<b>X</b>');
    expect(email.subject).not.toMatch(/[\r\n]/);
  });
});

describe('handleContactStatus', () => {
  it('informa só um booleano, sem cache e sem expor a configuração', async () => {
    const on = handleContactStatus(env);
    expect(on.status).toBe(200);
    expect(on.headers.get('cache-control')).toBe('no-store');
    expect(await on.json()).toEqual({ configured: true });

    const off = handleContactStatus({});
    expect(await off.text()).toBe('{"configured":false}');

    const body = await handleContactStatus(env).text();
    for (const value of Object.values(env)) expect(body).not.toContain(value);
    expect(body).not.toContain('example.com');
  });
});

describe('handleContactRequest', () => {
  it('envia pelo Resend e responde 200', async () => {
    const d = deps();
    const response = await handleContactRequest(request(submission()), d);
    expect(response.status).toBe(200);
    const [url, init] = (d.fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    const payload = JSON.parse(init.body);
    expect(payload.to).toEqual(['equipe@example.com']);
    expect(payload.reply_to).toBe('ana@exemplo.com.br');
    expect(init.headers.Authorization).toBe('Bearer re_test_key');
  });

  it('sem configuração responde 503 e não tenta enviar', async () => {
    const d = deps({ env: {} });
    const response = await handleContactRequest(request(submission()), d);
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ ok: false, error: 'not_configured' });
    expect(d.fetchImpl).not.toHaveBeenCalled();
  });

  it('falha do provedor responde 502 (nunca simula sucesso)', async () => {
    const d = deps({ fetchImpl: vi.fn(async () => new Response('{}', { status: 422 })) as unknown as typeof fetch });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const response = await handleContactRequest(request(submission()), d);
    expect(response.status).toBe(502);
  });

  it('rejeita honeypot preenchido e envio rápido demais', async () => {
    expect((await handleContactRequest(request(submission({ website: 'http://spam' })), deps())).status).toBe(400);
    expect((await handleContactRequest(request(submission({ startedAt: NOW - MIN_FILL_TIME_MS + 1 })), deps())).status).toBe(400);
  });

  it('valida no servidor e devolve os campos com erro, sem ecoar os valores', async () => {
    const response = await handleContactRequest(request(submission({ email: 'nao-e-email', message: 'x' })), deps());
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(Object.keys(body.fields).sort()).toEqual(['email', 'message']);
    expect(JSON.stringify(body)).not.toContain('nao-e-email');
  });

  it('aplica rate limit por IP com Retry-After', async () => {
    const d = deps({ limiter: createRateLimiter({ limit: 1, windowMs: 60_000 }) });
    expect((await handleContactRequest(request(submission()), d)).status).toBe(200);
    const blocked = await handleContactRequest(request(submission()), d);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('Retry-After')).toBe('60');
  });

  it('recusa outra origem, outro content-type, JSON inválido e corpo grande', async () => {
    expect((await handleContactRequest(request(submission(), { origin: 'https://malicioso.example' }), deps())).status).toBe(403);
    expect((await handleContactRequest(request(submission(), { 'content-type': 'text/plain' }), deps())).status).toBe(415);
    expect((await handleContactRequest(request('{nao json'), deps())).status).toBe(400);
    expect((await handleContactRequest(request(submission({ message: 'a'.repeat(20_000) })), deps())).status).toBe(413);
  });
});

describe('mensagens de erro', () => {
  it('campo vazio pede o dado; texto curto informa o mínimo', () => {
    const empty = contactFormSchema.safeParse({ ...validForm, name: '   ', message: '' });
    const short = contactFormSchema.safeParse({ ...validForm, name: 'A', message: 'curta' });
    expect(empty.success || collectFieldErrors(empty.error)).toEqual({ name: 'Informe seu nome.', message: 'Escreva uma mensagem.' });
    expect(short.success || collectFieldErrors(short.error)).toEqual({
      name: 'Informe seu nome com pelo menos 2 caracteres.',
      message: 'Escreva uma mensagem com pelo menos 10 caracteres.',
    });
  });
});

describe('limite de corpo pelo Content-Length', () => {
  it('recusa antes de ler o corpo quando o tamanho declarado excede o limite', async () => {
    const response = await handleContactRequest(request(submission(), { 'content-length': '50000' }), deps());
    expect(response.status).toBe(413);
  });
});
