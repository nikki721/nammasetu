import { ChevronDown } from 'lucide-react';
import { useId, type SelectHTMLAttributes } from 'react';
import { cn } from '../../utils';
import { controlClass, controlHeight, describedBy, FormField, type FieldSize } from './FormField';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'children'> {
  label: string;
  options: SelectOption[];
  /** Adds an empty first option, e.g. "Choose a category". */
  placeholder?: string;
  hint?: string;
  error?: string;
  size?: FieldSize;
}

/** Native <select> (best accessibility and mobile pickers) with the shared form styling. */
export function Select({ label, options, placeholder, hint, error, size = 'md', id, className, required, ...rest }: SelectProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FormField id={fieldId} label={label} hint={hint} error={error} required={required} size={size} className={className}>
      <div className="relative">
        <select
          id={fieldId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          className={cn(controlClass(!!error), controlHeight[size], 'appearance-none pr-10')}
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft" size={20} aria-hidden="true" />
      </div>
    </FormField>
  );
}
