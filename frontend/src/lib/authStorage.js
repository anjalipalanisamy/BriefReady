const TOKEN_KEY = "briefready_token";
const USER_KEY = "briefready_user";

function read(key) {
  return localStorage.getItem(key) ?? sessionStorage.getItem(key);
}

export function getToken() {
  return read(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = read(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Remember Me -> localStorage (survives closing the browser); otherwise sessionStorage (tab only).
export function saveSession({ token, user }, remember) {
  clearSession();
  const store = remember ? localStorage : sessionStorage;
  store.setItem(TOKEN_KEY, token);
  store.setItem(USER_KEY, JSON.stringify(user));
}

export function updateStoredUser(user) {
  const store = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
  store.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  for (const store of [localStorage, sessionStorage]) {
    store.removeItem(TOKEN_KEY);
    store.removeItem(USER_KEY);
  }
}