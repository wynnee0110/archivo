"use client";

type Chat = {
  id: string;
  name: string;
  lastMessage?: string;
};

type Props = {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
};

export default function ChatSidebar({
  chats,
  activeChatId,
  onSelectChat,
}: Props) {
  return (
    <aside className="h-full w-[320px] shrink-0 border-r border-gray-700 bg-[#15202b] overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-700 text-white font-semibold">
        Messages
      </div>

      {/* Chat list */}
      <div>
        {chats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`w-full text-left px-4 py-3 flex flex-col gap-1
              hover:bg-[#253341] transition
              ${activeChatId === chat.id ? "bg-[#1d2a35]" : ""}
            `}
          >
            <span className="text-white font-medium truncate">
              {chat.name}
            </span>

            {chat.lastMessage && (
              <span className="text-sm text-gray-400 truncate">
                {chat.lastMessage}
              </span>
            )}
          </button>
        ))}
      </div>
    </aside>
  );
}
