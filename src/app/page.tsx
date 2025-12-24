"use client";

import { useEffect, useState, useRef } from "react";
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../lib/firebase";
import { ref, push, onChildAdded } from "firebase/database";

type Message = {
  text: string;
  senderId?: string;
  username?: string;
  timestamp?: number;
  photoURL?: string;
  reactions?: Record<string, { users: string[]; count: number }>;
};

export default function ChatDemo() {
  const [user, setUser] = useState<any>(null);
  const [uid, setUid] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [emojiPicker, setEmojiPicker] = useState<{ visible: boolean; x: number; y: number; messageIndex: number } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const EMOJIS = [
    "❤️", "👍", "😂", "😮", "😢", "😡", "😍", "🔥", "🎉", "🙌",
    "👎", "🤔", "😎", "✨", "💯", "✅", "🤝", "🥰", "😘", "😋"
  ];

  const getAvatarText = (username?: string) => {
    if (!username || username.trim().length === 0) return 'TR';
    return username.trim().slice(0, 2).toUpperCase();
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setUid(firebaseUser?.uid || "");
      setUsername(firebaseUser?.displayName || "");
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      setUsername(result.user.displayName || "");
      setUid(result.user.uid);
    } catch (error) {
      console.error("Google sign in failed:", error);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUser(null);
    setUsername("");
    setUid("");
    setMessages([]);
  };

  useEffect(() => {
    if (!uid) return;
    const messagesRef = ref(db, "messages/test-room");
    onChildAdded(messagesRef, snapshot => {
      const msg: Message = snapshot.val();
      setMessages(prev => [...prev, msg]);
    });
  }, [uid]);

  const sendMessage = async () => {
    if (!message.trim() || !uid || !user) return;

    const msgRef = ref(db, "messages/test-room");
    await push(msgRef, {
      text: message.trim(),
      senderId: uid,
      username: user.displayName || username.trim(),
      photoURL: user?.photoURL,
      timestamp: Date.now(),
      reactions: {},
    });
    setMessage("");
  };

  // 🆕 Reaction handlers - FIXED
  const toggleEmojiPicker = (e: React.MouseEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    
    if (emojiPicker?.messageIndex === index && emojiPicker.visible) {
      setEmojiPicker(null);
    } else {
      setEmojiPicker({
        visible: true,
        x: rect.left + rect.width / 2 - 100,
        y: rect.bottom + 10,
        messageIndex: index,
      });
    }
  };

  const addReaction = (emoji: string) => {
    const index = emojiPicker?.messageIndex!;
    if (!messages[index] || !uid) return;

    const updatedMessages = [...messages];
    const message = updatedMessages[index];
    const currentReactions = message.reactions || {};
    const reaction = currentReactions[emoji] || { users: [], count: 0 };
    
    if (!reaction.users.includes(uid)) {
      reaction.users.push(uid);
      reaction.count = reaction.users.length;
      updatedMessages[index] = { ...message, reactions: { ...currentReactions, [emoji]: reaction } };
      setMessages(updatedMessages);
    }
    
    setEmojiPicker(null);
  };

  const formatTime = (timestamp?: number) => {
    if (!timestamp) return "Just now";
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="h-screen bg-[#15202b] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#15202b] flex relative" onClick={() => setEmojiPicker(null)}>
      {/* 🆕 FIXED Emoji Picker - Ultra High Z-Index */}
      {emojiPicker?.visible && (
        <div 
          className="fixed z-[9999] bg-[#253341] border border-gray-700 rounded-xl p-3 shadow-2xl backdrop-blur-sm max-h-64 overflow-y-auto"
          style={{ 
            left: `${emojiPicker.x}px`, 
            top: `${emojiPicker.y}px`,
          }}
        >
          <div className="grid grid-cols-5 gap-2">
            {EMOJIS.map((emoji) => {
              const reaction = messages[emojiPicker.messageIndex]?.reactions?.[emoji];
              const hasReacted = reaction?.users.includes(uid);
              return (
                <button
                  key={emoji}
                  onClick={() => addReaction(emoji)}
                  className={`p-3 rounded-lg text-xl flex items-center justify-center transition-all hover:scale-110 hover:bg-gray-700/80 ${
                    hasReacted 
                      ? 'bg-blue-500/30 text-blue-300 ring-2 ring-blue-500/50 scale-105 shadow-lg' 
                      : ''
                  }`}
                  title={emoji}
                >
                  {emoji}
                  {reaction?.count && <span className="text-xs ml-1 bg-black/50 px-1 py-0.5 rounded-full">{reaction.count}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Left Sidebar - EXACTLY SAME */}
      <div className="w-96 border-r border-gray-700 flex flex-col bg-[#15202b]">
        <div className="px-4 py-3 border-b border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-white">Messages</h1>
            {user && (
              <button onClick={handleSignOut} className="p-2 hover:bg-gray-800 rounded-full transition-colors text-red-400 hover:text-red-300">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
            {!user && (
              <div className="flex gap-2">
                <button className="p-2 hover:bg-gray-800 rounded-full transition-colors">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>
                <button className="p-2 hover:bg-gray-800 rounded-full transition-colors">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            )}
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Search Direct Messages"
              className="w-full px-4 py-2 bg-[#253341] rounded-full text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <svg className="w-4 h-4 text-gray-500 absolute right-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 py-3 hover:bg-[#1e2732] cursor-pointer border-l-2 border-blue-500 bg-[#1e2732]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center text-sm font-semibold text-white flex-shrink-0">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="avatar" className="w-full h-full rounded-full object-cover" />
                ) : (
                  getAvatarText(username)
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-white text-sm">Test Room</span>
                  <span className="text-xs text-gray-500">
                    {messages.length > 0 ? formatTime(messages[messages.length - 1]?.timestamp) : 'Now'}
                  </span>
                </div>
                <p className="text-sm text-gray-400 truncate">
                  {messages.length > 0 
                    ? `${messages[messages.length - 1].username || 'You'}: ${messages[messages.length - 1].text.slice(0, 30)}${messages[messages.length - 1].text.length > 30 ? '...' : ''}`
                    : 'No messages yet'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Chat Area - EXACT SAME UI */}
      <div className="flex-1 flex flex-col bg-[#15202b]">
        {!user && (
          <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-[#15202b] rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-700">
              <h2 className="text-xl font-bold mb-2 text-white">Welcome to Test Room</h2>
              <p className="text-gray-400 text-sm mb-6">Click to sign in with Google</p>
              <button onClick={signInWithGoogle} className="w-full px-4 py-3 bg-[#253341] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4 text-white hover:bg-gray-700 transition-colors flex items-center justify-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center px-4 py-3 border-b border-gray-700 bg-[#15202b]">
          <div className="flex items-center flex-1">
            <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center text-sm font-semibold text-white mr-3">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="avatar" className="w-full h-full rounded-full object-cover" />
              ) : (
                getAvatarText(username)
              )}
            </div>
            <div>
              <h1 className="font-bold text-base text-white">Test Room</h1>
              <p className="text-xs text-gray-500">{user ? `@${username}` : 'Sign in to chat'}</p>
            </div>
          </div>
          <button className="p-2 hover:bg-gray-800 rounded-full transition-colors" onClick={user ? handleSignOut : signInWithGoogle}>
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-sm font-medium">{user ? "No messages yet" : "Sign in to chat"}</p>
              <p className="text-xs mt-1 text-gray-600">Send a message to start the conversation</p>
            </div>
          ) : (
            messages.map((m, i) => {
              const isMe = m.senderId === uid;
              const showAvatar = i === 0 || messages[i - 1]?.senderId !== m.senderId;
              const reactions = m.reactions ? Object.entries(m.reactions) : [];
              
              return (
                <div key={i} className={`flex gap-2 mb-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 flex-shrink-0 ${showAvatar ? '' : 'invisible'}`}>
                    {!isMe && showAvatar && (
                      <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-xs font-semibold text-white">
                        {m.photoURL ? (
                          <img src={m.photoURL} alt="avatar" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          getAvatarText(m.username)
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className={`flex flex-col max-w-[65%] ${isMe ? 'items-end' : 'items-start'}`}>
                    {!isMe && showAvatar && (
                      <span className="text-xs font-semibold text-gray-400 mb-1 px-3">
                        {m.username || 'Anonymous'}
                      </span>
                    )}
                    
                    <div className="flex items-end gap-1 group">
                      <div 
                        className={`relative px-4 py-2 rounded-3xl break-words transition-all hover:scale-[1.02] cursor-pointer ${
                          isMe 
                            ? 'bg-blue-500 text-white rounded-br-md' 
                            : 'bg-[#253341] text-white rounded-bl-md'
                        }`}
                      >
                        <span className="text-sm leading-relaxed block pr-8">{m.text}</span>
                        
                        {reactions.length > 0 && (
                          <div className="flex gap-1 mt-1 pb-1">
                            {reactions.map(([emoji, reaction]: [string, any]) => (
                              <span 
                                key={emoji}
                                className={`text-sm flex items-center gap-0.5 px-1 py-0.5 rounded-full ${
                                  reaction.users.includes(uid || '') 
                                    ? 'bg-blue-500/30 text-blue-200' 
                                    : 'text-gray-400 hover:bg-gray-700/50'
                                } cursor-pointer`}
                              >
                                {emoji}
                                {reaction.count > 1 && <span className="text-xs">{reaction.count}</span>}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 🆕 REACTION BUTTON - Clean & Simple */}
                      <button
                        onClick={(e) => toggleEmojiPicker(e, i)}
                        className="p-1.5 hover:bg-gray-700/50 rounded-full transition-all group-hover:scale-110 opacity-0 group-hover:opacity-100 hover:opacity-100 flex-shrink-0"
                        title="Add reaction"
                      >
                        <svg className="w-5 h-5 text-gray-400 group-hover:text-yellow-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </button>
                    </div>
                    
                    <span className="text-xs text-gray-600 mt-0.5 px-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      {formatTime(m.timestamp)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-gray-700 px-4 py-3 bg-[#15202b]">
          <div className="flex items-end gap-2">
            <button className="p-2 text-blue-500 hover:bg-gray-800 rounded-full transition-colors flex-shrink-0" disabled={!user}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
            <button className="p-2 text-blue-500 hover:bg-gray-800 rounded-full transition-colors flex-shrink-0" disabled={!user}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder={user ? "Start a new message" : "Sign in to chat"}
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => { 
                  if (e.key === "Enter" && !e.shiftKey && user) { 
                    e.preventDefault(); 
                    sendMessage(); 
                  } 
                }}
                className="w-full px-4 py-2 bg-[#253341] rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-white placeholder-gray-500"
                disabled={!user}
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={!message.trim() || !user}
              className="p-2 text-blue-500 hover:bg-gray-800 rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
