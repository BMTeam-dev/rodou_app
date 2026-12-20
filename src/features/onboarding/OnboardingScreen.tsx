import { usePreventRemove } from '@react-navigation/native';
import { StyleSheet } from 'react-native';
import { Button, Checkbox, HelperText, ProgressBar, RadioButton } from 'react-native-paper';
import { colors } from '../../configs/colors';
import { PLATFORMS } from '../../services/database/models';
import type { OnboardingProps } from '../../navigation/props';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import { MoneyField } from '../../shared/components/MoneyField';
import { NumberField } from '../../shared/components/NumberField';
import { FUEL_OPTIONS, PLATFORM_LABELS, VEHICLE_OPTIONS } from './onboardingOptions';
import { fuelUnit, togglePlatform, type OnboardingStep } from './onboardingRules';
import {
  Body,
  Fields,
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
  const unit = fuelUnit(draft.fuelType);
  const question = QUESTIONS[step];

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

          {step === 'vehicle' && (
            <Fields>
            <RadioButton.Group
              value={draft.vehicleType ?? ''}
              onValueChange={value => update('vehicleType', value as typeof draft.vehicleType)}
            >
              {VEHICLE_OPTIONS.map(option => (
                <RadioButton.Item
                  key={option.value}
                  label={option.label}
                  value={option.value}
                  color={colors.brand.accent}
                  labelStyle={styles.optionLabel}
                  style={styles.option}
                />
              ))}
              <FieldError message={errors.vehicleType} />
            </RadioButton.Group>
            </Fields>
          )}

          {step === 'fuel' && (
            <Fields>
              <RadioButton.Group
                value={draft.fuelType ?? ''}
                onValueChange={value => update('fuelType', value as typeof draft.fuelType)}
              >
                {FUEL_OPTIONS.map(option => (
                  <RadioButton.Item
                    key={option.value}
                    label={option.label}
                    value={option.value}
                    color={colors.brand.accent}
                    labelStyle={styles.optionLabel}
                    style={styles.option}
                  />
                ))}
                <FieldError message={errors.fuelType} />
              </RadioButton.Group>
              <Fields>
                <NumberField
                  label="Consumo médio"
                  value={draft.consumptionTenths}
                  onChangeValue={value => update('consumptionTenths', value)}
                  decimals={1}
                  suffix={`km/${unit}`}
                  error={errors.consumptionTenths}
                />
                {!errors.consumptionTenths && (
                  <Hint variant="bodyMedium">Quantos km o veículo faz com 1 {unit === 'm³' ? 'm³' : 'litro'}.</Hint>
                )}
              </Fields>
            </Fields>
          )}

          {step === 'price' && (
            <Fields>
              <MoneyField
                label={unit === 'm³' ? 'Preço do m³' : 'Preço do litro'}
                value={draft.fuelPriceCents}
                onChangeValue={value => update('fuelPriceCents', value)}
                error={errors.fuelPriceCents}
                autoFocus
              />
            </Fields>
          )}

          {step === 'platforms' && (
            <Fields>
              {PLATFORMS.map(platform => (
                <Checkbox.Item
                  key={platform}
                  label={PLATFORM_LABELS[platform]}
                  status={draft.platforms.includes(platform) ? 'checked' : 'unchecked'}
                  onPress={() => update('platforms', togglePlatform(draft.platforms, platform))}
                  color={colors.brand.accent}
                  labelStyle={styles.optionLabel}
                  style={styles.option}
                />
              ))}
              <FieldError message={errors.platforms} />
            </Fields>
          )}

          {step === 'fixedCost' && (
            <Fields>
              <MoneyField
                label="Custo fixo por mês"
                value={draft.fixedMonthlyCostCents}
                onChangeValue={value => update('fixedMonthlyCostCents', value)}
              />
              <NumberField
                label="Dias de trabalho por mês"
                value={draft.plannedDaysPerMonth}
                onChangeValue={value => update('plannedDaysPerMonth', value)}
                suffix="dias"
                error={errors.plannedDaysPerMonth}
              />
              {!errors.plannedDaysPerMonth && (
                <Hint variant="bodyMedium">Se deixar em branco, contamos 26 dias.</Hint>
              )}
            </Fields>
          )}

          {step === 'goal' && (
            <Fields>
              <MoneyField
                label="Meta de lucro por mês"
                value={draft.monthlyGoalCents}
                onChangeValue={value => update('monthlyGoalCents', value)}
                error={errors.monthlyGoalCents}
              />
            </Fields>
          )}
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

function FieldError({ message }: { message?: string }) {
  return message ? <HelperText type="error">{message}</HelperText> : null;
}

// Opções e botões grandes: uso rápido, às vezes com o carro parado (docs/05).
const styles = StyleSheet.create({
  option: { minHeight: 56, paddingHorizontal: 0 },
  optionLabel: { fontSize: 18, color: colors.auxiliary.white },
  bigButton: { height: 56 },
  bigLabel: { fontSize: 17 },
});

export default OnboardingScreen;
