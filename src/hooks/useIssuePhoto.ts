import { useEffect, useState } from 'react';
import { photoStore } from '../services/photoStore';
import type { CivicIssue } from '../types';

export type IssuePhotoState = { status: 'none' } | { status: 'loading' } | { status: 'ready'; url: string } | { status: 'missing' };

/** Resolves an issue's photo: a legacy/fallback `photoUrl`, or a `photoId` stored in IndexedDB. */
export function useIssuePhoto(issue: Pick<CivicIssue, 'photoUrl' | 'photoId'>): IssuePhotoState {
  const { photoUrl, photoId } = issue;
  const [state, setState] = useState<IssuePhotoState>(photoUrl ? { status: 'ready', url: photoUrl } : photoId ? { status: 'loading' } : { status: 'none' });

  useEffect(() => {
    if (photoUrl) return setState({ status: 'ready', url: photoUrl });
    if (!photoId) return setState({ status: 'none' });
    let cancelled = false;
    let objectUrl = '';
    setState({ status: 'loading' });
    photoStore
      .get(photoId)
      .then((blob) => {
        if (cancelled) return;
        if (!blob) return setState({ status: 'missing' });
        objectUrl = URL.createObjectURL(blob);
        setState({ status: 'ready', url: objectUrl });
      })
      .catch(() => !cancelled && setState({ status: 'missing' }));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photoUrl, photoId]);

  return state;
}
