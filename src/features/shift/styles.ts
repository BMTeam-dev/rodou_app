import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Screen = styled.View`
  flex: 1;
  background-color: ${colors.base.darkest};
`;

export const Body = styled.ScrollView.attrs({
  contentContainerStyle: { padding: 24, gap: 16 },
})``;

export const Question = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const Hint = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

export const Footer = styled.View`
  padding: 8px 24px 24px;
  gap: 12px;
`;

export const Section = styled.View`
  gap: 12px;
  margin-top: 8px;
`;

export const Summary = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

export const Row = styled.View`
  flex-direction: row;
  gap: 12px;
`;

export const RowItem = styled.View`
  flex: 1;
`;
