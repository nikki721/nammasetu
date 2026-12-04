import type { LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../utils';

export interface NavItemProps {
  label: string;
  icon: LucideIcon;
  /** Omit when the route does not exist yet: the item renders as disabled instead of a dead link. */
  to?: string;
  /** sidebar: vertical list (admin desktop and drawer) · tab: bottom tab bar (mobile). */
  variant: 'sidebar' | 'tab';
  /** lg: bigger icon and text for workers. */
  size?: 'md' | 'lg';
  /** Text announced for disabled items, e.g. "Soon". */
  soonLabel?: string;
  onNavigate?: () => void;
}

export function NavItem({ label, icon: Icon, to, variant, size = 'md', soonLabel, onNavigate }: NavItemProps) {
  const isTab = variant === 'tab';
  const iconSize = isTab && size === 'lg' ? 28 : 22;

  const layout = isTab
    ? cn(
        'flex h-full flex-col items-center gap-0.5 rounded-control px-1 font-medium',
        // md tabs: icons line up at the top and long labels (e.g. "My Reports") may wrap to two lines.
        size === 'lg' ? 'justify-center text-body' : 'justify-start pt-1 text-center text-caption leading-tight',
      )
    : 'flex min-h-control items-center gap-3 rounded-control px-3 font-medium';

  const content = (active: boolean) => (
    <>
      {isTab ? (
        <span
          className={cn(
            'flex items-center justify-center rounded-full py-1 transition-colors',
            size === 'lg' ? 'px-5' : 'px-4',
            active && 'bg-forest-100',
          )}
        >
          <Icon size={iconSize} aria-hidden="true" />
        </span>
      ) : (
        <Icon size={iconSize} aria-hidden="true" />
      )}
      <span className={cn(isTab ? (size === 'lg' ? 'max-w-full text-center leading-tight' : 'line-clamp-2 max-w-full break-words') : 'flex-1')}>
        {label}
      </span>
    </>
  );

  if (!to) {
    return (
      <span aria-disabled="true" className={cn(layout, 'cursor-default text-ink-soft')}>
        {content(false)}
        {soonLabel && !isTab && <span className="text-caption">{soonLabel}</span>}
        {soonLabel && isTab && <span className="sr-only">({soonLabel})</span>}
      </span>
    );
  }

  return (
    <NavLink
      to={to}
      end
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          layout,
          'transition-colors',
          isActive
            ? isTab
              ? 'text-forest-700'
              : 'bg-forest-50 text-forest-700'
            : isTab
              ? 'text-ink-soft hover:text-ink'
              : 'text-ink-soft hover:bg-surface hover:text-ink',
        )
      }
    >
      {({ isActive }) => content(isActive)}
    </NavLink>
  );
}
