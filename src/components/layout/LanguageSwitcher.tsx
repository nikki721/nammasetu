import { languageNames, languages } from '../../data/translations';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils';

/** Segmented English / Kannada toggle. `compact` shortens English to "EN" for tight headers. */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div role="group" aria-label={t('common.language')} className="inline-flex rounded-control border border-line bg-surface p-0.5">
      {languages.map((code) => {
        const active = code === language;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={active}
            onClick={() => setLanguage(code)}
            className={cn(
              'min-h-control-sm rounded-[8px] px-3 text-caption font-semibold transition-colors',
              active ? 'bg-white text-forest-700 shadow-card' : 'text-ink-soft hover:text-ink',
            )}
          >
            {compact && code === 'en' ? 'EN' : languageNames[code]}
          </button>
        );
      })}
    </div>
  );
}
