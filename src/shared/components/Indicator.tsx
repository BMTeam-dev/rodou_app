import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

// RG4: quando a conta divide por zero (sem horas, sem km), mostra traço.
export const NO_VALUE = '—';

type IndicatorProps = {
  label: string;
  value: string | null; // já formatado; null = sem valor (RG4)
};

// Indicador (docs/05): rótulo + valor, ex: "Ganho por hora" / "R$ 32,10".
export function Indicator({ label, value }: IndicatorProps) {
  return (
    <Container accessible accessibilityLabel={`${label}: ${value ?? 'sem valor'}`}>
      <Label variant="labelMedium">{label}</Label>
      <Value variant="titleMedium">{value ?? NO_VALUE}</Value>
    </Container>
  );
}

const Container = styled.View`
  gap: 4px;
`;

const Label = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

const Value = styled(Text)`
  color: ${colors.auxiliary.white};
`;
