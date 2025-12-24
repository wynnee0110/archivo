"use client";

type Props = {
  username?: string;
  onLogout: () => void;
};

export default function ChatHeader({ username, onLogout }: Props) {
  return (
    <div className="flex items-center px-4 py-3 border-b border-gray-700 sticky top-0 bg-[#1E2A38] z-10">
      <div className="flex-1">
        <h1 className="text-white font-bold">Test Room</h1>
        <p className="text-gray-500 text-xs">@{username}</p>
      </div>
      <button onClick={onLogout} className="text-red-400">
        Logout
      </button>
    </div>
  );
}
