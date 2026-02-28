export type ChatGroup = "TODAY" | "YESTERDAY" | "PREVIOUS_7_DAYS";

export type MessageRole = "user" | "assistant";

export type MessageFormat = "text" | "markdown";

export type MessageAttachmentKind = "image" | "file";

export type MessageAttachment = {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  kind: MessageAttachmentKind;
  previewUrl?: string;
};

export type Message = {
  id: string;
  role: MessageRole;
  content: string;
  format?: MessageFormat;
  attachments?: MessageAttachment[];
  isPending?: boolean;
  createdAt: string;
};

export type Chat = {
  id: string;
  title: string;
  group: ChatGroup;
  updatedAt: string;
  messages: Message[];
};

export type User = {
  id: string;
  name: string;
  plan: string;
};
