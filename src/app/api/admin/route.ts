import { NextRequest, NextResponse } from "next/server";
import { banUser, unbanUser, getBannedUsers, deleteMessage, clearAllMessages, broadcast } from "@/lib/messages";
import { users } from "@/lib/users";

export async function POST(req: NextRequest) {
  try {
    const { action, adminUsername, target, content, messageId } = await req.json();

    // Verify admin
    const admin = users.find(u => u.username.toLowerCase() === adminUsername?.toLowerCase());
    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized - Admin only" }, { status: 403 });
    }

    switch (action) {
      case "ban":
        if (!target) return NextResponse.json({ error: "Target username required" }, { status: 400 });
        banUser(target);
        return NextResponse.json({ success: true, message: `${target} has been banned` });

      case "unban":
        if (!target) return NextResponse.json({ error: "Target username required" }, { status: 400 });
        unbanUser(target);
        return NextResponse.json({ success: true, message: `${target} has been unbanned` });

      case "banned-list":
        return NextResponse.json({ banned: getBannedUsers() });

      case "delete-message":
        if (!messageId) return NextResponse.json({ error: "Message ID required" }, { status: 400 });
        const deleted = deleteMessage(messageId);
        return NextResponse.json({ success: deleted });

      case "clear-all":
        clearAllMessages();
        return NextResponse.json({ success: true, message: "All messages cleared" });

      case "broadcast":
        if (!content) return NextResponse.json({ error: "Broadcast content required" }, { status: 400 });
        const msg = broadcast(adminUsername, content);
        return NextResponse.json({ success: true, message: msg });

      case "user-list":
        return NextResponse.json({
          users: users.map(u => ({
            username: u.username,
            displayName: u.displayName,
            role: u.role,
          })),
        });

      default:
        return NextResponse.json({ error: "Unknown admin action" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
