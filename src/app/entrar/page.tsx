import { KeyRound, Mail, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { contactHref, siteConfig } from '@/config/site';
import { SaasAccess } from '@/components/auth/saas-access';
import { Container, Eyebrow } from '@/components/ui/layout-primitives';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Entrar no sistema',
  description: 'Acesse o L.U.M.E. com o e‑mail e a senha cadastrados pela sua clínica.',
  path: '/entrar',
});

const HELP = [
  { icon: Mail, title: 'Primeiro acesso', text: 'Use o link do convite enviado por e‑mail pelo administrador da sua clínica para definir sua senha.' },
  { icon: KeyRound, title: 'Esqueceu a senha?', text: 'Na tela de login, use “Solicitar redefinição” e siga as instruções enviadas por e‑mail.' },
  { icon: ShieldCheck, title: 'Não tem acesso?', text: 'O acesso é por convite. Fale com o administrador da sua clínica.' },
];

export default function SignInPage() {
  const { saasUrl } = siteConfig;

  return (
    <section aria-labelledby="entrar-title" className="relative overflow-x-clip">
      <Container className="relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <Eyebrow className="motion-safe:animate-rise">Acesso ao sistema</Eyebrow>
          <h1
            id="entrar-title"
            className="mt-6 font-serif type-title-sm font-normal text-foreground motion-safe:animate-rise"
          >
            Entrar no <em className="italic">L.U.M.E.</em>
          </h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">
            O login acontece no ambiente do próprio sistema, que confere sua identidade e a clínica à qual você pertence.
            Este site não recebe nem armazena sua senha.
          </p>
          <ul className="mt-10 space-y-5">
            {HELP.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-foreground">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span>
                  <span className="block font-semibold text-foreground">{title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="self-start rounded-3xl border border-border bg-surface p-6 shadow-deep [animation-delay:160ms] motion-safe:animate-rise sm:p-8">
          {saasUrl ? (
            <SaasAccess saasUrl={saasUrl} />
          ) : (
            <div role="status">
              <h2 className="font-serif text-2xl text-foreground">Acesso ainda não configurado</h2>
              <p className="mt-3 leading-relaxed text-muted">
                O endereço do sistema ainda não foi definido para este site. Se você já usa o L.U.M.E., acesse pelo link
                que sua clínica enviou.
              </p>
              <Link href={contactHref} className="mt-6 inline-block font-medium text-foreground underline underline-offset-4">
                Informações de contato
              </Link>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
