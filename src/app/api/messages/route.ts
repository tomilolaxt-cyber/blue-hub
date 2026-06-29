import { NextRequest, NextResponse } from "next/server";
import { getGeneralMessages, getDirectMessages, addMessage, isUserBanned } from "@/lib/messages";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const channel = searchParams.get("channel") || "general";
  const user = searchParams.get("user");

  if (channel === "general") {
    return NextResponse.json(getGeneralMessages());
  }

  // For DMs, get messages between the current user and the selected user
  if (user && channel && channel !== "general" && channel !== "ai") {
    return NextResponse.json(getDirectMessages(user, channel));
  }

  return NextResponse.json([]);
}

export async function POST(req: NextRequest) {
  try {
    const { from, to, content } = await req.json();

    if (!from || !to || !content) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    if (isUserBanned(from)) {
      return NextResponse.json({ error: "You are banned from chatting" }, { status: 403 });
    }

    const msg = addMessage({
      from,
      to,
      content,
      timestamp: Date.now(),
      type: "text",
    });

    return NextResponse.json(msg);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
