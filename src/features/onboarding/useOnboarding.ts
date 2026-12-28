import { useCallback, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import { SAVE_ERROR_MESSAGE } from '../../shared/messages';
import { persistedSliceActions } from '../../redux/persistedSlice';
import { useAppDispatch } from '../../redux/store';
import {
  EMPTY_DRAFT,
  ONBOARDING_STEPS,
  OPTIONAL_STEPS,
  skipStep,
  toConfigInput,
  validateStep,
  type OnboardingDraft,
  type StepErrors,
} from './onboardingRules';

export function useOnboarding() {
  const dispatch = useAppDispatch();
  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState<OnboardingDraft>(EMPTY_DRAFT);
  // Os erros só aparecem depois de tocar em "Continuar": um campo vermelho
  // antes de a pessoa digitar qualquer coisa só atrapalha.
  const [errors, setErrors] = useState<StepErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const step = ONBOARDING_STEPS[stepIndex];
  const isLastStep = stepIndex === ONBOARDING_STEPS.length - 1;

  const update = useCallback(
    <K extends keyof OnboardingDraft>(field: K, value: OnboardingDraft[K]) => {
      setDraft(current => ({ ...current, [field]: value }));
      setErrors(current => ({ ...current, [field]: undefined }));
    },
    [],
  );

  const finish = async (finalDraft: OnboardingDraft) => {
    setSaving(true);
    setSaveError(null);
    try {
      const input = toConfigInput(finalDraft);
      const { config } = await getRepositories();
      // A configuração vai para o banco ANTES de marcar o onboarding como
      // concluído: se marcasse antes e a gravação falhasse, a pessoa cairia
      // na tela Hoje sem consumo nem preço para calcular nada.
      await config.save(input);

      // A navegação troca para as abas sozinha (navigation/index.tsx).
      dispatch(persistedSliceActions.setOnboardingCompleted(true));

      // Sem valores, só flags (docs/07).
      analyticsService.logOnboardingCompleted({
        vehicle_type: input.vehicleType,
        has_fixed_cost: input.fixedMonthlyCostCents > 0,
        has_goal: input.monthlyGoalCents !== null,
      });
      if (input.monthlyGoalCents !== null) {
        analyticsService.logGoalSet();
      }
    } catch (error) {
      setSaving(false);
      if (error instanceof RecordError) {
        setSaveError(error.message);
        return;
      }
      crashReportingService.recordError(error, 'onboarding_save');
      setSaveError(SAVE_ERROR_MESSAGE);
    }
  };

  const next = () => {
    const stepErrors = validateStep(step, draft);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    if (isLastStep) {
      finish(draft);
    } else {
      setErrors({});
      setStepIndex(stepIndex + 1);
    }
  };

  const skip = () => {
    const skipped = skipStep(step, draft);
    setDraft(skipped);
    setErrors({});
    if (isLastStep) {
      finish(skipped);
    } else {
      setStepIndex(stepIndex + 1);
    }
  };

  const back = () => {
    setErrors({});
    setSaveError(null);
    setStepIndex(index => Math.max(index - 1, 0));
  };

  return {
    step,
    stepIndex,
    stepCount: ONBOARDING_STEPS.length,
    isLastStep,
    canSkip: OPTIONAL_STEPS.has(step),
    draft,
    errors,
    saving,
    saveError,
    update,
    next,
    skip,
    back,
  };
}
