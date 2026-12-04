import { Link } from 'react-router-dom';

/** Brand mark: a simple bridge ("setu") glyph plus the wordmark. */
export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 font-bold text-ink" aria-label="NammaSetu home">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#1F6B3F" />
        <path d="M5 21c4-9 18-9 22 0" fill="none" stroke="#FAF8F4" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M5 24h22M11 14v10M21 14v10" stroke="#FAF8F4" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="text-xl tracking-tight">NammaSetu</span>
    </Link>
  );
}
