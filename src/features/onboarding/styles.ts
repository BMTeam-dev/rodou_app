import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Screen = styled.View`
  flex: 1;
  background-color: ${colors.base.darkest};
`;

export const Progress = styled.View`
  padding: 0 24px;
  gap: 8px;
`;

export const StepCount = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

export const Body = styled.ScrollView.attrs({
  contentContainerStyle: { padding: 24, paddingTop: 16 },
})``;

export const Question = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const Hint = styled(Text)`
  color: ${colors.auxiliary.neutral};
  margin-top: 8px;
`;

export const Fields = styled.View`
  margin-top: 16px;
  gap: 8px;
`;

export const Footer = styled.View`
  padding: 8px 24px 24px;
  gap: 4px;
`;
