import { HelperText } from 'react-native-paper';
import type { QuickShiftProps } from '../../navigation/props';
import { DayPicker } from '../../shared/components/DayPicker';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import { MoneyField } from '../../shared/components/MoneyField';
import { NumberField } from '../../shared/components/NumberField';
import { PLATFORM_LABELS } from '../onboarding/onboardingOptions';
import { DeleteRecordButton } from '../records/DeleteRecordButton';
import { RecordUnavailable } from '../records/RecordUnavailable';
import { PrimaryButton } from '../../shared/components/Buttons';
import { Body, Footer, Hint, Question, Row, RowItem, Screen, Section } from './styles';
import { useQuickShift } from './useQuickShift';

// T6 / F2.2 (docs/03, 04 e 05): turno que já terminou e não foi registrado
// ao vivo (fluxo 3). Sem hora de início e fim (docs/09). Com `shiftId`,
// edita e exclui o registro rápido (RG5).
function QuickShiftScreen({ navigation, route }: QuickShiftProps) {
  const quick = useQuickShift(route.params?.shiftId, () => navigation.goBack());
  const { load, errors } = quick;

  if (load.status === 'loading') {
    return <Screen />;
  }

  if (load.status !== 'ready') {
    return (
      <Screen>
        <RecordUnavailable reason={load.status} onBack={() => navigation.goBack()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardAvoider>
        <Body keyboardShouldPersistTaps="handled">
          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Que dia foi o turno?
            </Question>
            <DayPicker
              todayDate={quick.todayDate}
              initialDate={quick.date ?? undefined}
              onChangeDate={quick.changeDate}
              error={errors.date}
            />
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quanto tempo durou?
            </Question>
            <Row>
              <RowItem>
                <NumberField
                  label="Horas"
                  value={quick.hours}
                  onChangeValue={quick.changeHours}
                  onInvalid={() => quick.changeHours('invalid')}
                  suffix="h"
                />
              </RowItem>
              <RowItem>
                <NumberField
                  label="Minutos"
                  value={quick.minutes}
                  onChangeValue={quick.changeMinutes}
                  onInvalid={() => quick.changeMinutes('invalid')}
                  suffix="min"
                />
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
            {load.platforms.map(platform => (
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
          {!!quick.removeError && <HelperText type="error">{quick.removeError}</HelperText>}
          <PrimaryButton onPress={quick.save} loading={quick.saving} disabled={quick.saving || quick.removing}>
            Salvar
          </PrimaryButton>
          {quick.editing && (
            <DeleteRecordButton
              title="Excluir este turno?"
              message="O turno e os valores dos apps saem do lucro do dia. Não dá para desfazer."
              onConfirm={quick.confirmRemove}
              deleting={quick.removing}
              disabled={quick.saving}
            />
          )}
        </Footer>
      </KeyboardAvoider>
    </Screen>
  );
}

export default QuickShiftScreen;
