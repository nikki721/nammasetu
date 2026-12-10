import { Check } from 'lucide-react';
import { cn } from '../../../utils';
import { Spinner } from '../../ui/Spinner';

/** Vertical list of the analysis stages. `completed` is how many stages are finished; the next one shows as running. */
export function AnalysisStages({ stages, completed, running }: { stages: Array<{ title: string; activeText: string; doneText: string }>; completed: number; running: boolean }) {
  return (
    <ol className="flex flex-col">
      {stages.map((stage, i) => {
        const state = i < completed ? 'done' : i === completed && running ? 'active' : 'pending';
        return (
          <li key={stage.title} className="relative flex gap-3 pb-4 last:pb-0" aria-current={state === 'active' ? 'step' : undefined}>
            {i < stages.length - 1 && <span aria-hidden="true" className={cn('absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5', state === 'done' ? 'bg-forest-600' : 'bg-line')} />}
            <span
              className={cn(
                'z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2',
                state === 'done' && 'border-forest-600 bg-forest-600 text-white',
                state === 'active' && 'border-forest-600 bg-white text-forest-600',
                state === 'pending' && 'border-line bg-white text-ink-faint',
              )}
            >
              {state === 'done' ? <Check size={16} aria-hidden="true" /> : state === 'active' ? <Spinner size={16} /> : <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className={cn('text-body font-semibold', state === 'pending' && 'text-ink-faint')}>{stage.title}</p>
              {state === 'active' && (
                <>
                  <p className="text-caption text-ink-soft">{stage.activeText}</p>
                  <div className="mt-2 h-1.5 w-full max-w-[12rem] animate-pulse rounded-full bg-forest-200" aria-hidden="true" />
                </>
              )}
              {state === 'done' && <p className="text-caption text-ink-soft">{stage.doneText}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
