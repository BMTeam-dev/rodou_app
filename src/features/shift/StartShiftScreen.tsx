import { StyleSheet } from 'react-native';
import { StartShiftProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import { NumberField } from '../../shared/components/NumberField';
import { PrimaryButton } from '../../shared/components/Buttons';
import { Body, Footer, Hint, Question, Screen } from './styles';
import { useStartShift } from './useStartShift';

// T4 / F2.1 (docs/03, 04 e 05): confirma ou ajusta o km inicial e toca em
// "Começar" (fluxo 2).
function StartShiftScreen({ navigation }: StartShiftProps) {
  const { load, startKm, kmFromLastShift, changeStartKm, error, saving, start } = useStartShift(() =>
    navigation.goBack(),
  );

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
            error={error ?? undefined}
            autoFocus={startKm === null}
          />
        </Body>
        <Footer>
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
