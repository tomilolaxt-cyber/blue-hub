export interface Message {
  id: string;
  from: string;
  to: string; // username or "ai" for AI chat, or "general" for group
  content: string;
  timestamp: number;
  type: "text" | "system" | "ai";
}

// In-memory message store (resets on server restart)
// In production, use a real database
let messages: Message[] = [
  {
    id: "welcome",
    from: "system",
    to: "general",
    content: "Welcome to 5BlueChat! Start chatting with your friends or talk to the AI assistant.",
    timestamp: Date.now(),
    type: "system",
  },
];

let bannedUsers: Set<string> = new Set();

export function getMessages(channel: string, limit = 50): Message[] {
  return messages
    .filter(m => m.to === channel || m.from === channel)
    .slice(-limit);
}

export function getDirectMessages(user1: string, user2: string, limit = 50): Message[] {
  return messages
    .filter(
      m =>
        (m.from === user1 && m.to === user2) ||
        (m.from === user2 && m.to === user1)
    )
    .slice(-limit);
}

export function getGeneralMessages(limit = 50): Message[] {
  return messages.filter(m => m.to === "general").slice(-limit);
}

export function addMessage(msg: Omit<Message, "id">): Message {
  const newMsg: Message = { ...msg, id: `msg_${Date.now()}_${Math.random().toString(36).slice(2)}` };
  messages.push(newMsg);
  return newMsg;
}

export function deleteMessage(id: string): boolean {
  const index = messages.findIndex(m => m.id === id);
  if (index !== -1) {
    messages.splice(index, 1);
    return true;
  }
  return false;
}

export function clearAllMessages(): void {
  messages = [];
}

export function banUser(username: string): void {
  bannedUsers.add(username.toLowerCase());
}

export function unbanUser(username: string): void {
  bannedUsers.delete(username.toLowerCase());
}

export function isUserBanned(username: string): boolean {
  return bannedUsers.has(username.toLowerCase());
}

export function getBannedUsers(): string[] {
  return Array.from(bannedUsers);
}

export function broadcast(from: string, content: string): Message {
  return addMessage({
    from,
    to: "general",
    content: `📢 BROADCAST: ${content}`,
    timestamp: Date.now(),
    type: "system",
  });
}
