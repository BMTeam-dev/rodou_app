// Regras dos formulários de turno (F2), sem tela nem banco.

// km do odômetro: inteiro ≥ 0 (o NumberField com 0 casas já só devolve
// inteiro ou null).
export function validateStartKm(km: number | null): string | null {
  return km === null ? 'Informe o km do painel.' : null;
}
