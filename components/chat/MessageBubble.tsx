"use client";

import { Fragment, type ReactNode, useState } from "react";
import type { Message } from "@/lib/types";
import { CopyIcon } from "@/components/ui/icons";

type MessageBubbleProps = {
  message: Message;
};

type Segment =
  | { type: "text"; content: string }
  | { type: "code"; content: string; language?: string };

type TableData = {
  headers: string[];
  rows: string[][];
};

function splitMarkdownSegments(content: string): Segment[] {
  const segments: Segment[] = [];
  const regex = /```([a-zA-Z0-9_-]+)?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(content);

  while (match) {
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        content: content.slice(lastIndex, match.index),
      });
    }

    segments.push({
      type: "code",
      language: match[1],
      content: match[2].trim(),
    });

    lastIndex = regex.lastIndex;
    match = regex.exec(content);
  }

  if (lastIndex < content.length) {
    segments.push({
      type: "text",
      content: content.slice(lastIndex),
    });
  }

  return segments;
}

function renderInline(content: string): ReactNode[] {
  const regex = /(\[[^\]]+\]\((https?:\/\/[^\s)]+)\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(content);

  while (match) {
    if (match.index > lastIndex) {
      parts.push(content.slice(lastIndex, match.index));
    }

    const token = match[0];

    if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={`inline_code_${match.index}`}
          className="rounded-md border border-white/20 bg-black/25 px-1.5 py-0.5 font-mono text-[0.85em] text-cyan-100"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={`inline_bold_${match.index}`} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={`inline_italic_${match.index}`} className="italic text-white/95">
          {token.slice(1, -1)}
        </em>,
      );
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={`inline_link_${match.index}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noreferrer"
            className="text-cyan-200 underline decoration-cyan-300/70 underline-offset-2 hover:text-cyan-100"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        parts.push(token);
      }
    }

    lastIndex = regex.lastIndex;
    match = regex.exec(content);
  }

  if (lastIndex < content.length) {
    parts.push(content.slice(lastIndex));
  }

  return parts;
}

function parseTable(lines: string[], startIndex: number): { table: TableData; nextIndex: number } | null {
  const headerLine = lines[startIndex];
  const dividerLine = lines[startIndex + 1];

  if (!headerLine || !dividerLine) {
    return null;
  }

  if (!headerLine.includes("|") || !dividerLine.includes("|")) {
    return null;
  }

  const dividerCells = dividerLine
    .split("|")
    .map((cell) => cell.trim())
    .filter(Boolean);

  if (
    dividerCells.length === 0 ||
    !dividerCells.every((cell) => /^:?-{3,}:?$/.test(cell.replace(/\s+/g, "")))
  ) {
    return null;
  }

  const parseCells = (row: string) =>
    row
      .split("|")
      .map((cell) => cell.trim())
      .filter((_, index, arr) => !(index === 0 && arr[index] === "") && !(index === arr.length - 1 && arr[index] === ""));

  const headers = parseCells(headerLine);
  const rows: string[][] = [];
  let i = startIndex + 2;

  while (i < lines.length && lines[i].includes("|")) {
    const cells = parseCells(lines[i]);
    if (cells.length > 0) {
      rows.push(cells);
    }
    i += 1;
  }

  return {
    table: { headers, rows },
    nextIndex: i,
  };
}

function renderTextBlock(content: string): ReactNode {
  const lines = content
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line, index, arr) => !(line === "" && arr[index - 1] === ""));

  const nodes: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]?.trim();

    if (!line) {
      i += 1;
      continue;
    }

    const tableParsed = parseTable(lines, i);
    if (tableParsed) {
      nodes.push(
        <div key={`tbl_${i}`} className="overflow-x-auto rounded-lg border border-white/15 bg-black/20">
          <table className="min-w-full text-left text-sm text-white/90">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-white/80">
              <tr>
                {tableParsed.table.headers.map((header) => (
                  <th key={`th_${header}`} className="px-3 py-2 font-medium">
                    {renderInline(header)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableParsed.table.rows.map((row, rowIndex) => (
                <tr key={`tr_${rowIndex}`} className="border-t border-white/10">
                  {row.map((cell, cellIndex) => (
                    <td key={`td_${rowIndex}_${cellIndex}`} className="px-3 py-2">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      i = tableParsed.nextIndex;
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const headingClass =
        level <= 2
          ? "text-base font-semibold text-white"
          : level <= 4
            ? "text-sm font-semibold text-white"
            : "text-sm font-medium text-white/95";

      nodes.push(
        <p key={`heading_${i}`} className={headingClass}>
          {renderInline(headingText)}
        </p>,
      );
      i += 1;
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }

      nodes.push(
        <ul key={`ul_${i}`} className="list-disc space-y-1.5 pl-5 text-sm text-white/[0.88]">
          {listItems.map((item, idx) => (
            <li key={`ul_item_${idx}`}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }

      nodes.push(
        <ol key={`ol_${i}`} className="list-decimal space-y-1.5 pl-5 text-sm text-white/[0.88]">
          {listItems.map((item, idx) => (
            <li key={`ol_item_${idx}`}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    if (line.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }

      nodes.push(
        <blockquote
          key={`quote_${i}`}
          className="border-l-2 border-cyan-300/60 bg-white/[0.04] pl-3 text-sm italic text-white/80"
        >
          {renderInline(quoteLines.join(" "))}
        </blockquote>,
      );
      continue;
    }

    if (/^---+$/.test(line)) {
      nodes.push(<hr key={`hr_${i}`} className="border-white/15" />);
      i += 1;
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6})\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith(">") &&
      !/^---+$/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }

    nodes.push(
      <p key={`p_${i}`} className="text-sm leading-relaxed text-white/[0.88]">
        {renderInline(paragraphLines.join(" "))}
      </p>,
    );
  }

  return nodes.map((node, index) => <Fragment key={`part_${index}`}>{node}</Fragment>);
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[75%] space-y-3 rounded-2xl rounded-br-md border border-white/25 bg-gradient-to-br from-cyan-300/45 via-sky-400/50 to-blue-500/65 px-4 py-3 text-sm leading-relaxed text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_14px_35px_rgba(18,45,120,0.35)] backdrop-blur-2xl">
          {message.attachments && message.attachments.length > 0 ? (
            <div className="space-y-2">
              {message.attachments.map((attachment) =>
                attachment.kind === "image" && attachment.previewUrl ? (
                  <div key={attachment.id} className="overflow-hidden rounded-xl border border-white/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={attachment.previewUrl}
                      alt={attachment.name}
                      className="max-h-56 w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    key={attachment.id}
                    className="flex items-center gap-2 rounded-lg border border-white/30 bg-white/15 px-2.5 py-2"
                  >
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-white/20 text-[10px] font-semibold text-white/90">
                      FILE
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs text-white">{attachment.name}</p>
                      <p className="text-[10px] text-white/75">
                        {(attachment.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                ),
              )}
            </div>
          ) : null}

          {message.content ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
          ) : null}
        </div>
      </div>
    );
  }

  const segments =
    message.format === "markdown"
      ? splitMarkdownSegments(message.content)
      : [{ type: "text" as const, content: message.content }];

  return (
    <div className="flex justify-start">
      <div className="max-w-[75%] space-y-3 rounded-2xl rounded-bl-md border border-white/20 bg-white/[0.11] px-4 py-3 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-2xl">
        {message.isPending ? (
          <div className="flex items-center gap-2 py-1">
            <span className="h-2.5 w-2.5 rounded-full bg-white/55 animate-pulse [animation-delay:0ms]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/55 animate-pulse [animation-delay:200ms]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/55 animate-pulse [animation-delay:400ms]" />
          </div>
        ) : null}

        {!message.isPending
          ? segments.map((segment, index) => {
          if (segment.type === "code") {
            return (
              <div
                key={`code_${index}`}
                className="overflow-hidden rounded-xl border border-white/15 bg-black/[0.28] backdrop-blur-xl"
              >
                {segment.language ? (
                  <div className="border-b border-white/10 px-3 py-2 text-xs uppercase tracking-widest text-white/45">
                    {segment.language}
                  </div>
                ) : null}
                <pre className="overflow-x-auto p-3 text-xs leading-relaxed text-slate-100">
                  <code>{segment.content}</code>
                </pre>
              </div>
            );
          }

          return (
            <div key={`text_${index}`} className="space-y-2">
              {renderTextBlock(segment.content)}
            </div>
          );
            })
          : null}

        {!message.isPending ? (
          <div className="flex items-center justify-end pt-1">
          <button
            type="button"
            aria-label={copied ? "Copied" : "Copy answer"}
            title={copied ? "Copied" : "Copy answer"}
            onClick={async () => {
              try {
                await copyText(message.content);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1300);
              } catch {
                setCopied(false);
              }
            }}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border text-white/85 transition ${
              copied
                ? "border-emerald-300/40 bg-emerald-400/20 text-emerald-100"
                : "border-white/20 bg-white/[0.08] hover:bg-white/[0.14]"
            }`}
          >
            <CopyIcon className="h-4 w-4" />
          </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
