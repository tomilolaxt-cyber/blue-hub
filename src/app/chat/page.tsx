"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

interface UserData {
  id: string;
  username: string;
  displayName: string;
  role: "admin" | "user";
}

interface Message {
  id: string;
  from: string;
  to: string;
  content: string;
  timestamp: number;
  type: "text" | "system" | "ai";
}

const ONLINE_USERS = [
  "Tomilola", "Oluwatomi", "Aisha", "Augustine", "Ayomikun",
  "Azuu", "Jadesola", "Khalid", "Oghenekome", "Michelle",
  "Mohammed", "Nadine", "Semilola", "Tehila", "Oluwatenor",
  "Oluwatobiloba", "Yani", "Zinachimdi", "Zuriel"
];

export default function ChatPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [activeChat, setActiveChat] = useState<string>("general");
  const [aiLoading, setAiLoading] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("5blue_user");
    if (!stored) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(stored));
  }, [router]);

  // Poll for messages
  useEffect(() => {
    if (!user) return;
    fetchMessages();
    const interval = setInterval(fetchMessages, 2000);
    return () => clearInterval(interval);
  }, [user, activeChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchMessages = async () => {
    if (!user) return;
    try {
      const params = new URLSearchParams({
        channel: activeChat,
        user: user.username,
      });
      const res = await fetch(`/api/messages?${params}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error("Failed to fetch messages:", err);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;

    const content = input.trim();
    setInput("");

    if (activeChat === "ai") {
      // Send to AI
      setAiLoading(true);
      // Add user message locally
      const userMsg: Message = {
        id: `local_${Date.now()}`,
        from: user.username,
        to: "ai",
        content,
        timestamp: Date.now(),
        type: "text",
      };
      setMessages(prev => [...prev, userMsg]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: content, username: user.username }),
        });
        const data = await res.json();
        const aiMsg: Message = {
          id: `ai_${Date.now()}`,
          from: "5Blue AI",
          to: user.username,
          content: data.reply || data.error || "Something went wrong",
          timestamp: Date.now(),
          type: "ai",
        };
        setMessages(prev => [...prev, aiMsg]);
      } catch {
        const errMsg: Message = {
          id: `err_${Date.now()}`,
          from: "5Blue AI",
          to: user.username,
          content: "⚠️ Couldn't reach AI. Try again.",
          timestamp: Date.now(),
          type: "ai",
        };
        setMessages(prev => [...prev, errMsg]);
      }
      setAiLoading(false);
    } else {
      // Send to general or DM
      try {
        await fetch("/api/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            from: user.username,
            to: activeChat,
            content,
          }),
        });
        fetchMessages();
      } catch {
        console.error("Failed to send");
      }
    }
  };

  const handleAdminAction = async (action: string, target?: string, content?: string) => {
    if (!user) return;
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          adminUsername: user.username,
          target,
          content,
        }),
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        alert(data.message || "Done!");
        fetchMessages();
      }
    } catch {
      alert("Admin action failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("5blue_user");
    router.push("/login");
  };

  if (!user) return null;

  return (
    <div className="h-screen flex bg-slate-900">
      {/* Sidebar */}
      <aside
        className={`${showSidebar ? "w-72" : "w-0"} transition-all duration-300 overflow-hidden bg-slate-800/80 border-r border-slate-700/50 flex flex-col`}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-700/50">
          <h1 className="text-xl font-bold text-blue-400">5BlueChat</h1>
          <p className="text-xs text-slate-400 mt-1">
            Logged in as <span className="text-blue-300">{user.displayName}</span>
            {user.role === "admin" && (
              <span className="ml-1 px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded text-[10px] uppercase">
                Admin
              </span>
            )}
          </p>
        </div>

        {/* Channels */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
              Channels
            </p>
            <button
              onClick={() => setActiveChat("general")}
              className={`w-full text-left px-3 py-2 rounded-lg mb-1 transition ${
                activeChat === "general"
                  ? "bg-blue-600/20 text-blue-300"
                  : "text-slate-300 hover:bg-slate-700/50"
              }`}
            >
              # general
            </button>
            <button
              onClick={() => { setActiveChat("ai"); setMessages([]); }}
              className={`w-full text-left px-3 py-2 rounded-lg mb-1 transition ${
                activeChat === "ai"
                  ? "bg-purple-600/20 text-purple-300"
                  : "text-slate-300 hover:bg-slate-700/50"
              }`}
            >
              🤖 5Blue AI
            </button>
          </div>

          <div className="p-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
              Direct Messages
            </p>
            {ONLINE_USERS.filter(u => u !== user.username).map(name => (
              <button
                key={name}
                onClick={() => setActiveChat(name)}
                className={`w-full text-left px-3 py-2 rounded-lg mb-0.5 transition flex items-center gap-2 ${
                  activeChat === name
                    ? "bg-blue-600/20 text-blue-300"
                    : "text-slate-300 hover:bg-slate-700/50"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-green-400"></span>
                <span className="text-sm truncate">{name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom actions */}
        <div className="p-3 border-t border-slate-700/50 space-y-1">
          {user.role === "admin" && (
            <button
              onClick={() => setShowAdmin(!showAdmin)}
              className="w-full text-left px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition text-sm"
            >
              ⚡ Admin Panel
            </button>
          )}
          <button
            onClick={logout}
            className="w-full text-left px-3 py-2 rounded-lg text-slate-400 hover:bg-slate-700/50 transition text-sm"
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        {/* Chat header */}
        <header className="h-14 border-b border-slate-700/50 flex items-center px-4 gap-3 bg-slate-800/40">
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="text-slate-400 hover:text-white transition"
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
          <div>
            <h2 className="text-white font-semibold">
              {activeChat === "general" && "# general"}
              {activeChat === "ai" && "🤖 5Blue AI"}
              {activeChat !== "general" && activeChat !== "ai" && `💬 ${activeChat}`}
            </h2>
          </div>
        </header>

        {/* Admin Panel (overlay) */}
        {showAdmin && user.role === "admin" && (
          <AdminPanel onAction={handleAdminAction} onClose={() => setShowAdmin(false)} />
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="text-center text-slate-500 mt-20">
              {activeChat === "ai"
                ? "Start a conversation with 5Blue AI!"
                : "No messages yet. Say something!"}
            </div>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`message-enter flex ${
                msg.from === user.username ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                  msg.type === "system"
                    ? "bg-slate-700/50 text-slate-300 text-center text-sm italic max-w-full w-full"
                    : msg.type === "ai"
                    ? "bg-purple-600/20 border border-purple-500/30 text-purple-100"
                    : msg.from === user.username
                    ? "bg-blue-600 text-white"
                    : "bg-slate-700 text-slate-100"
                }`}
              >
                {msg.from !== user.username && msg.type !== "system" && (
                  <p className="text-xs font-semibold text-blue-300 mb-1">{msg.from}</p>
                )}
                <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                <p className="text-[10px] text-slate-400 mt-1 text-right">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          ))}
          {aiLoading && (
            <div className="flex justify-start">
              <div className="bg-purple-600/20 border border-purple-500/30 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></span>
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={sendMessage} className="p-4 border-t border-slate-700/50 bg-slate-800/40">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                activeChat === "ai"
                  ? "Ask 5Blue AI anything..."
                  : `Message ${activeChat}...`
              }
              className="flex-1 px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            <button
              type="submit"
              disabled={!input.trim() || aiLoading}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition"
            >
              Send
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

// Admin Panel Component
function AdminPanel({
  onAction,
  onClose,
}: {
  onAction: (action: string, target?: string, content?: string) => void;
  onClose: () => void;
}) {
  const [banTarget, setBanTarget] = useState("");
  const [broadcastMsg, setBroadcastMsg] = useState("");

  return (
    <div className="absolute top-14 right-0 z-50 w-80 bg-slate-800 border border-red-500/30 rounded-bl-2xl shadow-2xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-red-400 font-bold text-sm">⚡ Admin Commands</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
      </div>

      {/* Ban user */}
      <div className="space-y-1">
        <label className="text-xs text-slate-400">Ban / Unban User</label>
        <div className="flex gap-1">
          <input
            value={banTarget}
            onChange={e => setBanTarget(e.target.value)}
            placeholder="Username"
            className="flex-1 px-2 py-1.5 bg-slate-700 rounded text-sm text-white border border-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500"
          />
          <button
            onClick={() => { onAction("ban", banTarget); setBanTarget(""); }}
            className="px-2 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs rounded font-semibold"
          >
            Ban
          </button>
          <button
            onClick={() => { onAction("unban", banTarget); setBanTarget(""); }}
            className="px-2 py-1.5 bg-green-600 hover:bg-green-500 text-white text-xs rounded font-semibold"
          >
            Unban
          </button>
        </div>
      </div>

      {/* Broadcast */}
      <div className="space-y-1">
        <label className="text-xs text-slate-400">Broadcast Message</label>
        <div className="flex gap-1">
          <input
            value={broadcastMsg}
            onChange={e => setBroadcastMsg(e.target.value)}
            placeholder="Message to everyone"
            className="flex-1 px-2 py-1.5 bg-slate-700 rounded text-sm text-white border border-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            onClick={() => { onAction("broadcast", undefined, broadcastMsg); setBroadcastMsg(""); }}
            className="px-2 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded font-semibold"
          >
            Send
          </button>
        </div>
      </div>

      {/* Quick actions */}
      <div className="space-y-1">
        <label className="text-xs text-slate-400">Quick Actions</label>
        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => onAction("banned-list")}
            className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs rounded"
          >
            View Banned
          </button>
          <button
            onClick={() => {
              if (confirm("Clear ALL messages? This cannot be undone.")) {
                onAction("clear-all");
              }
            }}
            className="px-2 py-1 bg-red-900/50 hover:bg-red-800/50 text-red-300 text-xs rounded"
          >
            Clear All Msgs
          </button>
          <button
            onClick={() => onAction("user-list")}
            className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs rounded"
          >
            User List
          </button>
        </div>
      </div>
    </div>
  );
}
