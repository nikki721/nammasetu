import { useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { useSession } from '../../hooks/useSession';
import { AssignmentError, assignWorker } from '../../services/assignmentService';
import { dataService } from '../../services/dataService';
import type { Worker } from '../../types';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';

export function AssignWorkerForm({ issueId, workers }: { issueId: string; workers: Worker[] }) {
  const { translate } = useLanguage();
  const { user } = useSession();
  const [workerId, setWorkerId] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const options = workers.filter((worker) => worker.availability !== 'offline').map((worker) => {
    const department = dataService.departments.getById(worker.departmentId);
    return { value: worker.id, label: department ? `${worker.name} · ${department.name}` : worker.name };
  });

  return (
    <form
      className="mt-3 grid gap-3 rounded-card border border-line bg-white p-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (saving || !workerId) return;
        setSaving(true);
        setError('');
        try {
          await assignWorker(issueId, workerId, notes, user);
        } catch (problem) {
          setError(problem instanceof AssignmentError ? problem.message : 'Could not assign the worker. Please try again.');
        } finally {
          setSaving(false);
        }
      }}
    >
      <Select label={translate('Worker')} value={workerId} onChange={(event) => setWorkerId(event.target.value)} options={options}
        placeholder={translate('Choose a worker')} disabled={saving} required />
      <Textarea label={translate('Work instructions (optional)')} value={notes} onChange={(event) => setNotes(event.target.value)}
        maxLength={500} rows={2} disabled={saving} />
      {error && <p role="alert" className="text-caption text-critical-text">{translate(error)}</p>}
      <Button type="submit" loading={saving} disabled={!workerId} className="justify-self-start">{translate('Assign worker')}</Button>
    </form>
  );
}
