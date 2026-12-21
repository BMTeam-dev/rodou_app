import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import type { LocalDate } from '../../shared/localDateTime';
import { dayDetailView, type DayDetailView } from './dayDetailRules';

type DayDetailState = { status: 'loading' } | { status: 'ready'; view: DayDetailView } | { status: 'failed' };

// Registros de um dia (T10), recarregados a cada foco: voltar de editar ou
// excluir já mostra os totais novos (docs/09).
export function useDayDetail(date: LocalDate) {
  const [state, setState] = useState<DayDetailState>({ status: 'loading' });
  const latestLoad = useRef(0);

  const load = useCallback(async () => {
    const loadId = ++latestLoad.current;
    try {
      const { config, shifts, expenses, refuels } = await getRepositories();
      const [appConfig, dayShifts, dayExpenses, dayRefuels] = await Promise.all([
        config.get(),
        shifts.listByDateRange(date, date),
        expenses.listByDateRange(date, date),
        refuels.listByDateRange(date, date),
      ]);
      if (!appConfig) {
        throw new Error('Configuração ausente no Detalhe do dia');
      }
      if (loadId === latestLoad.current) {
        setState({ status: 'ready', view: dayDetailView(dayShifts, dayExpenses, dayRefuels, appConfig) });
      }
    } catch (loadError) {
      crashReportingService.recordError(loadError, 'day_detail_load');
      if (loadId === latestLoad.current) {
        setState({ status: 'failed' });
      }
    }
  }, [date]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return { state, reload: load };
}
