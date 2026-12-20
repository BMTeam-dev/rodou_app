import { StyleSheet } from 'react-native';
import { Button, HelperText } from 'react-native-paper';
import type { QuickShiftProps } from '../../navigation/props';
import { ChipSelector } from '../../shared/components/ChipSelector';
import { DateField } from '../../shared/components/DateField';
import { EmptyState } from '../../shared/components/EmptyState';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import { MoneyField } from '../../shared/components/MoneyField';
import { NumberField } from '../../shared/components/NumberField';
import { PLATFORM_LABELS } from '../onboarding/onboardingOptions';
import { dayChipLabel } from './shiftRules';
import { Body, Footer, Hint, Question, Row, RowItem, Screen, Section } from './styles';
import { OTHER_DAY, useQuickShift, type DayChoice } from './useQuickShift';

// T6 / F2.2 (docs/03, 04 e 05): turno que já terminou e não foi registrado
// ao vivo (fluxo 3). Sem hora de início e fim (docs/09).
function QuickShiftScreen({ navigation }: QuickShiftProps) {
  const quick = useQuickShift(() => navigation.goBack());
  const { load, errors } = quick;

  if (load.status === 'loading') {
    return <Screen />;
  }

  if (load.status === 'failed') {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" title="Não foi possível abrir" description="Volte e tente de novo.">
          <Button mode="contained" style={styles.emptyButton} onPress={() => navigation.goBack()}>
            Voltar
          </Button>
        </EmptyState>
      </Screen>
    );
  }

  const dayOptions = [
    ...quick.dayOptions.map(day => ({
      value: day as DayChoice,
      label: dayChipLabel(day, quick.todayDate),
      icon: 'calendar',
    })),
    { value: OTHER_DAY as DayChoice, label: 'Outro dia', icon: 'calendar-search' },
  ];

  return (
    <Screen>
      <KeyboardAvoider>
        <Body keyboardShouldPersistTaps="handled">
          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Que dia foi o turno?
            </Question>
            <ChipSelector options={dayOptions} value={quick.dayChoice} onChange={quick.changeDayChoice} />
            {quick.dayChoice === OTHER_DAY && (
              <DateField label="Data" onChangeValue={quick.changeOtherDate} error={errors.date} autoFocus />
            )}
            {quick.dayChoice !== OTHER_DAY && !!errors.date && <HelperText type="error">{errors.date}</HelperText>}
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quanto tempo durou?
            </Question>
            <Row>
              <RowItem>
                <NumberField label="Horas" value={quick.hours} onChangeValue={quick.changeHours} suffix="h" />
              </RowItem>
              <RowItem>
                <NumberField label="Minutos" value={quick.minutes} onChangeValue={quick.changeMinutes} suffix="min" />
              </RowItem>
            </Row>
            {!!errors.duration && <HelperText type="error">{errors.duration}</HelperText>}
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quantos km você rodou?
            </Question>
            <Hint variant="bodyMedium">O total do turno, não o km do painel.</Hint>
            <NumberField
              label="km rodados"
              value={quick.kmDriven}
              onChangeValue={quick.changeKmDriven}
              suffix="km"
              error={errors.kmDriven}
            />
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quanto você fez em cada app?
            </Question>
            <Hint variant="bodyMedium">Deixe em branco o app em que não trabalhou.</Hint>
            {load.config.platforms.map(platform => (
              <MoneyField
                key={platform}
                label={PLATFORM_LABELS[platform]}
                value={quick.amounts[platform] ?? null}
                onChangeValue={cents => quick.changeAmount(platform, cents)}
              />
            ))}
          </Section>
        </Body>

        <Footer>
          {!!quick.saveError && <HelperText type="error">{quick.saveError}</HelperText>}
          <Button
            mode="contained"
            contentStyle={styles.bigButton}
            labelStyle={styles.bigLabel}
            onPress={quick.save}
            loading={quick.saving}
            disabled={quick.saving}
          >
            Salvar
          </Button>
        </Footer>
      </KeyboardAvoider>
    </Screen>
  );
}

// Botões grandes: uso rápido, às vezes com o carro parado (docs/05).
const styles = StyleSheet.create({
  bigButton: { height: 56 },
  bigLabel: { fontSize: 17 },
  emptyButton: { marginTop: 24 },
});

export default QuickShiftScreen;
