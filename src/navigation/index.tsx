import * as React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ScreensTypes } from './screensTypes';
import { useAppSelector } from '../redux/store';

// Screens
import WelcomeScreen from '../features/welcome/WelcomeScreen';
import OnboardingScreen from '../features/onboarding/OnboardingScreen';
import { MainTabs } from './MainTabs';
import { colors } from '../configs/colors';

const Stack = createNativeStackNavigator<ScreensTypes>();

const withHeader = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.base.darkest },
  headerTintColor: colors.auxiliary.white,
  headerShadowVisible: false,
};

export function Routes() {
  const onboardingCompleted = useAppSelector(state => state.persisted.onboardingCompleted);

  // Telas condicionais (padrão de auth flow do React Navigation, aqui sem
  // login): quando o onboarding termina, o navigator troca de tela sozinho -
  // nenhuma tela precisa chamar reset() na mão, e o "voltar" não leva de
  // novo ao onboarding.
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!onboardingCompleted ? (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen
            name="Onboarding"
            component={OnboardingScreen}
            options={{ ...withHeader, title: 'Configuração' }}
          />
        </>
      ) : (
        // Telas empilhadas por cima das abas (turno, abastecimento, despesa,
        // detalhe do dia...) entram aqui, num
        // <Stack.Group screenOptions={withHeader}> ao lado de MainTabs.
        <Stack.Screen name="MainTabs" component={MainTabs} />
      )}
    </Stack.Navigator>
  );
}
