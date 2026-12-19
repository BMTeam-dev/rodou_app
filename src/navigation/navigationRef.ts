import { createNavigationContainerRef } from '@react-navigation/native';
import { ScreensTypes } from './screensTypes';

// Fora de um componente para o App.tsx saber em que tela a pessoa está
// (screen_view do Analytics). Tipado com ScreensTypes: sem isso,
// getCurrentRoute() infere um tipo genérico que quebra em `.name`.
export const navigationRef = createNavigationContainerRef<ScreensTypes>();
