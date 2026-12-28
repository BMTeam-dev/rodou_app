import { useCallback, useEffect, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import type { AppConfig } from '../../services/database/models';
import { SAVE_ERROR_MESSAGE } from '../../shared/messages';
import { toConfigInput, type OnboardingDraft, type StepErrors } from '../onboarding/onboardingRules';
import { draftFromConfig, goalWasSet, validateSection, type SettingsSection } from './settingsRules';

type LoadState = { status: 'loading' } | { status: 'ready'; config: AppConfig } | { status: 'failed' };

// Edição de uma seção de Ajustes (F8). Grava a configuração inteira, com os
// campos das outras seções como estavam.
export function useEditSettings(section: SettingsSection, onSaved: () => void) {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [draft, setDraft] = useState<OnboardingDraft | null>(null);
  const [errors, setErrors] = useState<StepErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { config } = await getRepositories();
        const current = await config.get();
        if (!current) {
          throw new Error('Configuração ausente em Ajustes');
        }
        if (active) {
          setLoad({ status: 'ready', config: current });
          setDraft(draftFromConfig(current));
        }
      } catch (loadError) {
        crashReportingService.recordError(loadError, 'settings_load');
        if (active) {
          setLoad({ status: 'failed' });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const update = useCallback(<K extends keyof OnboardingDraft>(field: K, value: OnboardingDraft[K]) => {
    setDraft(current => (current ? { ...current, [field]: value } : current));
    setErrors(current => ({ ...current, [field]: undefined }));
  }, []);

  const save = async () => {
    if (!draft || load.status !== 'ready') {
      return;
    }
    const sectionErrors = validateSection(section, draft);
    if (Object.keys(sectionErrors).length > 0) {
      setErrors(sectionErrors);
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const { config } = await getRepositories();
      const saved = await config.save(toConfigInput(draft));
      if (goalWasSet(load.config.monthlyGoalCents, saved.monthlyGoalCents)) {
        analyticsService.logGoalSet();
      }
      onSaved();
    } catch (saveFailure) {
      setSaving(false);
      if (saveFailure instanceof RecordError) {
        setSaveError(saveFailure.message);
        return;
      }
      crashReportingService.recordError(saveFailure, 'settings_save');
      setSaveError(SAVE_ERROR_MESSAGE);
    }
  };

  return { load, draft, errors, update, save, saving, saveError };
}
