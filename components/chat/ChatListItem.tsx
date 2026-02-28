import type { Chat } from "@/lib/types";

type ChatListItemProps = {
  chat: Chat;
  isSelected: boolean;
  onSelect: (chatId: string) => void;
};

export function ChatListItem({ chat, isSelected, onSelect }: ChatListItemProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(chat.id)}
      className={`group relative w-full rounded-xl px-3 py-2 text-left text-sm transition ${
        isSelected
          ? "bg-white/[0.12] text-white"
          : "text-white/70 hover:bg-white/[0.08] hover:text-white"
      }`}
    >
      {isSelected ? (
        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-blue-400" aria-hidden="true" />
      ) : null}
      <span className="block truncate">{chat.title}</span>
    </button>
  );
}
