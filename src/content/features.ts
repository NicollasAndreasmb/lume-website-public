export type DomainId = 'paciente' | 'rotina' | 'evolucao' | 'clinica';

export type Feature = {
  domain: DomainId;
  title: string;
  description: string;
  details: string[];
};

export type Domain = {
  id: DomainId;
  number: string;
  name: string;
  headline: string;
  summary: string;
  /** Classes de cor da marca (preenchimento e texto legível). */
  tone: { dot: string; text: string; soft: string };
  /** Tela do SaaS (reprodução com dados fictícios) que ilustra a frente; ausente quando não há tela representativa. */
  screen?: { src: string; alt: string; label: string };
};

// Agrupamento editorial das funcionalidades. Cada frente usa uma das quatro
// cores dos pontos da marca L.U.M.E.
export const domains: Domain[] = [
  {
    id: 'paciente',
    number: '01',
    name: 'Paciente',
    headline: 'Tudo o que diz respeito a ele, em um só perfil.',
    summary: 'Cadastro, admissão, avaliações e documentos ficam no perfil do paciente — o ponto de partida de todo o resto.',
    tone: { dot: 'bg-brand-blue', text: 'text-brand-blue-ink', soft: 'bg-brand-blue/12' },
    screen: {
      src: '/demo/pacientes.webp',
      alt: 'Lista de pacientes do L.U.M.E. com busca, filtros e situação de cada acompanhamento, com dados fictícios.',
      label: 'pacientes',
    },
  },
  {
    id: 'rotina',
    number: '02',
    name: 'Rotina',
    headline: 'O dia a dia registrado sem burocracia.',
    summary: 'Atendimentos em etapas curtas, agenda da clínica e atividades ligadas aos objetivos que trabalham.',
    tone: { dot: 'bg-brand-green', text: 'text-brand-green-ink', soft: 'bg-brand-green/12' },
    screen: {
      src: '/demo/registro-atendimento.webp',
      alt: 'Primeira etapa do registro de atendimento: paciente, data, horário, duração, local e aplicador(a), com dados fictícios.',
      label: 'registro de atendimento',
    },
  },
  {
    id: 'evolucao',
    number: '03',
    name: 'Evolução',
    headline: 'O progresso a partir do que já foi registrado.',
    summary: 'Planos, objetivos com meta de desempenho, supervisões e relatórios de evolução montados com os atendimentos.',
    tone: { dot: 'bg-brand-purple', text: 'text-brand-purple-ink', soft: 'bg-brand-purple/12' },
    screen: {
      src: '/demo/relatorios.webp',
      alt: 'Relatório de evolução de um paciente fictício com totais do período e gráfico de desempenho dos objetivos.',
      label: 'relatórios',
    },
  },
  {
    id: 'clinica',
    number: '04',
    name: 'Clínica',
    headline: 'Cada pessoa com o próprio acesso.',
    summary: 'Perfis por função, convite por e‑mail, dados isolados de outras clínicas e histórico de alterações.',
    tone: { dot: 'bg-brand-amber', text: 'text-brand-amber-ink', soft: 'bg-brand-amber/15' },
  },
];

// Cada item corresponde a uma funcionalidade implementada no L.U.M.E. SaaS
// (telas em src/views e tabelas em supabase/migrations do repositório do SaaS).
export const features: Feature[] = [
  {
    domain: 'paciente',
    title: 'Pacientes e admissão',
    description: 'Cadastro, busca e um perfil que reúne tudo o que diz respeito ao paciente.',
    details: ['Pré-cadastro com checklist de admissão', 'Perfil do aluno e anamnese', 'Filtros por situação do acompanhamento'],
  },
  {
    domain: 'paciente',
    title: 'Avaliações',
    description: 'Registro de avaliações formais do paciente ao longo do tempo.',
    details: ['Instrumento e domínio avaliado', 'Pontuação e nível', 'Notas qualitativas'],
  },
  {
    domain: 'paciente',
    title: 'Documentos do paciente',
    description: 'Laudos, relatórios e avaliações de outros profissionais anexados ao paciente.',
    details: ['Armazenamento privado', 'Categorias para organizar os arquivos', 'Acesso conforme o perfil de cada usuário'],
  },
  {
    domain: 'rotina',
    title: 'Registro de atendimentos',
    description: 'Registro guiado em etapas, pensado para a rotina — sem burocratizar o que é simples.',
    details: ['Desempenho por objetivo trabalhado', 'Nível de ajuda e comportamentos observados', 'Observações da sessão sempre registradas'],
  },
  {
    domain: 'rotina',
    title: 'Agenda',
    description: 'Atendimentos por dia, semana, mês ou em lista.',
    details: ['Visão do dia na tela inicial', 'Situação de cada atendimento agendado', 'Organização feita por administração e supervisão'],
  },
  {
    domain: 'rotina',
    title: 'Atividades',
    description: 'O exercício aplicado em sessão, ligado ao objetivo que ele trabalha.',
    details: ['Criação manual', 'Importação a partir de um PDF', 'Vínculo com o objetivo relacionado'],
  },
  {
    domain: 'evolucao',
    title: 'Planos e objetivos',
    description: 'Planos de intervenção e objetivos organizados por programa, com histórico de desempenho.',
    details: ['Status: introduzido, em andamento, adquirido ou em espera', 'Meta de desempenho por objetivo', 'Sugestões baseadas em regras simples e explicáveis'],
  },
  {
    domain: 'evolucao',
    title: 'Relatórios de evolução',
    description: 'Gerados a partir dos atendimentos do período escolhido, com a análise escrita pelo profissional.',
    details: ['Gráfico de evolução dos objetivos', 'Análise profissional obrigatória', 'Exportação em PDF'],
  },
  {
    domain: 'evolucao',
    title: 'Supervisões',
    description: 'Registro das supervisões de cada aplicador(a), com a data da próxima.',
    details: ['Histórico por profissional', 'Pacientes acompanhados por quem é supervisionado', 'Atendimentos recentes à mão'],
  },
  {
    domain: 'clinica',
    title: 'Equipe e acesso',
    description: 'Cada pessoa entra com o próprio perfil, por convite do administrador da clínica.',
    details: ['Perfis: administrador, supervisão e aplicador(a)', 'Convite por e‑mail', 'Dados de cada clínica isolados das demais'],
  },
  {
    domain: 'clinica',
    title: 'Histórico de alterações',
    description: 'Registro de quem fez o quê e quando, para consulta da administração.',
    details: ['Ações relevantes listadas na plataforma', 'Exportação do histórico', 'Trilha automática de alterações no banco de dados'],
  },
];

export const featuresByDomain = (id: DomainId) => features.filter(feature => feature.domain === id);
