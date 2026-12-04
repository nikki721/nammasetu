import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '../../utils';
import { controlClass, controlHeight, describedBy, FormField, type FieldSize } from './FormField';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  hint?: string;
  error?: string;
  size?: FieldSize;
}

export function Input({ label, hint, error, size = 'md', id, className, required, ...rest }: InputProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FormField id={fieldId} label={label} hint={hint} error={error} required={required} size={size} className={className}>
      <input
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={cn(controlClass(!!error), controlHeight[size])}
        {...rest}
      />
    </FormField>
  );
}
