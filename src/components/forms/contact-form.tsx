'use client';

import { ArrowRight, CheckCircle2, ChevronDown, Clock3, Loader2, Send } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent, type ComponentProps, type FormEvent, type ReactNode } from 'react';
import type { ContactErrorCode } from '@/lib/contact/handler';
import { brazilianStates, interestOptions, teamSizeOptions } from '@/lib/contact/options';
import type { ContactField, FieldErrors } from '@/lib/contact/schema';

// O schema (Zod, ~34 KB gzip) só é necessário quando a pessoa usa o formulário.
// Carregá-lo sob demanda tira esse peso do carregamento inicial da página; a
// pré-carga acontece quando o navegador fica ocioso ou no primeiro foco /
// aproximação do ponteiro no formulário, o que vier antes.
// A validação é a mesma do servidor, que continua validando de qualquer forma.
// Depois de carregado, o módulo é usado de forma síncrona: validar após um
// `await` dividiria cada atualização (inclusive cada tecla) em duas renderizações.
type SchemaModule = typeof import('@/lib/contact/schema');
let schemaModule: Promise<SchemaModule> | null = null;
let loadedSchema: SchemaModule | null = null;
const loadSchema = () => {
  schemaModule ??= import('@/lib/contact/schema').then(
    module => (loadedSchema = module),
    error => {
      schemaModule = null; // permite nova tentativa
      throw error;
    },
  );
  return schemaModule;
};
const preloadSchema = () => void loadSchema().catch(() => {});

type Values = Record<Exclude<ContactField, 'consent'>, string> & { consent: boolean };

const EMPTY: Values = {
  name: '',
  email: '',
  phone: '',
  clinicName: '',
  city: '',
  state: '',
  teamSize: '',
  interest: '',
  message: '',
  consent: false,
};

const FIELD_ORDER: ContactField[] = ['name', 'email', 'phone', 'clinicName', 'city', 'state', 'teamSize', 'interest', 'message', 'consent'];

const SERVER_MESSAGES: Partial<Record<ContactErrorCode, string>> = {
  rate_limited: 'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.',
  not_configured: 'O envio de mensagens ainda não está disponível neste site. Tente novamente mais tarde.',
  rejected: 'Não foi possível enviar agora. Aguarde alguns segundos e tente novamente.',
};
const GENERIC_ERROR = 'Não foi possível enviar sua mensagem agora. Tente novamente em instantes.';

const subscribe = () => () => {};

const inputClass =
  'mt-1.5 block h-12 w-full rounded-xl border border-border bg-background px-3.5 text-base text-foreground placeholder:text-muted/70 transition-[border-color,box-shadow] duration-200 hover:border-border-strong focus:border-foreground/50 focus:shadow-[0_0_0_4px_var(--accent-soft)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[invalid=true]:border-danger';

// Select com a mesma caixa dos inputs: sem a aparência nativa (recuo e seta
// variam por navegador) e com seta própria na cor do tema.
const selectClass = `${inputClass.replace('mt-1.5 ', '')} appearance-none pr-10`;

function SelectBox({ children, ...props }: ComponentProps<'select'>) {
  return (
    <div className="relative mt-1.5">
      <select {...props} className={selectClass}>
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

type FieldProps = {
  id: ContactField;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode;
};

function Field({ id, label, error, hint, className = '', children }: FieldProps) {
  const inputId = `contact-${id}`;
  const describedBy = [hint && `${inputId}-hint`, error && `${inputId}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children({ id: inputId, 'aria-invalid': !!error, 'aria-describedby': describedBy })}
      {hint && (
        <p id={`${inputId}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${inputId}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

// Caminhos úteis no próprio site enquanto o envio não está disponível.
const UNAVAILABLE_LINKS = [
  { href: '/demonstracao', label: 'Ver as telas do sistema' },
  { href: '/funcionalidades', label: 'Conhecer as funcionalidades' },
  { href: '/duvidas', label: 'Ler as dúvidas frequentes' },
];

/**
 * `configured` vem do servidor (só o booleano). Sem envio configurado, nenhum
 * campo é exibido: um painel explica a indisponibilidade e indica o que dá
 * para fazer no site, para ninguém preencher um formulário que não envia. O
 * servidor continua respondendo 503 not_configured.
 */
export function ContactForm({ configured }: { configured: boolean }) {
  const [available, setAvailable] = useState(configured);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const validating = useRef(false);

  useEffect(() => {
    // Sem formulário (envio indisponível), não há schema a pré-carregar.
    if (!available) return;
    startedAt.current = Date.now();
    // Pré-carrega o schema quando o navegador fica ocioso após o carregamento:
    // fora do caminho do LCP e antes da primeira interação (sem isso, o primeiro
    // "Enviar" pagava o download + avaliação do Zod: 152 → 264 ms com CPU 4x).
    // Safari não tem requestIdleCallback: usa um atraso curto no lugar.
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(preloadSchema, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(preloadSchema, 1500);
    return () => clearTimeout(id);
  }, [available]);

  useEffect(() => {
    if (status === 'sent') successRef.current?.focus();
  }, [status]);

  // A página é gerada no build; confere o estado do ambiente em execução, que
  // é o que o POST usa. Se a consulta falhar, mantém o estado do build.
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/contact', { signal: controller.signal, cache: 'no-store' })
      .then(response => (response.ok ? response.json() : null))
      .then((body: { configured?: unknown } | null) => {
        if (typeof body?.configured === 'boolean') setAvailable(body.configured);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const update = (field: keyof Values) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = event.target instanceof HTMLInputElement && event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    const next = { ...values, [field]: value };
    setValues(next);
    if (submitted) {
      const revalidate = ({ contactFormSchema, collectFieldErrors }: SchemaModule) => {
        const result = contactFormSchema.safeParse(next);
        setErrors(result.success ? {} : collectFieldErrors(result.error));
      };
      if (loadedSchema) revalidate(loadedSchema);
      else loadSchema().then(revalidate, () => {});
    }
  };

  const focusFirstError = (fieldErrors: FieldErrors) => {
    const first = FIELD_ORDER.find(field => fieldErrors[field]);
    if (first) formRef.current?.querySelector<HTMLElement>(`#contact-${first}`)?.focus();
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (validating.current) return;
    setSubmitted(true);
    setServerMessage('');

    // Validação no navegador. Se o módulo não puder ser carregado (rede), o
    // envio segue e o servidor valida com o mesmo schema, devolvendo os campos.
    validating.current = true;
    const schema = loadedSchema ?? (await loadSchema().catch(() => null));
    validating.current = false;
    if (schema) {
      const result = schema.contactFormSchema.safeParse(values);
      if (!result.success) {
        const fieldErrors = schema.collectFieldErrors(result.error);
        setErrors(fieldErrors);
        focusFirstError(fieldErrors);
        return;
      }
    }

    setErrors({});
    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, website: honeypot, startedAt: startedAt.current }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: ContactErrorCode; fields?: FieldErrors };

      if (response.ok && body.ok) {
        setStatus('sent');
        return;
      }
      if (body.error === 'invalid_fields' && body.fields) {
        setErrors(body.fields);
        focusFirstError(body.fields);
        setStatus('idle');
        return;
      }
      setServerMessage((body.error && SERVER_MESSAGES[body.error]) || GENERIC_ERROR);
      setStatus('error');
    } catch {
      setServerMessage(GENERIC_ERROR);
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="rounded-3xl border border-border bg-surface p-8 text-center shadow-float sm:p-12" role="status">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-10 text-success" />
        <h2 ref={successRef} tabIndex={-1} className="mt-4 font-serif text-3xl text-foreground outline-none">
          Mensagem enviada
        </h2>
        <p className="mt-2 text-muted">Obrigado pelo contato. A equipe retornará pelo e-mail informado.</p>
      </div>
    );
  }

  if (!available) {
    return (
      <section
        id="contact-unavailable"
        aria-labelledby="contact-unavailable-title"
        className="rounded-3xl border border-border bg-surface p-6 shadow-float sm:p-10"
      >
        <Clock3 aria-hidden="true" className="size-8 text-muted" />
        <h2 id="contact-unavailable-title" className="mt-4 text-balance font-serif text-2xl text-foreground sm:text-3xl">
          O envio de mensagens ainda não está disponível
        </h2>
        <p className="mt-3 max-w-prose leading-relaxed text-muted">
          O formulário de contato será liberado quando o serviço de e-mail do site estiver configurado. Até lá, não é possível enviar mensagens por esta página.
        </p>
        <p className="mt-8 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">Enquanto isso</p>
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {UNAVAILABLE_LINKS.map(link => (
            <li key={link.href}>
              <Link href={link.href} className="group flex min-h-12 items-center justify-between gap-4 py-3 text-foreground transition-colors hover:text-foreground/80">
                {link.label}
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const sending = status === 'sending';

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      onFocus={preloadSchema}
      onPointerEnter={preloadSchema}
      onTouchStart={preloadSchema}
      className="relative rounded-3xl border border-border bg-surface p-5 shadow-float sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Nome" error={errors.name}>
          {props => <input {...props} type="text" autoComplete="name" value={values.name} onChange={update('name')} className={inputClass} />}
        </Field>
        <Field id="email" label="E-mail corporativo" error={errors.email}>
          {props => <input {...props} type="email" autoComplete="email" inputMode="email" value={values.email} onChange={update('email')} className={inputClass} />}
        </Field>
        <Field id="phone" label="Telefone" error={errors.phone} hint="Com DDD.">
          {props => <input {...props} type="tel" autoComplete="tel-national" inputMode="tel" value={values.phone} onChange={update('phone')} className={inputClass} />}
        </Field>
        <Field id="clinicName" label="Nome da clínica" error={errors.clinicName}>
          {props => <input {...props} type="text" autoComplete="organization" value={values.clinicName} onChange={update('clinicName')} className={inputClass} />}
        </Field>
        <Field id="city" label="Cidade" error={errors.city}>
          {props => <input {...props} type="text" autoComplete="address-level2" value={values.city} onChange={update('city')} className={inputClass} />}
        </Field>
        <Field id="state" label="Estado" error={errors.state}>
          {props => (
            <SelectBox {...props} autoComplete="address-level1" value={values.state} onChange={update('state')}>
              <option value="">Selecione</option>
              {brazilianStates.map(state => (
                <option key={state.code} value={state.code}>
                  {state.name}
                </option>
              ))}
            </SelectBox>
          )}
        </Field>
        <Field id="teamSize" label="Quantidade de profissionais" error={errors.teamSize}>
          {props => (
            <SelectBox {...props} value={values.teamSize} onChange={update('teamSize')}>
              <option value="">Selecione</option>
              {teamSizeOptions.map(option => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </SelectBox>
          )}
        </Field>
        <Field id="interest" label="Interesse" error={errors.interest}>
          {props => (
            <SelectBox {...props} value={values.interest} onChange={update('interest')}>
              <option value="">Selecione</option>
              {interestOptions.map(option => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </SelectBox>
          )}
        </Field>
        <Field id="message" label="Mensagem" error={errors.message} className="sm:col-span-2">
          {props => <textarea {...props} rows={5} maxLength={2000} value={values.message} onChange={update('message')} className={`${inputClass} h-auto resize-y py-3`} />}
        </Field>
      </div>

      <div aria-hidden="true" className="absolute -left-[10000px] top-auto size-px overflow-hidden">
        <label htmlFor="contact-website">Não preencha este campo</label>
        <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={event => setHoneypot(event.target.value)} />
      </div>

      <div className="mt-6">
        <div className="flex items-start gap-3">
          <input
            id="contact-consent"
            type="checkbox"
            checked={values.consent}
            onChange={update('consent')}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
            className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]"
          />
          <label htmlFor="contact-consent" className="text-sm leading-relaxed text-muted">
            Autorizo o uso destes dados pela equipe L.U.M.E. somente para responder a este contato.
          </label>
        </div>
        {errors.consent && (
          <p id="contact-consent-error" className="mt-1 text-sm text-danger">
            {errors.consent}
          </p>
        )}
      </div>

      <div aria-live="polite" className="mt-5 min-h-0">
        {status === 'error' && serverMessage && (
          <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
            {serverMessage}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={sending || !hydrated}
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 font-medium text-primary-foreground shadow-card transition-[background-color,box-shadow,transform] duration-300 hover:bg-primary-hover hover:shadow-float active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {sending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <Send aria-hidden="true" className="size-4" />}
        {sending ? 'Enviando…' : 'Enviar mensagem'}
      </button>
    </form>
  );
}
