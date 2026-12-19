import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, meApi } from "../lib/api";
import { clearSession, getStoredUser, getToken, saveSession, updateStoredUser } from "../lib/authStorage";

const AuthContext = createContext(null);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(false);

  useEffect(() => {
    let active = true;

    authApi
      .config()
      .then((c) => active && setEmailEnabled(Boolean(c?.emailEnabled)))
      .catch(() => {});

    async function restore() {
      if (!getToken()) {
        if (active) setReady(true);
        return;
      }

      // Show the saved user straight away so the app opens instantly,
      // even if the server is still waking up. The check below runs in the background.
      const stored = getStoredUser();
      if (stored && active) {
        setUser(stored);
        setReady(true);
      }

      const delays = [0, 6000, 12000];
      for (const delay of delays) {
        if (delay) await sleep(delay);
        if (!active || !getToken()) return;
        try {
          const me = await meApi.get();
          if (active) {
            updateStoredUser(me);
            setUser(me);
            setReady(true);
          }
          return;
        } catch (err) {
          // Only a rejected token means "logged out". Anything else is a temporary server problem.
          if (err?.status === 401 || err?.status === 403) {
            clearSession();
            if (active) {
              setUser(null);
              setReady(true);
            }
            return;
          }
        }
      }
      // Server never answered: keep the user signed in with the saved details.
      if (active) setReady(true);
    }

    restore();
    return () => {
      active = false;
    };
  }, []);

  // The API client fires this when the backend rejects the token (expired or logged out elsewhere).
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const login = useCallback(async (email, password, rememberMe) => {
    const res = await authApi.login({ email, password, rememberMe: Boolean(rememberMe) });
    saveSession(res, Boolean(rememberMe));
    setUser(res.user);
    return res.user;
  }, []);

  // Returns the backend response. If email is off, the user is signed in immediately.
  const register = useCallback(async (body) => {
    const res = await authApi.register(body);
    if (res.session) {
      saveSession(res.session, false);
      setUser(res.session.user);
    }
    return res;
  }, []);

  const logout = useCallback(() => {
    // Tell the server in the background (it revokes the token), but sign out on screen immediately.
    authApi.logout().catch(() => {});
    clearSession();
    setUser(null);
  }, []);

  const updateUser = useCallback((next) => {
    updateStoredUser(next);
    setUser(next);
  }, []);

  const value = useMemo(
    () => ({ user, ready, emailEnabled, login, register, logout, updateUser }),
    [user, ready, emailEnabled, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>.");
  return ctx;
}