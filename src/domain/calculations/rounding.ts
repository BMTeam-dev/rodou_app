// Divisão inteira com arredondamento "meio para cima" (docs/06), sem passar
// por ponto flutuante: 12,5 vira 13. Num valor negativo o meio vai para
// longe do zero (-12,5 vira -13), para que um prejuízo arredonde igual ao
// lucro de mesmo tamanho.
//
// Os cálculos montam o numerador inteiro (ex: km × preço × 10) e dividem só
// aqui, uma vez. Assim o único arredondamento é o do resultado final.
//
// Nenhum erro de domain/ leva o número na mensagem: ela pode ir para o
// Crashlytics, e dinheiro não sai do aparelho (RG6, docs/11).
export function divideRounded(numerator: number, denominator: number): number {
  if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator)) {
    throw new RangeError('divideRounded exige inteiros');
  }
  if (denominator <= 0) {
    throw new RangeError('divideRounded exige divisor positivo');
  }
  const remainder = numerator % denominator;
  const quotient = (numerator - remainder) / denominator;
  return 2 * Math.abs(remainder) >= denominator ? quotient + Math.sign(numerator) : quotient;
}
