import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { WelcomeProps } from '../../navigation/props';
import { Actions, Hero, Screen, Subtitle, Title } from './styles';

// T1 (docs/05). "Restaurar backup" (F8) fica desativado até existir o backup
// em arquivo JSON.
function WelcomeScreen({ navigation }: WelcomeProps) {
  return (
    <Screen>
      <Hero>
        <Title variant="displaySmall">Quanto você realmente lucrou hoje?</Title>
        <Subtitle variant="bodyLarge">
          Seu lucro de verdade, já descontando combustível e despesas.
        </Subtitle>
      </Hero>
      <Actions>
        <Button mode="contained" contentStyle={styles.bigButton} onPress={() => navigation.navigate('Onboarding')}>
          Começar
        </Button>
        <Button mode="text" disabled>
          Restaurar backup
        </Button>
      </Actions>
    </Screen>
  );
}

// Botões grandes: uso rápido, às vezes com o carro parado no trânsito (docs/05).
const styles = StyleSheet.create({
  bigButton: { height: 52 },
});

export default WelcomeScreen;
