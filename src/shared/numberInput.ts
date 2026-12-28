import type { Cents } from './money';

// Conversões dos campos numéricos (CampoDinheiro e CampoNumero, docs/05).
// Ficam fora dos componentes para terem teste e nunca passarem por ponto
// flutuante: tudo vira inteiro (centavos ou inteiro escalado, como no banco).

// R$ 9.999.999,99: mais que isso é erro de digitação, e o limite mantém o
// valor longe do maior inteiro exato do JavaScript.
export const MAX_MONEY_DIGITS = 9;

// Máscara "de calculadora": os dígitos entram pela direita (1, 2, 3, 4 =
// R$ 12,34). O valor é sempre válido enquanto se digita e não há vírgula
// para errar. Dígitos além do limite são ignorados. `null` = campo vazio.
export function centsFromDigits(text: string): Cents | null {
  const digits = text.replace(/\D/g, '').slice(0, MAX_MONEY_DIGITS);
  return digits === '' ? null : Number(digits);
}

// Edição do campo: ao apagar até só sobrarem zeros, o campo fica vazio. Sem
// isto o "R$ 0,00" nunca sairia, e um campo opcional (a meta) não poderia
// voltar a ficar em branco. Digitar "0" continua valendo zero.
export function centsFromEdit(typed: string, previousText: string): Cents | null {
  const cents = centsFromDigits(typed);
  return cents === 0 && typed.length < previousText.length ? null : cents;
}

// Valor de um campo numérico OPCIONAL. 'invalid' = há algo escrito que não é
// um número aceito: tratar como vazio gravaria "8,5" horas como zero.
export type NumberInput = number | null | 'invalid';

const MAX_INTEGER_DIGITS = 7;

// Lê km, litros ou consumo digitados ("10,5", "10.5", "31,80", "45210") como
// inteiro escalado por 10^decimals: com decimals = 1, "10,5" = 105. Aceita
// vírgula ou ponto (o teclado decimal do Android muda conforme o idioma) e
// a vírgula ainda sem casas ("10,"), que aparece no meio da digitação.
// `null` = vazio ou inválido (mais casas que o permitido, letras etc.).
export function parseScaled(text: string, decimals: number): number | null {
  const trimmed = text.trim();
  const pattern =
    decimals === 0
      ? new RegExp(`^(\\d{1,${MAX_INTEGER_DIGITS}})$`)
      : new RegExp(`^(\\d{1,${MAX_INTEGER_DIGITS}})(?:[.,](\\d{0,${decimals}}))?$`);
  const match = pattern.exec(trimmed);
  if (!match) {
    return null;
  }
  const fraction = (match[2] ?? '').padEnd(decimals, '0');
  return Number(match[1] + fraction);
}

// O inverso, para mostrar um valor já salvo no campo: 105 com 1 casa = "10,5".
export function formatScaled(value: number, decimals: number): string {
  if (decimals === 0) {
    return String(value);
  }
  const factor = 10 ** decimals;
  const integer = Math.floor(value / factor);
  const fraction = String(value % factor).padStart(decimals, '0');
  return `${integer},${fraction}`;
}
