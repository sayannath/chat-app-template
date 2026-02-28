import test, { afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { ApiError, checkHealth, createSession, sendChat } from "../lib/api.ts";

type FetchCall = {
  input: string;
  init?: RequestInit;
};

const originalFetch = globalThis.fetch;
const fetchCalls: FetchCall[] = [];

function mockFetchWith(handler: (input: string, init?: RequestInit) => Promise<Response>) {
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const normalizedInput = typeof input === "string" ? input : input.toString();
    fetchCalls.push({ input: normalizedInput, init });
    return handler(normalizedInput, init);
  }) as typeof fetch;
}

beforeEach(() => {
  fetchCalls.length = 0;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("checkHealth returns true when /health responds with status ok", async () => {
  mockFetchWith(async () =>
    new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );

  const healthy = await checkHealth();

  assert.equal(healthy, true);
  assert.equal(fetchCalls[0]?.input, "http://127.0.0.1:8000/health");
  assert.equal(fetchCalls[0]?.init?.method, "GET");
});

test("checkHealth returns false when request fails", async () => {
  mockFetchWith(async () => {
    throw new Error("network down");
  });

  const healthy = await checkHealth();

  assert.equal(healthy, false);
});

test("createSession sends expected payload and returns session response", async () => {
  mockFetchWith(async () =>
    new Response(
      JSON.stringify({
        id: "session-1",
        created_at: "2026-02-27T12:00:00",
        title: "Web chat",
      }),
      {
        status: 201,
        headers: { "Content-Type": "application/json" },
      },
    ),
  );

  const session = await createSession({
    title: "Web chat",
    metadata: { source: "web", user_id: "u_1" },
  });

  assert.equal(session.id, "session-1");
  assert.equal(fetchCalls[0]?.input, "http://127.0.0.1:8000/v1/sessions");
  assert.equal(fetchCalls[0]?.init?.method, "POST");

  const body = JSON.parse(fetchCalls[0]?.init?.body as string) as {
    title?: string;
    metadata?: Record<string, unknown>;
  };

  assert.equal(body.title, "Web chat");
  assert.deepEqual(body.metadata, { source: "web", user_id: "u_1" });
});

test("sendChat uses default top_k/use_memory and returns backend answer", async () => {
  mockFetchWith(async () =>
    new Response(JSON.stringify({ session_id: "session-1", answer: "Hello from backend" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );

  const response = await sendChat({ sessionId: "session-1", message: "Hi" });

  assert.equal(response.answer, "Hello from backend");
  assert.equal(fetchCalls[0]?.input, "http://127.0.0.1:8000/v1/chat");

  const body = JSON.parse(fetchCalls[0]?.init?.body as string) as {
    session_id: string;
    message: string;
    top_k: number;
    use_memory: boolean;
  };

  assert.equal(body.session_id, "session-1");
  assert.equal(body.message, "Hi");
  assert.equal(body.top_k, 6);
  assert.equal(body.use_memory, true);
});

test("sendChat throws ApiError with backend detail when request fails", async () => {
  mockFetchWith(async () =>
    new Response(JSON.stringify({ detail: "session not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    }),
  );

  await assert.rejects(
    () => sendChat({ sessionId: "bad-session", message: "Hi" }),
    (error: unknown) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.status, 404);
      assert.equal(error.message, "session not found");
      return true;
    },
  );
});
