import { logEvent, logScreenView } from '@react-native-firebase/analytics';
import { analyticsService } from '../analytics.service';

jest.mock('@react-native-firebase/analytics', () => ({
  getAnalytics: () => 'analytics',
  logEvent: jest.fn(),
  logScreenView: jest.fn(),
  setAnalyticsCollectionEnabled: jest.fn(),
}));

// O que não pode sair do aparelho (RG6), junto dos parâmetros válidos: se um
// evento repassar o objeto inteiro, isto aparece na chamada e o teste falha.
const leak = { valor_centavos: 12345, descricao: 'Almoço com a Ana', km: 1200 };

// Todos os eventos do app, com tudo o que cada um leva. É a mesma lista de
// docs/11-eventos-analytics.md: mudou aqui, muda lá.
const EVENTS: Record<
  Exclude<keyof typeof analyticsService, 'setEnabled' | 'logScreenView'>,
  { send: () => unknown; name: string; params?: Record<string, unknown> }
> = {
  logAppOpened: { send: () => analyticsService.logAppOpened(), name: 'app_opened' },
  logOnboardingCompleted: {
    send: () =>
      analyticsService.logOnboardingCompleted({ vehicle_type: 'moto', has_fixed_cost: true, has_goal: false, ...leak }),
    name: 'onboarding_concluido',
    params: { vehicle_type: 'moto', has_fixed_cost: true, has_goal: false },
  },
  logShiftStarted: { send: () => analyticsService.logShiftStarted(), name: 'turno_iniciado' },
  logShiftEnded: {
    send: () => analyticsService.logShiftEnded({ platforms_count: 2, ...leak }),
    name: 'turno_encerrado',
    params: { platforms_count: 2 },
  },
  logQuickShift: {
    send: () => analyticsService.logQuickShift({ platforms_count: 1, ...leak }),
    name: 'registro_rapido',
    params: { platforms_count: 1 },
  },
  logRefuelRegistered: { send: () => analyticsService.logRefuelRegistered(), name: 'abastecimento_registrado' },
  logExpenseRegistered: {
    send: () => analyticsService.logExpenseRegistered({ category: 'pedagio', ...leak }),
    name: 'despesa_registrada',
    params: { category: 'pedagio' },
  },
  logGoalSet: { send: () => analyticsService.logGoalSet(), name: 'meta_definida' },
  logProFeatureWanted: {
    send: () => analyticsService.logProFeatureWanted('exportar_pdf'),
    name: 'clicou_quero_recurso_pro',
    params: { feature: 'exportar_pdf' },
  },
  logFeedbackOpened: { send: () => analyticsService.logFeedbackOpened(), name: 'feedback_aberto' },
  logBackupExported: { send: () => analyticsService.logBackupExported(), name: 'backup_exportado' },
  logBackupImported: { send: () => analyticsService.logBackupImported(), name: 'backup_importado' },
};

beforeEach(() => jest.clearAllMocks());

describe('eventos de analytics (docs/07 e docs/11)', () => {
  it.each(Object.entries(EVENTS))('%s leva só os parâmetros da lista', (_key, { send, name, params }) => {
    send();
    expect(logEvent).toHaveBeenCalledTimes(1);
    expect(logEvent).toHaveBeenCalledWith('analytics', name, ...(params ? [params] : []));
  });

  it('screen_view leva só o nome da tela', () => {
    analyticsService.logScreenView('DayDetail');
    expect(logScreenView).toHaveBeenCalledWith('analytics', { screen_name: 'DayDetail', screen_class: 'DayDetail' });
  });

  it('nenhuma função do service ficou fora da lista', () => {
    expect(Object.keys(analyticsService).sort()).toEqual([...Object.keys(EVENTS), 'logScreenView', 'setEnabled'].sort());
  });
});
