import type { FuelType, Platform, VehicleType } from '../../services/database/models';

// Rótulos das opções de F1. Ajustes (T11) edita os mesmos campos e usa estes
// também.

export const VEHICLE_OPTIONS: ReadonlyArray<{ value: VehicleType; label: string; icon: string }> = [
  { value: 'carro', label: 'Carro', icon: 'car' },
  { value: 'moto', label: 'Moto', icon: 'motorbike' },
];

export const FUEL_OPTIONS: ReadonlyArray<{ value: FuelType; label: string }> = [
  { value: 'gasolina', label: 'Gasolina' },
  { value: 'etanol', label: 'Etanol' },
  { value: 'flex', label: 'Flex (gasolina e etanol)' },
  { value: 'gnv', label: 'GNV' },
];

export const PLATFORM_LABELS: Record<Platform, string> = {
  uber: 'Uber',
  '99': '99',
  indrive: 'inDrive',
  ifood: 'iFood',
  rappi: 'Rappi',
  loggi: 'Loggi',
  outros: 'Outras',
};
