import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { Link } from 'react-router-dom';

interface SectionHeadingProps {
  title: string;
  /** Optional badge or count shown next to the title. */
  badge?: ReactNode;
  /** Optional "See all" style link. Only pass a route that exists. */
  linkTo?: string;
  linkLabel?: string;
}

/** Section title (h2) with an optional "See all" link on the right. */
export function SectionHeading({ title, badge, linkTo, linkLabel }: SectionHeadingProps) {
  const { translate } = useLanguage();
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="flex flex-wrap items-center gap-2 text-headline">
        {title}
        {badge}
      </h2>
      {linkTo && (
        <Link
          to={linkTo}
          className="inline-flex min-h-control items-center gap-0.5 rounded-control px-2 text-body font-semibold text-forest-700 hover:bg-forest-50"
        >
          {linkLabel ?? translate('See all')}
          <ChevronRight size={18} className="shrink-0" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
