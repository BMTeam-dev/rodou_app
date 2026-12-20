import { useEffect, useRef, type ComponentRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, Dialog, HelperText, Portal, Text } from 'react-native-paper';
import type { CloseShiftProps } from '../../navigation/props';
import { ChipSelector } from '../../shared/components/ChipSelector';
import { EmptyState } from '../../shared/components/EmptyState';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import { MoneyField } from '../../shared/components/MoneyField';
import { NumberField } from '../../shared/components/NumberField';
import { TimeField } from '../../shared/components/TimeField';
import { formatClock, formatDayLabel } from '../../shared/clockTime';
import { toLocalIsoDate } from '../../shared/localDateTime';
import { PLATFORM_LABELS } from '../onboarding/onboardingOptions';
import { Body, Footer, Hint, Question, Screen, Section, Summary } from './styles';
import { useCloseShift } from './useCloseShift';

// T5 / F2.1 (docs/03, 04 e 05): km final e quanto fez em cada plataforma,
// depois "Salvar" (fluxo 2).
function CloseShiftScreen({ navigation }: CloseShiftProps) {
  const closing = useCloseShift(() => navigation.goBack());
  const { load, startedAt, adjustingEnd } = closing;
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // Ao escolher "Ajustar hora", a seção nova aparece no fim do formulário,
  // abaixo da área visível num celular menor.
  useEffect(() => {
    if (adjustingEnd) {
      scrollRef.current?.scrollToEnd({ animated: true });
    }
  }, [adjustingEnd]);

  if (load.status === 'loading') {
    return <Screen />;
  }

  if (load.status !== 'ready' || !startedAt) {
    const noShift = load.status === 'noOpenShift';
    return (
      <Screen>
        <EmptyState
          icon={noShift ? 'timer-off-outline' : 'alert-circle-outline'}
          title={noShift ? 'Nenhum turno em andamento' : 'Não foi possível abrir'}
          description={noShift ? 'Inicie um turno pela tela Hoje.' : 'Volte e tente de novo.'}
        >
          <Button mode="contained" style={styles.emptyButton} onPress={() => navigation.goBack()}>
            Voltar
          </Button>
        </EmptyState>
      </Screen>
    );
  }

  const { shift, config } = load;
  const startLabel = `${formatDayLabel(toLocalIsoDate(startedAt))} às ${formatClock(startedAt)}`;

  return (
    <Screen>
      <KeyboardAvoider>
        <Body ref={scrollRef} keyboardShouldPersistTaps="handled">
          <Summary variant="bodyLarge">
            Começou {startLabel}, com {shift.startKm} km.
          </Summary>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Qual o km do painel agora?
            </Question>
            <NumberField
              label="km final"
              value={closing.endKm}
              onChangeValue={closing.changeEndKm}
              suffix="km"
              error={closing.endKmError ?? undefined}
              autoFocus
            />
          </Section>

          <Section>
            <Question variant="titleLarge" accessibilityRole="header">
              Quanto você fez em cada app?
            </Question>
            <Hint variant="bodyMedium">Deixe em branco o app em que não trabalhou.</Hint>
            {config.platforms.map(platform => (
              <MoneyField
                key={platform}
                label={PLATFORM_LABELS[platform]}
                value={closing.amounts[platform] ?? null}
                onChangeValue={cents => closing.changeAmount(platform, cents)}
              />
            ))}
          </Section>

          {adjustingEnd && (
            <Section>
              <Question variant="titleLarge" accessibilityRole="header">
                Quando você parou?
              </Question>
              <ChipSelector
                options={closing.endDayOptions.map(day => ({
                  value: day,
                  label: formatDayLabel(day),
                  icon: 'calendar',
                }))}
                value={closing.endDay}
                onChange={closing.changeEndDay}
              />
              <TimeField
                label="Hora de fim"
                onChangeValue={closing.changeEndMinutes}
                error={closing.endTimeError ?? undefined}
              />
            </Section>
          )}
        </Body>

        <Footer>
          {!!closing.saveError && <HelperText type="error">{closing.saveError}</HelperText>}
          <Button
            mode="contained"
            contentStyle={styles.bigButton}
            labelStyle={styles.bigLabel}
            onPress={closing.save}
            loading={closing.saving}
            disabled={closing.saving}
          >
            Salvar
          </Button>
        </Footer>
      </KeyboardAvoider>

      {/* Tocar fora só fecha: "Ajustar" e "Encerrar agora" são escolhas
          explícitas, por isso não é o ConfirmDialog (lá, fechar = cancelar). */}
      <Portal>
        <Dialog visible={closing.longShiftPrompt} onDismiss={closing.dismissLongShiftPrompt}>
          <Dialog.Title>Você esqueceu de encerrar o turno?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Este turno começou {startLabel}, há mais de 16 horas. Se você parou antes, ajuste a
              hora de fim.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={closing.closeNow}>Encerrar agora</Button>
            <Button onPress={closing.adjustEnd}>Ajustar hora</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </Screen>
  );
}

// Botões grandes: uso rápido, às vezes com o carro parado (docs/05).
const styles = StyleSheet.create({
  bigButton: { height: 56 },
  bigLabel: { fontSize: 17 },
  emptyButton: { marginTop: 24 },
});

export default CloseShiftScreen;
