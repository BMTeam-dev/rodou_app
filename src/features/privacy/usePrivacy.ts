import { useState } from 'react';
import { Linking } from 'react-native';
import { PRIVACY_POLICY_URL } from '../../configs/privacy';
import { persistedSliceActions } from '../../redux/persistedSlice';
import { useAppDispatch, useAppSelector } from '../../redux/store';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';

// Privacidade em Ajustes (F8, C19): o link da política e a opção de desligar
// as estatísticas de uso. Os relatórios de erro não mudam com ela.
export function usePrivacy() {
  const dispatch = useAppDispatch();
  const analyticsEnabled = useAppSelector(state => state.persisted.analyticsEnabled);
  const [message, setMessage] = useState<string | null>(null);

  return {
    analyticsEnabled,
    message,
    hideMessage: () => setMessage(null),

    toggleAnalytics: async () => {
      const enabled = !analyticsEnabled;
      try {
        // O Firebase primeiro: a chave só pode aparecer desligada se a
        // coleta parou mesmo. Ele guarda a escolha entre aberturas; o redux
        // guarda só o que a tela mostra, porque o Firebase não deixa ler.
        await analyticsService.setEnabled(enabled);
        dispatch(persistedSliceActions.setAnalyticsEnabled(enabled));
      } catch (error) {
        crashReportingService.recordError(error, 'analytics_toggle');
        setMessage('Não foi possível mudar. Tente de novo.');
      }
    },

    openPolicy: async () => {
      try {
        await Linking.openURL(PRIVACY_POLICY_URL);
      } catch {
        setMessage(`Não achamos um navegador. O endereço é ${PRIVACY_POLICY_URL}`);
      }
    },
  };
}
