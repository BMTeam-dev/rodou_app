import * as React from 'react';
import { useEffect, useRef } from 'react';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { NavigationContainer } from '@react-navigation/native';
import { Routes } from './navigation';
import { store, persistor } from './redux/store';
import { paperTheme } from './configs/paperTheme';
import { colors } from './configs/colors';
import { analyticsService } from './services/analytics/analytics.service';
import { removeOldExports } from './services/backup/backup.service';
import { navigationRef } from './navigation/navigationRef';

export default function App() {
  const routeNameRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    analyticsService.logAppOpened();
    removeOldExports();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate persistor={persistor} loading={null}>
        <GestureHandlerRootView style={styles.flex}>
          <SafeAreaProvider>
            {/* Edge-to-edge do Android 15+: sem isto, o rodapé das telas
                (botões de confirmar) fica atrás da barra de navegação do
                sistema. O provider de dentro mede a partir desta view, que já não
                encosta nas barras: header, tab bar e quem usa useSafeAreaInsets
                passam a receber inset 0, senão o espaço dobraria. */}
            <SafeAreaView style={styles.safeArea}>
              <SafeAreaProvider>
                <NavigationContainer
                  ref={navigationRef}
                  onReady={() => {
                    // A primeira tela não passa pelo onStateChange: sem isto,
                    // quem só abre em Hoje e sai não contaria visualização.
                    routeNameRef.current =
                      navigationRef.getCurrentRoute()?.name;
                    if (routeNameRef.current) {
                      analyticsService.logScreenView(routeNameRef.current);
                    }
                    // Splash nativa (react-native-bootsplash, ver MainActivity.kt)
                    // fica visível até chamarmos hide() explicitamente - aqui é o
                    // primeiro momento em que a primeira tela já está montada.
                    BootSplash.hide({ fade: true });
                  }}
                  onStateChange={() => {
                    // Firebase Analytics não rastreia telas sozinho com React
                    // Navigation (diferente de apps nativos puros) - precisa
                    // disparar "screen_view" manualmente a cada troca de rota.
                    const previousRouteName = routeNameRef.current;
                    const currentRouteName =
                      navigationRef.getCurrentRoute()?.name;
                    if (
                      currentRouteName &&
                      previousRouteName !== currentRouteName
                    ) {
                      analyticsService.logScreenView(currentRouteName);
                    }
                    routeNameRef.current = currentRouteName;
                  }}
                >
                  <PaperProvider theme={paperTheme}>
                    <Routes />
                  </PaperProvider>
                </NavigationContainer>
              </SafeAreaProvider>
            </SafeAreaView>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: colors.base.darkest,
  },
});
