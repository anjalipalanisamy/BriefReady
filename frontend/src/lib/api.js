import { getToken, clearSession } from "./authStorage";
import { API_ROOT as BASE_URL } from "./config";

export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Core helper. Use { auth: false } for public endpoints.
export async function request(path, { method = "GET", body, form, auth = true, blob = false } = {}) {
  const headers = { Accept: "application/json" };
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = form; // browser sets the multipart boundary itself
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, { method, headers, body: payload, signal: controller.signal });
  } catch (err) {
    throw new ApiError(
      err?.name === "AbortError"
        ? "The server is taking too long to respond. It may be waking up. Please try again in a moment."
        : "Cannot reach the server. Check your connection and try again.",
      0
    );
  } finally {
    clearTimeout(timer);
  }

  if (res.ok) {
    if (blob) return res.blob();
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON error body */
  }

  // A rejected token on a protected call means the login expired or was revoked.
  if (res.status === 401 && auth && token) {
    clearSession();
    window.dispatchEvent(new Event("auth:expired"));
  }

  const details = data?.errors || data?.details || data?.fieldErrors || [];
  const fallback = [502, 503, 504].includes(res.status)
    ? "The server is starting up or busy. Please try again in a moment."
    : `Request failed (${res.status}).`;
  throw new ApiError(data?.message || fallback, res.status, details);
}

export const authApi = {
  config: () => request("/api/auth/config", { auth: false }),
  register: (body) => request("/api/auth/register", { method: "POST", body, auth: false }),
  login: (body) => request("/api/auth/login", { method: "POST", body, auth: false }),
  logout: () => request("/api/auth/logout", { method: "POST" }),
  verifyEmail: (token) => request("/api/auth/verify-email", { method: "POST", body: { token }, auth: false }),
  resendVerification: (email) =>
    request("/api/auth/resend-verification", { method: "POST", body: { email }, auth: false }),
  forgotPassword: (email) => request("/api/auth/forgot-password", { method: "POST", body: { email }, auth: false }),
  resetPassword: (token, newPassword) =>
    request("/api/auth/reset-password", { method: "POST", body: { token, newPassword }, auth: false }),
};

export const meApi = {
  get: () => request("/api/me"),
  update: (fullName) => request("/api/me", { method: "PUT", body: { fullName } }),
  changePassword: (currentPassword, newPassword) =>
    request("/api/me/password", { method: "POST", body: { currentPassword, newPassword } }),
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/api/me/avatar", { method: "POST", form });
  },
  deleteAvatar: () => request("/api/me/avatar", { method: "DELETE" }),
  avatarBlob: () => request("/api/me/avatar", { blob: true }),
};

export const briefsApi = {
  list: () => request("/api/briefs"),
  get: (id) => request(`/api/briefs/${id}`),
  create: (title, content) => request("/api/briefs", { method: "POST", body: { title, content } }),
  update: (id, title, content) => request(`/api/briefs/${id}`, { method: "PUT", body: { title, content } }),
  remove: (id) => request(`/api/briefs/${id}`, { method: "DELETE" }),
};