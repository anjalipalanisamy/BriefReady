# Testing guide

Run backend + frontend, open http://localhost:5173/analyse and try each case. Record results in the last column (this table has not been pre-filled; AI output varies per run).

| # | Input | Expected | Result |
|---|---|---|---|
| 1 | Develop an e-commerce website with customer registration, login, product listings, cart, online payment, and admin dashboard. Deliver it by 30 January. | Features and the deadline confirmed with evidence; no question about the deadline or features | |
| 2 | Build a modern website quickly. | Website confirmed; "modern" and "quickly" unclear; pages, features, deadline missing | |
| 3 | Create a student management system with login. | System and login confirmed; modules, roles, deadline missing | |
| 4 | Build a website with no login, but allow only registered users to access the dashboard. | Conflict listed under "Possible conflicts for review" and as a Critical question | |
| 5 | Create an app. | needsMoreDetail banner, broad type only, starter questions, no invented features | |

## Other checks
- Empty / whitespace-only input shows a validation message; over 5000 characters is blocked.
- Stop the backend, click Analyse: "Cannot reach the backend" with Retry.
- Remove GEMINI_API_KEY: "AI service is not configured".
- Highlighted phrases in the original text match evidence.
- Brief edit, Save, Reset; Copy Brief / Questions / Checklist; Export PDF; Print.
- Checklist: tick, untick, add, remove, filter.
- Resize to mobile width and check layout.

Quick API check:
```bash
curl -X POST http://localhost:8080/api/analysis/analyze -H "Content-Type: application/json" -d "{\"request\":\"Create an app.\"}"
```
