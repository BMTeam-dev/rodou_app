import { useState } from 'react';
import { HelperText } from 'react-native-paper';
import { dayChipLabel, recentDays } from '../dayChoice';
import type { LocalDate } from '../localDateTime';
import { ChipSelector, type ChipOption } from './ChipSelector';
import { DateField } from './DateField';

const OTHER_DAY = 'outro';
type DayChoice = LocalDate | typeof OTHER_DAY;

type DayPickerProps = {
  // "Hoje" de quem chama, fixado ao abrir a tela: os botões não mudam se a
  // meia-noite passar com a tela aberta.
  todayDate: LocalDate;
  onChangeDate: (date: LocalDate | null) => void;
  error?: string;
};

// Dia de um registro: Hoje (já marcado), Ontem, os dias antes e "Outro dia"
// com a data digitada (DateField), sem calendário nativo.
export function DayPicker({ todayDate, onChangeDate, error }: DayPickerProps) {
  const [choice, setChoice] = useState<DayChoice>(todayDate);

  const options: ChipOption<DayChoice>[] = [
    ...recentDays(todayDate).map(day => ({
      value: day,
      label: dayChipLabel(day, todayDate),
      icon: 'calendar',
    })),
    { value: OTHER_DAY, label: 'Outro dia', icon: 'calendar-search' },
  ];

  const handleChoice = (next: DayChoice) => {
    setChoice(next);
    // Ao abrir "Outro dia" o campo começa vazio: ainda não há data.
    onChangeDate(next === OTHER_DAY ? null : next);
  };

  return (
    <>
      <ChipSelector options={options} value={choice} onChange={handleChoice} />
      {choice === OTHER_DAY ? (
        <DateField label="Data" onChangeValue={onChangeDate} error={error} autoFocus />
      ) : (
        !!error && <HelperText type="error">{error}</HelperText>
      )}
    </>
  );
}
