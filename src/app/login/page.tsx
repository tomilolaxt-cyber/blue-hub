"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const USER_NAMES = [
  "Tomilola",
  "Oluwatomi",
  "Aisha",
  "Augustine",
  "Ayomikun",
  "Azuu",
  "Jadesola",
  "Khalid",
  "Oghenekome",
  "Michelle",
  "Mohammed",
  "Nadine",
  "Semilola",
  "Tehila",
  "Oluwatenor",
  "Oluwatobiloba",
  "Yani",
  "Zinachimdi",
  "Zuriel",
];

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username) {
      setError("Please select your name");
      return;
    }
    if (!password) {
      setError("Please enter your password");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Wrong password. Try again or click Forgot Password.");
        return;
      }

      localStorage.setItem("5blue_user", JSON.stringify(data));
      router.push("/chat");
    } catch {
      setError("Connection failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!username) {
      setError("Please select your name first, then click Forgot Password");
      return;
    }

    try {
      await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      setForgotSent(true);
      setError("");
    } catch {
      setError("Could not send request. Try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-blue-400 mb-2">5Blue</h1>
          <p className="text-blue-200/60 text-lg">Chat</p>
        </div>

        {/* Login Card */}
        <form
          onSubmit={handleLogin}
          className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl"
        >
          <h2 className="text-xl font-semibold text-white mb-6">Sign in to continue</h2>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          {forgotSent && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-lg mb-4 text-sm">
              ✓ Request sent! Tomilola will get back to you with your password.
            </div>
          )}

          <div className="space-y-4">
            {/* Name Dropdown */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-300 mb-1.5">
                Select your name
              </label>
              <select
                id="username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setForgotSent(false); }}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition appearance-none cursor-pointer"
                required
              >
                <option value="" disabled className="bg-slate-800 text-slate-400">
                  -- Pick your name --
                </option>
                {USER_NAMES.map(name => (
                  <option key={name} value={name} className="bg-slate-800 text-white">
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Enter your password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 px-4 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition shadow-lg shadow-blue-500/20"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          {/* Forgot Password */}
          <button
            type="button"
            onClick={handleForgotPassword}
            className="w-full mt-3 px-4 py-2 text-blue-400 hover:text-blue-300 text-sm transition"
          >
            Forgot password? Ask Tomilola
          </button>

          <p className="text-center text-slate-400 text-xs mt-4">
            5BlueChat • Powered by AI
          </p>
        </form>
      </div>
    </div>
  );
}
