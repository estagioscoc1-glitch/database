// "SEGUNDA CHAMADA AFC" NO LUGAR DE "NÃO APTO".
//
// Pedido da direção (16/12/2026): o aluno que tem as notas de S1 e S2 da
// disciplina mas não fez a AFC (provão) não está reprovado: falta a prova de
// segunda chamada. No Resultado dele aparece "SEGUNDA CHAMADA AFC", e o
// Conceito fica "-" até a nota sair. Lançou a AFC => volta a aparecer o
// resultado normal, sozinho.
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

const semAfc = (n: Nota) => n.afc === null || n.afc === undefined;

/** true = mostrar "SEGUNDA CHAMADA AFC" nesta nota. `todas` = as notas que o usuário logado enxerga. */
export function aguardaSegundaChamada(nota: Nota | undefined | null, todas: Nota[]): boolean {
  if (!nota || nota.isHistoricalImport) return false;
  // Só troca o "NÃO APTO": reprovado por falta, dispensado, desistente e quem já passou ficam como estão.
  if (nota.result !== 'NÃO APTO' || !semAfc(nota)) return false;
  if (!(Number(nota.s1) > 0 && Number(nota.s2) > 0)) return false;
  let temColega = false;
  for (const n of todas) {
    if (n.classId !== nota.classId || n.studentId === nota.studentId) continue;
    if (!semAfc(n)) return true;
    temColega = true;
  }
  return !temColega;
}
