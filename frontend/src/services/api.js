import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 120000,
  headers: { 'Content-Type': 'application/json' },
});

export function getErrorMessage(err) {
  if (err?.response) {
    const m = err.response.data?.message;
    if (m) return m;
    return `The server returned an error (${err.response.status}). Please try again.`;
  }
  if (err?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  return 'Cannot reach the backend server. Make sure it is running on http://localhost:8080 and check your connection.';
}

export const analyzeRequest = (request) => api.post('/analysis/analyze', { request }).then((r) => r.data);
export const fetchQuestions = (analysis) => api.post('/analysis/questions', analysis).then((r) => r.data);
export const generateBrief = (analysis) => api.post('/brief/generate', analysis).then((r) => r.data);
export const saveBrief = (brief) =>
  (brief.id ? api.put(`/brief/${brief.id}`, brief) : api.post('/brief', brief)).then((r) => r.data);
export const getHealth = () => api.get('/health').then((r) => r.data);

export default api;
