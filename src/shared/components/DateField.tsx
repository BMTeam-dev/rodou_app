import { useState } from 'react';
import styled from 'styled-components/native';
import { HelperText, TextInput } from 'react-native-paper';
import { maskDateDigits, parseDateInput } from '../dateInput';
import type { LocalDate } from '../localDateTime';

type DateFieldProps = {
  label: string;
  initialText?: string; // "DD/MM/AAAA"
  onChangeValue: (date: LocalDate | null) => void;
  error?: string;
  autoFocus?: boolean;
};

// Data "DD/MM/AAAA" pelo teclado numérico, sem calendário nativo (e sem
// biblioteca nativa nova só para isso). Mesma ideia do TimeField.
export function DateField({ label, initialText = '', onChangeValue, error, autoFocus }: DateFieldProps) {
  const [text, setText] = useState(initialText);

  const handleChange = (typed: string) => {
    const masked = maskDateDigits(typed);
    setText(masked);
    onChangeValue(parseDateInput(masked));
  };

  return (
    <Wrapper>
      <Input
        mode="outlined"
        label={label}
        value={text}
        placeholder="DD/MM/AAAA"
        onChangeText={handleChange}
        keyboardType="number-pad"
        error={!!error}
        autoFocus={autoFocus}
      />
      {!!error && <HelperText type="error">{error}</HelperText>}
    </Wrapper>
  );
}

const Wrapper = styled.View``;

const Input = styled(TextInput)`
  font-size: 22px;
`;
