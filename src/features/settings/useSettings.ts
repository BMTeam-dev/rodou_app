import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import type { AppConfig } from '../../services/database/models';

type SettingsState = { status: 'loading' } | { status: 'ready'; config: AppConfig } | { status: 'failed' };

// A configuração atual para a lista de Ajustes, recarregada ao voltar de uma
// edição.
export function useSettings() {
  const [state, setState] = useState<SettingsState>({ status: 'loading' });
  const latestLoad = useRef(0);

  const load = useCallback(async () => {
    const loadId = ++latestLoad.current;
    try {
      const { config } = await getRepositories();
      const current = await config.get();
      if (!current) {
        throw new Error('Configuração ausente em Ajustes');
      }
      if (loadId === latestLoad.current) {
        setState({ status: 'ready', config: current });
      }
    } catch (loadError) {
      crashReportingService.recordError(loadError, 'settings_load');
      if (loadId === latestLoad.current) {
        setState({ status: 'failed' });
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return { state, reload: load };
}
