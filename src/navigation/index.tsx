import * as React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ScreensTypes } from './screensTypes';
import { useAppSelector } from '../redux/store';

// Screens
import WelcomeScreen from '../features/welcome/WelcomeScreen';
import OnboardingScreen from '../features/onboarding/OnboardingScreen';
import StartShiftScreen from '../features/shift/StartShiftScreen';
import CloseShiftScreen from '../features/shift/CloseShiftScreen';
import QuickShiftScreen from '../features/shift/QuickShiftScreen';
import RefuelScreen from '../features/refuel/RefuelScreen';
import ExpenseScreen from '../features/expenses/ExpenseScreen';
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
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          {/* Telas empilhadas por cima das abas (registros, detalhe do dia...). */}
          <Stack.Group screenOptions={withHeader}>
            <Stack.Screen name="StartShift" component={StartShiftScreen} options={{ title: 'Iniciar turno' }} />
            <Stack.Screen name="CloseShift" component={CloseShiftScreen} options={{ title: 'Encerrar turno' }} />
            <Stack.Screen name="QuickShift" component={QuickShiftScreen} options={{ title: 'Turno já encerrado' }} />
            <Stack.Screen name="Refuel" component={RefuelScreen} options={{ title: 'Abastecimento' }} />
            <Stack.Screen name="Expense" component={ExpenseScreen} options={{ title: 'Despesa' }} />
          </Stack.Group>
        </>
      )}
    </Stack.Navigator>
  );
}
