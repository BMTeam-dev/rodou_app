import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Section = styled.View`
  gap: 8px;
  margin-top: 8px;
`;

export const Title = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const Intro = styled(Text)`
  color: ${colors.auxiliary.neutral};
  margin-bottom: 4px;
`;
