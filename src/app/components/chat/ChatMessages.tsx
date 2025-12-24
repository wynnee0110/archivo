"use client";

import { Message } from "@/types/chat";
import MessageBubble from "./MessageBubble";

type Props = {
  messages: Message[];
  uid: string;
  onReact: (e: React.MouseEvent, index: number) => void;
};

export default function ChatMessages({ messages, uid, onReact }: Props) {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      {messages.map((m, i) => {
        const isMe = m.senderId === uid;
        const showAvatar = i === 0 || messages[i - 1].senderId !== m.senderId;

        return (
          <MessageBubble
            key={i}
            message={m}
            isMe={isMe}
            showAvatar={showAvatar}
            onReact={(e) => onReact(e, i)}
          />
        );
      })}
    </div>
  );
}
