'use client';

import { ArrowRight, LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { buildSaasLoginUrl, extractClinicSlug } from '@/lib/saas/login-url';
import { buttonClasses } from '@/components/ui/button-link';

export function SaasAccess({ saasUrl }: { saasUrl: string }) {
  const [clinicLink, setClinicLink] = useState('');
  const [error, setError] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const slug = extractClinicSlug(clinicLink);
    if (!slug) {
      setError('Não reconhecemos esse endereço. Use o link enviado pela sua clínica, como …/c/nome-da-clinica.');
      return;
    }
    setError('');
    window.location.assign(buildSaasLoginUrl(saasUrl, slug));
  };

  return (
    <div className="space-y-8">
      <a href={buildSaasLoginUrl(saasUrl)} className={buttonClasses('primary', 'lg', 'w-full')}>
        <LogIn aria-hidden="true" className="size-4" />
        Ir para o login
      </a>

      <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-border bg-background p-5">
        <label htmlFor="clinic-link" className="text-sm font-medium text-foreground">
          Tem o link da sua clínica? <span className="font-normal text-muted">(opcional)</span>
        </label>
        <p id="clinic-link-hint" className="mt-1 text-xs text-muted">
          Ele mostra o nome da clínica na tela de login. O acesso continua sendo pelo seu e‑mail e senha.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            id="clinic-link"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="nome-da-clinica"
            value={clinicLink}
            onChange={event => setClinicLink(event.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? 'clinic-link-hint clinic-link-error' : 'clinic-link-hint'}
            className="h-11 w-full min-w-0 rounded-xl sm:w-auto sm:flex-1 border border-border bg-surface px-3.5 text-foreground placeholder:text-muted/70 focus:border-foreground/50 focus:shadow-[0_0_0_4px_var(--accent-soft)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[invalid=true]:border-danger"
          />
          <button type="submit" className={buttonClasses('secondary', 'md', 'h-11')}>
            Continuar
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
        {error && (
          <p id="clinic-link-error" role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
