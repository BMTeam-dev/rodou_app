import type { Cents } from '../../shared/money';
import { toLocalIsoDate, toLocalIsoDateTime } from '../../shared/localDateTime';
import { RecordError } from './errors';
import type { LocalDate, LocalDateTime, Platform, PlatformEarning, Shift, ShiftEntryType } from './models';
import type { DatabaseConnection, SqlExecutor, SqlRow } from './types';
import { assertEarnings } from './validation';

// O custo de combustível (F2.3) é calculado fora daqui, pela função pura de
// domain/calculations, e chega pronto: o repositório só grava. Já km rodados
// e duração de um turno ao vivo são derivados aqui (fim − início), para o
// banco nunca guardar valores que se contradizem.
type FuelCost = { fuelCostCents: Cents };
type FuelSnapshot = { fuelPriceSnapshotCents: Cents; consumptionSnapshotTenths: number };

export type StartShiftInput = {
  startedAt: Date;
  startKm: number;
  // Preço do dia (C23): vira o preço da configuração. Sem ele, nada muda.
  fuelPriceCents?: Cents;
};

export type CloseShiftInput = FuelSnapshot &
  FuelCost & {
    endedAt: Date;
    endKm: number;
    earnings: PlatformEarning[];
  };

export type QuickShiftInput = FuelSnapshot &
  FuelCost & {
    date: LocalDate;
    durationMinutes: number;
    kmDriven: number;
    earnings: PlatformEarning[];
  };

// Edição (RG5). O snapshot de preço e consumo não muda: ao editar o km, o
// custo é recalculado com o snapshot do próprio turno (F2.3).
//
// Um horário em texto é gravado como veio, com o fuso em que foi registrado:
// convertê-lo para o fuso do aparelho poderia mudar o dia do turno (RG3).
export type UpdateOpenShiftInput = { startedAt: Date | LocalDateTime; startKm: number };
export type UpdateClosedLiveShiftInput = FuelCost & {
  startedAt: Date | LocalDateTime;
  endedAt: Date | LocalDateTime;
  startKm: number;
  endKm: number;
  earnings: PlatformEarning[];
};
export type UpdateQuickShiftInput = Omit<QuickShiftInput, keyof FuelSnapshot>;

function toShift(row: SqlRow, earnings: PlatformEarning[]): Shift {
  return {
    id: row.id as string,
    date: row.data as string,
    entryType: row.tipo_registro as ShiftEntryType,
    startedAt: row.inicio as string | null,
    endedAt: row.fim as string | null,
    durationMinutes: row.duracao_minutos as number | null,
    startKm: row.km_inicial as number | null,
    endKm: row.km_final as number | null,
    kmDriven: row.km_rodados as number | null,
    fuelPriceSnapshotCents: row.preco_combustivel_snapshot_centavos as number | null,
    consumptionSnapshotTenths: row.consumo_snapshot_decimos as number | null,
    fuelCostCents: row.custo_combustivel_centavos as number | null,
    earnings,
    createdAt: row.criado_em as string,
    updatedAt: row.atualizado_em as string,
  };
}

const toText = (time: Date | LocalDateTime): LocalDateTime =>
  typeof time === 'string' ? time : toLocalIsoDateTime(time);

const isOpen = (row: SqlRow) => row.tipo_registro === 'ao_vivo' && row.fim === null;

// Minutos inteiros entre início e fim; os segundos que sobram são descartados.
const minutesBetween = (start: LocalDateTime, end: Date) =>
  Math.floor((end.getTime() - new Date(start).getTime()) / 60000);

function assertLiveTimes(startedAt: LocalDateTime, endedAt: Date) {
  if (endedAt.getTime() < new Date(startedAt).getTime()) {
    throw new RecordError('END_BEFORE_START');
  }
}

function assertKm(startKm: number, endKm: number) {
  if (endKm < startKm) {
    throw new RecordError('END_KM_BELOW_START');
  }
}

function assertDuration(minutes: number) {
  if (minutes <= 0) {
    throw new RecordError('INVALID_DURATION');
  }
}

// O índice único `turno_um_em_andamento` é a última barreira: se duas
// chamadas passarem juntas pela checagem, o banco recusa a segunda.
function isOpenShiftConflict(error: unknown) {
  return String(error).includes('UNIQUE constraint failed: turno.tipo_registro');
}

async function replaceEarnings(tx: SqlExecutor, shiftId: string, earnings: PlatformEarning[]) {
  await tx.execute('DELETE FROM ganho_plataforma WHERE turno_id = ?', [shiftId]);
  for (const earning of earnings) {
    await tx.execute('INSERT INTO ganho_plataforma (turno_id, plataforma, valor_centavos) VALUES (?, ?, ?)', [
      shiftId,
      earning.platform,
      earning.amountCents,
    ]);
  }
}

async function loadEarnings(executor: SqlExecutor, shiftIds: string[]) {
  const byShift = new Map<string, PlatformEarning[]>(shiftIds.map(id => [id, []]));
  if (shiftIds.length === 0) {
    return byShift;
  }
  const rows = await executor.execute(
    `SELECT turno_id, plataforma, valor_centavos FROM ganho_plataforma
     WHERE turno_id IN (${shiftIds.map(() => '?').join(', ')}) ORDER BY rowid`,
    shiftIds,
  );
  for (const row of rows) {
    byShift.get(row.turno_id as string)?.push({
      platform: row.plataforma as Platform,
      amountCents: row.valor_centavos as number,
    });
  }
  return byShift;
}

export function createShiftRepository(db: DatabaseConnection, now: () => Date = () => new Date()) {
  const timestamp = () => toLocalIsoDateTime(now());

  const withEarnings = async (executor: SqlExecutor, rows: SqlRow[]) => {
    const earnings = await loadEarnings(
      executor,
      rows.map(r => r.id as string),
    );
    return rows.map(row => toShift(row, earnings.get(row.id as string) ?? []));
  };

  const findRow = async (executor: SqlExecutor, id: string) => {
    const [row] = await executor.execute('SELECT * FROM turno WHERE id = ?', [id]);
    if (!row) {
      throw new RecordError('NOT_FOUND');
    }
    return row;
  };

  const getById = async (id: string, executor: SqlExecutor = db): Promise<Shift> => {
    const [shift] = await withEarnings(executor, [await findRow(executor, id)]);
    return shift;
  };

  return {
    getById: (id: string) => getById(id),

    async getOpen(): Promise<Shift | null> {
      const rows = await db.execute("SELECT * FROM turno WHERE tipo_registro = 'ao_vivo' AND fim IS NULL");
      const [shift] = await withEarnings(db, rows);
      return shift ?? null;
    },

    // Pré-preenche o km inicial do próximo turno (F2.1): o km final do turno
    // ao vivo encerrado mais recente.
    async getLastEndKm(): Promise<number | null> {
      const [row] = await db.execute(
        "SELECT km_final FROM turno WHERE tipo_registro = 'ao_vivo' AND km_final IS NOT NULL ORDER BY fim DESC LIMIT 1",
      );
      return (row?.km_final as number | undefined) ?? null;
    },

    // Turnos com `data` entre `from` e `to`, inclusive.
    async listByDateRange(from: LocalDate, to: LocalDate): Promise<Shift[]> {
      const rows = await db.execute(
        'SELECT * FROM turno WHERE data BETWEEN ? AND ? ORDER BY data, COALESCE(inicio, criado_em), criado_em',
        [from, to],
      );
      return withEarnings(db, rows);
    },

    // Turno e preço do dia são gravados juntos, para não sobrar um sem o
    // outro se algo falhar no meio.
    async start({ startedAt, startKm, fuelPriceCents }: StartShiftInput): Promise<Shift> {
      const createdAt = timestamp();
      try {
        return await db.transaction(async tx => {
          const [open] = await tx.execute("SELECT id FROM turno WHERE tipo_registro = 'ao_vivo' AND fim IS NULL");
          if (open) {
            throw new RecordError('SHIFT_ALREADY_OPEN');
          }
          const [row] = await tx.execute(
            `INSERT INTO turno (data, tipo_registro, inicio, km_inicial, criado_em, atualizado_em)
             VALUES (?, 'ao_vivo', ?, ?, ?, ?) RETURNING id`,
            // O dia do turno é a data local do início, mesmo que ele cruze a
            // meia-noite (RG3).
            [toLocalIsoDate(startedAt), toLocalIsoDateTime(startedAt), startKm, createdAt, createdAt],
          );
          if (fuelPriceCents !== undefined) {
            const updated = await tx.execute(
              'UPDATE configuracao SET preco_combustivel_centavos = ?, atualizado_em = ? WHERE id = 1 RETURNING id',
              [fuelPriceCents, createdAt],
            );
            if (updated.length === 0) {
              throw new RecordError('NOT_FOUND');
            }
          }
          return getById(row.id as string, tx);
        });
      } catch (error) {
        throw isOpenShiftConflict(error) ? new RecordError('SHIFT_ALREADY_OPEN') : error;
      }
    },

    async close(id: string, input: CloseShiftInput): Promise<Shift> {
      assertEarnings(input.earnings);
      return db.transaction(async tx => {
        const row = await findRow(tx, id);
        if (row.tipo_registro !== 'ao_vivo') {
          throw new RecordError('SHIFT_WRONG_TYPE');
        }
        if (!isOpen(row)) {
          throw new RecordError('SHIFT_NOT_OPEN');
        }
        const startKm = row.km_inicial as number;
        assertLiveTimes(row.inicio as string, input.endedAt);
        assertKm(startKm, input.endKm);

        await tx.execute(
          `UPDATE turno SET fim = ?, km_final = ?, duracao_minutos = ?, km_rodados = ?,
             preco_combustivel_snapshot_centavos = ?, consumo_snapshot_decimos = ?,
             custo_combustivel_centavos = ?, atualizado_em = ?
           WHERE id = ?`,
          [
            toLocalIsoDateTime(input.endedAt),
            input.endKm,
            minutesBetween(row.inicio as string, input.endedAt),
            input.endKm - startKm,
            input.fuelPriceSnapshotCents,
            input.consumptionSnapshotTenths,
            input.fuelCostCents,
            timestamp(),
            id,
          ],
        );
        await replaceEarnings(tx, id, input.earnings);
        return getById(id, tx);
      });
    },

    // Registro rápido (F2.2): turno que já chega encerrado.
    async createQuick(input: QuickShiftInput): Promise<Shift> {
      assertDuration(input.durationMinutes);
      assertEarnings(input.earnings);
      const createdAt = timestamp();
      return db.transaction(async tx => {
        const [row] = await tx.execute(
          `INSERT INTO turno (
             data, tipo_registro, duracao_minutos, km_rodados, preco_combustivel_snapshot_centavos,
             consumo_snapshot_decimos, custo_combustivel_centavos, criado_em, atualizado_em
           ) VALUES (?, 'rapido', ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
          [
            input.date,
            input.durationMinutes,
            input.kmDriven,
            input.fuelPriceSnapshotCents,
            input.consumptionSnapshotTenths,
            input.fuelCostCents,
            createdAt,
            createdAt,
          ],
        );
        await replaceEarnings(tx, row.id as string, input.earnings);
        return getById(row.id as string, tx);
      });
    },

    // Corrige início e km inicial de um turno ainda em andamento.
    async updateOpen(id: string, input: UpdateOpenShiftInput): Promise<Shift> {
      const startedAt = toText(input.startedAt);
      return db.transaction(async tx => {
        const row = await findRow(tx, id);
        if (!isOpen(row)) {
          throw new RecordError('SHIFT_NOT_OPEN');
        }
        await tx.execute('UPDATE turno SET data = ?, inicio = ?, km_inicial = ?, atualizado_em = ? WHERE id = ?', [
          startedAt.slice(0, 10),
          startedAt,
          input.startKm,
          timestamp(),
          id,
        ]);
        return getById(id, tx);
      });
    },

    async updateClosedLive(id: string, input: UpdateClosedLiveShiftInput): Promise<Shift> {
      const startedAt = toText(input.startedAt);
      const endedAt = toText(input.endedAt);
      assertLiveTimes(startedAt, new Date(endedAt));
      assertKm(input.startKm, input.endKm);
      assertEarnings(input.earnings);
      return db.transaction(async tx => {
        const row = await findRow(tx, id);
        if (row.tipo_registro !== 'ao_vivo') {
          throw new RecordError('SHIFT_WRONG_TYPE');
        }
        if (isOpen(row)) {
          // Turno em andamento se edita com updateOpen e se encerra com close.
          throw new RecordError('SHIFT_STILL_OPEN');
        }
        await tx.execute(
          `UPDATE turno SET data = ?, inicio = ?, fim = ?, km_inicial = ?, km_final = ?, duracao_minutos = ?,
             km_rodados = ?, custo_combustivel_centavos = ?, atualizado_em = ?
           WHERE id = ?`,
          [
            startedAt.slice(0, 10),
            startedAt,
            endedAt,
            input.startKm,
            input.endKm,
            minutesBetween(startedAt, new Date(endedAt)),
            input.endKm - input.startKm,
            input.fuelCostCents,
            timestamp(),
            id,
          ],
        );
        await replaceEarnings(tx, id, input.earnings);
        return getById(id, tx);
      });
    },

    async updateQuick(id: string, input: UpdateQuickShiftInput): Promise<Shift> {
      assertDuration(input.durationMinutes);
      assertEarnings(input.earnings);
      return db.transaction(async tx => {
        const row = await findRow(tx, id);
        if (row.tipo_registro !== 'rapido') {
          throw new RecordError('SHIFT_WRONG_TYPE');
        }
        await tx.execute(
          `UPDATE turno SET data = ?, duracao_minutos = ?, km_rodados = ?, custo_combustivel_centavos = ?,
             atualizado_em = ?
           WHERE id = ?`,
          [input.date, input.durationMinutes, input.kmDriven, input.fuelCostCents, timestamp(), id],
        );
        await replaceEarnings(tx, id, input.earnings);
        return getById(id, tx);
      });
    },

    // Os ganhos saem junto (ON DELETE CASCADE). A confirmação (RG5) é da tela.
    async remove(id: string): Promise<void> {
      const rows = await db.execute('DELETE FROM turno WHERE id = ? RETURNING id', [id]);
      if (rows.length === 0) {
        throw new RecordError('NOT_FOUND');
      }
    },
  };
}

export type ShiftRepository = ReturnType<typeof createShiftRepository>;
