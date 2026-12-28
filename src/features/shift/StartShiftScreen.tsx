import { StyleSheet } from 'react-native';
import { HelperText } from 'react-native-paper';
import { StartShiftProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import { MoneyField } from '../../shared/components/MoneyField';
import { NumberField } from '../../shared/components/NumberField';
import { PrimaryButton } from '../../shared/components/Buttons';
import { fuelUnit } from '../onboarding/onboardingRules';
import { fuelPriceQuestion } from './shiftRules';
import { Body, Footer, Hint, Question, Screen, Section } from './styles';
import { useStartShift } from './useStartShift';

// T4 / F2.1 (docs/03, 04 e 05): confirma ou ajusta o km inicial e o preço do
// combustível no dia (C23) e toca em "Começar" (fluxo 2).
function StartShiftScreen({ navigation }: StartShiftProps) {
  const {
    load,
    startKm,
    kmFromLastShift,
    changeStartKm,
    kmError,
    fuelPriceCents,
    changeFuelPrice,
    priceError,
    saveError,
    saving,
    start,
  } = useStartShift(() => navigation.goBack());

  if (load.status === 'loading') {
    // O campo só aparece com o km pré-preenchido já carregado: se aparecesse
    // vazio, o valor carregado poderia chegar depois e apagar o que a pessoa
    // começou a digitar.
    return <Screen />;
  }

  if (load.status === 'alreadyOpen') {
    return (
      <Screen>
        <EmptyState
          icon="timer-outline"
          title="Já tem um turno em andamento"
          description="Encerre o turno atual antes de iniciar outro."
        >
          <PrimaryButton style={styles.emptyButton} onPress={() => navigation.goBack()}>
            Voltar
          </PrimaryButton>
        </EmptyState>
      </Screen>
    );
  }

  if (load.status === 'failed') {
    return (
      <Screen>
        <EmptyState
          icon="alert-circle-outline"
          title="Não foi possível abrir"
          description="Volte e tente de novo."
        >
          <PrimaryButton style={styles.emptyButton} onPress={() => navigation.goBack()}>
            Voltar
          </PrimaryButton>
        </EmptyState>
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardAvoider>
        <Body keyboardShouldPersistTaps="handled">
          <Question variant="headlineSmall" accessibilityRole="header">
            Qual o km do painel agora?
          </Question>
          <Hint variant="bodyMedium">
            {kmFromLastShift
              ? 'É o km em que você encerrou o último turno. Confira no painel.'
              : 'O km que aparece no painel do veículo.'}
          </Hint>
          <NumberField
            label="km inicial"
            value={startKm}
            onChangeValue={changeStartKm}
            suffix="km"
            error={kmError ?? undefined}
            autoFocus={startKm === null}
          />
          <Section>
            <Question variant="headlineSmall" accessibilityRole="header">
              {fuelPriceQuestion(load.fuelType)}
            </Question>
            <Hint variant="bodyMedium">
              É o último preço que você informou. Se mudou, corrija para o lucro sair certo.
            </Hint>
            <MoneyField
              label={fuelUnit(load.fuelType) === 'm³' ? 'Preço do m³' : 'Preço do litro'}
              value={fuelPriceCents}
              onChangeValue={changeFuelPrice}
              error={priceError ?? undefined}
            />
          </Section>
        </Body>
        <Footer>
          {saveError && <HelperText type="error">{saveError}</HelperText>}
          <Hint variant="bodyMedium">A hora de início é marcada quando você tocar em Começar.</Hint>
          <PrimaryButton onPress={start} loading={saving} disabled={saving}>
            Começar
          </PrimaryButton>
        </Footer>
      </KeyboardAvoider>
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyButton: { marginTop: 24 },
});

export default StartShiftScreen;
