import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { Button, type ButtonSize } from './Button';

interface CopyButtonProps {
  /** Text put on the clipboard. */
  value: string;
  label?: string;
  copiedLabel?: string;
  size?: ButtonSize;
}

/** Copies `value` and confirms with "Copied" for a moment. If the clipboard is unavailable it does nothing visible. */
export function CopyButton({ value, label, copiedLabel, size = 'sm' }: CopyButtonProps) {
  const { translate } = useLanguage();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard unavailable: the value is visible on screen anyway */
    }
  }

  return (
    <Button
      variant="secondary"
      size={size}
      icon={copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      onClick={() => void copy()}
      aria-live="polite"
    >
      {copied ? (copiedLabel ?? translate('Copied')) : (label ?? translate('Copy'))}
    </Button>
  );
}
