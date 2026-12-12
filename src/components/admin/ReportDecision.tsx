import { useState } from 'react';
import { useSession } from '../../hooks/useSession';
import { useLanguage } from '../../hooks/useLanguage';
import { approveDepartment, reviewRepair } from '../../services/assignmentService';
import { dataService } from '../../services/dataService';
import type { CivicIssue, Worker } from '../../types';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { AssignWorkerForm } from './AssignWorkerForm';

export function ReportDecision({ issue, workers, canAssign }: { issue: CivicIssue; workers: Worker[]; canAssign: boolean }) {
  const { user } = useSession();
  const { translate } = useLanguage();
  const [reason, setReason] = useState('');
  const [department, setDepartment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const suggested = issue.ai?.recommendedDepartmentId;
  const selected = department || issue.recommendationApproval?.departmentId || suggested || issue.departmentId || '';
  const approved = issue.recommendationApproval?.departmentId;
  const eligible = workers.filter(w => (!approved || w.departmentId === approved) && w.availability !== 'offline');

  async function decide(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await action(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not save approval.'); }
    finally { setBusy(false); }
  }

  if (!canAssign && issue.status !== 'awaiting_verification') return null;
  return (
    <div className="grid gap-3">
      {issue.status === 'awaiting_verification' ? <>
        <Button disabled={busy || !(issue.completionPhotoId || issue.completionPhotoUrl)} onClick={() => decide(() => reviewRepair(issue.id, user))}>{translate('Approve completion')}</Button>
        <Textarea label={translate('Reason for returning work')} maxLength={500} rows={2} value={reason} onChange={e => setReason(e.target.value)} />
        <Button variant="secondary" disabled={busy || !reason.trim()} onClick={() => decide(() => reviewRepair(issue.id, user, reason))}>
          {translate('Return to worker')}
        </Button>
      </> : <>
        <Select placeholder={translate('Choose a department')} label={translate('Department')} value={selected} onChange={e => setDepartment(e.target.value)}
            options={dataService.departments.getAll().map(d => ({ value: d.id, label: d.name }))} />
          {selected && approved !== selected && <Button disabled={busy} onClick={() => decide(() => approveDepartment(issue.id, selected, user))}>
            {translate(selected === suggested ? 'Approve recommendation' : 'Approve department')}
          </Button>}
        {approved && approved === selected && (eligible.length
          ? <AssignWorkerForm key={approved} issueId={issue.id} workers={eligible} />
          : <p role="status">{translate('No available worker in this department.')}</p>)}
      </>}
      {error && <p role="alert" className="text-critical-text">{translate(error)}</p>}
    </div>
  );
}
