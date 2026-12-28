import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  goalProgress,
  summarizePeriod,
  type GoalProgress,
  type PeriodSummary,
} from '../../domain/calculations/periodSummary';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { today, type DateRange } from '../../shared/calendar';
import type { LocalDate } from '../../shared/localDateTime';
import type { Cents } from '../../shared/money';
import { canGoForward, currentPeriod, followToday, offsetPeriod, type PeriodKind } from './historyRules';

type HistoryState =
  | { status: 'loading' }
  | {
      status: 'ready';
      summary: PeriodSummary;
      // Só na aba Mês e com meta definida (F6).
      goal: (GoalProgress & { goalCents: Cents }) | null;
      refuelDates: LocalDate[];
    }
  | { status: 'failed' };

// Dados do Histórico (F6), recarregados a cada foco: editar ou excluir um
// registro atualiza os totais (docs/09).
export function useHistory() {
  const [kind, setKind] = useState<PeriodKind>('week');
  const [range, setRange] = useState<DateRange>(() => currentPeriod('week', today()));
  const [state, setState] = useState<HistoryState>({ status: 'loading' });
  const latestLoad = useRef(0);
  const lastToday = useRef(today());

  const load = useCallback(async (loadKind: PeriodKind, loadRange: DateRange) => {
    const loadId = ++latestLoad.current;
    try {
      const { config, shifts, expenses, refuels } = await getRepositories();
      const [appConfig, periodShifts, periodExpenses, periodRefuels] = await Promise.all([
        config.get(),
        shifts.listByDateRange(loadRange.from, loadRange.to),
        expenses.listByDateRange(loadRange.from, loadRange.to),
        refuels.listByDateRange(loadRange.from, loadRange.to),
      ]);
      if (!appConfig) {
        throw new Error('Configuração ausente no Histórico');
      }
      // C14: o custo fixo de todos os dias vem da configuração atual.
      const summary = summarizePeriod(loadRange, periodShifts, periodExpenses, appConfig);
      const goalCents = appConfig.monthlyGoalCents;
      const goal =
        loadKind === 'month' && goalCents
          ? { ...goalProgress(summary.totals.netProfitCents, goalCents), goalCents }
          : null;
      if (loadId === latestLoad.current) {
        const refuelDates = periodRefuels.map(refuel => refuel.date);
        setState({ status: 'ready', summary, goal, refuelDates });
      }
    } catch (loadError) {
      crashReportingService.recordError(loadError, 'history_load');
      if (loadId === latestLoad.current) {
        setState({ status: 'failed' });
      }
    }
  }, []);

  // Roda ao focar a aba (volta de editar ou excluir) e, com ela em foco, de
  // novo a cada troca de aba ou de período. Também ao voltar ao primeiro
  // plano: o dia, a semana ou o mês podem ter virado.
  useFocusEffect(
    useCallback(() => {
      const refresh = () => {
        const todayDate = today();
        const next = followToday(kind, range, lastToday.current, todayDate);
        lastToday.current = todayDate;
        if (next !== range) {
          setState({ status: 'loading' });
          setRange(next); // refaz este efeito, que carrega o período novo
          return;
        }
        load(kind, range);
      };
      refresh();
      const subscription = AppState.addEventListener('change', appState => {
        if (appState === 'active') {
          refresh();
        }
      });
      return () => subscription.remove();
    }, [load, kind, range]),
  );

  return {
    state,
    kind,
    range,
    // Trocar de aba volta para o período atual: "semana passada" não tem
    // equivalente óbvio no mês.
    changeKind: (next: PeriodKind) => {
      if (next !== kind) {
        setState({ status: 'loading' });
        setKind(next);
        setRange(currentPeriod(next, today()));
      }
    },
    previous: () => {
      setState({ status: 'loading' });
      setRange(offsetPeriod(kind, range, -1));
    },
    next: () => {
      if (canGoForward(range, today())) {
        setState({ status: 'loading' });
        setRange(offsetPeriod(kind, range, 1));
      }
    },
    canGoForward: canGoForward(range, today()),
    reload: () => load(kind, range),
  };
}
