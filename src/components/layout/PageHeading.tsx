import type { ReactNode } from 'react';

interface PageHeadingProps {
  title: string;
  subtitle?: string;
  /** Optional right-aligned slot, usually a Button. */
  action?: ReactNode;
}

/** The single h1 of a page. Uses the `title` type token. */
export function PageHeading({ title, subtitle, action }: PageHeadingProps) {
  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-title">{title}</h1>
        {subtitle && <p className="mt-1 max-w-prose text-ink-soft">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
