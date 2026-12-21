import { StyleSheet } from 'react-native';
import { Button, HelperText, TextInput } from 'react-native-paper';
import type { ExpenseProps } from '../../navigation/props';
import { ChipSelector } from '../../shared/components/ChipSelector';
import { DayPicker } from '../../shared/components/DayPicker';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import { MoneyField } from '../../shared/components/MoneyField';
import { EXPENSE_CATEGORY_OPTIONS } from './expenseCategories';
import { descriptionLength, MAX_DESCRIPTION_LENGTH } from './expenseRules';
import { Body, Footer, Hint, Question, Screen, Section } from './styles';
import { useExpense } from './useExpense';

// T8 / F4 (docs/03, 04 e 05): valor, categoria, descrição opcional e data
// (padrão hoje). A despesa entra no lucro do dia da sua data.
function ExpenseScreen({ navigation }: ExpenseProps) {
  const expense = useExpense(() => navigation.goBack());
  const { errors } = expense;

  return (
    <Screen>
      <KeyboardAvoider>
        <Body keyboardShouldPersistTaps="handled">
          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quanto você gastou?
            </Question>
            <MoneyField
              label="Valor"
              value={expense.amountCents}
              onChangeValue={expense.changeAmount}
              error={errors.amountCents}
              autoFocus
            />
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Com o quê?
            </Question>
            <ChipSelector
              options={EXPENSE_CATEGORY_OPTIONS}
              value={expense.category}
              onChange={expense.changeCategory}
            />
            {!!errors.category && <HelperText type="error">{errors.category}</HelperText>}
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quer descrever?
            </Question>
            <Hint variant="bodyMedium">Opcional.</Hint>
            <TextInput
              mode="outlined"
              label="Descrição"
              value={expense.description}
              onChangeText={expense.changeDescription}
              error={!!errors.description}
              returnKeyType="done"
            />
            <HelperText type={errors.description ? 'error' : 'info'}>
              {errors.description ??
                `${descriptionLength(expense.description)}/${MAX_DESCRIPTION_LENGTH}`}
            </HelperText>
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quando foi?
            </Question>
            <DayPicker todayDate={expense.todayDate} onChangeDate={expense.changeDate} error={errors.date} />
          </Section>
        </Body>

        <Footer>
          {!!expense.saveError && <HelperText type="error">{expense.saveError}</HelperText>}
          <Button
            mode="contained"
            contentStyle={styles.bigButton}
            labelStyle={styles.bigLabel}
            onPress={expense.save}
            loading={expense.saving}
            disabled={expense.saving}
          >
            Salvar
          </Button>
        </Footer>
      </KeyboardAvoider>
    </Screen>
  );
}

// Botões grandes: uso rápido, com o carro parado (docs/05).
const styles = StyleSheet.create({
  bigButton: { height: 56 },
  bigLabel: { fontSize: 17 },
});

export default ExpenseScreen;
