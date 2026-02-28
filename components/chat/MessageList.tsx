"use client";

import { useEffect, useRef } from "react";
import type { Message } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";

type MessageListProps = {
  messages: Message[];
};

export function MessageList({ messages }: MessageListProps) {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  return (
    <section className="flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8">
      {messages.length === 0 ? (
        <div className="flex h-full items-center justify-center">
          <p className="bg-gradient-to-br from-cyan-100 via-slate-100 to-blue-200 bg-clip-text text-4xl font-semibold text-transparent drop-shadow-[0_10px_30px_rgba(126,195,255,0.25)]">
            Hi Sayan!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          <div ref={endRef} />
        </div>
      )}
    </section>
  );
}
