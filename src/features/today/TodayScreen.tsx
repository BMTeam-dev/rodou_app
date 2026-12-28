import { StyleSheet } from 'react-native';
import type { TodayProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { isProfitPending } from '../../domain/calculations/daySummary';
import { Indicator } from '../../shared/components/Indicator';
import { ProfitCard } from '../../shared/components/ProfitCard';
import { formatDayLabel } from '../../shared/clockTime';
import { AddRecordButton } from '../records/AddRecordButton';
import { PrimaryButton, SecondaryButton } from '../../shared/components/Buttons';
import { DebugShiftDuration } from './DebugShiftDuration';
import {
  Body,
  CardLinks,
  Hint,
  IndicatorCell,
  IndicatorGrid,
  PendingProfit,
  Screen,
  ShiftActions,
  ShiftCard,
  ShiftTitle,
} from './styles';
import { openShiftSince, pendingProfitMessage, todayIndicators } from './todayRules';
import { useToday } from './useToday';

// T3 / F5 (docs/03, 04 e 05): lucro do dia em destaque, os indicadores e o
// estado do turno com o botão iniciar/encerrar.
function TodayScreen({ navigation }: TodayProps) {
  const { state, reload } = useToday();

  if (state.status === 'loading') {
    return <Screen />;
  }

  if (state.status === 'failed') {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" title="Não foi possível carregar" description="Tente de novo.">
          <PrimaryButton style={styles.emptyButton} onPress={reload}>
            Tentar de novo
          </PrimaryButton>
        </EmptyState>
      </Screen>
    );
  }

  const { openShift, view, todayDate } = state;
  const startShift = () => navigation.navigate('StartShift');

  // F5: dia sem turno (e sem despesa) mostra o estado vazio com o botão.
  if (!openShift && view.kind === 'empty') {
    return (
      <Screen>
        <EmptyState
          icon="speedometer"
          title="Nenhum turno hoje"
          description="Inicie um turno para ver quanto você lucrou no dia."
        >
          <PrimaryButton style={styles.emptyButton} onPress={startShift}>
            Iniciar turno
          </PrimaryButton>
        </EmptyState>
        <AddRecordButton />
      </Screen>
    );
  }

  const openStartedAt = openShift?.startedAt ? new Date(openShift.startedAt) : null;
  const openFromAnotherDay = !!openShift && openShift.date !== todayDate;

  return (
    <Screen>
      <Body>
        {openShift && openStartedAt ? (
          <ShiftCard>
            <ShiftTitle variant="titleMedium">
              Turno em andamento {openShiftSince(openStartedAt, todayDate)}
            </ShiftTitle>
            {openFromAnotherDay && (
              // RG3: o turno é do dia em que começou.
              <Hint variant="bodyMedium">Ele entra no lucro de {formatDayLabel(openShift.date)}.</Hint>
            )}
            <ShiftActions>
              <PrimaryButton style={styles.flexButton} onPress={() => navigation.navigate('CloseShift')}>
                Encerrar turno
              </PrimaryButton>
              {/* Atalho para o erro mais comum, o km inicial digitado errado
                  (RG5); a edição completa fica no Detalhe do dia. */}
              <SecondaryButton onPress={() => navigation.navigate('EditShift', { shiftId: openShift.id })}>
                Corrigir
              </SecondaryButton>
            </ShiftActions>
            {__DEV__ && <DebugShiftDuration shift={openShift} onChanged={reload} />}
          </ShiftCard>
        ) : (
          <PrimaryButton onPress={startShift}>
            Iniciar turno
          </PrimaryButton>
        )}

        {view.kind === 'day' && (
          <>
            <ProfitCard
              label="Lucro de hoje"
              cents={isProfitPending(view.summary) ? null : view.summary.netProfitCents}
            >
              {isProfitPending(view.summary) ? (
                <PendingProfit variant="bodyLarge">{pendingProfitMessage(view.summary, true)}</PendingProfit>
              ) : (
                openShift &&
                !openFromAnotherDay && (
                  <Hint variant="bodyMedium">
                    Os ganhos e o combustível deste turno entram quando você encerrar.
                  </Hint>
                )
              )}
              <CardLinks>
                {/* Os registros de hoje só se editam pelo Detalhe do dia (T10). */}
                <SecondaryButton
                  icon="format-list-bulleted"
                  onPress={() => navigation.navigate('DayDetail', { date: todayDate })}
                >
                  Ver registros do dia
                </SecondaryButton>
                {/* F5: link "Como calculamos" (T12). */}
                <SecondaryButton
                  icon="calculator-variant-outline"
                  onPress={() => navigation.navigate('HowWeCalculate')}
                >
                  Como calculamos
                </SecondaryButton>
              </CardLinks>
            </ProfitCard>
            <IndicatorGrid>
              {todayIndicators(view.summary).map(item => (
                <IndicatorCell key={item.label}>
                  <Indicator label={item.label} value={item.value} tone={item.tone} />
                </IndicatorCell>
              ))}
            </IndicatorGrid>
          </>
        )}
      </Body>
      <AddRecordButton />
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyButton: { marginTop: 24 },
  flexButton: { flex: 1 },
});

export default TodayScreen;
