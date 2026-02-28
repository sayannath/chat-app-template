"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError, checkHealth, createSession, sendChat } from "@/lib/api";
import { currentUser } from "@/lib/mockData";
import type { Message, MessageAttachment, MessageAttachmentKind } from "@/lib/types";
import { buildBackendMessagePayload, createAssistantMessage, createUserMessage } from "@/lib/utils";
import { ChatHeader } from "./ChatHeader";
import { Composer, type DraftAttachment } from "./Composer";
import { MessageList } from "./MessageList";
import { Sidebar } from "./Sidebar";

export function ChatShell() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [composerText, setComposerText] = useState("");
  const [composerAttachments, setComposerAttachments] = useState<DraftAttachment[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isResponding, setIsResponding] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean | null>(null);
  const isMountedRef = useRef(true);
  const messagesRef = useRef<Message[]>([]);
  const draftAttachmentsRef = useRef<DraftAttachment[]>([]);

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, ms);
    });

  const streamAssistantMessage = async (messageId: string, fullText: string) => {
    const tokens = fullText.split(/(\s+)/).filter((part) => part.length > 0);
    let next = "";

    for (let i = 0; i < tokens.length; i += 1) {
      if (!isMountedRef.current) {
        return;
      }

      next += tokens[i];
      setMessages((prev) =>
        prev.map((message) =>
          message.id === messageId
            ? { ...message, content: next, format: "markdown", isPending: false }
            : message,
        ),
      );

      await wait(Math.min(45, Math.max(14, 800 / Math.max(tokens.length, 1))));
    }
  };

  useEffect(() => {
    let isMounted = true;

    checkHealth().then((isHealthy) => {
      if (!isMounted) {
        return;
      }
      setIsBackendHealthy(isHealthy);
      setApiError(isHealthy ? null : "Backend is unavailable. Start API at http://127.0.0.1:8000.");
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    draftAttachmentsRef.current = composerAttachments;
  }, [composerAttachments]);

  const revokeDraftAttachments = (attachments: DraftAttachment[]) => {
    attachments.forEach((attachment) => {
      if (attachment.previewUrl) {
        URL.revokeObjectURL(attachment.previewUrl);
      }
    });
  };

  const revokeMessageAttachments = (chatMessages: Message[]) => {
    chatMessages.forEach((message) => {
      message.attachments?.forEach((attachment) => {
        if (attachment.previewUrl) {
          URL.revokeObjectURL(attachment.previewUrl);
        }
      });
    });
  };

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      revokeDraftAttachments(draftAttachmentsRef.current);
      revokeMessageAttachments(messagesRef.current);
    };
  }, []);

  const toMessageAttachment = (attachment: DraftAttachment): MessageAttachment => ({
    id: attachment.id,
    name: attachment.name,
    size: attachment.size,
    mimeType: attachment.mimeType,
    kind: attachment.kind,
    previewUrl: attachment.previewUrl,
  });

  const onPickFiles = (files: FileList) => {
    const nextAttachments: DraftAttachment[] = Array.from(files).map((file) => {
      const kind: MessageAttachmentKind = file.type.startsWith("image/") ? "image" : "file";
      return {
        id: `draft_${crypto.randomUUID()}`,
        file,
        name: file.name,
        size: file.size,
        mimeType: file.type || "application/octet-stream",
        kind,
        previewUrl: kind === "image" ? URL.createObjectURL(file) : undefined,
      };
    });

    setComposerAttachments((prev) => [...prev, ...nextAttachments]);
  };

  const onRemoveAttachment = (attachmentId: string) => {
    setComposerAttachments((prev) => {
      const target = prev.find((attachment) => attachment.id === attachmentId);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((attachment) => attachment.id !== attachmentId);
    });
  };

  const handleNewChat = () => {
    revokeDraftAttachments(composerAttachments);
    revokeMessageAttachments(messages);
    setMessages([]);
    setComposerText("");
    setComposerAttachments([]);
    setSessionId(null);
    setApiError(null);
    setSidebarOpen(false);
  };

  const handleSend = async () => {
    const content = composerText.trim();
    if (isResponding || (!content && composerAttachments.length === 0)) {
      return;
    }

    const attachmentsForMessage = composerAttachments.map(toMessageAttachment);
    const userMessage = createUserMessage(content, {
      attachments: attachmentsForMessage,
    });
    const backendPayload = buildBackendMessagePayload(content, attachmentsForMessage);
    const pendingAssistantMessage = createAssistantMessage("", {
      format: "text",
      isPending: true,
    });

    setComposerAttachments([]);
    setComposerText("");
    setMessages((prev) => [...prev, userMessage, pendingAssistantMessage]);
    setApiError(null);

    setIsResponding(true);
    try {
      let activeSessionId = sessionId;

      if (!activeSessionId) {
        const session = await createSession({
          title: "Web chat",
          metadata: { source: "web", user_id: currentUser.id },
        });
        activeSessionId = session.id;
        setSessionId(session.id);
      }

      let response;
      try {
        response = await sendChat({
          sessionId: activeSessionId,
          message: backendPayload,
        });
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          const replacementSession = await createSession({
            title: "Web chat",
            metadata: { source: "web", user_id: currentUser.id },
          });
          setSessionId(replacementSession.id);
          response = await sendChat({
            sessionId: replacementSession.id,
            message: backendPayload,
          });
        } else {
          throw error;
        }
      }

      await streamAssistantMessage(pendingAssistantMessage.id, response.answer);
      setIsBackendHealthy(true);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Something went wrong while contacting the backend.";
      setMessages((prev) =>
        prev.map((message) =>
          message.id === pendingAssistantMessage.id
            ? { ...message, content: `Error: ${errorMessage}`, format: "text", isPending: false }
            : message,
        ),
      );

      if (error instanceof Error) {
        setApiError(error.message);
      } else {
        setApiError("Something went wrong while contacting the backend.");
      }
      setIsBackendHealthy(false);
    } finally {
      setIsResponding(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-b from-[#0a0f1f] via-[#0d1428] to-[#070b16] text-white">
      <Sidebar
        user={currentUser}
        isMobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSettingsClick={() => window.alert("Settings is coming soon.")}
        onLogoutClick={() => window.alert("Logout is a placeholder action.")}
      />

      <main className="flex min-w-0 flex-1 flex-col bg-white/[0.02] md:ml-0">
        <ChatHeader onOpenSidebar={() => setSidebarOpen(true)} />
        <div className="px-4 pt-3 md:px-8">
          {isBackendHealthy === false || apiError ? (
            <p className="rounded-lg border border-rose-300/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">
              {apiError ?? "Backend connection failed."}
            </p>
          ) : (
            <p className="text-xs text-white/50">
              {isBackendHealthy ? "Connected to backend API" : "Checking backend health..."}
            </p>
          )}
        </div>
        <MessageList messages={messages} />
        <Composer
          text={composerText}
          attachments={composerAttachments}
          disabled={isResponding}
          onTextChange={setComposerText}
          onPickFiles={onPickFiles}
          onRemoveAttachment={onRemoveAttachment}
          onSend={handleSend}
        />
      </main>
    </div>
  );
}
