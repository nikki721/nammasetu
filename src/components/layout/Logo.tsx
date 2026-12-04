import { useLanguage } from '../../hooks/useLanguage';
import { Link } from 'react-router-dom';

/** Brand mark: a simple bridge ("setu") glyph plus the wordmark. */
export function Logo({ to = '/' }: { to?: string }) {
  const { translate } = useLanguage();
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 font-bold text-ink" aria-label={translate('NammaSetu home')}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="currentColor" className="text-forest-600" />
        <path d="M5 21c4-9 18-9 22 0" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M5 24h22M11 14v10M21 14v10" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="text-xl tracking-tight">NammaSetu</span>
    </Link>
  );
}
