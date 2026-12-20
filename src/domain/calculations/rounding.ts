// Divisão inteira com arredondamento "meio para cima" (docs/06), sem passar
// por ponto flutuante: 12,5 vira 13. Num valor negativo o meio vai para
// longe do zero (-12,5 vira -13), para que um prejuízo arredonde igual ao
// lucro de mesmo tamanho.
//
// Os cálculos montam o numerador inteiro (ex: km × preço × 10) e dividem só
// aqui, uma vez. Assim o único arredondamento é o do resultado final.
export function divideRounded(numerator: number, denominator: number): number {
  if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator)) {
    throw new RangeError(`divideRounded exige inteiros: ${numerator} / ${denominator}`);
  }
  if (denominator <= 0) {
    throw new RangeError(`divideRounded exige divisor positivo: ${denominator}`);
  }
  const remainder = numerator % denominator;
  const quotient = (numerator - remainder) / denominator;
  return 2 * Math.abs(remainder) >= denominator ? quotient + Math.sign(numerator) : quotient;
}
