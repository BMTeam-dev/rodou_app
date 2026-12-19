import {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { ScreensTypes, TabsTypes } from './screensTypes';

export type RootStackParamList = {
  RootStack: NavigatorScreenParams<ScreensTypes>;
};

type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type GlobalNavigationProps = RootStackScreenProps<
  keyof RootStackParamList
>;

export type StackScreenProps<T extends keyof ScreensTypes> = {
  navigation: CompositeScreenProps<
    GlobalNavigationProps,
    NativeStackScreenProps<ScreensTypes, T>
  >['navigation'];
  route: NativeStackScreenProps<ScreensTypes, T>['route'];
};

// Aba dentro de MainTabs: `navigation` enxerga as outras abas E as telas do
// stack raiz (ex: abrir um PlayerProfile empilhado por cima das abas).
export type TabScreenProps<T extends keyof TabsTypes> = CompositeScreenProps<
  BottomTabScreenProps<TabsTypes, T>,
  NativeStackScreenProps<ScreensTypes>
>;
