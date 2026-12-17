// "SEGUNDA CHAMADA AFC" NO LUGAR DE "NÃO APTO".
//
// Pedido da direção (16/12/2026): o aluno que tem as notas de S1 e S2 da
// disciplina mas não fez a AFC (provão) não está reprovado: falta a prova de
// segunda chamada. No Resultado dele aparece "SEGUNDA CHAMADA AFC", e o
// Conceito fica "-" até a nota sair. Lançou a AFC => volta a aparecer o
// resultado normal, sozinho.
//
// QUEM TEM PRATICAMENTE TODAS AS NOTAS (pedido de 17/12/2026): o aluno com pelo
// menos 3/4 das notas de S1 e S2 da sala e nenhuma AFC está de segunda chamada
// em TODAS as matérias, também na que ainda falta a S1 ou a S2.
//
// É SÓ O TEXTO MOSTRADO. Nada é gravado: no banco o resultado continua
// NAO_APTO, e a conta da PF não muda.
//
// SALA QUE AINDA NÃO TEVE A AFC LANÇADA: nela todo mundo está sem a nota, e
// isso não é segunda chamada. Quem vê a turma inteira (administração e
// professor) só recebe o aviso se algum colega da mesma turma já tiver AFC. Na
// tela do aluno só existem as notas dele, então não dá para conferir: a AFC da
// sala precisa estar lançada antes do Conselho de Classe liberar o resultado.

type Nota = {
  classId?: string; studentId?: string; result?: string;
  s1?: number | null; s2?: number | null; afc?: number | null;
  isHistoricalImport?: boolean;
};

export const SEGUNDA_CHAMADA_AFC = 'SEGUNDA CHAMADA AFC';

// DECISÃO DA SECRETARIA (16/12/2026), aluno a aluno: nestas fichas TODAS as matérias sem AFC aparecem como segunda
// chamada, mesmo com S1 em branco ou reprovado por falta. Vale só para a turma indicada (aluno|turma) e some sozinho
// quando a AFC da matéria é lançada. O resultado gravado no banco não muda.
const SEGUNDA_CHAMADA_EM_TUDO = new Set(['39d2e292-9741-4597-a3f5-4739441e3a36|class_enf_m1_matutino_2026_2']);

// DECISÃO DA SECRETARIA (17/12/2026): estes alunos não fizeram a AFC e NÃO devem aparecer como segunda chamada. Fica o
// resultado normal (NÃO APTO). Vale só para a turma indicada (aluno|turma).
const SEM_SEGUNDA_CHAMADA = new Set(['aluno_25136034|class_enf_ead_m3_ead_2026_2', 'aluno_25236003|class_enf_ead_m3_ead_2026_2']);

// Mapas antigos importados: lá a AFC em branco não quer dizer segunda chamada. De 2026/2 em diante a nota importada vale
// como qualquer outra (o aluno que veio de outra turma tem as notas marcadas assim).
const deSemestreAntigo = (n: Nota) => {
  const m = /_(\d{4})_([12])$/.exec(n.classId ?? '');
  return !m || Number(m[1] + m[2]) < 20262;
};

const semAfc = (n: Nota) => n.afc === null || n.afc === undefined;

/** Pelo menos 3/4 das notas de S1 e S2 da sala lançadas e nenhuma AFC (matéria dispensada ou desistida não conta). */
function temQuaseTodasAsNotas(nota: Nota, todas: Nota[]): boolean {
  let esperadas = 0, lancadas = 0;
  for (const n of todas) {
    if (n.studentId !== nota.studentId || n.classId !== nota.classId) continue;
    if (!semAfc(n)) return false;
    if (n.result === 'DISPENSADO' || n.result === 'DESISTENTE') continue;
    esperadas += 2;
    lancadas += (Number(n.s1) > 0 ? 1 : 0) + (Number(n.s2) > 0 ? 1 : 0);
  }
  return esperadas > 0 && lancadas / esperadas >= 0.75;
}

/** true = mostrar "SEGUNDA CHAMADA AFC" nesta nota. `todas` = as notas que o usuário logado enxerga. */
export function aguardaSegundaChamada(nota: Nota | undefined | null, todas: Nota[]): boolean {
  if (!nota || (nota.isHistoricalImport && deSemestreAntigo(nota))) return false;
  if (SEM_SEGUNDA_CHAMADA.has(`${nota.studentId}|${nota.classId}`)) return false;
  if (SEGUNDA_CHAMADA_EM_TUDO.has(`${nota.studentId}|${nota.classId}`) && semAfc(nota) && (nota.result === 'NÃO APTO' || nota.result === 'REP. FALTAS')) return true;
  // Só troca o "NÃO APTO": reprovado por falta, dispensado, desistente e quem já passou ficam como estão.
  if (nota.result !== 'NÃO APTO' || !semAfc(nota)) return false;
  if (!(Number(nota.s1) > 0 && Number(nota.s2) > 0) && !temQuaseTodasAsNotas(nota, todas)) return false;
  let temColega = false;
  for (const n of todas) {
    if (n.classId !== nota.classId || n.studentId === nota.studentId) continue;
    if (!semAfc(n)) return true;
    temColega = true;
  }
  return !temColega;
}
