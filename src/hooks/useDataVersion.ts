import { useEffect, useState } from 'react';
import { DATA_CHANGED_EVENT } from '../services/storage';

/**
 * Returns a number that changes whenever shared data is written, in this tab (our own event) or in
 * another tab (the browser's `storage` event). Put it in a `useMemo` dependency list to re-read data.
 * Do not call this in a component that writes data while rendering.
 */
export function useDataVersion(): number {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener(DATA_CHANGED_EVENT, bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener(DATA_CHANGED_EVENT, bump);
      window.removeEventListener('storage', bump);
    };
  }, []);
  return version;
}
