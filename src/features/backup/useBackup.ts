import { useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { exportBackup, pickBackup, restoreBackup } from '../../services/backup/backup.service';
import { BackupError, type BackupFile } from '../../services/database/backupFormat';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { persistedSliceActions } from '../../redux/persistedSlice';
import { useAppDispatch } from '../../redux/store';
import { backupSummary, canRestore } from './backupRules';

// Exportar e importar backup (F8, fluxo 7), em Ajustes e nas Boas-vindas.
// A importação passa por três passos: escolher o arquivo, ver o resumo e
// confirmar. Só a confirmação muda os dados (docs/09).
export function useBackup(onRestored?: () => void) {
  const dispatch = useAppDispatch();
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const run = async (task: () => Promise<void>, context: string, fallback: string) => {
    setBusy(true);
    try {
      await task();
    } catch (error) {
      if (error instanceof BackupError) {
        setMessage(error.message);
      } else {
        crashReportingService.recordError(error, context);
        setMessage(fallback);
      }
    } finally {
      setBusy(false);
    }
  };

  return {
    busy,
    message,
    hideMessage: () => setMessage(null),
    pendingSummary: pending ? backupSummary(pending) : null,

    export: () =>
      run(
        async () => {
          await exportBackup();
          analyticsService.logBackupExported();
        },
        'backup_export',
        'Não foi possível gerar o backup. Tente de novo.',
      ),

    choose: () =>
      run(
        async () => {
          const file = await pickBackup();
          if (!file) {
            return;
          }
          if (!canRestore(file)) {
            setMessage('Este backup não tem a configuração do app.');
            return;
          }
          setPending(file);
        },
        'backup_pick',
        'Não foi possível abrir o arquivo. Tente de novo.',
      ),

    cancel: () => setPending(null),

    confirm: () => {
      const file = pending;
      setPending(null);
      if (!file) {
        return Promise.resolve();
      }
      return run(
        async () => {
          await restoreBackup(file);
          analyticsService.logBackupImported();
          // Nas Boas-vindas, isto troca para as abas (navigation/index.tsx):
          // o backup já traz a configuração, então não há onboarding.
          dispatch(persistedSliceActions.setOnboardingCompleted(true));
          setMessage('Backup restaurado.');
          onRestored?.();
        },
        'backup_restore',
        'Não foi possível restaurar o backup. Nada foi alterado.',
      );
    },
  };
}
