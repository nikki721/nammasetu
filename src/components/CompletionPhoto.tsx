import { useLanguage } from '../hooks/useLanguage';
import type { CivicIssue } from '../types';
import { IssuePhoto } from './IssuePhoto';

export function CompletionPhoto({ issue, fallbackUrl }: { issue: CivicIssue; fallbackUrl?: string }) {
  const { translate } = useLanguage();
  const photoUrl = issue.completionPhotoUrl ?? (issue.completionPhotoId ? undefined : fallbackUrl);
  if (!issue.completionPhotoId && !photoUrl) return null;

  return (
    <section className="space-y-2">
      <h3 className="text-body-lg font-semibold">{translate('Completion photo')}</h3>
      {issue.completionVerification && (
        <div className="text-caption text-ink-soft">
          <p className="font-semibold">{translate('AI found visual evidence of completion')}</p>
          <p lang="en">{issue.completionVerification.observation}</p>
        </div>
      )}
      <IssuePhoto
        issue={{ ...issue, photoId: issue.completionPhotoId, photoUrl }}
        alt={translate('Photo of the completed repair')}
        variant="hero"
      />
    </section>
  );
}
