import { StyleSheet } from 'react-native';
import { Checkbox, HelperText, RadioButton } from 'react-native-paper';
import { colors } from '../../configs/colors';
import { DEFAULT_PLANNED_DAYS_PER_MONTH } from '../../domain/calculations/daySummary';
import { PLATFORMS } from '../../services/database/models';
import { MoneyField } from '../../shared/components/MoneyField';
import { NumberField } from '../../shared/components/NumberField';
import { FUEL_OPTIONS, PLATFORM_LABELS, VEHICLE_OPTIONS } from './onboardingOptions';
import { fuelUnit, togglePlatform, type OnboardingDraft, type StepErrors } from './onboardingRules';
import { Fields, Hint } from './styles';

// Os campos da configuração (F1), usados no onboarding (um grupo por passo)
// e em Ajustes (F8), para os dois validarem e mostrarem o mesmo.

export type ConfigFieldsProps = {
  draft: OnboardingDraft;
  errors: StepErrors;
  update: <K extends keyof OnboardingDraft>(field: K, value: OnboardingDraft[K]) => void;
};

export function VehicleFields({ draft, errors, update }: ConfigFieldsProps) {
  return (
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
  );
}

export function FuelFields({ draft, errors, update }: ConfigFieldsProps) {
  const unit = fuelUnit(draft.fuelType);
  return (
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
  );
}

export function PriceFields({ draft, errors, update, autoFocus }: ConfigFieldsProps & { autoFocus?: boolean }) {
  return (
    <Fields>
      <MoneyField
        label={fuelUnit(draft.fuelType) === 'm³' ? 'Preço do m³' : 'Preço do litro'}
        value={draft.fuelPriceCents}
        onChangeValue={value => update('fuelPriceCents', value)}
        error={errors.fuelPriceCents}
        autoFocus={autoFocus}
      />
    </Fields>
  );
}

export function PlatformFields({ draft, errors, update }: ConfigFieldsProps) {
  return (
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
  );
}

export function FixedCostFields({ draft, errors, update }: ConfigFieldsProps) {
  return (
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
        onInvalid={() => update('plannedDaysPerMonth', 'invalid')}
        suffix="dias"
        error={errors.plannedDaysPerMonth}
      />
      {!errors.plannedDaysPerMonth && (
        <Hint variant="bodyMedium">Se deixar em branco, contamos {DEFAULT_PLANNED_DAYS_PER_MONTH} dias.</Hint>
      )}
    </Fields>
  );
}

export function GoalFields({ draft, errors, update }: ConfigFieldsProps) {
  return (
    <Fields>
      <MoneyField
        label="Meta de lucro por mês"
        value={draft.monthlyGoalCents}
        onChangeValue={value => update('monthlyGoalCents', value)}
        error={errors.monthlyGoalCents}
      />
    </Fields>
  );
}

export function FieldError({ message }: { message?: string }) {
  return message ? <HelperText type="error">{message}</HelperText> : null;
}

// Opções grandes: uso rápido, às vezes com o carro parado (docs/05).
const styles = StyleSheet.create({
  option: { minHeight: 56, paddingHorizontal: 0 },
  optionLabel: { fontSize: 18, color: colors.auxiliary.white },
});
