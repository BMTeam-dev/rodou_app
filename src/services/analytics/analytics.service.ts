import {
  getAnalytics,
  logEvent,
  logScreenView,
  setAnalyticsCollectionEnabled,
} from '@react-native-firebase/analytics';
import type { ExpenseCategory, VehicleType } from '../database/models';

// Eventos de docs/07-arquitetura-tecnica.md, que medem as hipóteses do MVP
// (docs/02): uso diário, registros por semana, interesse no Pro. Uma função
// por evento, nomes em snake_case (convenção do GA4/Firebase).
//
// Sem login, quem identifica o usuário é o `app_instance_id` que o próprio
// Firebase gera por instalação: é com ele que saem usuários ativos e a
// retenção D7/D30 (docs/09), sem precisar de `setUserId`.
//
// REGRA (docs/07): nenhum evento carrega valor financeiro nem dado pessoal -
// só contagens, categorias e flags. Por isso cada função monta os parâmetros
// campo a campo, em vez de repassar o objeto recebido: um campo a mais vindo
// da tela não chega ao Firebase. Evento novo ou alterado: atualize docs/11 e
// a tabela de __tests__/analytics.service.test.ts.
const analyticsInstance = getAnalytics();

// Os recursos do card "Em breve" (F7), como vão no parâmetro do evento.
export type ProFeature = 'relatorios' | 'comparacao_plataformas' | 'exportar_pdf' | 'backup_nuvem';

export const analyticsService = {
  // Liga/desliga a coleta ("Estatísticas de uso" em Ajustes, C19). Fica salvo
  // pelo próprio Firebase entre aberturas do app.
  setEnabled: (enabled: boolean) => setAnalyticsCollectionEnabled(analyticsInstance, enabled),

  logAppOpened: () => logEvent(analyticsInstance, 'app_opened'),

  // Padrão oficial de tela vista com React Navigation + Firebase Analytics
  // (não é automático como em apps nativos puros - precisa chamar isso a
  // cada troca de rota). Ver App.tsx (NavigationContainer onStateChange).
  logScreenView: (screenName: string) =>
    logScreenView(analyticsInstance, { screen_name: screenName, screen_class: screenName }),

  logOnboardingCompleted: (params: { vehicle_type: VehicleType; has_fixed_cost: boolean; has_goal: boolean }) =>
    logEvent(analyticsInstance, 'onboarding_concluido', {
      vehicle_type: params.vehicle_type,
      has_fixed_cost: params.has_fixed_cost,
      has_goal: params.has_goal,
    }),

  // H2 (docs/02): turnos registrados por usuário por semana.
  logShiftStarted: () => logEvent(analyticsInstance, 'turno_iniciado'),
  logShiftEnded: (params: { platforms_count: number }) =>
    logEvent(analyticsInstance, 'turno_encerrado', { platforms_count: params.platforms_count }),
  logQuickShift: (params: { platforms_count: number }) =>
    logEvent(analyticsInstance, 'registro_rapido', { platforms_count: params.platforms_count }),

  logRefuelRegistered: () => logEvent(analyticsInstance, 'abastecimento_registrado'),
  logExpenseRegistered: (params: { category: ExpenseCategory }) =>
    logEvent(analyticsInstance, 'despesa_registrada', { category: params.category }),
  logGoalSet: () => logEvent(analyticsInstance, 'meta_definida'),

  // H4 (docs/02): interesse em recursos Pro (card "Em breve" + botão "Quero!").
  logProFeatureWanted: (feature: ProFeature) =>
    logEvent(analyticsInstance, 'clicou_quero_recurso_pro', { feature }),
  logFeedbackOpened: () => logEvent(analyticsInstance, 'feedback_aberto'),

  logBackupExported: () => logEvent(analyticsInstance, 'backup_exportado'),
  logBackupImported: () => logEvent(analyticsInstance, 'backup_importado'),
};
