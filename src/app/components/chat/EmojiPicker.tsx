"use client";

import { useEffect, useRef, useCallback } from "react";

type Props = {
  emojis: string[];
  onSelect: (emoji: string) => void;
  x: number;
  y: number;
  onClose: () => void;
};

export default function EmojiPicker({ 
  emojis = ["😊", "😂", "❤️", "👍", "🎉", "🔥", "😍", "🙌", "👏", "⭐"], 
  onSelect, 
  x, 
  y, 
  onClose 
}: Props) {
  const pickerRef = useRef<HTMLDivElement>(null);

  // Auto-close on outside click - memoized callback
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
      onClose();
    }
  }, [onClose]);

  // Auto-close on Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Dynamic positioning with window resize handling
  useEffect(() => {
    const updatePosition = () => {
      if (pickerRef.current) {
        const rect = pickerRef.current.getBoundingClientRect();
        const maxLeft = window.innerWidth - rect.width - 8;
        const maxTop = window.innerHeight - rect.height - 8;
        
        pickerRef.current.style.left = `${Math.max(8, Math.min(x - 140, maxLeft))}px`;
        pickerRef.current.style.top = `${Math.max(8, Math.min(y + 40, maxTop))}px`;
      }
    };

    // Initial position + resize listener
    updatePosition();
    window.addEventListener("resize", updatePosition);
    return () => window.removeEventListener("resize", updatePosition);
  }, [x, y]);

  return (
    <div
      ref={pickerRef}
      className="fixed z-[9999] bg-[#253341] border border-gray-700 rounded-xl p-4 shadow-2xl min-w-[280px] backdrop-blur-sm"
      style={{ 
        left: Math.max(8, Math.min(x - 140, window.innerWidth - 288)), 
        top: Math.max(8, Math.min(y + 40, window.innerHeight - 328)) 
      }}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
        aria-label="Close emoji picker"
      >
        ×
      </button>
      
      <div className="grid grid-cols-6 gap-2.5 pt-2 pb-3">
        {emojis.map((emoji) => (
          <button
            key={emoji}
            onClick={() => {
              onSelect(emoji);
              onClose();
            }}
            className="p-2.5 text-2xl hover:bg-gray-700/70 active:bg-gray-600 rounded-xl w-14 h-14 flex items-center justify-center mx-auto transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 group hover:scale-105"
            aria-label={`Select ${emoji} emoji`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
