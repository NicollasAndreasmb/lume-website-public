export type FaqItem = { question: string; answer: string };

export const faqItems: FaqItem[] = [
  {
    question: 'O L.U.M.E. substitui o trabalho do profissional?',
    answer:
      'Não. O L.U.M.E. organiza, registra e facilita a consulta do que a equipe já faz na rotina. As decisões clínicas e pedagógicas continuam sendo do profissional.',
  },
  {
    question: 'O sistema faz diagnóstico ou recomenda tratamentos?',
    answer:
      'Não. Não há diagnóstico, prognóstico nem recomendação terapêutica automática. As sugestões que aparecem na plataforma seguem regras simples sobre os dados já registrados — por exemplo, um objetivo que atingiu a meta — e podem ser dispensadas.',
  },
  {
    question: 'Os dados de uma clínica ficam separados dos de outras clínicas?',
    answer:
      'Sim. Cada usuário pertence a uma clínica e as regras de acesso são aplicadas no próprio banco de dados, não apenas na tela — uma clínica não consegue consultar nem alterar dados de outra.',
  },
  {
    question: 'Quem da equipe vê o quê?',
    answer:
      'Há três perfis: administrador, supervisão e aplicador(a). Administração e supervisão acompanham a clínica toda; cada aplicador(a) vê os pacientes sob sua responsabilidade.',
  },
  {
    question: 'Como as pessoas da equipe recebem acesso?',
    answer:
      'Por convite. O administrador da clínica convida cada pessoa por e‑mail e define o perfil dela. Não existe cadastro aberto ao público.',
  },
  {
    question: 'Preciso instalar algum programa?',
    answer:
      'Não. O L.U.M.E. funciona no navegador, em computador, tablet ou celular. Não há aplicativo para instalar.',
  },
  {
    question: 'É possível exportar relatórios?',
    answer: 'Sim. Os relatórios de evolução podem ser baixados em PDF, e o histórico de alterações pode ser exportado pela administração.',
  },
  {
    question: 'O L.U.M.E. está adequado à LGPD?',
    answer:
      'A plataforma foi construída com cuidados como coleta mínima de dados, acesso por perfil e por clínica e registro das alterações. A adequação à LGPD, porém, depende também dos processos de cada clínica e de avaliação jurídica — por isso não fazemos essa declaração de forma genérica. Fale com a equipe para conversar sobre o seu caso.',
  },
  {
    question: 'Quanto custa?',
    answer: 'As condições comerciais são apresentadas diretamente pela equipe L.U.M.E. A página de contato informa a disponibilidade do canal.',
  },
];
