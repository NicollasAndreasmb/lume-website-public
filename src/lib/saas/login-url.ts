// O slug só define o contexto visual da tela de login do SaaS (/c/<slug>);
// nunca concede acesso. Ainda assim é validado, e de um link colado só o slug é
// aproveitado — o destino é sempre a URL do SaaS configurada, nunca um host
// vindo do usuário.
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 60;

export function extractClinicSlug(input: string): string | null {
  const value = input.trim().toLowerCase();
  if (!value) return null;

  const fromLink = value.match(/\/c\/([^/?#\s]+)/);
  const candidate = fromLink ? fromLink[1] : value;

  return candidate.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test(candidate) ? candidate : null;
}

export function buildSaasLoginUrl(saasUrl: string, clinicSlug?: string | null): string {
  const base = new URL(saasUrl).origin;
  return clinicSlug ? `${base}/c/${clinicSlug}` : `${base}/`;
}
