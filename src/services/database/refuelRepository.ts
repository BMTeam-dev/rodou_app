import { toLocalIsoDateTime } from '../../shared/localDateTime';
import { RecordError } from './errors';
import type { LocalDate, Refuel, RefuelInput } from './models';
import type { DatabaseConnection, SqlRow } from './types';

function toRefuel(row: SqlRow): Refuel {
  return {
    id: row.id as string,
    date: row.data as string,
    amountCents: row.valor_centavos as number,
    quantityHundredths: row.quantidade_centesimos as number,
    odometerKm: row.km_odometro as number | null,
    createdAt: row.criado_em as string,
  };
}

// Só grava o abastecimento. Atualizar o preço do combustível na configuração
// (F3: valor ÷ quantidade) é um cálculo e fica com quem orquestra o fluxo
// de salvar, usando domain/calculations e o configRepository.
export function createRefuelRepository(db: DatabaseConnection, now: () => Date = () => new Date()) {
  const getById = async (id: string): Promise<Refuel> => {
    const [row] = await db.execute('SELECT * FROM abastecimento WHERE id = ?', [id]);
    if (!row) {
      throw new RecordError('NOT_FOUND');
    }
    return toRefuel(row);
  };

  return {
    getById,

    async listByDateRange(from: LocalDate, to: LocalDate): Promise<Refuel[]> {
      const rows = await db.execute(
        'SELECT * FROM abastecimento WHERE data BETWEEN ? AND ? ORDER BY data, criado_em',
        [from, to],
      );
      return rows.map(toRefuel);
    },

    async create(input: RefuelInput): Promise<Refuel> {
      const [row] = await db.execute(
        `INSERT INTO abastecimento (data, valor_centavos, quantidade_centesimos, km_odometro, criado_em)
         VALUES (?, ?, ?, ?, ?) RETURNING *`,
        [input.date, input.amountCents, input.quantityHundredths, input.odometerKm, toLocalIsoDateTime(now())],
      );
      return toRefuel(row);
    },

    async update(id: string, input: RefuelInput): Promise<Refuel> {
      const [row] = await db.execute(
        `UPDATE abastecimento SET data = ?, valor_centavos = ?, quantidade_centesimos = ?, km_odometro = ?
         WHERE id = ? RETURNING *`,
        [input.date, input.amountCents, input.quantityHundredths, input.odometerKm, id],
      );
      if (!row) {
        throw new RecordError('NOT_FOUND');
      }
      return toRefuel(row);
    },

    async remove(id: string): Promise<void> {
      const rows = await db.execute('DELETE FROM abastecimento WHERE id = ? RETURNING id', [id]);
      if (rows.length === 0) {
        throw new RecordError('NOT_FOUND');
      }
    },
  };
}

export type RefuelRepository = ReturnType<typeof createRefuelRepository>;
