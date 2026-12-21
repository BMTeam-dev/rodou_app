import styled from 'styled-components/native';
import { Button } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Screen = styled.View`
  flex: 1;
  background-color: ${colors.base.darkest};
`;

export const DebugButton = styled(Button)`
  margin-top: 24px;
`;

export const HowLinkButton = styled(Button)`
  margin-top: 24px;
`;
