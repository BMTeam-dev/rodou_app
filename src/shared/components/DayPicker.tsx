import { useState } from 'react';
import { HelperText } from 'react-native-paper';
import { formatDateInput } from '../dateInput';
import { dayChipLabel, isRecentDay, recentDays } from '../dayChoice';
import type { LocalDate } from '../localDateTime';
import { ChipSelector, type ChipOption } from './ChipSelector';
import { DateField } from './DateField';

const OTHER_DAY = 'outro';
type DayChoice = LocalDate | typeof OTHER_DAY;

type DayPickerProps = {
  // "Hoje" de quem chama, fixado ao abrir a tela: os botões não mudam se a
  // meia-noite passar com a tela aberta.
  todayDate: LocalDate;
  // Dia já gravado, ao editar um registro. Lido só ao montar: a tela só
  // mostra o DayPicker depois de carregar o registro.
  initialDate?: LocalDate;
  onChangeDate: (date: LocalDate | null) => void;
  error?: string;
};

// Dia de um registro: Hoje (já marcado), Ontem, os dias antes e "Outro dia"
// com a data digitada (DateField), sem calendário nativo.
export function DayPicker({ todayDate, initialDate = todayDate, onChangeDate, error }: DayPickerProps) {
  const [choice, setChoice] = useState<DayChoice>(() =>
    isRecentDay(initialDate, todayDate) ? initialDate : OTHER_DAY,
  );
  // Data antiga vinda da edição: "Outro dia" já abre com ela. Depois de
  // qualquer toque nos botões, "Outro dia" começa vazio, como o valor que
  // handleChoice envia (null).
  const [otherDayText, setOtherDayText] = useState(() =>
    isRecentDay(initialDate, todayDate) ? '' : formatDateInput(initialDate),
  );

  const options: ChipOption<DayChoice>[] = [
    ...recentDays(todayDate).map(day => ({
      value: day,
      label: dayChipLabel(day, todayDate),
      icon: 'calendar',
    })),
    { value: OTHER_DAY, label: 'Outro dia', icon: 'calendar-search' },
  ];

  const handleChoice = (next: DayChoice) => {
    // Tocar de novo em "Outro dia" não apaga a data já digitada no campo.
    if (next === choice) {
      return;
    }
    setChoice(next);
    setOtherDayText('');
    // Ao abrir "Outro dia" o campo começa vazio: ainda não há data.
    onChangeDate(next === OTHER_DAY ? null : next);
  };

  return (
    <>
      <ChipSelector options={options} value={choice} onChange={handleChoice} />
      {choice === OTHER_DAY ? (
        <DateField
          label="Data"
          initialText={otherDayText}
          onChangeValue={onChangeDate}
          error={error}
          autoFocus={otherDayText === ''}
        />
      ) : (
        !!error && <HelperText type="error">{error}</HelperText>
      )}
    </>
  );
}
