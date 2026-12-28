import { centsFromDigits, centsFromEdit, formatScaled, MAX_MONEY_DIGITS, parseScaled } from '../numberInput';

describe('centsFromDigits (máscara de calculadora)', () => {
  it.each([
    ['', null],
    ['R$ ', null],
    ['1', 1],
    ['12', 12],
    ['1234', 1234],
    ['R$ 12,345', 12345], // um dígito novo depois de "R$ 12,34"
    ['R$ 12,3', 123], // apagou o último dígito de "R$ 12,34"
    ['R$ 0,05', 5],
    ['R$ 0,000', 0],
  ])('"%s" = %p centavos', (text, expected) => {
    expect(centsFromDigits(text)).toBe(expected);
  });

  it(`ignora dígitos além de ${MAX_MONEY_DIGITS}`, () => {
    expect(centsFromDigits('R$ 9.999.999,999')).toBe(999999999);
  });
});

describe('parseScaled', () => {
  it.each([
    ['10,5', 1, 105],
    ['10.5', 1, 105],
    ['10', 1, 100],
    ['10,', 1, 100],
    ['0,5', 1, 5],
    ['31,80', 2, 3180],
    ['31,8', 2, 3180],
    ['31', 2, 3100],
    ['45210', 0, 45210],
    ['  45210 ', 0, 45210],
    ['0', 0, 0],
  ])('"%s" com %i casa(s) = %i', (text, decimals, expected) => {
    expect(parseScaled(text, decimals)).toBe(expected);
  });

  it.each([
    ['', 1],
    ['abc', 1],
    ['10,55', 1], // mais casas que o permitido
    ['10,5', 0], // km não tem casa decimal
    ['-5', 0],
    [',5', 1],
    ['1.234,5', 1], // separador de milhar não é aceito
    ['12345678', 0], // mais de 7 dígitos inteiros
  ])('recusa "%s" com %i casa(s)', (text, decimals) => {
    expect(parseScaled(text, decimals)).toBeNull();
  });
});

describe('formatScaled', () => {
  it.each([
    [105, 1, '10,5'],
    [100, 1, '10,0'],
    [5, 1, '0,5'],
    [3180, 2, '31,80'],
    [3105, 2, '31,05'],
    [45210, 0, '45210'],
  ])('%i com %i casa(s) = "%s"', (value, decimals, expected) => {
    expect(formatScaled(value, decimals)).toBe(expected);
  });

  it('ida e volta com parseScaled', () => {
    for (const value of [1, 9, 10, 99, 105, 3180, 123456]) {
      expect(parseScaled(formatScaled(value, 2), 2)).toBe(value);
    }
  });
});

describe('centsFromEdit', () => {
  it('apagar até zerar deixa o campo vazio', () => {
    expect(centsFromEdit('R$ 0,0', 'R$ 0,05')).toBeNull();
    expect(centsFromEdit('R$ 0,0', 'R$ 0,00')).toBeNull();
  });

  it('digitar zero vale zero, e apagar um dígito do meio do valor continua valendo', () => {
    expect(centsFromEdit('0', '')).toBe(0);
    expect(centsFromEdit('R$ 12,3', 'R$ 12,34')).toBe(123);
  });
});
