import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const Ctx = createContext(null);
const KEY = 'briefready-notifications';
const MAX = 30;

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function NotificationProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items]);

  // type: 'success' | 'error' | 'info'
  const notify = useCallback(({ type = 'info', title, message = '' }) => {
    if (!title) return;
    const entry = { id: crypto.randomUUID(), type, title, message, time: new Date().toISOString(), read: false };
    setItems((prev) => [entry, ...prev].slice(0, MAX));
  }, []);

  const markRead = useCallback((id) => setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n))), []);
  const markAllRead = useCallback(() => setItems((prev) => prev.map((n) => ({ ...n, read: true }))), []);
  const clearAll = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, unreadCount: items.filter((n) => !n.read).length, notify, markRead, markAllRead, clearAll }),
    [items, notify, markRead, markAllRead, clearAll]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useNotifications = () => useContext(Ctx);