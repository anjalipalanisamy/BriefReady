import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

const Ctx = createContext(null);
const PREFIX = 'briefready-session-';

function load(key) {
  try { return JSON.parse(sessionStorage.getItem(key)) || {}; } catch { return {}; }
}

export function AnalysisProvider({ children }) {
  const { user } = useAuth();
  const key = `${PREFIX}${user?.id ?? 'guest'}`;

  // Each user (or the guest) has their own saved work.
  const [store, setStore] = useState(() => ({ key, data: load(key) }));
  const data = store.key === key ? store.data : load(key);

  useEffect(() => {
    sessionStorage.removeItem('briefready-session'); // old shared key from earlier versions
  }, []);

  useEffect(() => {
    if (store.key !== key) return;
    try { sessionStorage.setItem(key, JSON.stringify(store.data)); } catch { /* ignore */ }
  }, [store, key]);

  // When someone logs out, remove their saved work from this browser tab.
  const previousKey = useRef(key);
  useEffect(() => {
    if (previousKey.current !== key && key === `${PREFIX}guest`) {
      sessionStorage.removeItem(previousKey.current);
    }
    previousKey.current = key;
  }, [key]);

  const update = useCallback(
    (patch) => setStore((s) => ({ key, data: { ...(s.key === key ? s.data : load(key)), ...patch } })),
    [key]
  );
  const reset = useCallback(() => setStore({ key, data: {} }), [key]);

  const value = useMemo(() => ({ ...data, update, reset }), [data, update, reset]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAnalysis = () => useContext(Ctx);