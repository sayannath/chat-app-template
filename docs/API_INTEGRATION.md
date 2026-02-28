# Backend API Integration Guide

This document is for frontend integration with the Pilot Backend.

## Base URL

- Local: `http://127.0.0.1:8000`

## Content Type

- Request: `Content-Type: application/json`
- Response: JSON

## Authentication

- Currently none (public endpoints in dev)
- Add auth headers later if backend introduces authentication

## CORS

Backend allows configured origins via environment variables:

- `CORS_ALLOW_ORIGINS`
- `CORS_ALLOW_CREDENTIALS`
- `CORS_ALLOW_METHODS`
- `CORS_ALLOW_HEADERS`

Default local origins include:

- `http://localhost:3000`
- `http://127.0.0.1:3000`

## Endpoints

### 1) Health Check

`GET /health`

Use this to verify backend availability before enabling chat UI.

Response `200`:

```json
{ "status": "ok" }
```

### 2) Create Session

`POST /v1/sessions`

Creates a chat session. Frontend should call this once when user starts a conversation and store `session_id` in state/local storage.

Request body:

```json
{
  "title": "Optional session title",
  "metadata": {
    "source": "web",
    "user_id": "optional"
  }
}
```

Notes:

- `title` is optional
- `metadata` is optional object

Response `201`:

```json
{
  "id": "654aaafd-5e62-43ff-883e-520d9fd5b2fc",
  "created_at": "2026-02-27T12:00:00",
  "title": "Optional session title",
  "metadata": {
    "source": "web",
    "user_id": "optional"
  }
}
```

### 3) Get Session

`GET /v1/sessions/{session_id}`

Response `200`:

```json
{
  "id": "654aaafd-5e62-43ff-883e-520d9fd5b2fc",
  "created_at": "2026-02-27T12:00:00",
  "title": "Optional session title",
  "metadata": {
    "source": "web",
    "user_id": "optional"
  }
}
```

Response `404`:

```json
{ "detail": "Session not found" }
```

### 4) Chat

`POST /v1/chat`

Sends one user message in an existing session.

Request body:

```json
{
  "session_id": "654aaafd-5e62-43ff-883e-520d9fd5b2fc",
  "message": "Explain RAG in 3 lines",
  "top_k": 6,
  "use_memory": true
}
```

Fields:

- `session_id` (required): ID from `POST /v1/sessions`
- `message` (required): user input text
- `top_k` (optional): memory retrieval depth, `1..20`, default `6`
- `use_memory` (optional): include derived memory retrieval, default `true`

Response `200`:

```json
{
  "session_id": "654aaafd-5e62-43ff-883e-520d9fd5b2fc",
  "answer": "...assistant response..."
}
```

Common failure responses:

- `404`: invalid session
  - `{ "detail": "session not found" }`
- `500`: backend/LLM failure (e.g., invalid API key, model errors)
  - `{ "detail": "...error text..." }`
- `422`: request validation error

## Suggested Frontend Flow

1. On app start, call `GET /health`.
2. On first chat interaction, call `POST /v1/sessions` and store `session_id`.
3. For each user message, call `POST /v1/chat` with same `session_id`.
4. If `404` on chat, create a new session and retry once.
5. Show error toast/banner on `500` and keep user input for retry.

## Error Handling Best Practices

- Handle `422` and show friendly validation message
- Handle `500` with retry button (not automatic infinite retries)
- Add request timeout on frontend (recommended `30s`)
- Use abort/cancel for stale requests when user sends a newer message

## Frontend Example (Fetch)

```ts
const BASE_URL = "http://127.0.0.1:8000";

export async function createSession() {
  const res = await fetch(`${BASE_URL}/v1/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Web chat" }),
  });
  if (!res.ok) throw new Error(`Create session failed: ${res.status}`);
  return res.json();
}

export async function sendChat(sessionId: string, message: string) {
  const res = await fetch(`${BASE_URL}/v1/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      session_id: sessionId,
      message,
      top_k: 6,
      use_memory: true,
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Chat failed: ${res.status}`);
  }

  return res.json() as Promise<{ session_id: string; answer: string }>;
}
```

## Notes for UI/UX

- `/` is not defined and returns `404` by design
- Use `/docs` only for manual testing, not for production client integration
- Keep `session_id` stable per conversation thread
- Show loading state while awaiting `POST /v1/chat`

## Versioning Guidance

Current API uses path prefix `/v1`. If backend introduces breaking changes, frontend should migrate to newer versions like `/v2`.
