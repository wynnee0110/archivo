"use client";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen bg-[#15202b] flex overflow-hidden">
      {children}
    </div>
  );
}
