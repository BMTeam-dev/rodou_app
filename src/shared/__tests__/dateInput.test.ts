import { formatDateInput, maskDateDigits, parseDateInput } from '../dateInput';

describe('maskDateDigits', () => {
  it('põe as barras enquanto se digita', () => {
    expect(maskDateDigits('2')).toBe('2');
    expect(maskDateDigits('201')).toBe('20/1');
    expect(maskDateDigits('2012')).toBe('20/12');
    expect(maskDateDigits('20122')).toBe('20/12/2');
    expect(maskDateDigits('20122026')).toBe('20/12/2026');
  });

  it('ignora o que não é dígito e o que passa de 8 dígitos', () => {
    expect(maskDateDigits('20/12/2026')).toBe('20/12/2026');
    expect(maskDateDigits('201220261')).toBe('20/12/2026');
  });
});

describe('parseDateInput', () => {
  it('converte para AAAA-MM-DD', () => {
    expect(parseDateInput('20/12/2026')).toBe('2026-12-20');
    expect(parseDateInput('29/02/2028')).toBe('2028-02-29');
  });

  it('recusa data incompleta ou que não existe', () => {
    expect(parseDateInput('20/12/26')).toBeNull();
    expect(parseDateInput('20/12')).toBeNull();
    expect(parseDateInput('31/02/2026')).toBeNull();
    expect(parseDateInput('29/02/2026')).toBeNull();
    expect(parseDateInput('00/01/2026')).toBeNull();
  });
});

describe('formatDateInput', () => {
  it('converte de AAAA-MM-DD e volta igual pelo parseDateInput', () => {
    expect(formatDateInput('2026-03-05')).toBe('05/03/2026');
    expect(parseDateInput(formatDateInput('2028-02-29'))).toBe('2028-02-29');
  });
});
