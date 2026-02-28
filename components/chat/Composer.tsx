"use client";

import { useRef } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { MicIcon, PaperclipIcon, SendIcon, SlidersIcon, XIcon } from "@/components/ui/icons";
import type { MessageAttachmentKind } from "@/lib/types";

export type DraftAttachment = {
  id: string;
  file: File;
  name: string;
  size: number;
  mimeType: string;
  kind: MessageAttachmentKind;
  previewUrl?: string;
};

type ComposerProps = {
  text: string;
  attachments: DraftAttachment[];
  disabled?: boolean;
  onTextChange: (value: string) => void;
  onPickFiles: (files: FileList) => void;
  onRemoveAttachment: (attachmentId: string) => void;
  onSend: () => void;
};

function formatFileSize(size: number): string {
  if (size < 1024) {
    return `${size} B`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function Composer({
  text,
  attachments,
  disabled = false,
  onTextChange,
  onPickFiles,
  onRemoveAttachment,
  onSend,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resizeTextarea = () => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`;
  };

  const canSend = Boolean(text.trim() || attachments.length > 0);

  return (
    <div className="border-t border-white/15 bg-white/[0.03] px-4 py-4 backdrop-blur-xl md:px-8 md:py-6">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(event) => {
          if (event.target.files && event.target.files.length > 0) {
            onPickFiles(event.target.files);
            event.currentTarget.value = "";
          }
        }}
      />

      <div className="rounded-2xl border border-white/20 bg-white/[0.1] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.33),0_20px_45px_rgba(5,12,30,0.35)] backdrop-blur-2xl">
        {attachments.length > 0 ? (
          <div className="mb-3 flex flex-wrap gap-2">
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/[0.08] px-2 py-1"
              >
                {attachment.kind === "image" && attachment.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={attachment.previewUrl}
                    alt={attachment.name}
                    className="h-8 w-8 rounded-md object-cover"
                  />
                ) : (
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/15 text-xs text-white/80">
                    FILE
                  </span>
                )}
                <div className="max-w-[180px]">
                  <p className="truncate text-xs text-white">{attachment.name}</p>
                  <p className="text-[10px] text-white/55">{formatFileSize(attachment.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveAttachment(attachment.id)}
                  aria-label={`Remove ${attachment.name}`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-white/70 transition hover:bg-white/15 hover:text-white"
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : null}

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <IconButton
              label="Attach file"
              onClick={() => fileInputRef.current?.click()}
              className="h-8 w-8 rounded-lg"
            >
              <PaperclipIcon className="h-4 w-4" />
            </IconButton>
            <IconButton label="Voice" className="h-8 w-8 rounded-lg">
              <MicIcon className="h-4 w-4" />
            </IconButton>
            <IconButton label="Tune" className="h-8 w-8 rounded-lg">
              <SlidersIcon className="h-4 w-4" />
            </IconButton>
          </div>

          <textarea
            ref={textareaRef}
            value={text}
            disabled={disabled}
            onChange={(event) => {
              onTextChange(event.target.value);
              resizeTextarea();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (!disabled && canSend) {
                  onSend();
                }
              }
            }}
            rows={1}
            placeholder="Message Gemini..."
            className="max-h-[140px] min-h-[40px] flex-1 resize-none bg-transparent px-1 py-2 text-sm leading-6 text-white placeholder:text-white/55 focus:outline-none"
          />

          <button
            type="button"
            onClick={onSend}
            disabled={disabled || !canSend}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-cyan-300/50 via-sky-400/60 to-blue-500/70 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_30px_rgba(18,46,120,0.4)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send message"
          >
            <SendIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
