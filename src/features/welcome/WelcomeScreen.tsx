import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { WelcomeProps } from '../../navigation/props';
import { Actions, Hero, Logo, Screen, Subtitle, Title } from './styles';

// O mesmo PNG da splash, no mesmo tamanho: a splash se desfaz e o logo
// continua na tela, sem "piscar" para outra imagem.
const logo = require('../../../assets/bootsplash/logo.png');

// T1 (docs/05), com a promessa do fluxo 1 (docs/04). "Restaurar backup" (F8)
// fica desativado até existir o backup em arquivo JSON (tarefa 33).
function WelcomeScreen({ navigation }: WelcomeProps) {
  return (
    <Screen>
      <Hero>
        <Logo source={logo} accessibilityIgnoresInvertColors />
        <Title variant="displaySmall" accessibilityRole="header">
          Descubra quanto você realmente lucra
        </Title>
        <Subtitle variant="bodyLarge">
          O que sobra depois do combustível, das despesas e dos custos fixos.
        </Subtitle>
      </Hero>
      <Actions>
        <Button
          mode="contained"
          contentStyle={styles.bigButton}
          labelStyle={styles.bigLabel}
          onPress={() => navigation.navigate('Onboarding')}
        >
          Começar
        </Button>
        <Button mode="outlined" contentStyle={styles.bigButton} labelStyle={styles.bigLabel} disabled>
          Restaurar backup
        </Button>
      </Actions>
    </Screen>
  );
}

// Botões grandes: uso rápido, às vezes com o carro parado no trânsito (docs/05).
const styles = StyleSheet.create({
  bigButton: { height: 56 },
  bigLabel: { fontSize: 17 },
});

export default WelcomeScreen;
