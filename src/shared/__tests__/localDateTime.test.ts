import { toLocalIsoDate, toLocalIsoDateTime } from '../localDateTime';

// O fuso dos testes é America/Sao_Paulo (jest.config.js).

afterEach(() => {
  jest.restoreAllMocks();
});

it('usa a data local, não a de UTC (RG3)', () => {
  // 23h30 em Brasília = 02h30 do dia seguinte em UTC.
  const lateNight = new Date('2026-12-21T02:30:00Z');
  expect(toLocalIsoDate(lateNight)).toBe('2026-12-20');
});

it('formata data e hora com o deslocamento do fuso', () => {
  expect(toLocalIsoDateTime(new Date('2026-12-21T02:30:05Z'))).toBe('2026-12-20T23:30:05-03:00');
});

it('completa com zeros à esquerda', () => {
  expect(toLocalIsoDateTime(new Date('2026-01-05T12:04:09Z'))).toBe('2026-01-05T09:04:09-03:00');
});

it.each([
  [0, '+00:00'],
  [-330, '+05:30'],
  [570, '-09:30'],
])('getTimezoneOffset %i vira o sufixo %s', (offset, suffix) => {
  jest.spyOn(Date.prototype, 'getTimezoneOffset').mockReturnValue(offset);
  expect(toLocalIsoDateTime(new Date()).endsWith(suffix)).toBe(true);
});
