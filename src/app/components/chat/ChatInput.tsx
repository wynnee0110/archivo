"use client";

type Props = {
  message: string;
  setMessage: (v: string) => void;
  sendMessage: () => void;
  disabled: boolean;
};

export default function ChatInput({
  message,
  setMessage,
  sendMessage,
  disabled,
}: Props) {
  return (
    <div className="shrink-0 border-t border-gray-700 px-4 py-3 bg-[#15202b]">
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        disabled={disabled}
        className="w-full bg-[#253341] rounded-full px-4 py-2 text-white outline-none"
        placeholder="Start a new message"
      />
    </div>
  );
}
