import { useEffect, useState } from 'react';
import styled from 'styled-components/native';
import { HelperText, TextInput } from 'react-native-paper';
import { formatScaled, parseScaled } from '../numberInput';

type NumberFieldProps = {
  label: string;
  // Inteiro escalado, como no banco (docs/tarefas/08): com decimals = 1,
  // 10,5 km/l = 105. null = vazio ou inválido.
  value: number | null;
  onChangeValue: (value: number | null) => void;
  decimals?: 0 | 1 | 2;
  suffix?: string; // ex: "km", "km/l", "L"
  error?: string;
  autoFocus?: boolean;
};

// CampoNumero (docs/05): km (0 casas), consumo (1) e litros ou m³ (2).
export function NumberField({
  label,
  value,
  onChangeValue,
  decimals = 0,
  suffix,
  error,
  autoFocus,
}: NumberFieldProps) {
  // O texto fica guardado aqui porque nem tudo que se digita vira valor:
  // "10," é um passo válido no caminho de "10,5".
  const [text, setText] = useState(value === null ? '' : formatScaled(value, decimals));

  // Valor trocado por fora (ex: pré-preenchimento do km inicial): mostra o
  // novo valor, sem apagar o que a pessoa está digitando se for o mesmo.
  useEffect(() => {
    setText(current => (parseScaled(current, decimals) === value ? current : value === null ? '' : formatScaled(value, decimals)));
  }, [value, decimals]);

  const handleChange = (typed: string) => {
    setText(typed);
    onChangeValue(parseScaled(typed, decimals));
  };

  return (
    <Wrapper>
      <Input
        mode="outlined"
        label={label}
        value={text}
        onChangeText={handleChange}
        keyboardType={decimals === 0 ? 'number-pad' : 'decimal-pad'}
        right={suffix ? <TextInput.Affix text={suffix} /> : undefined}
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
