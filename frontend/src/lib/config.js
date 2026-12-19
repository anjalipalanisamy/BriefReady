// The single place that decides where the backend lives.
//  - VITE_API_BASE_URL, if set (with or without a trailing /api), always wins.
//  - Otherwise: "npm run dev" uses your local backend, a production build uses your Render backend.
const PRODUCTION_BACKEND = 'https://briefready-backend-6sc9.onrender.com';

const raw =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:8080' : PRODUCTION_BACKEND);

// Remove spaces, trailing slashes and a trailing "/api" so every value works.
export const API_ROOT = raw.trim().replace(/\/+$/, '').replace(/\/api$/, '');

// Base address for requests that start with /api/...
export const API_URL = `${API_ROOT}/api`;