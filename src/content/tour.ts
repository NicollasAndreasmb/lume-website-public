export type TourHotspot = {
  x: number;
  y: number;
  title: string;
  description: string;
};

export type TourStep = {
  id: string;
  label: string;
  title: string;
  summary: string;
  image: string;
  alt: string;
  hotspots: TourHotspot[];
};

// Reproduções sintéticas das telas do L.U.M.E. SaaS, com pessoas e dados inteiramente
// fictícios (nenhum dado de paciente real). Coordenadas dos marcadores em % da imagem.
export const tourSteps: TourStep[] = [
  {
    id: 'inicio',
    label: 'Início',
    title: 'O dia de trabalho logo na entrada',
    summary: 'Cada profissional vê os atendimentos de hoje e retoma os pacientes com que trabalhou por último.',
    image: '/demo/inicio.webp',
    alt: 'Tela inicial do L.U.M.E. com os atendimentos de hoje e a lista "Continue de onde parou", com dados fictícios.',
    hotspots: [
      { x: 88, y: 24, title: 'Atendimentos de hoje', description: 'Horário, paciente, duração e profissional de cada atendimento agendado.' },
      { x: 88, y: 50, title: 'Continue de onde parou', description: 'Pacientes atendidos recentemente, com os objetivos trabalhados.' },
      { x: 72, y: 7, title: 'Novo atendimento', description: 'Atalho para registrar um atendimento a partir de qualquer momento.' },
    ],
  },
  {
    id: 'pacientes',
    label: 'Pacientes',
    title: 'Encontrar um paciente em segundos',
    summary: 'Busca por nome ou aplicador(a), filtros por situação e pré-cadastros em triagem.',
    image: '/demo/pacientes.webp',
    alt: 'Lista de pacientes do L.U.M.E. com busca, filtros e situação de cada acompanhamento, com dados fictícios.',
    hotspots: [
      { x: 25.5, y: 17, title: 'Busca', description: 'Por nome do paciente ou do(a) aplicador(a) responsável.' },
      { x: 78.5, y: 17, title: 'Filtros e pré-cadastros', description: 'Ativos, pausados e pré-cadastros com checklist de admissão.' },
      { x: 77.5, y: 30, title: 'Situação e último atendimento', description: 'O essencial de cada acompanhamento em uma linha.' },
    ],
  },
  {
    id: 'perfil',
    label: 'Perfil do paciente',
    title: 'Tudo sobre o paciente, a partir do paciente',
    summary: 'Atendimentos, objetivos, atividades, perfil, avaliações, relatórios e documentos em abas do mesmo perfil.',
    image: '/demo/perfil-objetivos.webp',
    alt: 'Perfil de um paciente fictício na aba Objetivos, com sugestões, barras de progresso e objetivos por status.',
    hotspots: [
      { x: 85, y: 20, title: 'Abas do perfil', description: 'O contexto do paciente fica junto — sem navegar por áreas desconectadas.' },
      { x: 81.5, y: 37, title: 'Sugestões explicáveis', description: 'Regras simples sobre os dados já registrados. A decisão é sempre do profissional.' },
      { x: 59.5, y: 61, title: 'Desempenho e meta', description: 'Último desempenho de cada objetivo comparado à meta definida.' },
    ],
  },
  {
    id: 'registro',
    label: 'Registro de atendimento',
    title: 'Registrar sem burocracia',
    summary: 'O atendimento é registrado em quatro etapas curtas, com os dados do paciente já preenchidos.',
    image: '/demo/registro-atendimento.webp',
    alt: 'Primeira etapa do registro de atendimento: paciente, data, horário, duração, local e aplicador(a), com dados fictícios.',
    hotspots: [
      { x: 41.5, y: 7.5, title: 'Etapas', description: 'Identificação, programas trabalhados, desempenho e conclusão.' },
      { x: 84, y: 38, title: 'Dados do atendimento', description: 'Data, horário, duração e local — Clínica, Domicílio, Escola ou Remoto.' },
      { x: 86.5, y: 70.5, title: 'Avançar', description: 'Cada etapa pede só o necessário para seguir.' },
    ],
  },
  {
    id: 'agenda',
    label: 'Agenda',
    title: 'A semana da clínica em uma tela',
    summary: 'Visões por dia, semana, mês ou em lista, com cada atendimento identificado.',
    image: '/demo/agenda.webp',
    alt: 'Agenda semanal do L.U.M.E. com atendimentos de pacientes fictícios distribuídos pelos dias.',
    hotspots: [
      { x: 41.5, y: 16, title: 'Modos de visualização', description: 'Dia, semana, mês ou agenda em lista.' },
      { x: 58, y: 44, title: 'Semana', description: 'Atendimentos por dia, com horário e paciente.' },
      { x: 83, y: 8, title: 'Novo agendamento', description: 'Disponível para administração e supervisão.' },
    ],
  },
  {
    id: 'relatorios',
    label: 'Relatórios',
    title: 'Evolução a partir do que já foi registrado',
    summary: 'Relatórios por período, montados com os atendimentos registrados, e exportação em PDF.',
    image: '/demo/relatorios.webp',
    alt: 'Relatório de evolução de um paciente fictício com totais do período e gráfico de desempenho dos objetivos.',
    hotspots: [
      { x: 44.5, y: 34, title: 'Paciente e período', description: 'Escolha quem e qual intervalo de tempo analisar.' },
      { x: 72.5, y: 52, title: 'Resumo do período', description: 'Atendimentos, horas e objetivos ativos e adquiridos.' },
      { x: 82, y: 82, title: 'Gráfico de evolução', description: 'O desempenho de cada objetivo trabalhado no período.' },
    ],
  },
];
