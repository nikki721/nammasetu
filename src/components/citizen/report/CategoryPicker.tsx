import { useLanguage } from '../../../hooks/useLanguage';
import { Check } from 'lucide-react';
import { reportCategories } from '../../../data/reportCategories';
import type { IssueCategory } from '../../../types';
import { cn, categoryLabel } from '../../../utils';
import { categoryIcon } from '../../../utils/icons';

interface CategoryPickerProps {
  value: IssueCategory | '';
  onChange: (value: IssueCategory) => void;
  error?: string;
}

/** Big tappable tiles (radio group). Two columns on phones, three from sm. */
export function CategoryPicker({ value, onChange, error }: CategoryPickerProps) {
  const { translate } = useLanguage();
  return (
    <fieldset aria-describedby={error ? 'category-error' : undefined}>
      <legend className="sr-only">{translate('Issue category')}</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {reportCategories.map((cat) => {
          const Icon = categoryIcon[cat];
          const selected = value === cat;
          return (
            <label key={cat} className="relative block cursor-pointer">
              <input type="radio" name="category" value={cat} checked={selected} onChange={() => onChange(cat)} className="peer sr-only" />
              <span
                className={cn(
                  'flex min-h-[7rem] flex-col items-center justify-center gap-2 rounded-card border-2 px-2 py-3 text-center shadow-card transition-colors',
                  'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest-600',
                  selected ? 'border-forest-600 bg-forest-50 text-forest-800' : 'border-line bg-white text-ink hover:bg-surface',
                )}
              >
                <Icon size={28} aria-hidden="true" className={selected ? 'text-forest-600' : 'text-ink-soft'} />
                <span className="text-body font-semibold leading-snug">{translate(categoryLabel[cat])}</span>
              </span>
              {selected && (
                <span
                  className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-forest-600 text-white"
                  aria-hidden="true"
                >
                  <Check size={16} />
                </span>
              )}
            </label>
          );
        })}
      </div>
      {error && (
        <p id="category-error" role="alert" className="mt-3 text-caption font-medium text-critical-text">
          {translate(error)}
        </p>
      )}
    </fieldset>
  );
}
