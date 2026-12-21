import {
  atLocalTime,
  formatClock,
  formatDayLabel,
  formatMinutesOfDay,
  maskClockDigits,
  parseClockTime,
} from '../clockTime';

// O fuso dos testes é America/Sao_Paulo (jest.config.js).

describe('maskClockDigits', () => {
  it('põe os dois-pontos depois da hora', () => {
    expect(maskClockDigits('1')).toBe('1');
    expect(maskClockDigits('18')).toBe('18');
    expect(maskClockDigits('183')).toBe('18:3');
    expect(maskClockDigits('1830')).toBe('18:30');
  });

  it('ignora o que não é dígito e o que passa de 4 dígitos', () => {
    expect(maskClockDigits('18:30')).toBe('18:30');
    expect(maskClockDigits('18:305')).toBe('18:30');
    expect(maskClockDigits('ab')).toBe('');
  });
});

describe('parseClockTime', () => {
  it('converte para minutos desde a meia-noite', () => {
    expect(parseClockTime('00:00')).toBe(0);
    expect(parseClockTime('18:30')).toBe(1110);
    expect(parseClockTime('23:59')).toBe(1439);
    expect(parseClockTime('0830')).toBe(510);
  });

  it('recusa hora incompleta ou impossível', () => {
    expect(parseClockTime('')).toBeNull();
    expect(parseClockTime('8:30')).toBeNull();
    expect(parseClockTime('18:3')).toBeNull();
    expect(parseClockTime('24:00')).toBeNull();
    expect(parseClockTime('12:60')).toBeNull();
  });
});

describe('formatClock e atLocalTime', () => {
  it('hora local, com zero à esquerda', () => {
    expect(formatClock(new Date('2026-12-20T09:05:00-03:00'))).toBe('09:05');
  });

  it('monta o instante no relógio local', () => {
    const end = atLocalTime('2026-12-19', 1110);
    expect(end.toISOString()).toBe('2026-12-19T21:30:00.000Z'); // 18:30 em Brasília
    expect(formatClock(end)).toBe('18:30');
  });
});

describe('formatDayLabel', () => {
  it('dia da semana abreviado e dia/mês', () => {
    expect(formatDayLabel('2026-12-19')).toBe('Sáb, 19/12');
    expect(formatDayLabel('2026-12-21')).toBe('Seg, 21/12');
    expect(formatDayLabel('2027-01-03')).toBe('Dom, 03/01');
  });
});

describe('formatMinutesOfDay', () => {
  it('"HH:MM" que o parseClockTime lê de volta', () => {
    expect(formatMinutesOfDay(0)).toBe('00:00');
    expect(formatMinutesOfDay(22 * 60 + 5)).toBe('22:05');
    expect(parseClockTime(formatMinutesOfDay(8 * 60 + 30))).toBe(8 * 60 + 30);
  });
});
