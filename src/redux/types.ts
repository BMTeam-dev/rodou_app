import type { ProFeature } from '../services/analytics/analytics.service';

// Só o que realmente precisa sobreviver a fechar/abrir o app entra aqui -
// qualquer coisa recalculável fica de fora do persist. Ver store.ts pro
// mecanismo de persistência seletiva.
//
// Os dados do produto (veículo, turnos, abastecimentos, despesas) NÃO moram
// no redux: vão para o banco local SQLite (docs/07, "Dados locais em SQLite,
// com migrações versionadas"). Aqui ficam só flags e preferências de app.
export type PersistedSlice = {
  // Decide entre Boas-vindas/Onboarding e as abas (navigation/index.tsx).
  onboardingCompleted: boolean;
  // Recursos Pro em que a pessoa já tocou "Quero!" (F7). Guardado para o
  // botão continuar como "Pedido" e o evento sair uma vez por recurso.
  proFeaturesWanted: ProFeature[];
  // Estatísticas de uso ligadas (C19). Quem obedece à escolha é o Firebase;
  // aqui fica só o que a chave de Ajustes mostra.
  analyticsEnabled: boolean;
};
