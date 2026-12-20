// Datas em ISO 8601 no fuso do aparelho (docs/06). `Date.toISOString()` não
// serve: devolve em UTC, e um turno iniciado às 22h em Brasília viraria o dia
// seguinte, contrariando RG3 (o dia é a data local do início).

// 'AAAA-MM-DD', dia local (RG3).
export type LocalDate = string;
// ISO 8601 com o fuso, ex: '2026-12-20T11:00:00-03:00'.
export type LocalDateTime = string;

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

// 'AAAA-MM-DD' do dia local.
export function toLocalIsoDate(date: Date): LocalDate {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// 'AAAA-MM-DDTHH:mm:ss-03:00': hora local com o deslocamento do fuso, para o
// instante continuar exato mesmo se a pessoa trocar de fuso depois.
export function toLocalIsoDateTime(date: Date): LocalDateTime {
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  return `${toLocalIsoDate(date)}T${time}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}
