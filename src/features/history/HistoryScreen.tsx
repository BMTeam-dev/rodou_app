import { StyleSheet } from 'react-native';
import { IconButton, SegmentedButtons } from 'react-native-paper';
import { colors } from '../../configs/colors';
import type { HistoryProps } from '../../navigation/props';
import { DayItem } from '../../shared/components/DayItem';
import { EmptyState } from '../../shared/components/EmptyState';
import { GoalBar } from '../../shared/components/GoalBar';
import { Indicator } from '../../shared/components/Indicator';
import { ProfitCard } from '../../shared/components/ProfitCard';
import { today } from '../../shared/calendar';
import { AddRecordButton } from '../records/AddRecordButton';
import { MIN_TOUCH_SIZE, PrimaryButton } from '../../shared/components/Buttons';
import { dayRows, emptyPeriodMessage, periodIndicators, periodLabel, type PeriodKind } from './historyRules';
import {
  Body,
  DayList,
  EmptyText,
  Header,
  IndicatorCell,
  IndicatorGrid,
  PeriodLabel,
  PeriodRow,
  Screen,
  SectionTitle,
} from './styles';
import { useHistory } from './useHistory';

// T9 / F6 (docs/03 e 05): abas Semana e Mês, seletor de período, resumo,
// meta do mês e lista de dias.
function HistoryScreen({ navigation }: HistoryProps) {
  const history = useHistory();
  const { state, kind, range } = history;
  const label = periodLabel(kind, range, today());
  const rows = state.status === 'ready' ? dayRows(state.summary.days, state.refuelDates) : [];

  return (
    <Screen>
      <Header>
        <SegmentedButtons
          value={kind}
          onValueChange={value => history.changeKind(value as PeriodKind)}
          buttons={[
            { value: 'week', label: 'Semana', labelStyle: styles.segmentLabel },
            { value: 'month', label: 'Mês', labelStyle: styles.segmentLabel },
          ]}
        />
        <PeriodRow>
          <IconButton
            icon="chevron-left"
            size={PERIOD_ARROW_SIZE}
            iconColor={colors.auxiliary.white}
            onPress={history.previous}
            accessibilityLabel={kind === 'week' ? 'Semana anterior' : 'Mês anterior'}
          />
          <PeriodLabel variant="titleMedium" accessibilityRole="header">
            {label}
          </PeriodLabel>
          <IconButton
            icon="chevron-right"
            size={PERIOD_ARROW_SIZE}
            iconColor={colors.auxiliary.white}
            onPress={history.next}
            disabled={!history.canGoForward}
            accessibilityLabel={kind === 'week' ? 'Próxima semana' : 'Próximo mês'}
          />
        </PeriodRow>
      </Header>

      {state.status === 'failed' && (
        <EmptyState icon="alert-circle-outline" title="Não foi possível carregar" description="Tente de novo.">
          <PrimaryButton style={styles.retry} onPress={history.reload}>
            Tentar de novo
          </PrimaryButton>
        </EmptyState>
      )}

      {state.status === 'ready' && (
        <Body>
          <ProfitCard
            label={kind === 'week' ? 'Lucro da semana' : 'Lucro do mês'}
            cents={state.summary.totals.netProfitCents}
          />
          {state.goal && (
            <GoalBar
              profitCents={state.summary.totals.netProfitCents}
              goalCents={state.goal.goalCents}
              ratio={state.goal.ratio}
              remainingCents={state.goal.remainingCents}
              reached={state.goal.reached}
            />
          )}
          <IndicatorGrid>
            {periodIndicators(state.summary.totals).map(item => (
              <IndicatorCell key={item.label}>
                <Indicator label={item.label} value={item.value} tone={item.tone} />
              </IndicatorCell>
            ))}
          </IndicatorGrid>

          <SectionTitle variant="labelLarge">Dias</SectionTitle>
          {rows.length === 0 ? (
            <EmptyText variant="bodyMedium">{emptyPeriodMessage(kind)}</EmptyText>
          ) : (
            <DayList>
              {rows.map(row => (
                <DayItem
                  key={row.date}
                  label={row.label}
                  profitCents={row.netProfitCents}
                  detail={row.detail}
                  onPress={() => navigation.navigate('DayDetail', { date: row.date })}
                />
              ))}
            </DayList>
          )}
        </Body>
      )}
      <AddRecordButton />
    </Screen>
  );
}

// Mínimo de toque (tarefa 35): o IconButton mede o ícone + 16, e o
// SegmentedButtons, a linha do texto + 18.
const PERIOD_ARROW_SIZE = MIN_TOUCH_SIZE - 16;
const styles = StyleSheet.create({
  retry: { marginTop: 24 },
  segmentLabel: { lineHeight: MIN_TOUCH_SIZE - 18 },
});

export default HistoryScreen;
