import { useState } from 'react';
import { Dialog, HelperText, Portal } from 'react-native-paper';
import { getRepositories } from '../../services/database/database.service';
import type { Shift } from '../../services/database/models';
import { SecondaryButton } from '../../shared/components/Buttons';
import { NumberField } from '../../shared/components/NumberField';
import { SAVE_ERROR_MESSAGE } from '../../shared/messages';
import type { NumberInput } from '../../shared/numberInput';
import { quickDurationMinutes } from '../shift/shiftRules';
import { DebugFields, Hint } from './styles';
import { startedAtFor } from './todayRules';

type DebugShiftDurationProps = {
  shift: Shift;
  onChanged: () => void;
};

// Só em desenvolvimento (a tela confere `__DEV__`): recua o início do turno em
// andamento, para testar o ganho por hora sem esperar o tempo passar.
export function DebugShiftDuration({ shift, onChanged }: DebugShiftDurationProps) {
  const [visible, setVisible] = useState(false);
  const [hours, setHours] = useState<NumberInput>(null);
  const [minutes, setMinutes] = useState<NumberInput>(null);
  const [error, setError] = useState<string | null>(null);

  const open = () => {
    setHours(null);
    setMinutes(null);
    setError(null);
    setVisible(true);
  };

  const apply = async () => {
    const elapsed = quickDurationMinutes({ hours, minutes });
    if (elapsed <= 0) {
      setError('Informe horas ou minutos, só com números inteiros.');
      return;
    }
    try {
      const { shifts } = await getRepositories();
      await shifts.updateOpen(shift.id, {
        startedAt: startedAtFor(new Date(), elapsed),
        startKm: shift.startKm ?? 0,
      });
      setVisible(false);
      onChanged();
    } catch {
      setError(SAVE_ERROR_MESSAGE);
    }
  };

  return (
    <>
      <SecondaryButton icon="bug-outline" onPress={open}>
        Simular duração (debug)
      </SecondaryButton>
      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>Há quanto tempo o turno começou?</Dialog.Title>
          <Dialog.Content>
            <DebugFields>
              <NumberField
                label="Horas"
                value={hours}
                onChangeValue={setHours}
                onInvalid={() => setHours('invalid')}
                suffix="h"
                autoFocus
              />
              <NumberField
                label="Minutos"
                value={minutes}
                onChangeValue={setMinutes}
                onInvalid={() => setMinutes('invalid')}
                suffix="min"
              />
              <Hint variant="bodyMedium">
                Se o início cair em outro dia, o turno passa a contar naquele dia.
              </Hint>
              {!!error && <HelperText type="error">{error}</HelperText>}
            </DebugFields>
          </Dialog.Content>
          <Dialog.Actions>
            <SecondaryButton onPress={() => setVisible(false)}>Cancelar</SecondaryButton>
            <SecondaryButton onPress={apply}>Aplicar</SecondaryButton>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </>
  );
}
