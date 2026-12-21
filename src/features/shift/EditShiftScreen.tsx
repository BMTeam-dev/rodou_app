import { StyleSheet } from 'react-native';
import { Button, HelperText } from 'react-native-paper';
import type { EditShiftProps } from '../../navigation/props';
import { ChipSelector } from '../../shared/components/ChipSelector';
import { DayPicker } from '../../shared/components/DayPicker';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import { MoneyField } from '../../shared/components/MoneyField';
import { NumberField } from '../../shared/components/NumberField';
import { TimeField } from '../../shared/components/TimeField';
import { formatMinutesOfDay } from '../../shared/clockTime';
import { dayChipLabel } from '../../shared/dayChoice';
import { PLATFORM_LABELS } from '../onboarding/onboardingOptions';
import { DeleteRecordButton } from '../records/DeleteRecordButton';
import { RecordUnavailable } from '../records/RecordUnavailable';
import { Body, Footer, Hint, Question, Row, RowItem, Screen, Section } from './styles';
import { useEditShift } from './useEditShift';

// Edição de um turno ao vivo (RG5, F2.1). O registro rápido se edita na
// própria tela de F2.2 (QuickShift com `shiftId`).
function EditShiftScreen({ navigation, route }: EditShiftProps) {
  const editing = useEditShift(route.params.shiftId, () => navigation.goBack());
  const { load, form, errors } = editing;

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

  const { savedForm, isOpen, platforms } = load;
  const initialTime = (minutes: number | null) => (minutes === null ? undefined : formatMinutesOfDay(minutes));

  return (
    <Screen>
      <KeyboardAvoider>
        <Body keyboardShouldPersistTaps="handled">
          {isOpen && (
            <Hint variant="bodyMedium">
              Este turno está em andamento. Para encerrar, use "Encerrar turno" na tela Hoje.
            </Hint>
          )}

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quando começou?
            </Question>
            <DayPicker
              todayDate={editing.todayDate}
              initialDate={savedForm.startDay ?? undefined}
              onChangeDate={editing.changeStartDay}
            />
            <TimeField
              label="Hora de início"
              initialText={initialTime(savedForm.startMinutes)}
              onChangeValue={editing.changeStartMinutes}
              error={errors.startTime}
            />
          </Section>

          {!isOpen && (
            <Section>
              <Question variant="titleLarge" accessibilityRole="header">
                Quando terminou?
              </Question>
              <ChipSelector
                options={editing.endDayOptions.map(day => ({
                  value: day,
                  label: dayChipLabel(day, editing.todayDate),
                  icon: 'calendar',
                }))}
                value={form.endDay}
                onChange={editing.changeEndDay}
              />
              <TimeField
                label="Hora de fim"
                initialText={initialTime(savedForm.endMinutes)}
                onChangeValue={editing.changeEndMinutes}
                error={errors.endTime}
              />
            </Section>
          )}

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              {isOpen ? 'Qual era o km do painel no início?' : 'Qual era o km do painel?'}
            </Question>
            {isOpen ? (
              <NumberField
                label="km inicial"
                value={form.startKm}
                onChangeValue={editing.changeStartKm}
                suffix="km"
                error={errors.startKm}
              />
            ) : (
              <Row>
                <RowItem>
                  <NumberField
                    label="No início"
                    value={form.startKm}
                    onChangeValue={editing.changeStartKm}
                    suffix="km"
                    error={errors.startKm}
                  />
                </RowItem>
                <RowItem>
                  <NumberField
                    label="No fim"
                    value={form.endKm}
                    onChangeValue={editing.changeEndKm}
                    suffix="km"
                    error={errors.endKm}
                  />
                </RowItem>
              </Row>
            )}
          </Section>

          {!isOpen && (
            <Section>
              <Question variant="titleLarge" accessibilityRole="header">
                Quanto você fez em cada app?
              </Question>
              <Hint variant="bodyMedium">Deixe em branco o app em que não trabalhou.</Hint>
              {platforms.map(platform => (
                <MoneyField
                  key={platform}
                  label={PLATFORM_LABELS[platform]}
                  value={editing.amounts[platform] ?? null}
                  onChangeValue={cents => editing.changeAmount(platform, cents)}
                />
              ))}
            </Section>
          )}
        </Body>

        <Footer>
          {!!editing.saveError && <HelperText type="error">{editing.saveError}</HelperText>}
          {!!editing.removeError && <HelperText type="error">{editing.removeError}</HelperText>}
          <Button
            mode="contained"
            contentStyle={styles.bigButton}
            labelStyle={styles.bigLabel}
            onPress={editing.save}
            loading={editing.saving}
            disabled={editing.saving || editing.removing}
          >
            Salvar
          </Button>
          <DeleteRecordButton
            title="Excluir este turno?"
            message={
              isOpen
                ? 'O turno em andamento é descartado. Não dá para desfazer.'
                : 'O turno e os valores dos apps saem do lucro do dia. Não dá para desfazer.'
            }
            onConfirm={editing.confirmRemove}
            deleting={editing.removing}
            disabled={editing.saving}
          />
        </Footer>
      </KeyboardAvoider>
    </Screen>
  );
}

// Botões grandes: uso rápido, às vezes com o carro parado (docs/05).
const styles = StyleSheet.create({
  bigButton: { height: 56 },
  bigLabel: { fontSize: 17 },
});

export default EditShiftScreen;
