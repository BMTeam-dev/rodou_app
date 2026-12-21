import { StackScreenProps, TabScreenProps } from './navigationTypes';

// Uma linha por tela registrada em screensTypes.ts - é o que cada
// Screen.tsx importa pra tipar suas props de `navigation`/`route`.
export type WelcomeProps = StackScreenProps<'Welcome'>;
export type OnboardingProps = StackScreenProps<'Onboarding'>;
export type StartShiftProps = StackScreenProps<'StartShift'>;
export type CloseShiftProps = StackScreenProps<'CloseShift'>;
export type QuickShiftProps = StackScreenProps<'QuickShift'>;
export type EditShiftProps = StackScreenProps<'EditShift'>;
export type RefuelProps = StackScreenProps<'Refuel'>;
export type ExpenseProps = StackScreenProps<'Expense'>;
export type HowWeCalculateProps = StackScreenProps<'HowWeCalculate'>;
export type DayDetailProps = StackScreenProps<'DayDetail'>;
export type EditSettingsProps = StackScreenProps<'EditSettings'>;

export type TodayProps = TabScreenProps<'Today'>;
export type HistoryProps = TabScreenProps<'History'>;
export type SettingsProps = TabScreenProps<'Settings'>;
