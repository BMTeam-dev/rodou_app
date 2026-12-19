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
};
