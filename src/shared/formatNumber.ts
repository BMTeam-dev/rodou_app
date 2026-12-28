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

// Duração em horas e minutos ("8 h", "8 h 20 min", "45 min"), para o
// Histórico (F6: horas do período e de cada dia).
export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes} min`;
  }
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}

// Litros ou m³ (GNV) em centésimos (3180 = "31,80 l"), como no banco.
export function formatFuelQuantity(hundredths: number, unit: 'l' | 'm³'): string {
  const whole = Math.floor(hundredths / 100);
  const fraction = String(hundredths % 100).padStart(2, '0');
  return `${formatInteger(whole)},${fraction} ${unit}`;
}
