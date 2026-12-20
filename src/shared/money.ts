// Dinheiro é sempre centavos inteiros (RG1, docs/03): `number` com casas
// decimais acumula erro de ponto flutuante (0,1 + 0,2 ≠ 0,3), e um lucro
// errado por centavos destrói a confiança no app. Converta para texto só na
// hora de mostrar.
export type Cents = number;

// Montado na mão em vez de Intl.NumberFormat: o resultado do Intl muda entre
// o Hermes do aparelho e o Node dos testes (ex: espaço comum x espaço sem
// quebra depois de "R$"), e os testes deixariam de garantir o que aparece
// na tela.
export function formatCents(cents: Cents): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  const reais = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const centavos = (abs % 100).toString().padStart(2, '0');
  return `${sign}R$ ${reais},${centavos}`;
}

// Converte o que a pessoa digitou ("1.234,56", "12,5", "R$ 30") em
// centavos. `null` = não é um valor válido.
export function parseToCents(text: string): Cents | null {
  const cleaned = text.replace(/R\$|\s/g, '').replace(/\./g, '');
  if (!/^\d+(,\d{1,2})?$/.test(cleaned)) {
    return null;
  }
  const [reais, centavos = '0'] = cleaned.split(',');
  return Number(reais) * 100 + Number(centavos.padEnd(2, '0'));
}

// Cor do CardLucro (docs/05): verde se positivo, vermelho se negativo. Zero
// não é lucro nem prejuízo e fica neutro.
export type MoneyTone = 'profit' | 'loss' | 'neutral';

export function moneyTone(cents: Cents): MoneyTone {
  if (cents > 0) {
    return 'profit';
  }
  return cents < 0 ? 'loss' : 'neutral';
}
