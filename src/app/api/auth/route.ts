import { NextRequest, NextResponse } from "next/server";
import { findUser } from "@/lib/users";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password required" }, { status: 400 });
    }

    const user = findUser(username, password);
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Return user info (no JWT for prototype - using client-side session)
    return NextResponse.json({
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
    });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
