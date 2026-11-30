export type OnboardingStep = { title: string; description: string };

// Fluxo de entrada de uma clínica conforme o SaaS: cadastro interno a partir do
// CNPJ, convite do primeiro administrador por e‑mail e convites da equipe.
export const onboardingSteps: OnboardingStep[] = [
  {
    title: 'Conversa inicial',
    description: 'A clínica apresenta a sua rotina e o que procura, pelo canal indicado na página de contato.',
  },
  {
    title: 'Apresentação',
    description: 'Mostramos a plataforma com base na rotina da sua equipe e esclarecemos dúvidas.',
  },
  {
    title: 'Cadastro da clínica',
    description: 'A equipe L.U.M.E. cadastra a clínica a partir do CNPJ — não há cadastro aberto ao público.',
  },
  {
    title: 'Acesso do administrador',
    description: 'O administrador recebe um convite por e‑mail para definir a própria senha.',
  },
  {
    title: 'Equipe convidada',
    description: 'O administrador convida supervisão e aplicadores(as), cada um com o seu perfil de acesso.',
  },
];
