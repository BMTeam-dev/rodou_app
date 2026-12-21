import { NavigatorScreenParams } from '@react-navigation/native';

// Uma entrada por tela, com os parâmetros de navegação dela (ou `undefined`
// se não recebe nenhum). Toda vez que criar uma tela nova (ver CLAUDE.md,
// seção "como adicionar um módulo"), registre ela aqui - ou em TabsTypes,
// se for uma aba da barra inferior. O mapa completo de telas do MVP está em
// docs/05-telas-e-componentes.md (T1-T12).
export type ScreensTypes = {
  Welcome: undefined; // T1
  Onboarding: undefined; // T2
  MainTabs: NavigatorScreenParams<TabsTypes> | undefined;
  StartShift: undefined; // T4
  CloseShift: undefined; // T5
  // Sem parâmetros: registro novo. Com o id: edição do registro (RG5).
  QuickShift: { shiftId: string } | undefined; // T6 (Turno já encerrado)
  EditShift: { shiftId: string }; // edição de turno ao vivo, em andamento ou encerrado (RG5)
  Refuel: { refuelId: string } | undefined; // T7
  Expense: { expenseId: string } | undefined; // T8
  HowWeCalculate: undefined; // T12 (Como calculamos)
};

export type TabsTypes = {
  Today: undefined; // T3
  History: undefined; // T9
  Settings: undefined; // T11
};
