import { useMemo } from 'react';
import { localities, NEARBY_RADIUS_KM, type Locality } from '../data/localities';
import { dataService } from '../services/dataService';
import type { CivicIssue, Initiative, Notification } from '../types';
import { distanceKm } from '../utils';
import { useDataVersion } from './useDataVersion';
import { useSession } from './useSession';

export interface NearbyIssue {
  issue: CivicIssue;
  distanceKm: number;
}

export interface CitizenData {
  locality: Locality;
  myIssues: CivicIssue[];
  counts: { submitted: number; active: number; resolved: number };
  /** Open issues from other citizens within NEARBY_RADIUS_KM, closest first. */
  nearby: NearbyIssue[];
  neighbourhood: NearbyIssue[];
  /** Newest first. */
  notifications: Notification[];
  /** Soonest first. */
  initiatives: Initiative[];
}

/** Everything the citizen screens need, refreshed on shared writes. Pages stay free of data logic. */
export function useCitizenData(): CitizenData {
  const { user } = useSession();

  const version = useDataVersion();
  return useMemo(() => {
    const locality = (user?.area && localities[user.area]) || localities.Indiranagar;
    const all = dataService.issues.getAll();

    const myIssues = all.filter((i) => i.reportedBy === user?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const resolved = myIssues.filter((i) => i.status === 'resolved').length;

    const neighbourhood = all
      .filter((i) => i.reportedBy !== user?.id)
      .map((issue) => ({ issue, distanceKm: distanceKm(locality, issue.location) }))
      .filter((n) => n.distanceKm <= NEARBY_RADIUS_KM)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    const notifications = dataService.notifications
      .getAll()
      .filter((n) => n.userId === user?.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const initiatives = dataService.initiatives.getAll().sort((a, b) => a.date.localeCompare(b.date));

    return {
      locality,
      myIssues,
      counts: { submitted: myIssues.length, active: myIssues.length - resolved, resolved },
      neighbourhood,
      nearby: neighbourhood.filter(({ issue }) => issue.status !== 'resolved'),
      notifications,
      initiatives,
    };
  }, [user?.id, user?.area, version]);
}
