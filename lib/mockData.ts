import type { Chat, Message, User } from "./types";

export const currentUser: User = {
  id: "u_1",
  name: "Sayan Nath",
  plan: "Pro Plan",
};

const primaryAssistantMessage = [
  "The `useEffect` hook lets you run side effects in function components, such as fetching data, subscribing to events, or updating the document title.",
  "",
  "Basic Syntax:",
  "",
  "```tsx",
  "useEffect(() => {",
  "  // effect logic",
  "",
  "  return () => {",
  "    // cleanup logic",
  "  };",
  "}, [deps]);",
  "```",
  "",
  "Dependency array behavior:",
  "- No array: runs after every render.",
  "- Empty array `[]`: runs only once after initial render.",
  "- With dependencies: runs when any dependency value changes.",
].join("\n");

const initialMessages: Message[] = [
  {
    id: "m_1",
    role: "user",
    content:
      "Can you explain how the useEffect hook works in React? Please provide a code example.",
    format: "text",
    createdAt: "2026-02-27T08:32:00.000Z",
  },
  {
    id: "m_2",
    role: "assistant",
    content: primaryAssistantMessage,
    format: "markdown",
    createdAt: "2026-02-27T08:32:10.000Z",
  },
];

export const mockChats: Chat[] = [
  {
    id: "chat_1",
    title: "React useEffect Hook",
    group: "TODAY",
    updatedAt: "2026-02-27T08:32:10.000Z",
    messages: initialMessages,
  },
  {
    id: "chat_2",
    title: "Code Refactoring",
    group: "TODAY",
    updatedAt: "2026-02-27T06:45:00.000Z",
    messages: [],
  },
  {
    id: "chat_3",
    title: "Creative Writing Ideas",
    group: "YESTERDAY",
    updatedAt: "2026-02-26T14:20:00.000Z",
    messages: [],
  },
  {
    id: "chat_4",
    title: "Meeting Notes Q3",
    group: "PREVIOUS_7_DAYS",
    updatedAt: "2026-02-24T11:30:00.000Z",
    messages: [],
  },
  {
    id: "chat_5",
    title: "Project Alpha Research",
    group: "PREVIOUS_7_DAYS",
    updatedAt: "2026-02-22T17:10:00.000Z",
    messages: [],
  },
];

export const cannedAssistantReply = [
  "Great question. `useEffect` helps coordinate effects outside render.",
  "",
  "Basic Syntax:",
  "",
  "```tsx",
  "useEffect(() => {",
  "  // run side effect",
  "  return () => {",
  "    // cleanup",
  "  };",
  "}, [dependencies]);",
  "```",
  "",
  "When to use dependencies:",
  "- Omit array for every render.",
  "- Use `[]` for one-time setup.",
  "- List specific values to re-run only on relevant changes.",
].join("\n");
