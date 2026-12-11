import React, { useEffect } from 'react';
import { LogOut, CalendarClock } from 'lucide-react';
import { Logo } from './Logo';
import { alunoBloqueadoAgora } from '../lib/bloqueioAlunos';

/**
 * Tela que o ALUNO vê durante o bloqueio de fechamento de notas
 * (ver src/lib/bloqueioAlunos.ts). Não pede nada ao banco.
 *
 * - "Sair": deixa outra pessoa (um professor, no mesmo computador) entrar.
 * - No horário da volta, a página se recarrega sozinha e o aluno entra
 *   normalmente, sem digitar a senha de novo.
 */
export const PortalBloqueadoAlunos: React.FC<{ mensagem: string; onSair: () => void }> = ({ mensagem, onSair }) => {
  useEffect(() => {
    const conferir = () => {
      if (!alunoBloqueadoAgora()) window.location.reload();
    };
    const relogio = setInterval(conferir, 60000);
    const aoVoltar = () => { if (document.visibilityState === 'visible') conferir(); };
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      clearInterval(relogio);
      document.removeEventListener('visibilitychange', aoVoltar);
    };
  }, []);

  return (
    <div id="portal-bloqueado-alunos" className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8 text-center space-y-6">
        <div className="flex justify-center"><Logo size="sm" /></div>
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center">
            <CalendarClock className="h-7 w-7 text-amber-600 dark:text-amber-400" />
          </div>
        </div>
        <p id="portal-bloqueado-mensagem" className="text-base font-bold text-slate-800 dark:text-white leading-relaxed">
          {mensagem}
        </p>
        <button
          type="button"
          id="portal-bloqueado-sair"
          onClick={onSair}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold transition-colors"
        >
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </div>
    </div>
  );
};
