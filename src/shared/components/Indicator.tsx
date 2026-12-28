import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';
import type { MoneyTone } from '../money';
import { MONEY_TONE_COLOR } from './moneyToneColor';

// RG4: quando a conta divide por zero (sem horas, sem km), mostra traço.
export const NO_VALUE = '—';

type IndicatorProps = {
  label: string;
  value: string | null; // já formatado; null = sem valor (RG4)
  tone?: MoneyTone; // só para lucro ou prejuízo (C21); sem ele, branco
};

// Indicador (docs/05): rótulo + valor, ex: "Ganho por hora" / "R$ 32,10".
export function Indicator({ label, value, tone = 'neutral' }: IndicatorProps) {
  return (
    <Container accessible accessibilityLabel={`${label}: ${value ?? 'sem valor'}`}>
      <Label variant="labelMedium">{label}</Label>
      <Text variant="titleMedium" style={{ color: MONEY_TONE_COLOR[tone] }}>{value ?? NO_VALUE}</Text>
    </Container>
  );
}

const Container = styled.View`
  gap: 4px;
`;

const Label = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;
