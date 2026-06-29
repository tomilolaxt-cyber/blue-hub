# 5BlueChat

AI-powered chat platform. Chat with friends and talk to an AI assistant powered by Groq.

## Features

- **Group Chat** - General channel for everyone
- **Direct Messages** - Private conversations between users
- **AI Chat** - Talk to 5Blue AI (powered by Groq/Llama 3)
- **Admin Panel** - Tomilola has admin powers: ban/unban users, broadcast messages, clear chat

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set your Groq API key in `.env.local`:
```
GROQ_API_KEY=your_key_here
```

3. Run development server:
```bash
npm run dev
```

4. Open http://localhost:3000

## Deploy to Vercel

1. Push to GitHub
2. Connect repo to Vercel
3. Add `GROQ_API_KEY` as environment variable in Vercel dashboard
4. Deploy!

## Admin (Tomilola)

- Ban/Unban users
- Broadcast announcements  
- Clear all messages
- View user list
- Delete specific messages

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Groq AI (Llama 3 70B)
