import type { Chat, ChatGroup, Message, MessageAttachment } from "./types";

export const CHAT_GROUP_LABELS: Record<ChatGroup, string> = {
  TODAY: "TODAY",
  YESTERDAY: "YESTERDAY",
  PREVIOUS_7_DAYS: "PREVIOUS 7 DAYS",
};

const GROUP_ORDER: ChatGroup[] = ["TODAY", "YESTERDAY"];

export function groupChats(chats: Chat[]): Array<{ group: ChatGroup; chats: Chat[] }> {
  return GROUP_ORDER.map((group) => ({
    group,
    chats: chats.filter((chat) => chat.group === group),
  })).filter((entry) => entry.chats.length > 0);
}

export function createUserMessage(content: string, options?: { attachments?: MessageAttachment[] }): Message {
  return {
    id: `m_${crypto.randomUUID()}`,
    role: "user",
    content,
    attachments: options?.attachments ?? [],
    format: "text",
    createdAt: new Date().toISOString(),
  };
}

export function createAssistantMessage(
  content: string,
  options?: { format?: Message["format"]; isPending?: boolean },
): Message {
  return {
    id: `m_${crypto.randomUUID()}`,
    role: "assistant",
    content,
    format: options?.format ?? "markdown",
    isPending: options?.isPending ?? false,
    createdAt: new Date().toISOString(),
  };
}

export function deriveChatTitleFromMessage(content: string): string {
  const trimmed = content.trim();
  if (!trimmed) {
    return "New Chat";
  }

  const normalized = trimmed.replace(/\s+/g, " ");
  return normalized.length > 30 ? `${normalized.slice(0, 30)}...` : normalized;
}

export function buildBackendMessagePayload(
  text: string,
  attachments: MessageAttachment[],
): string {
  const normalizedText = text.trim();
  if (attachments.length === 0) {
    return normalizedText;
  }

  const attachmentLines = attachments.map((attachment) => {
    const typeLabel = attachment.kind === "image" ? "Image" : "File";
    return `- ${typeLabel}: ${attachment.name}`;
  });

  if (!normalizedText) {
    return `User uploaded attachments:\n${attachmentLines.join("\n")}`;
  }

  return `${normalizedText}\n\nUser uploaded attachments:\n${attachmentLines.join("\n")}`;
}
