import { CHAT_GROUP_LABELS } from "@/lib/utils";
import type { Chat, ChatGroup } from "@/lib/types";
import { ChatListItem } from "./ChatListItem";

type SidebarSectionProps = {
  group: ChatGroup;
  chats: Chat[];
  selectedChatId: string;
  onSelectChat: (chatId: string) => void;
};

export function SidebarSection({
  group,
  chats,
  selectedChatId,
  onSelectChat,
}: SidebarSectionProps) {
  return (
    <section className="space-y-2">
      <h3 className="px-1 text-[11px] font-semibold tracking-[0.15em] text-white/45">
        {CHAT_GROUP_LABELS[group]}
      </h3>
      <div className="space-y-1">
        {chats.map((chat) => (
          <ChatListItem
            key={chat.id}
            chat={chat}
            isSelected={chat.id === selectedChatId}
            onSelect={onSelectChat}
          />
        ))}
      </div>
    </section>
  );
}
