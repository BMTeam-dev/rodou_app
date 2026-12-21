import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import type { Shift } from '../../services/database/models';
import { today } from '../../shared/calendar';
import type { LocalDate } from '../../shared/localDateTime';
import { todayView, type TodayView } from './todayRules';

type TodayState =
  | { status: 'loading' }
  | { status: 'ready'; todayDate: LocalDate; openShift: Shift | null; view: TodayView }
  | { status: 'failed' };

// Dados da tela Hoje (F5), recarregados a cada foco ("atualiza ao voltar de
// qualquer registro") e quando o app volta ao primeiro plano: aberto desde
// ontem, a tela passaria a mostrar o dia novo.
export function useToday() {
  const [state, setState] = useState<TodayState>({ status: 'loading' });
  const focused = useRef(false);
  // Resposta de uma carga antiga não sobrescreve uma mais nova.
  const latestLoad = useRef(0);

  const load = useCallback(async () => {
    const loadId = ++latestLoad.current;
    try {
      const todayDate = today();
      const { config, shifts, expenses } = await getRepositories();
      const [appConfig, dayShifts, dayExpenses, openShift] = await Promise.all([
        config.get(),
        shifts.listByDateRange(todayDate, todayDate),
        expenses.listByDateRange(todayDate, todayDate),
        shifts.getOpen(),
      ]);
      if (!appConfig) {
        throw new Error('Configuração ausente na tela Hoje');
      }
      if (loadId === latestLoad.current) {
        setState({
          status: 'ready',
          todayDate,
          openShift,
          view: todayView(dayShifts, dayExpenses, appConfig),
        });
      }
    } catch (loadError) {
      crashReportingService.recordError(loadError, 'today_load');
      if (loadId === latestLoad.current) {
        setState({ status: 'failed' });
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      load();
      return () => {
        focused.current = false;
      };
    }, [load]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', appState => {
      if (appState === 'active' && focused.current) {
        load();
      }
    });
    return () => subscription.remove();
  }, [load]);

  return { state, reload: load };
}
