# BriefReady - AI-Powered Project Requirement Clarification and Brief Generator

*Clarify First. Agree on Scope. Build with Confidence.*

Paste a client's project request. BriefReady (Spring Boot + Google Gemini) splits it into **Confirmed**, **Unclear** and **Missing** requirements, generates prioritised clarification questions, an editable project brief and a deliverables checklist, and lets you copy, print or export a PDF.

## Stack
React 18 + Vite, Tailwind CSS 3, React Router, Axios, Lucide, jsPDF | Java 17, Spring Boot 3.3 (Web, Data JPA, Validation, DevTools) | MySQL | Google Gemini API

## Prerequisites
- JDK 17+ and Maven 3.8+ (`java -version`, `mvn -version`)
- Node.js 18+ and npm
- MySQL 8 running locally (used only to save edited briefs; analysis itself does not store anything)
- A Gemini API key from https://aistudio.google.com/apikey

## 1. Backend
```bash
cd backend
cp .env.example .env        # Windows: copy .env.example .env
```
Edit `backend/.env`:
- `GEMINI_API_KEY` - your key (required)
- `DB_USERNAME` / `DB_PASSWORD` - your MySQL login (the `briefready` database is created automatically)
- `GEMINI_MODEL` - optional, defaults to `gemini-2.5-flash`. If Google retires it, set any currently available Gemini model.

```bash
mvn spring-boot:run
```
Check: http://localhost:8080/api/health should return `{"status":"UP","geminiConfigured":true,...}`.

## 2. Frontend
```bash
cd frontend
cp .env.example .env        # optional; default API URL is http://localhost:8080/api
npm install
npm run dev
```
Open http://localhost:5173.

## Usage
1. Click **Get Started** and paste a request, then click **Analyse Request**.
2. Review the **Analysis** tab (original text is highlighted next to the cards).
3. Use **Questions** to copy questions for your client.
4. Edit, save, copy, print or export the **Project Brief**.
5. Track deliverables in **Checklist**; unresolved items stay under Pending Decisions.

## Security and responsible AI
- The Gemini key lives only in `backend/.env` (git-ignored) and is never sent to the browser.
- Input is validated (non-empty, max 5000 chars). Errors never expose stack traces.
- Every "confirmed" item must have evidence that is found verbatim in the original request; otherwise the backend demotes it to Unclear. Deliverables with unsupported sources are dropped.
- Requests are sent to Gemini but not stored by BriefReady. Only briefs you explicitly save are stored in MySQL.
- AI output is a suggestion and needs human review.

## Troubleshooting
- "Cannot reach the backend": backend is not running or CORS origin differs; set `CORS_ORIGINS` in `backend/.env`.
- "AI service is not configured": missing `GEMINI_API_KEY`.
- "model was not found": change `GEMINI_MODEL`.
- Analysis works but saving fails: check MySQL is running and credentials in `.env`.

See `docs/API_DOCUMENTATION.md` and `docs/TESTING.md`.
