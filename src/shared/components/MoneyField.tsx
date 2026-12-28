import styled from 'styled-components/native';
import { HelperText, TextInput } from 'react-native-paper';
import { formatCents, type Cents } from '../money';
import { centsFromEdit } from '../numberInput';

type MoneyFieldProps = {
  label: string;
  value: Cents | null; // null = vazio
  onChangeValue: (value: Cents | null) => void;
  error?: string;
  autoFocus?: boolean;
};

// CampoDinheiro (docs/05): máscara "R$ 0,00" de calculadora, devolve
// centavos (RG1). A conversão está em shared/numberInput.
export function MoneyField({ label, value, onChangeValue, error, autoFocus }: MoneyFieldProps) {
  const text = value === null ? '' : formatCents(value);

  return (
    <Wrapper>
      <Input
        mode="outlined"
        label={label}
        value={text}
        placeholder={formatCents(0)}
        onChangeText={typed => onChangeValue(centsFromEdit(typed, text))}
        keyboardType="number-pad"
        // Os dígitos sempre entram pela direita; com o cursor no meio, o
        // número digitado iria para o lugar errado.
        selection={{ start: text.length, end: text.length }}
        error={!!error}
        autoFocus={autoFocus}
      />
      {!!error && <HelperText type="error">{error}</HelperText>}
    </Wrapper>
  );
}

const Wrapper = styled.View``;

// Campos grandes: uso rápido, às vezes com o carro parado (docs/05).
const Input = styled(TextInput)`
  font-size: 22px;
`;
