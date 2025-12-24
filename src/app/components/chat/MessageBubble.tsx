"use client";

import { Message } from "@/types/chat";
import { useState } from "react";

type Props = {
  message: Message;
  isMe: boolean;
  showAvatar: boolean;
  onReact: (e: React.MouseEvent) => void;
};

export default function MessageBubble({
  message,
  isMe,
  showAvatar,
  onReact,
}: Props) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className={`flex gap-3 min-w-0 ${isMe ? "flex-row-reverse" : ""}`}>
      {/* Avatar */}
      <div className={`w-10 h-10 shrink-0 ${showAvatar ? "" : "invisible"} sm:w-8 sm:h-8`}>
        {!isMe && showAvatar && (
          <div className="w-full h-full bg-gradient-to-br from-gray-500 to-gray-700 rounded-full flex items-center justify-center text-xs font-medium text-white shadow-sm ring-1 ring-black/10">
            {message.username?.slice(0, 2).toUpperCase() || "??"}
          </div>
        )}
      </div>

      {/* Bubble wrapper */}
      <div className={`flex flex-col ${isMe ? "items-end" : "items-start"} max-w-[70%] sm:max-w-[65%]`}>
        {/* Message content */}
        <div
          className={`
            px-4 py-2.5 sm:px-3 sm:py-2 
            rounded-3xl break-words whitespace-pre-wrap shadow-lg 
            ring-1 ring-black/10
            ${isMe 
              ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white ml-auto rounded-br-xl" 
              : "bg-gradient-to-r from-gray-800 to-gray-900 text-gray-100 rounded-bl-xl"
            }
          `}
          style={{ maxWidth: 'min(280px, 70vw)' }}
        >
          {message.text}
        </div>

        {/* Emoji reaction button with outline icon */}
        <button
          onClick={onReact}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={`
            flex items-center justify-center w-9 h-9 mt-2 
            rounded-full border-2 transition-all duration-200 group
            ${isMe 
              ? "border-blue-400/50 bg-blue-500/10 hover:border-blue-400 hover:bg-blue-500/20" 
              : "border-gray-600/50 bg-gray-800/30 hover:border-gray-500 hover:bg-gray-700/40"
            }
            ${isHovered ? "scale-105 shadow-lg" : "scale-100 shadow-md"}
            ${isMe ? "ml-auto" : ""}
          `}
          aria-label="React with emoji"
        >
          <svg
            className={`
              w-5 h-5 transition-all duration-200
              ${isHovered 
                ? (isMe ? "text-blue-300" : "text-gray-300") 
                : (isMe ? "text-blue-400/70" : "text-gray-500/70")
              }
              group-hover:scale-110
            `}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
