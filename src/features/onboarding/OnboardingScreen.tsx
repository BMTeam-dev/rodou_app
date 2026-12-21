import { usePreventRemove } from '@react-navigation/native';
import { StyleSheet } from 'react-native';
import { Button, ProgressBar } from 'react-native-paper';
import { colors } from '../../configs/colors';
import type { OnboardingProps } from '../../navigation/props';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import {
  FieldError,
  FixedCostFields,
  FuelFields,
  GoalFields,
  PlatformFields,
  PriceFields,
  VehicleFields,
} from './ConfigFields';
import type { OnboardingStep } from './onboardingRules';
import {
  Body,
  Footer,
  Hint,
  Progress,
  Question,
  Screen,
  StepCount,
} from './styles';
import { useOnboarding } from './useOnboarding';

const QUESTIONS: Record<OnboardingStep, { title: string; hint?: string }> = {
  vehicle: { title: 'Você trabalha de carro ou de moto?' },
  fuel: { title: 'Qual combustível você usa?' },
  price: { title: 'Quanto está o combustível?', hint: 'O preço que você pagou da última vez.' },
  platforms: { title: 'Em quais apps você trabalha?', hint: 'Pode escolher mais de um.' },
  fixedCost: {
    title: 'Você tem custo fixo todo mês?',
    hint: 'Aluguel do carro, parcela, seguro. O valor é dividido pelos dias que você trabalha.',
  },
  goal: { title: 'Quer uma meta de lucro?', hint: 'Quanto você quer lucrar por mês.' },
};

// T2 / F1 (docs/03 e 05): um tema por passo, com barra de progresso. O
// "voltar" (do cabeçalho ou do Android) volta um passo, e só sai para as
// Boas-vindas a partir do primeiro.
function OnboardingScreen(_props: OnboardingProps) {
  const onboarding = useOnboarding();
  const { step, stepIndex, stepCount, draft, errors, update } = onboarding;
  const question = QUESTIONS[step];
  const fieldProps = { draft, errors, update };

  usePreventRemove(stepIndex > 0 && !onboarding.saving, onboarding.back);

  return (
    <Screen>
      <Progress>
        <ProgressBar progress={(stepIndex + 1) / stepCount} color={colors.brand.accent} />
        <StepCount variant="labelLarge">
          Passo {stepIndex + 1} de {stepCount}
        </StepCount>
      </Progress>
      <KeyboardAvoider>
        <Body key={step} keyboardShouldPersistTaps="handled">
          <Question variant="headlineSmall" accessibilityRole="header">
            {question.title}
          </Question>
          {!!question.hint && <Hint variant="bodyMedium">{question.hint}</Hint>}

          {step === 'vehicle' && <VehicleFields {...fieldProps} />}
          {step === 'fuel' && <FuelFields {...fieldProps} />}
          {step === 'price' && <PriceFields {...fieldProps} autoFocus />}
          {step === 'platforms' && <PlatformFields {...fieldProps} />}
          {step === 'fixedCost' && <FixedCostFields {...fieldProps} />}
          {step === 'goal' && <GoalFields {...fieldProps} />}
        </Body>

        <Footer>
          <FieldError message={onboarding.saveError ?? undefined} />
          <Button
            mode="contained"
            contentStyle={styles.bigButton}
            labelStyle={styles.bigLabel}
            onPress={onboarding.next}
            loading={onboarding.saving}
            disabled={onboarding.saving}
          >
            {onboarding.isLastStep ? 'Concluir' : 'Continuar'}
          </Button>
          {onboarding.canSkip && (
            <Button
              mode="text"
              contentStyle={styles.bigButton}
              onPress={onboarding.skip}
              disabled={onboarding.saving}
            >
              Pular
            </Button>
          )}
        </Footer>
      </KeyboardAvoider>
    </Screen>
  );
}

// Opções e botões grandes: uso rápido, às vezes com o carro parado (docs/05).
const styles = StyleSheet.create({
  bigButton: { height: 56 },
  bigLabel: { fontSize: 17 },
});

export default OnboardingScreen;
