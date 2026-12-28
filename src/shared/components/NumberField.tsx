import { useEffect, useState } from 'react';
import styled from 'styled-components/native';
import { HelperText, TextInput } from 'react-native-paper';
import { formatScaled, parseScaled, type NumberInput } from '../numberInput';

type NumberFieldProps = {
  label: string;
  // Inteiro escalado, como no banco (docs/tarefas/08): com decimals = 1,
  // 10,5 km/l = 105. null = vazio ou inválido.
  value: NumberInput;
  onChangeValue: (value: number | null) => void;
  // Obrigatório em campo opcional: sem ele, um texto inválido chega como null
  // e seria salvo como "não informado". Num campo obrigatório, null já
  // bloqueia o salvar.
  onInvalid?: () => void;
  decimals?: 0 | 1 | 2;
  suffix?: string; // ex: "km", "km/l", "L"
  error?: string;
  autoFocus?: boolean;
};

const textFor = (value: NumberInput, decimals: number) =>
  typeof value === 'number' ? formatScaled(value, decimals) : '';

// CampoNumero (docs/05): km (0 casas), consumo (1) e litros ou m³ (2).
export function NumberField({
  label,
  value,
  onChangeValue,
  onInvalid,
  decimals = 0,
  suffix,
  error,
  autoFocus,
}: NumberFieldProps) {
  // O texto fica guardado aqui porque nem tudo que se digita vira valor:
  // "10," é um passo válido no caminho de "10,5".
  const [text, setText] = useState(() => textFor(value, decimals));

  // Valor trocado por fora (ex: pré-preenchimento do km inicial): mostra o
  // novo valor, sem apagar o que a pessoa está digitando se for o mesmo.
  useEffect(() => {
    setText(current =>
      value === 'invalid' || parseScaled(current, decimals) === value ? current : textFor(value, decimals),
    );
  }, [value, decimals]);

  const handleChange = (typed: string) => {
    setText(typed);
    const parsed = parseScaled(typed, decimals);
    if (parsed === null && typed.trim() !== '' && onInvalid) {
      onInvalid();
      return;
    }
    onChangeValue(parsed);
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
