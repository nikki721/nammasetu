import { AlertCircle, ArrowLeft, ArrowRight, Crosshair, MapPinCheck, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CategoryPicker } from '../components/citizen/report/CategoryPicker';
import { PhotoPicker } from '../components/citizen/report/PhotoPicker';
import { ReviewSummary } from '../components/citizen/report/ReviewSummary';
import { StepProgress } from '../components/citizen/report/StepProgress';
import { PageHeading } from '../components/layout/PageHeading';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { localities } from '../data/localities';
import { useLanguage } from '../hooks/useLanguage';
import { useSession } from '../hooks/useSession';
import {
  emptyDraft,
  firstInvalidStep,
  LIMITS,
  getCurrentLocation,
  submitReport,
  validateStep,
  type ReportDraft,
  type ReportErrors,
} from '../services/reportService';

const TOTAL_STEPS = 5;
const stepTitles = ['What is the problem?', 'Add a photo', 'Where is it?', 'Anything to add?', 'Review and submit'];

/** /citizen/report: five-step reporting form. Saves a CivicIssue (status "reported") through dataService. */
export function CitizenReport() {
  const { translate, t } = useLanguage();
  const { user } = useSession();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<ReportDraft>(emptyDraft);
  const [errors, setErrors] = useState<ReportErrors>({});
  const [backToReview, setBackToReview] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const mounted = useRef(false);

  // Move focus to the step heading and scroll up whenever the step (or success screen) changes.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    window.scrollTo({ top: 0 });
    document.getElementById('report-step-title')?.focus({ preventScroll: true });
  }, [step]);

  function update(patch: Partial<ReportDraft>) {
    setDraft((d) => ({ ...d, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      (Object.keys(patch) as Array<keyof ReportErrors>).forEach((k) => delete next[k]);
      return next;
    });
  }

  function goTo(target: number, fromReview = false) {
    setErrors({});
    setSubmitError('');
    setBackToReview(fromReview);
    setStep(target);
  }

  function handleNext() {
    if (locating) return;
    const found = validateStep(step, draft);
    if (Object.keys(found).length) {
      setErrors(found);
      // Bring the first problem into view and focus it.
      requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]');
        first?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        if (first && 'focus' in first && first.getAttribute('aria-invalid')) first.focus({ preventScroll: true });
      });
      return;
    }
    goTo(backToReview ? TOTAL_STEPS : step + 1);
  }

  async function handleLocate() {
    setLocating(true);
    setLocationError('');
    try {
      update({ gps: await getCurrentLocation() });
      setErrors((current) => ({ ...current, locality: undefined }));
    } catch (error) {
      setLocationError(error instanceof Error ? error.message : 'Could not find your location. Try again or enter the locality manually.');
    } finally {
      setLocating(false);
    }
  }

  function handleSubmit() {
    if (submitting) return;
    const bad = firstInvalidStep(draft);
    if (bad !== null) {
      setSubmitError(translate('Some details need your attention. We have taken you back to fix them.'));
      setErrors(validateStep(bad, draft));
      setStep(bad);
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    void submitReport(draft, user).then((result) => {
      setSubmitting(false);
      if (result.ok) navigate(`/citizen/my-reports/${result.issue.id}/analysis`, { replace: true, state: { fresh: true } });
      else setSubmitError(result.message);
    });
  }

  const isReview = step === TOTAL_STEPS;
  const nextLabel = isReview ? translate('Submit report') : backToReview ? translate('Back to review') : t('common.next');

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading title={t('citizen.reportIssue')} />
      <StepProgress current={step} total={TOTAL_STEPS} title={translate(stepTitles[step - 1])} />

      <form
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (isReview) handleSubmit();
          else handleNext();
        }}
      >
        {step === 1 && <CategoryPicker value={draft.category} onChange={(category) => update({ category })} error={errors.category} />}

        {step === 2 && <PhotoPicker value={draft.photo} category={draft.category} onChange={(photo) => update({ photo })} error={errors.photo} />}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                loading={locating}
                icon={<Crosshair size={22} aria-hidden="true" />}
                onClick={handleLocate}
              >
                {locating ? translate('Finding your location…') : translate('Use my current location')}
              </Button>
              {draft.gps && !locating && (
                <p role="status" className="flex items-start gap-1.5 text-caption font-medium text-done-text">
                  <MapPinCheck size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {translate('Device location found')} · {draft.gps.lat.toFixed(5)}, {draft.gps.lng.toFixed(5)}
                </p>
              )}
              {locationError && <p role="alert" className="text-caption text-critical-text">{translate(locationError)}</p>}
              {draft.gps && (
                <Button variant="ghost" size="sm" disabled={locating} onClick={() => update({ gps: null })}>
                  {translate('Remove device location')}
                </Button>
              )}
            </div>
            <Input
              label={translate(draft.gps ? 'Locality (optional)' : 'Locality')}
              size="lg"
              required={!draft.gps}
              value={draft.locality}
              onChange={(e) => update({ locality: e.target.value })}
              error={errors.locality && translate(errors.locality)}
              hint={translate('The area or neighbourhood, for example Indiranagar.')}
              placeholder={translate('e.g. Indiranagar')}
              list="known-localities"
              autoComplete="off"
              maxLength={LIMITS.localityMax + 20}
            />
            <datalist id="known-localities">
              {Object.values(localities).map((l) => (
                <option key={l.name} value={l.name} />
              ))}
            </datalist>
            <Input
              label={translate('Landmark')}
              size="lg"
              required
              value={draft.landmark}
              onChange={(e) => update({ landmark: e.target.value })}
              error={errors.landmark && translate(errors.landmark)}
              hint={translate('Something nearby that helps the team find the spot.')}
              placeholder={translate('e.g. Opposite the metro station')}
              autoComplete="off"
              maxLength={LIMITS.landmarkMax + 20}
            />
          </div>
        )}

        {step === 4 && (
          <Textarea
            label={translate('Description (optional)')}
            size="lg"
            rows={5}
            value={draft.description}
            onChange={(e) => update({ description: e.target.value })}
            error={errors.description && translate(errors.description)}
            hint={translate('{length} / {max}. A sentence or two is plenty, for example how big it is or how long it has been there.', {
              length: draft.description.length,
              max: LIMITS.descriptionMax,
            })}
            placeholder={translate('Tell us a little more, if you like')}
          />
        )}

        {isReview && (
          <div className="flex flex-col gap-4">
            <ReviewSummary draft={draft} onEdit={(target) => goTo(target, true)} />
            {submitError && (
              <p role="alert" className="flex items-start gap-2 rounded-control bg-critical-bg p-3 text-body font-medium text-critical-text">
                <AlertCircle size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
                {translate(submitError)}
              </p>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {step > 1 && !backToReview ? (
            <Button
              variant="secondary"
              size="lg"
              icon={<ArrowLeft size={22} aria-hidden="true" />}
              onClick={() => goTo(step - 1)}
              className="sm:min-w-40"
            >
              {t('common.back')}
            </Button>
          ) : (
            <span className="hidden sm:block" />
          )}
          <Button
            type="submit"
            size="lg"
            loading={submitting}
            disabled={locating}
            icon={isReview ? <Send size={22} aria-hidden="true" /> : <ArrowRight size={22} aria-hidden="true" />}
            className="sm:min-w-48"
          >
            {submitting ? translate('Submitting…') : nextLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}
