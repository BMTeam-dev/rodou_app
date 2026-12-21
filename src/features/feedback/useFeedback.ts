import { useState } from 'react';
import { Linking, Platform } from 'react-native';
import { FEEDBACK_EMAIL } from '../../configs/feedback';
import { analyticsService } from '../../services/analytics/analytics.service';
import { APP_VERSION } from '../../shared/appVersion';
import { feedbackMailto } from './feedbackRules';

// "Sugerir melhoria" (F7, C16): registra `feedback_aberto` (docs/07) e abre
// o app de e-mail. Sem app de e-mail, mostra o endereço para a pessoa
// escrever por conta própria.
export function useFeedback() {
  const [noMailApp, setNoMailApp] = useState(false);

  const open = async () => {
    analyticsService.logFeedbackOpened();
    const release = Platform.OS === 'android' ? String(Platform.constants.Release) : null;
    try {
      // Sem canOpenURL: no Android 11+ ele responde "não" para mailto sem um
      // <queries> no manifesto, mesmo com o Gmail instalado. O openURL falha
      // sozinho quando não há app para abrir.
      await Linking.openURL(feedbackMailto(FEEDBACK_EMAIL, APP_VERSION, release));
    } catch {
      setNoMailApp(true);
    }
  };

  return { open, noMailApp, hideNoMailApp: () => setNoMailApp(false), email: FEEDBACK_EMAIL };
}
