import {
  dailyFixedCostCents,
  DEFAULT_PLANNED_DAYS_PER_MONTH,
} from '../../domain/calculations/daySummary';
import { shiftFuelCostCents } from '../../domain/calculations/fuelCost';
import type { AppConfig } from '../../services/database/models';
import { formatCents } from '../../shared/money';
import { formatScaled } from '../../shared/numberInput';
import { fuelUnit } from '../onboarding/onboardingRules';

// Textos da tela "Como calculamos" (T12). Cada seção explica uma conta de
// docs/03 com as palavras do motorista; a decisão de produto que a sustenta
// fica no comentário, para o texto não se afastar da regra.

export type CalcSection = {
  key: string;
  title: string;
  paragraphs: string[];
  formula?: string;
  example?: string;
  personal?: string; // "Com os seus números", da configuração
};

// "10,5" ou "10" (sem o ",0"), em km/l ou km/m³ (GNV).
export function formatConsumption(tenths: number, unit: 'l' | 'm³'): string {
  const value = tenths % 10 === 0 ? String(tenths / 10) : formatScaled(tenths, 1);
  return `${value} km/${unit}`;
}

type PersonalFigures = Pick<
  AppConfig,
  'fuelType' | 'fuelPriceCents' | 'averageConsumptionTenths' | 'fixedMonthlyCostCents' | 'plannedDaysPerMonth'
>;

// F2.3 com 1 km: o custo de combustível de cada km rodado, com a mesma conta
// (e o mesmo arredondamento) do turno.
export function personalFuelLine(config: PersonalFigures): string {
  const unit = fuelUnit(config.fuelType);
  const perKm = shiftFuelCostCents(1, config.fuelPriceCents, config.averageConsumptionTenths);
  return (
    `${formatCents(config.fuelPriceCents)} por ${unit === 'l' ? 'litro' : 'm³'} ÷ ` +
    `${formatConsumption(config.averageConsumptionTenths, unit)} = cerca de ${formatCents(perKm)} por km rodado.`
  );
}

// C7: custo fixo do mês ÷ dias planejados (ou o padrão, se não informou).
export function personalFixedCostLine(config: PersonalFigures): string {
  if (config.fixedMonthlyCostCents === 0) {
    return 'Você não informou custo fixo, então nada é descontado. Dá para mudar em Ajustes.';
  }
  const days = config.plannedDaysPerMonth ?? DEFAULT_PLANNED_DAYS_PER_MONTH;
  const daysNote =
    config.plannedDaysPerMonth === null ? ` (você não informou os dias, então contamos ${days})` : '';
  return (
    `${formatCents(config.fixedMonthlyCostCents)} por mês ÷ ${days} dias${daysNote} = ` +
    `${formatCents(dailyFixedCostCents(config))} em cada dia trabalhado.`
  );
}

// O exemplo é o caso "Dia básico" de docs/09, o mesmo dos testes.
export function calcSections(config: PersonalFigures | null): CalcSection[] {
  return [
    {
      key: 'profit',
      title: 'Lucro do dia',
      paragraphs: ['É o que sobra no seu bolso depois de pagar tudo o que o dia custou.'],
      formula: 'Lucro = faturamento − combustível − despesas − custo fixo do dia',
      example:
        'Exemplo: você fez R$ 300,00 nos apps e rodou 200 km. O combustível custou R$ 120,00. Sem despesas nem custo fixo, o lucro é R$ 180,00.',
    },
    {
      key: 'revenue',
      title: 'Faturamento',
      paragraphs: ['A soma do que você informou em cada app, em todos os turnos do dia.'],
    },
    {
      // F2.3: snapshot de preço e consumo no turno.
      key: 'fuel',
      title: 'Combustível',
      paragraphs: [
        'Contamos o combustível pelos km que você rodou em cada turno, com o preço e o consumo que estavam configurados quando o turno foi encerrado.',
        'Se o preço mudar depois, os turnos que já foram salvos continuam com a conta da época.',
      ],
      formula: 'Combustível = km rodados × preço ÷ consumo',
      example: 'Exemplo: 200 km × R$ 6,00 por litro ÷ 10 km/l = R$ 120,00.',
      personal: config ? personalFuelLine(config) : undefined,
    },
    {
      // C10 e C12.
      key: 'refuel',
      title: 'Abastecimento não entra no lucro',
      paragraphs: [
        'O combustível já é cobrado pelos km de cada turno. Se o valor do abastecimento também entrasse, você pagaria o mesmo combustível duas vezes, e o dia de abastecer pareceria dia de prejuízo.',
        'O abastecimento serve para atualizar o preço do combustível, se não houver um preço mais recente. Corrigir ou excluir um abastecimento não muda o preço.',
      ],
    },
    {
      // C7 e C22.
      key: 'fixedCost',
      title: 'Custo fixo do dia',
      paragraphs: [
        'Aluguel do carro, parcela e seguro são divididos pelos dias que você trabalha no mês.',
        'Ele só é descontado nos dias em que você trabalhou, quando você encerra o primeiro turno do dia. Num dia de folga, não sai nada.',
        // C14.
        'Se você mudar o custo fixo em Ajustes, o valor novo vale também para os dias que já passaram, e o histórico é recalculado.',
      ],
      formula: 'Custo fixo do dia = custo fixo do mês ÷ dias de trabalho',
      personal: config ? personalFixedCostLine(config) : undefined,
    },
    {
      key: 'expenses',
      title: 'Despesas',
      paragraphs: ['Alimentação, lavagem, pedágio e as outras despesas entram no dia da data delas.'],
    },
    {
      // RG4.
      key: 'perHour',
      title: 'Ganho por hora e custo por km',
      paragraphs: [
        'O ganho por hora divide o lucro pelas horas trabalhadas. O custo por km divide todos os custos (combustível, despesas e custo fixo) pelos km rodados.',
        'Quando ainda não há horas ou km para dividir, aparece um traço (—) no lugar do número.',
      ],
      formula: 'Ganho por hora = lucro ÷ horas\nCusto por km = custos ÷ km rodados',
      example: 'Exemplo: R$ 180,00 de lucro em 8 horas = R$ 22,50 por hora.',
    },
    {
      // RG3.
      key: 'day',
      title: 'De que dia é o turno',
      paragraphs: [
        'Todo turno conta no dia em que começou. Um turno que vai das 22h às 2h entra no lucro do dia em que você saiu.',
      ],
    },
    {
      // F6.
      key: 'period',
      title: 'Semana e mês',
      paragraphs: [
        'O lucro da semana e do mês é a soma do lucro de cada dia. A semana vai de segunda a domingo.',
      ],
    },
  ];
}
