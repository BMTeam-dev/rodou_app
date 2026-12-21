import type { BackupFile } from '../../services/database/backupFormat';

// Regras da importação de backup (F8), sem tela nem arquivo.

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

// O que a pessoa confirma antes de substituir os dados (docs/09: só depois
// de confirmar): de quando é o backup e quanto ele tem.
export function backupSummary(file: BackupFile): string {
  const [year, month, day] = file.exportado_em.slice(0, 10).split('-');
  const counts = [
    plural(file.turnos.length, 'turno', 'turnos'),
    plural(file.abastecimentos.length, 'abastecimento', 'abastecimentos'),
    plural(file.despesas.length, 'despesa', 'despesas'),
  ];
  return `Backup de ${day}/${month}/${year}: ${counts[0]}, ${counts[1]} e ${counts[2]}.`;
}

// Um backup sem configuração deixaria o app sem consumo nem preço para
// calcular nada. Ele só sai de um aparelho antes do onboarding, onde não há
// o que exportar; aqui, é recusado.
export function canRestore(file: BackupFile): boolean {
  return file.configuracao !== null;
}
