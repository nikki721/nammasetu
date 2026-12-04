import { useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils';
import { controlClass, describedBy, FormField, type FieldSize } from './FormField';

interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  label: string;
  hint?: string;
  error?: string;
  size?: FieldSize;
}

export function Textarea({ label, hint, error, size = 'md', id, className, required, rows = 4, ...rest }: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FormField id={fieldId} label={label} hint={hint} error={error} required={required} size={size} className={className}>
      <textarea
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={cn(controlClass(!!error), 'resize-y py-2.5', size === 'lg' ? 'text-body-lg' : 'text-body')}
        {...rest}
      />
    </FormField>
  );
}
