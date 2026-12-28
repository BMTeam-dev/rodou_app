import { useState } from 'react';
import { analyticsService, type ProFeature } from '../../services/analytics/analytics.service';
import { persistedSliceActions } from '../../redux/persistedSlice';
import { useAppDispatch, useAppSelector } from '../../redux/store';
import { shouldRegisterWant } from './proFeatures';

// "Quero!" do card "Em breve" (F7): registra o evento uma vez por recurso,
// guarda o pedido e mostra o agradecimento. Com as estatísticas desligadas
// (C19) o Firebase descartaria o evento: o app avisa e não marca o pedido, para
// a pessoa poder pedir de novo depois de ligar (C27).
export function useComingSoon() {
  const dispatch = useAppDispatch();
  const wanted = useAppSelector(state => state.persisted.proFeaturesWanted);
  const analyticsEnabled = useAppSelector(state => state.persisted.analyticsEnabled);
  const [message, setMessage] = useState<string | null>(null);

  const want = (feature: ProFeature) => {
    if (!shouldRegisterWant(wanted, feature)) {
      return;
    }
    if (!analyticsEnabled) {
      setMessage('Seu pedido não foi enviado. Ligue "Estatísticas de uso", em Privacidade, e toque de novo.');
      return;
    }
    analyticsService.logProFeatureWanted(feature);
    dispatch(persistedSliceActions.markProFeatureWanted(feature));
    setMessage('Valeu! Isso nos ajuda a decidir o que vem primeiro.');
  };

  return {
    isWanted: (feature: ProFeature) => wanted.includes(feature),
    want,
    message,
    hideMessage: () => setMessage(null),
  };
}
