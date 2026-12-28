import { toLocalIsoDateTime } from '../../shared/localDateTime';
import { RecordError } from './errors';
import type { LocalDate, Refuel, RefuelInput } from './models';
import type { DatabaseConnection, SqlExecutor, SqlRow } from './types';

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

// O preço do combustível (F3: valor ÷ quantidade) é um cálculo de
// domain/calculations: chega pronto em `createUpdatingFuelPrice`.
export function createRefuelRepository(db: DatabaseConnection, now: () => Date = () => new Date()) {
  const getById = async (id: string): Promise<Refuel> => {
    const [row] = await db.execute('SELECT * FROM abastecimento WHERE id = ?', [id]);
    if (!row) {
      throw new RecordError('NOT_FOUND');
    }
    return toRefuel(row);
  };

  const insert = async (executor: SqlExecutor, input: RefuelInput): Promise<Refuel> => {
    const [row] = await executor.execute(
      `INSERT INTO abastecimento (data, valor_centavos, quantidade_centesimos, km_odometro, criado_em)
       VALUES (?, ?, ?, ?, ?) RETURNING *`,
      [input.date, input.amountCents, input.quantityHundredths, input.odometerKm, toLocalIsoDateTime(now())],
    );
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

    create: (input: RefuelInput): Promise<Refuel> => insert(db, input),

    // F3: grava o abastecimento e o preço novo na configuração juntos, para
    // não sobrar um sem o outro se algo falhar no meio.
    //
    // C24: o preço só muda se não houver um mais recente, informado em outro
    // abastecimento ou ao iniciar um turno (C23) num dia posterior.
    createUpdatingFuelPrice(
      input: RefuelInput,
      fuelPriceCents: number,
    ): Promise<{ refuel: Refuel; priceUpdated: boolean }> {
      return db.transaction(async tx => {
        const refuel = await insert(tx, input);
        const newer = await tx.execute(
          `SELECT 1 FROM abastecimento WHERE data > ?
           UNION ALL SELECT 1 FROM turno WHERE tipo_registro = 'ao_vivo' AND data > ? LIMIT 1`,
          [input.date, input.date],
        );
        if (newer.length > 0) {
          return { refuel, priceUpdated: false };
        }
        const updated = await tx.execute(
          'UPDATE configuracao SET preco_combustivel_centavos = ?, atualizado_em = ? WHERE id = 1 RETURNING id',
          [fuelPriceCents, toLocalIsoDateTime(now())],
        );
        if (updated.length === 0) {
          throw new RecordError('NOT_FOUND');
        }
        return { refuel, priceUpdated: true };
      });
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
