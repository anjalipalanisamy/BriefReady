# API (base URL `http://localhost:8080/api`)

| Method | Path | Body | Response |
|---|---|---|---|
| GET | /health | - | `{status, geminiConfigured, model}` |
| POST | /analysis/analyze | `{"request": "..."}` (1-5000 chars) | Analysis JSON (see below) |
| POST | /analysis/questions | Analysis JSON | `[{question, priority}]` sorted Critical > Important > Optional, de-duplicated |
| POST | /brief/generate | Analysis JSON | `{title, overview, sections:[{id, heading, content}]}` |
| POST | /brief | Brief JSON | 201 + saved brief with `id` |
| PUT | /brief/{id} | Brief JSON | updated brief |
| GET | /brief/{id} | - | saved brief |

## Analysis JSON
`projectTitle, projectOverview, projectType, objectives[], targetUsers[], nonFunctionalRequirements[], constraints[], responsibilities[], timeline[], confirmedRequirements[{title, description, evidence, status}], unclearRequirements[{title, originalPhrase, reason, question, status}], missingRequirements[{title, reason, question, status}], contradictions[{title, description, question}], clarificationQuestions[{question, priority}], deliverables[{title, source}], pendingDecisions[], needsMoreDetail, note`

## Errors
`{"status":400,"message":"...","details":[],"timestamp":"..."}`
- 400 invalid/empty/too long/malformed input
- 404 brief not found
- 422 AI could not process the content
- 429 Gemini rate limit
- 502 invalid or empty AI response
- 503 AI not configured/rejected, or database unavailable
- 504 AI timeout
