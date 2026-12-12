import { useLanguage } from '../hooks/useLanguage';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import { Button } from './ui/Button';
import { enterDepth } from '../utils/depth';
import { Card } from './ui/Card';

interface RoleCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Fictional demo identity used when this role is selected. */
  identityName: string;
  identityDetail?: string;
  identityPicker?: ReactNode;
  /** Label of the selection button, e.g. "Continue as Citizen". */
  actionLabel: string;
  onSelect: () => void;
}

/** Role chooser card: icon, title, short explanation, demo identity and a prominent select button. */
export function RoleCard({ icon: Icon, title, description, identityName, identityDetail, identityPicker, actionLabel, onSelect }: RoleCardProps) {
  const { translate } = useLanguage();
  const initials = identityName
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('');

  return (
    <Card onPointerEnter={enterDepth} className="role-depth flex h-full flex-col gap-4 sm:!p-6">
      <span className="role-symbol flex h-14 w-14 items-center justify-center rounded-card bg-forest-50 text-forest-600">
        <Icon size={30} aria-hidden="true" />
      </span>
      <div>
        <h3 className="text-headline">{title}</h3>
        <p className="mt-1.5 text-body text-ink-soft">{description}</p>
      </div>
      {identityPicker ? (
        <div className="mt-auto">{identityPicker}</div>
      ) : (
        <div className="mt-auto flex items-center gap-3 rounded-control bg-surface p-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-600 text-caption font-semibold text-white"
          >
            {initials}
          </span>
          <span className="min-w-0">
            <span className="block text-caption text-ink-soft">{translate('Demo identity')}</span>
            <span className="block truncate text-body font-semibold">{identityName}</span>
            {identityDetail && <span className="block truncate text-caption text-ink-soft">{identityDetail}</span>}
          </span>
        </div>
      )}
      <Button size="lg" fullWidth onClick={onSelect}>
        {actionLabel}
        <ArrowRight size={20} aria-hidden="true" />
      </Button>
    </Card>
  );
}
