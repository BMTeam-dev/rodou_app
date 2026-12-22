import { useEffect, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import { validateStartKm } from './shiftRules';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready' }
  | { status: 'alreadyOpen' } // F2.1: só um turno em andamento por vez
  | { status: 'failed' };

const GENERIC_ERROR = 'Não foi possível salvar. Tente de novo.';

export function useStartShift(onStarted: () => void) {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [startKm, setStartKm] = useState<number | null>(null);
  const [lastEndKm, setLastEndKm] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { shifts } = await getRepositories();
        const [open, lastKm] = await Promise.all([shifts.getOpen(), shifts.getLastEndKm()]);
        if (!active) {
          return;
        }
        // F2.1: o km inicial vem do último km final, e a pessoa só confirma.
        setStartKm(lastKm);
        setLastEndKm(lastKm);
        setLoad({ status: open ? 'alreadyOpen' : 'ready' });
      } catch (loadError) {
        crashReportingService.recordError(loadError, 'start_shift_load');
        if (active) {
          setLoad({ status: 'failed' });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const changeStartKm = (km: number | null) => {
    setStartKm(km);
    setError(null);
  };

  const start = async () => {
    const kmError = validateStartKm(startKm);
    if (kmError || startKm === null) {
      setError(kmError);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const { shifts } = await getRepositories();
      // A hora de início é a do toque em "Começar" (F2.1).
      await shifts.start({ startedAt: new Date(), startKm });
      analyticsService.logShiftStarted();
      onStarted();
    } catch (saveError) {
      setSaving(false);
      if (saveError instanceof RecordError && saveError.code === 'SHIFT_ALREADY_OPEN') {
        setLoad({ status: 'alreadyOpen' });
        return;
      }
      crashReportingService.recordError(saveError, 'start_shift_save');
      setError(GENERIC_ERROR);
    }
  };

  // Só enquanto o campo mostra o km do último turno: no primeiro turno, ou
  // com o km corrigido, a tela não pode dizer que ele veio de lá.
  const kmFromLastShift = lastEndKm !== null && startKm === lastEndKm;

  return { load, startKm, kmFromLastShift, changeStartKm, error, saving, start };
}
