import { useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { useSession } from '../hooks/useSession';
import { AssignmentError, completeWork, startWork } from '../services/assignmentService';
import { CompletionVerificationError } from '../services/completionVerification';
import type { WorkAssignment } from '../types';
import { ACCEPT_ATTR, ImageError, processImage, type ReportPhoto } from '../utils/image';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

export function WorkerTaskActions({ assignment }: { assignment: WorkAssignment }) {
  const { user } = useSession();
  const { translate, language } = useLanguage();
  const [photo, setPhoto] = useState<ReportPhoto | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [observation, setObservation] = useState('');
  const [checking, setChecking] = useState(false);
  const preview = useObjectUrl(photo?.blob);

  async function run(action: () => Promise<unknown>) {
    if (busy) return;
    setError('');
    setObservation('');
    setBusy(true);
    try {
      await action();
    } catch (problem) {
      if (problem instanceof CompletionVerificationError) {
        setError(problem.message);
        setObservation(problem.observation ?? '');
      } else {
        setError(problem instanceof AssignmentError || problem instanceof ImageError ? problem.message : 'Could not save this change. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3 border-t border-line pt-4">
      {assignment.status === 'assigned' ? (
        <Button size="lg" loading={busy} onClick={() => void run(() => startWork(assignment.id, user))}>
          {translate('Start work')}
        </Button>
      ) : (
        <>
          <Input
            type="file"
            label={translate('Completion photo')}
            hint={translate('Add a photo that shows the finished repair.')}
            accept={ACCEPT_ATTR}
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (!file) return;
              setPhoto(null);
              void run(async () => setPhoto(await processImage(file, language)));
            }}
          />
          {preview && <img src={preview} alt={translate('Completion photo preview')} className="max-h-56 w-full rounded-control object-contain" />}
          <p className="text-caption text-ink-soft">{translate('Submitting sends the completion photo and any available original photo to Google Gemini.')}</p>
          <Button size="lg" loading={checking} disabled={!photo || busy} onClick={() => photo && void run(async () => {
            setChecking(true);
            try {
              await completeWork(assignment.id, user, photo);
            } finally {
              setChecking(false);
            }
          })}>
            {translate(checking ? 'Checking completion photo…' : 'Submit for AI verification')}
          </Button>
        </>
      )}
      {checking && <span role="status" className="sr-only">{translate('Checking completion photo…')}</span>}
      {error && (
        <div role="alert" className="space-y-1 text-caption text-critical-text">
          <p>{translate(error)}</p>
          {observation && <p lang="en">{observation}</p>}
        </div>
      )}
    </div>
  );
}
