import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const Ctx = createContext(null);
const KEY = 'briefready-session';

export function AnalysisProvider({ children }) {
  const [state, setState] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; }
  });

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  const update = useCallback((patch) => setState((s) => ({ ...s, ...patch })), []);
  const reset = useCallback(() => setState({}), []);

  return <Ctx.Provider value={{ ...state, update, reset }}>{children}</Ctx.Provider>;
}

export const useAnalysis = () => useContext(Ctx);
