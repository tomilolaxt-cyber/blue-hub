import { NextRequest, NextResponse } from "next/server";
import { addMessage } from "@/lib/messages";

// When someone clicks "Forgot Password", it sends a DM to Tomilola (admin)
// so she can tell them their password in person

let passwordRequests: { username: string; timestamp: number }[] = [];

export async function POST(req: NextRequest) {
  try {
    const { username } = await req.json();

    if (!username) {
      return NextResponse.json({ error: "Username required" }, { status: 400 });
    }

    // Store the request
    passwordRequests.push({ username, timestamp: Date.now() });

    // Send a system message to Tomilola as a DM
    addMessage({
      from: "system",
      to: "Tomilola",
      content: `🔑 Password Reset Request: ${username} forgot their password and needs help!`,
      timestamp: Date.now(),
      type: "system",
    });

    return NextResponse.json({ success: true, message: "Request sent to admin" });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// Admin can check pending requests
export async function GET() {
  return NextResponse.json({ requests: passwordRequests });
}
