import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Screen = styled.View`
  flex: 1;
  background-color: ${colors.base.darkest};
`;

// Espaço no fim para o "+" flutuante não cobrir o último indicador.
export const Body = styled.ScrollView.attrs({
  contentContainerStyle: { padding: 24, paddingBottom: 112, gap: 16 },
})``;

export const ShiftCard = styled.View`
  padding: 16px;
  border-radius: 16px;
  background-color: ${colors.base.primary};
  gap: 12px;
`;

export const ShiftTitle = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const Hint = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

export const PendingProfit = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const ShiftActions = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

export const DebugFields = styled.View`
  gap: 12px;
`;

export const IndicatorGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  row-gap: 20px;
  padding: 20px;
  border-radius: 16px;
  background-color: ${colors.base.tertiary};
`;

// Duas colunas: cinco indicadores cabem sem rolar num celular comum.
export const IndicatorCell = styled.View`
  width: 50%;
`;

// Links do card de lucro, alinhados ao texto do card (o botão de texto do
// Paper tem 12px de respiro à esquerda).
export const CardLinks = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  align-items: flex-start;
  margin-left: -12px;
`;
