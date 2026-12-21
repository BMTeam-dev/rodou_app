import { StyleSheet } from 'react-native';
import { Button, HelperText } from 'react-native-paper';
import type { RefuelProps } from '../../navigation/props';
import { DayPicker } from '../../shared/components/DayPicker';
import { EmptyState } from '../../shared/components/EmptyState';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import { MoneyField } from '../../shared/components/MoneyField';
import { NumberField } from '../../shared/components/NumberField';
import { DeleteRecordButton } from '../records/DeleteRecordButton';
import { RecordUnavailable } from '../records/RecordUnavailable';
import { Body, Footer, Hint, Question, Screen, Section } from './styles';
import { useRefuel } from './useRefuel';

// T7 / F3 (docs/03, 04 e 05): valor, quantidade, km opcional e data. Atualiza
// o preço do combustível; o valor pago não entra no lucro (C10). Com
// `refuelId`, edita e exclui o abastecimento sem mexer no preço (RG5, C12).
function RefuelScreen({ navigation, route }: RefuelProps) {
  const refuel = useRefuel(route.params?.refuelId, () => navigation.goBack());
  const { state, errors } = refuel;

  if (state.status === 'loading') {
    return <Screen />;
  }

  if (state.status === 'notFound') {
    return (
      <Screen>
        <RecordUnavailable reason="notFound" onBack={() => navigation.goBack()} />
      </Screen>
    );
  }

  if (state.status === 'failed' || state.status === 'saved') {
    const saved = state.status === 'saved';
    return (
      <Screen>
        <EmptyState
          icon={saved ? 'check-circle-outline' : 'alert-circle-outline'}
          title={saved ? 'Abastecimento salvo' : 'Não foi possível abrir'}
          description={saved ? state.message : 'Volte e tente de novo.'}
        >
          <Button mode="contained" style={styles.doneButton} onPress={() => navigation.goBack()}>
            {saved ? 'OK' : 'Voltar'}
          </Button>
        </EmptyState>
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardAvoider>
        <Body keyboardShouldPersistTaps="handled">
          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quanto você pagou?
            </Question>
            <MoneyField
              label="Valor pago"
              value={refuel.amountCents}
              onChangeValue={refuel.changeAmount}
              error={errors.amountCents}
              autoFocus={!refuel.editing}
            />
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              {refuel.unit === 'm³' ? 'Quantos m³ você abasteceu?' : 'Quantos litros você abasteceu?'}
            </Question>
            <NumberField
              label="Quantidade"
              value={refuel.quantityHundredths}
              onChangeValue={refuel.changeQuantity}
              decimals={2}
              suffix={refuel.unit}
              error={errors.quantityHundredths}
            />
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Qual o km do painel?
            </Question>
            <Hint variant="bodyMedium">Opcional.</Hint>
            <NumberField label="km do painel" value={refuel.odometerKm} onChangeValue={refuel.changeOdometer} suffix="km" />
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quando foi?
            </Question>
            <DayPicker
              todayDate={refuel.todayDate}
              initialDate={refuel.date ?? undefined}
              onChangeDate={refuel.changeDate}
              error={errors.date}
            />
          </Section>
        </Body>

        <Footer>
          {refuel.editing && (
            <Hint variant="bodyMedium">Corrigir este abastecimento não muda o preço do combustível.</Hint>
          )}
          {!!refuel.saveError && <HelperText type="error">{refuel.saveError}</HelperText>}
          {!!refuel.removeError && <HelperText type="error">{refuel.removeError}</HelperText>}
          <Button
            mode="contained"
            contentStyle={styles.bigButton}
            labelStyle={styles.bigLabel}
            onPress={refuel.save}
            loading={refuel.saving}
            disabled={refuel.saving || refuel.removing}
          >
            Salvar
          </Button>
          {refuel.editing && (
            <DeleteRecordButton
              title="Excluir este abastecimento?"
              message="O preço do combustível continua o mesmo. Não dá para desfazer."
              onConfirm={refuel.confirmRemove}
              deleting={refuel.removing}
              disabled={refuel.saving}
            />
          )}
        </Footer>
      </KeyboardAvoider>
    </Screen>
  );
}

// Botões grandes: uso rápido, às vezes no posto (docs/05).
const styles = StyleSheet.create({
  bigButton: { height: 56 },
  bigLabel: { fontSize: 17 },
  doneButton: { marginTop: 24 },
});

export default RefuelScreen;
