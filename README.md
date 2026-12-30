# NEXUS – Real-Time Communication & Collaboration

A full stack video conferencing and collaboration app. Built as **Task 4** of the CodeAlpha Full Stack Development Internship.

## Features

- User registration and login (bcrypt and JWT)
- Multi-user video and audio calls using WebRTC
- Screen sharing
- Live room chat
- Shared real-time whiteboard
- File sharing with browser-side AES-256-GCM encryption
- Responsive, animated interface

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Framer Motion, Lucide icons |
| Backend | Node.js, Express.js, Socket.IO |
| Real-time media | WebRTC (mesh) with STUN |
| Storage | Local JSON file and uploads folder |

## Getting Started

**Requirement:** Node.js 20 or newer (22 LTS recommended).

```bash
npm install
npm run install:all
```

Copy `server/.env.example` to `server/.env` and set a long, random `JWT_SECRET`. Then run:

```bash
npm run dev
```

Open http://localhost:5173, register, and create a room with an encryption phrase of at least 8 characters. Other participants join with the same room code and phrase.

## Project Structure

```
├── client/        # React frontend
│   └── src/       # pages, lib (API and encryption), styles
└── server/
    └── src/       # Express API, Socket.IO signaling, JSON store
```

## Limitations

- The mesh design suits small groups. Larger meetings need an SFU server.
- Calls between different networks may need HTTPS and a TURN server.
- Chat and whiteboard content is not saved after the session.
- The JSON store is for demo use, not production.

## Author

**Umair Ahmed Hashmi**
