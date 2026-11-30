// Textos institucionais reaproveitados da versão anterior da home (seções
// "A plataforma" e hero), agora distribuídos entre Início e Sobre.

// Meios onde a informação do paciente costuma ficar espalhada, segundo o
// levantamento feito com a clínica parceira (documento de contexto do SaaS).
export const scatteredSources = ['Papel', 'Planilhas', 'Pastas na nuvem', 'Documentos avulsos', 'PEI / PII'];

export const routineFlow = [
  { label: 'Entrar', text: 'Cada pessoa com o próprio acesso.' },
  { label: 'Localizar', text: 'O paciente em poucos toques.' },
  { label: 'Registrar', text: 'O atendimento em etapas curtas.' },
  { label: 'Consultar', text: 'Histórico, documentos e avaliações.' },
  { label: 'Acompanhar', text: 'Evolução e relatórios do período.' },
];

export const pillars = [
  {
    title: 'O paciente no centro',
    text: 'Ao abrir um paciente, atendimentos, objetivos, atividades, avaliações, relatórios e documentos estão no mesmo perfil.',
  },
  {
    title: 'Registro sem burocracia',
    text: 'O registro do dia a dia é guiado e direto. O que é simples continua simples.',
  },
  {
    title: 'Uma informação, uma fonte',
    text: 'O que foi registrado uma vez é reaproveitado em consultas, supervisões e relatórios — sem redigitar.',
  },
];

export const notDoing = ['Não faz diagnóstico nem prognóstico.', 'Não recomenda tratamentos.', 'Não toma decisões clínicas pela equipe.'];

// Perfis de acesso existentes no SaaS (ver FAQ e features).
export const roles = [
  { name: 'Administrador(a)', text: 'Convida cada pessoa da equipe e define o perfil dela. Acompanha a clínica toda e consulta o histórico de alterações.' },
  { name: 'Supervisão', text: 'Acompanha a clínica toda e organiza a agenda junto com a administração.' },
  { name: 'Aplicador(a)', text: 'Vê os pacientes sob sua responsabilidade e registra os atendimentos do dia a dia.' },
];
