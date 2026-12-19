import axios from 'axios';
import { getToken, clearSession } from '../lib/authStorage';
import { API_URL } from '../lib/config';

const api = axios.create({
  baseURL: API_URL,
  timeout: 180000,
  headers: { 'Content-Type': 'application/json' },
});

// 1. Send the login token with every request.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 2. Retry when the hosting server looks like it is still waking up (Render free plan),
//    and sign the user out if the backend rejects the token.
const RETRY_DELAYS = [5000, 10000];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function looksLikeSleepingServer(err) {
  if (err.code === 'ECONNABORTED' || err.code === 'ERR_CANCELED') return false;
  if (!err.response) return true; // no answer at all (network error)
  const { status, data } = err.response;
  const hasBackendMessage = data && typeof data === 'object' && data.message;
  return [502, 503, 504].includes(status) && !hasBackendMessage; // proxy error, not our backend
}

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const cfg = err.config;
    if (cfg?.retryOnWakeUp && looksLikeSleepingServer(err)) {
      const tries = cfg.__tries || 0;
      if (tries < RETRY_DELAYS.length) {
        cfg.__tries = tries + 1;
        await sleep(RETRY_DELAYS[tries]);
        return api(cfg);
      }
    }
    if (err.response?.status === 401 && getToken()) {
      clearSession();
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(err);
  }
);

export function getErrorMessage(err) {
  if (err?.response) {
    const m = err.response.data?.message;
    if (m) return m;
    if ([502, 503, 504].includes(err.response.status)) {
      return 'The server is starting up or busy. Please try again in a moment.';
    }
    return `The server returned an error (${err.response.status}). Please try again.`;
  }
  if (err?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  return 'Cannot reach the server. It may be waking up, which can take about a minute. Please try again.';
}

const WAKE = { retryOnWakeUp: true };

// ---- AI analysis (safe to repeat, so they retry while the server wakes up) ----
export const analyzeRequest = (request) => api.post('/analysis/analyze', { request }, WAKE).then((r) => r.data);
export const fetchQuestions = (analysis) => api.post('/analysis/questions', analysis, WAKE).then((r) => r.data);
export const generateBrief = (analysis) => api.post('/brief/generate', analysis, WAKE).then((r) => r.data);

// ---- Saved briefs (stored per user at /api/briefs) ----
// The brief object is stored as-is. The returned object keeps the old shape: the brief plus its id.
export async function saveBrief(brief) {
  const { id, ...content } = brief;
  const title = String(content.title || content.projectName || content.name || 'Untitled brief').slice(0, 200);
  const toBrief = (saved) => ({ ...saved.content, id: saved.id });

  if (id) {
    try {
      return toBrief((await api.put(`/briefs/${id}`, { title, content })).data);
    } catch (err) {
      if (err?.response?.status !== 404) throw err; // not found for this user: save as a new brief
    }
  }
  return toBrief((await api.post('/briefs', { title, content })).data);
}

export const listBriefs = () => api.get('/briefs').then((r) => r.data);
export const getSavedBrief = (id) => api.get(`/briefs/${id}`).then((r) => r.data);
export const deleteBrief = (id) => api.delete(`/briefs/${id}`).then((r) => r.data);

// ---- Health / wake-up ----
export const getHealth = () => api.get('/health', { timeout: 90000 }).then((r) => r.data);

// ---- Estimate, risks, versions and client sharing ----
const unwrap = (promise) => promise.then((r) => r.data);
const missingToNull = (err) => {
  if (err?.response?.status === 404) return null;
  throw err;
};

export const getEstimate = (briefId) => unwrap(api.get(`/briefs/${briefId}/estimate`)).catch(missingToNull);
export const generateEstimate = (briefId, options = {}) => unwrap(api.post(`/briefs/${briefId}/estimate/generate`, options, WAKE));
export const saveEstimate = (briefId, estimate) => unwrap(api.put(`/briefs/${briefId}/estimate`, estimate));

export const getRisks = (briefId) => unwrap(api.get(`/briefs/${briefId}/risks`)).catch(missingToNull);
export const analyzeRisks = (briefId) => unwrap(api.post(`/briefs/${briefId}/risks`, null, WAKE));

export const listVersions = (briefId) => unwrap(api.get(`/briefs/${briefId}/versions`));
export const getVersion = (briefId, versionId) => unwrap(api.get(`/briefs/${briefId}/versions/${versionId}`));
export const createVersion = (briefId, body) => unwrap(api.post(`/briefs/${briefId}/versions`, body));
export const compareVersion = (briefId, versionId) => unwrap(api.post(`/briefs/${briefId}/versions/${versionId}/compare`, null, WAKE));

export const listShares = (briefId) => unwrap(api.get(`/briefs/${briefId}/shares`));
export const createShare = (briefId, expiresInDays) => unwrap(api.post(`/briefs/${briefId}/shares`, expiresInDays ? { expiresInDays } : {}));
export const revokeShare = (briefId, shareId) => unwrap(api.delete(`/briefs/${briefId}/shares/${shareId}`));
export const resolveFeedback = (briefId, shareId, feedbackId, resolved) =>
  unwrap(api.put(`/briefs/${briefId}/shares/${shareId}/feedback/${feedbackId}/resolve`, null, { params: { resolved } }));

// Public client page (no login needed)
export const getSharedBrief = (token) => unwrap(api.get(`/public/shares/${encodeURIComponent(token)}`, WAKE));
export const sendShareFeedback = (token, body) => unwrap(api.post(`/public/shares/${encodeURIComponent(token)}/feedback`, body));

export default api;