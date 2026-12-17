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
 * A PARTIR DE 17/12/2026, 16h: SÓ ALGUMAS SALAS
 *
 * O portal voltou para os alunos, menos para as salas de `SALAS_FECHADAS`, em
 * que ainda falta a nota da turma inteira em algum diário. Elas NÃO abrem
 * sozinhas: para liberar uma sala, apagar a linha dela e publicar o site. Com
 * a lista vazia, ninguém fica bloqueado.
 *
 * `volta` é o fim do bloqueio geral (todas as salas). Horário de Brasília.
 */
export const BLOQUEIO_ALUNOS = {
  inicio: '2026-12-11T07:00:00-03:00', // sexta-feira, 11/12 — antecipado: vale desde a publicação (~7h30)
  volta: '2026-12-17T16:00:00-03:00',  // quinta-feira, 17/12, 16h — liberado pela escola antes das 18h
};

/** Salas (id da turma no banco) que continuam fechadas até a escola liberar. */
export const SALAS_FECHADAS: string[] = [
  'class_enf_m1_sab_2026_2',      // 2A FS   — Primeiros Socorros e Farmacologia
  'class_rad_m1_noturno_2026_2',  // 2A NOT  — Primeiros Socorros
  'class_seg_m1_noturno_2026_2',  // 2D NOT  — Primeiros Socorros
  'class_enf_ead_m3_ead_2026_2',  // EAD III — Estado Grave, Geriatria e Urgências
];

const INICIO_MS = Date.parse(BLOQUEIO_ALUNOS.inicio);
const VOLTA_MS = Date.parse(BLOQUEIO_ALUNOS.volta);

/** Papéis do banco que NÃO são aluno. Qualquer outro o portal trata como aluno. */
const PAPEIS_NAO_ALUNO = ['ADMIN', 'SECRETARIA', 'PROFESSOR'];

/** Mesmo critério de `paraUserRole` (supabase.ts): o que não é gestão nem professor é aluno. */
export function ehPapelDeAluno(papel: string | null | undefined): boolean {
  if (!papel) return false;
  return !PAPEIS_NAO_ALUNO.includes(papel);
}

/** A sala deste aluno continua fechada? (Sem sala conhecida = não.) */
export function salaFechada(turmaId: string | null | undefined): boolean {
  return !!turmaId && SALAS_FECHADAS.includes(turmaId);
}

/**
 * O aluno desta sala está bloqueado neste instante?
 * Sala fechada = sim, sem data para voltar. Nas outras vale o período geral
 * (datas inválidas = nunca bloqueia).
 */
export function alunoBloqueadoAgora(turmaId?: string | null, agora: number = Date.now()): boolean {
  if (salaFechada(turmaId)) return true;
  if (!Number.isFinite(INICIO_MS) || !Number.isFinite(VOLTA_MS) || VOLTA_MS <= INICIO_MS) return false;
  return agora >= INICIO_MS && agora < VOLTA_MS;
}

/** Texto que o aluno vê. A escola pediu sem data de volta. */
export function mensagemBloqueioAlunos(): string {
  return 'Portal fechado para o Conselho de Classe.';
}
