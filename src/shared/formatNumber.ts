// Inteiros com separador de milhar ("45.210"), montados na mão pelo mesmo
// motivo do formatCents (money.ts): o Intl do Hermes e o do Node diferem.
export function formatInteger(value: number): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}${Math.abs(Math.round(value))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function formatKm(km: number): string {
  return `${formatInteger(km)} km`;
}
