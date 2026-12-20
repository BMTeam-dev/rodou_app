import { useState } from 'react';
import styled from 'styled-components/native';
import { HelperText, TextInput } from 'react-native-paper';
import { maskClockDigits, parseClockTime } from '../clockTime';

type TimeFieldProps = {
  label: string;
  initialText?: string; // "HH:MM"
  onChangeValue: (minutesOfDay: number | null) => void;
  error?: string;
};

// Hora "HH:MM" pelo teclado numérico: quatro toques, sem relógio nativo para
// arrastar (e sem biblioteca nativa nova só para isso).
export function TimeField({ label, initialText = '', onChangeValue, error }: TimeFieldProps) {
  const [text, setText] = useState(initialText);

  const handleChange = (typed: string) => {
    const masked = maskClockDigits(typed);
    setText(masked);
    onChangeValue(parseClockTime(masked));
  };

  return (
    <Wrapper>
      <Input
        mode="outlined"
        label={label}
        value={text}
        placeholder="00:00"
        onChangeText={handleChange}
        keyboardType="number-pad"
        error={!!error}
      />
      {!!error && <HelperText type="error">{error}</HelperText>}
    </Wrapper>
  );
}

const Wrapper = styled.View``;

const Input = styled(TextInput)`
  font-size: 22px;
`;
