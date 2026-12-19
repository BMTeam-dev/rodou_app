import styled from 'styled-components/native';
import { Button } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Screen = styled.View`
  flex: 1;
  padding: 24px;
  background-color: ${colors.base.darkest};
`;

export const ConfirmButton = styled(Button)`
  margin-top: 24px;
`;
