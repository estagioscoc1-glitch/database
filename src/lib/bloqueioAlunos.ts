/**
 * BLOQUEIO TEMPORÁRIO DO PORTAL PARA ALUNOS (fechamento de notas, dez/2026).
 *
 * POR QUE EXISTE
 *
 * O projeto do Supabase está no plano grátis, com cota de 5 GB de tráfego por
 * ciclo (17/11 a 17/12/2026). Com os robôs do servidor desligados, quase todo o
 * gasto que sobra é o próprio portal aberto no navegador dos alunos. Para não
 * estourar a cota na semana de fechamento — o que derrubaria o portal inteiro,
 * professores e secretaria juntos —, o aluno fica sem acesso por alguns dias.
 *
 * O QUE ACONTECE
 *
 * Entre `inicio` e `volta`, quem entra com conta de ALUNO vê só um aviso:
 * nada mais é pedido ao banco (notas, faltas, estágios, mensagens...).
 * Professores, secretaria e administração usam o portal normalmente.
 * Aluno que já estava com o portal aberto cai no aviso em até 30 s depois do
 * início. No horário da volta, a tela do aviso se recarrega sozinha.
 *
 * PARA MUDAR AS DATAS
 *
 * Trocar só as duas linhas abaixo (horário de Brasília, -03:00). O aviso ao
 * aluno não mostra data ("Portal fechado para o Conselho de Classe."), então
 * não precisa mexer no texto. Passado o período, o código não faz nada; pode
 * ser apagado depois, sem pressa.
 */
export const BLOQUEIO_ALUNOS = {
  inicio: '2026-12-11T07:00:00-03:00', // sexta-feira, 11/12 — antecipado: vale desde a publicação (~7h30)
  volta: '2026-12-17T18:00:00-03:00',  // quinta-feira, 17/12, 18h (ainda faltam notas)
};

const INICIO_MS = Date.parse(BLOQUEIO_ALUNOS.inicio);
const VOLTA_MS = Date.parse(BLOQUEIO_ALUNOS.volta);

/** Papéis do banco que NÃO são aluno. Qualquer outro o portal trata como aluno. */
const PAPEIS_NAO_ALUNO = ['ADMIN', 'SECRETARIA', 'PROFESSOR'];

/** Mesmo critério de `paraUserRole` (supabase.ts): o que não é gestão nem professor é aluno. */
export function ehPapelDeAluno(papel: string | null | undefined): boolean {
  if (!papel) return false;
  return !PAPEIS_NAO_ALUNO.includes(papel);
}

/** O bloqueio está valendo neste instante? (Datas inválidas = nunca bloqueia.) */
export function alunoBloqueadoAgora(agora: number = Date.now()): boolean {
  if (!Number.isFinite(INICIO_MS) || !Number.isFinite(VOLTA_MS) || VOLTA_MS <= INICIO_MS) return false;
  return agora >= INICIO_MS && agora < VOLTA_MS;
}

/** Texto que o aluno vê. A escola pediu sem data de volta. */
export function mensagemBloqueioAlunos(): string {
  return 'Portal fechado para o Conselho de Classe.';
}
