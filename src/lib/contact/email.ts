import { z } from 'zod';
import type { ContactFormData } from './schema';
import { escapeHtml, sanitizeSingleLine } from './sanitize';

export type ContactEmailConfig = {
  apiKey: string;
  from: string;
  to: string[];
};

export type ContactEnv = {
  RESEND_API_KEY?: string;
  CONTACT_FROM_EMAIL?: string;
  CONTACT_TO_EMAIL?: string;
};

const emailAddress = z.email();
// Aceita "endereço" ou "Nome <endereço>", como o Resend.
const fromAddress = z.string().refine(value => {
  const match = value.match(/^(?:[^<>]+<)?([^<>\s]+)>?$/);
  return !!match && emailAddress.safeParse(match[1]).success;
});

export function getContactEmailConfig(env: ContactEnv): ContactEmailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.CONTACT_FROM_EMAIL?.trim();
  const to = (env.CONTACT_TO_EMAIL ?? '')
    .split(',')
    .map(address => address.trim())
    .filter(Boolean);

  if (!apiKey || !from || to.length === 0) return null;
  if (!fromAddress.safeParse(from).success) return null;
  if (!to.every(address => emailAddress.safeParse(address).success)) return null;
  return { apiKey, from, to };
}

/**
 * Diz apenas se o envio está configurado, com a mesma regra do envio. Serve
 * para avisar o visitante antes que ele preencha o formulário; os valores
 * (chave, remetente, destinatários) nunca saem do servidor.
 */
export function isContactConfigured(env: ContactEnv): boolean {
  return getContactEmailConfig(env) !== null;
}

const FIELD_LABELS: [keyof ContactFormData, string][] = [
  ['name', 'Nome'],
  ['email', 'E-mail'],
  ['phone', 'Telefone'],
  ['clinicName', 'Clínica'],
  ['city', 'Cidade'],
  ['state', 'Estado'],
  ['teamSize', 'Profissionais'],
  ['interest', 'Interesse'],
];

export function buildContactEmail(data: ContactFormData) {
  const subject = sanitizeSingleLine(`Contato pelo site — ${data.clinicName}`).slice(0, 150);

  const text = [
    ...FIELD_LABELS.map(([field, label]) => `${label}: ${data[field]}`),
    '',
    'Mensagem:',
    data.message,
  ].join('\n');

  const rows = FIELD_LABELS.map(
    ([field, label]) =>
      `<tr><th align="left" style="padding:4px 12px 4px 0;color:#546070;font-weight:600">${label}</th><td style="padding:4px 0">${escapeHtml(String(data[field]))}</td></tr>`,
  ).join('');

  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#13233d"><p>Nova mensagem enviada pelo formulário do site L.U.M.E.</p><table>${rows}</table><p style="margin-top:16px;font-weight:600">Mensagem</p><p style="white-space:pre-wrap">${escapeHtml(data.message)}</p></div>`;

  return { subject, text, html };
}

export type SendResult = { ok: true } | { ok: false; status: number };

export async function sendContactEmail(
  data: ContactFormData,
  config: ContactEmailConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<SendResult> {
  const { subject, text, html } = buildContactEmail(data);

  try {
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: config.from, to: config.to, reply_to: data.email, subject, text, html }),
      signal: AbortSignal.timeout(10_000),
    });
    return response.ok ? { ok: true } : { ok: false, status: response.status };
  } catch {
    return { ok: false, status: 0 };
  }
}
