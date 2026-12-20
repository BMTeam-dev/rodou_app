import { divideRounded } from '../rounding';

describe('divideRounded', () => {
  it('divisão exata', () => {
    expect(divideRounded(12000, 100)).toBe(120);
    expect(divideRounded(0, 7)).toBe(0);
  });

  it('arredonda para o inteiro mais próximo', () => {
    expect(divideRounded(10, 3)).toBe(3); // 3,33
    expect(divideRounded(20, 3)).toBe(7); // 6,67
  });

  it('meio para cima', () => {
    expect(divideRounded(25, 2)).toBe(13);
    expect(divideRounded(5, 10)).toBe(1);
    expect(divideRounded(4, 10)).toBe(0);
  });

  it('negativo: meio para longe do zero, como o positivo', () => {
    expect(divideRounded(-25, 2)).toBe(-13);
    expect(divideRounded(-10, 3)).toBe(-3);
    expect(divideRounded(-20, 3)).toBe(-7);
    expect(Object.is(divideRounded(-4, 10), 0)).toBe(true); // sem -0
  });

  it('recusa decimal, divisor zero ou negativo e estouro de precisão', () => {
    expect(() => divideRounded(1.5, 2)).toThrow(RangeError);
    expect(() => divideRounded(10, 0)).toThrow(RangeError);
    expect(() => divideRounded(10, -2)).toThrow(RangeError);
    expect(() => divideRounded(Number.MAX_SAFE_INTEGER + 1, 3)).toThrow(RangeError);
  });
});
