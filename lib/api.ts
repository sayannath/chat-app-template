export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

type SessionResponse = {
  id: string;
  created_at: string;
  title?: string | null;
  metadata?: Record<string, unknown> | null;
};

type ChatResponse = {
  session_id: string;
  answer: string;
};

type ErrorPayload = {
  detail?: string;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function readErrorMessage(response: Response): Promise<string> {
  const body = (await response.json().catch(() => ({}))) as ErrorPayload;
  return body.detail || `Request failed: ${response.status}`;
}

async function fetchWithTimeout(input: string, init: RequestInit, timeoutMs = 30000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/health`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return false;
    }

    const body = (await response.json().catch(() => ({}))) as { status?: string };
    return body.status === "ok";
  } catch {
    return false;
  }
}

export async function createSession(input?: {
  title?: string;
  metadata?: Record<string, unknown>;
}): Promise<SessionResponse> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/v1/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: input?.title,
      metadata: input?.metadata,
    }),
  });

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status);
  }

  return (await response.json()) as SessionResponse;
}

export async function sendChat(input: {
  sessionId: string;
  message: string;
  topK?: number;
  useMemory?: boolean;
}): Promise<ChatResponse> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/v1/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      session_id: input.sessionId,
      message: input.message,
      top_k: input.topK ?? 6,
      use_memory: input.useMemory ?? true,
    }),
  });

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status);
  }

  return (await response.json()) as ChatResponse;
}
