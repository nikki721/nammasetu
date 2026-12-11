import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { dataService } from '../services/dataService';
import type { Role, User } from '../types';

interface SessionValue {
  user: User | null;
  role: Role | null;
  enterAs: (role: Role, userId?: string) => void;
  leave: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

/** Prototype role selection. This is NOT authentication. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const id = dataService.getSessionUserId();
    return id ? (dataService.users.getById(id) ?? null) : null;
  });

  const enterAs = useCallback((role: Role, userId?: string) => {
    const demo = userId ? dataService.users.getById(userId) : dataService.getDemoUser(role);
    if (demo?.role === role) {
      dataService.setSessionUserId(demo.id);
      setUser(demo);
    }
  }, []);

  const leave = useCallback(() => {
    dataService.clearSession();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, role: user?.role ?? null, enterAs, leave }), [user, enterAs, leave]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
}
