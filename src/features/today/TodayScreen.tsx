import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import type { TodayProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { Indicator } from '../../shared/components/Indicator';
import { ProfitCard } from '../../shared/components/ProfitCard';
import { formatDayLabel } from '../../shared/clockTime';
import { AddRecordButton } from '../records/AddRecordButton';
import {
  Body,
  CardLinks,
  Hint,
  IndicatorCell,
  IndicatorGrid,
  Screen,
  ShiftActions,
  ShiftCard,
  ShiftTitle,
} from './styles';
import { openShiftSince, todayIndicators } from './todayRules';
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
          <Button mode="contained" style={styles.emptyButton} onPress={reload}>
            Tentar de novo
          </Button>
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
          <Button
            mode="contained"
            style={styles.emptyButton}
            contentStyle={styles.bigButton}
            labelStyle={styles.bigLabel}
            onPress={startShift}
          >
            Iniciar turno
          </Button>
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
              <Button
                mode="contained"
                style={styles.flexButton}
                contentStyle={styles.bigButton}
                labelStyle={styles.bigLabel}
                onPress={() => navigation.navigate('CloseShift')}
              >
                Encerrar turno
              </Button>
              {/* Atalho para o erro mais comum, o km inicial digitado errado
                  (RG5); a edição completa fica no Detalhe do dia. */}
              <Button mode="text" onPress={() => navigation.navigate('EditShift', { shiftId: openShift.id })}>
                Corrigir
              </Button>
            </ShiftActions>
          </ShiftCard>
        ) : (
          <Button mode="contained" contentStyle={styles.bigButton} labelStyle={styles.bigLabel} onPress={startShift}>
            Iniciar turno
          </Button>
        )}

        {view.kind === 'day' && (
          <>
            <ProfitCard label="Lucro de hoje" cents={view.summary.netProfitCents}>
              {openShift && !openFromAnotherDay && (
                // C13: o custo fixo já sai no início do turno; o resto entra
                // ao encerrar.
                <Hint variant="bodyMedium">Os ganhos e o combustível entram quando você encerrar o turno.</Hint>
              )}
              <CardLinks>
                {/* Os registros de hoje só se editam pelo Detalhe do dia (T10). */}
                <Button
                  mode="text"
                  icon="format-list-bulleted"
                  onPress={() => navigation.navigate('DayDetail', { date: todayDate })}
                >
                  Ver registros do dia
                </Button>
                {/* F5: link "Como calculamos" (T12). */}
                <Button
                  mode="text"
                  icon="calculator-variant-outline"
                  onPress={() => navigation.navigate('HowWeCalculate')}
                >
                  Como calculamos
                </Button>
              </CardLinks>
            </ProfitCard>
            <IndicatorGrid>
              {todayIndicators(view.summary).map(item => (
                <IndicatorCell key={item.label}>
                  <Indicator label={item.label} value={item.value} />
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

// Botões grandes: uso rápido, às vezes com o carro parado (docs/05).
const styles = StyleSheet.create({
  bigButton: { height: 56 },
  bigLabel: { fontSize: 17 },
  emptyButton: { marginTop: 24 },
  flexButton: { flex: 1 },
});

export default TodayScreen;
