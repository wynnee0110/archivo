"use client";

import { useEffect, useState } from "react";
import { ref, push, onChildAdded } from "firebase/database";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";

import ChatLayout from "@/app/components/chat/ChatLayout";
import ChatSidebar from "@/app/components/chat/ChatSidebar";
import ChatHeader from "@/app/components/chat/ChatHeader";
import ChatMessages from "@/app/components/chat/ChatMessages";
import ChatInput from "@/app/components/chat/ChatInput";

import { Message } from "@/types/chat";
import { logout } from "@/lib/auth";

export default function ChatPage() {
  const [user, setUser] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    onAuthStateChanged(auth, setUser);

    onChildAdded(ref(db, "messages/test-room"), (snap) => {
      setMessages((prev) => [...prev, snap.val()]);
    });
  }, []);

  const sendMessage = async () => {
    if (!message.trim() || !user) return;

    await push(ref(db, "messages/test-room"), {
      text: message,
      senderId: user.uid,
      username: user.displayName,
      timestamp: Date.now(),
    });

    setMessage("");
  };

  return (
    <ChatLayout>
      {/* LEFT SIDEBAR */}
      <ChatSidebar
        chats={[
          {
            id: "test-room",
            name: "Test Room",
            lastMessage: "Active chat",
          },
        ]}
        activeChatId="test-room"
        onSelectChat={() => {}}
      />

      {/* RIGHT CHAT */}
      <div className="flex-1 min-w-0 flex flex-col">
        <ChatHeader
          username={user?.displayName}
          onLogout={logout}
        />

        <ChatMessages
          messages={messages}
          uid={user?.uid}
          onReact={() => {}}
        />

        <ChatInput
          message={message}
          setMessage={setMessage}
          sendMessage={sendMessage}
          disabled={!user}
        />
      </div>
    </ChatLayout>
  );
}
