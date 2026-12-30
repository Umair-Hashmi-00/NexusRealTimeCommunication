
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  AudioLines,
  ShieldCheck,
  Video,
  Users,
  MonitorUp,
  PenTool,
  Lock,
  LogOut,
  Plus,
  Link2,
} from "lucide-react";

import { api, getError } from "../lib/api";
import Room from "./Room.jsx";

const fade = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function App() {
  const [token, setToken] = useState(
    localStorage.getItem("nexus_token")
  );
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [room, setRoom] = useState(null);
  const [roomInput, setRoomInput] = useState("");
  const [roomPass, setRoomPass] = useState("");

  useEffect(() => {
    if (token) {
      api
        .get("/api/auth/me")
        .then((response) => setUser(response.data.user))
        .catch(() => {
          localStorage.removeItem("nexus_token");
          setToken(null);
        });
    } else {
      setUser(null);
    }
  }, [token]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const endpoint =
        authMode === "login"
          ? "/api/auth/login"
          : "/api/auth/register";

      const { data } = await api.post(endpoint, form);

      localStorage.setItem("nexus_token", data.token);
      setToken(data.token);
      setUser(data.user);
    } catch (e) {
      setError(getError(e));
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem("nexus_token");
    setToken(null);
    setUser(null);
    setRoom(null);
  }

  function createRoom() {
    const id = crypto.randomUUID().slice(0, 8).toUpperCase();
    setRoom({ id, passphrase: roomPass });
  }

  function joinRoom(e) {
    e.preventDefault();

    if (roomInput.trim()) {
      setRoom({
        id: roomInput.trim().toUpperCase(),
        passphrase: roomPass,
      });
    }
  }

  if (room && user) {
    return (
      <Room
        room={room}
        user={user}
        onLeave={() => setRoom(null)}
      />
    );
  }

  if (!token || !user) {
    return (
      <main className="auth-shell">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <nav className="top-nav">
          <div className="brand">
            <span className="brand-mark">
              <AudioLines size={19} />
            </span>
            NEXUS<span className="brand-dot">.</span>
          </div>

          <div className="nav-status">
            <span className="pulse-dot" />
            ALL SYSTEMS OPERATIONAL
          </div>
        </nav>

        <section className="auth-layout">
          <motion.div
            className="hero-copy"
            initial="hidden"
            animate="show"
            variants={fade}
          >
            <div className="eyebrow">
              <span />
              THE SPACE WHERE IDEAS CONNECT
            </div>

            <h1>
              Meet beyond
              <br />
              <span>the limits.</span>
            </h1>

            <p className="hero-lead">
              A clearer way to collaborate. Bring your team
              together with crystal-clear video, effortless
              sharing, and a workspace that moves at the
              speed of thought.
            </p>

            <div className="feature-pills">
              <span><Video size={15} /> HD video</span>
              <span><MonitorUp size={15} /> Screen share</span>
              <span><PenTool size={15} /> Live canvas</span>
            </div>

            <div className="hero-orbit">
              <div className="orbit-ring ring-a" />
              <div className="orbit-ring ring-b" />

              <div className="orbit-core">
                <AudioLines size={34} />
              </div>

              <div className="orbit-node node-a">
                <Video size={17} />
              </div>

              <div className="orbit-node node-b">
                <Users size={17} />
              </div>

              <div className="orbit-node node-c">
                <Lock size={16} />
              </div>
            </div>

            <div className="trust-note">
              <ShieldCheck size={17} />
              Private by design. Secure by default.
            </div>
          </motion.div>

          <motion.div
            className="auth-card"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.18, duration: 0.65 }}
          >
            <div className="card-kicker">
              YOUR WORKSPACE AWAITS
            </div>

            <h2>
              {authMode === "login"
                ? "Welcome back"
                : "Create your account"}
            </h2>

            <p className="muted">
              {authMode === "login"
                ? "Sign in to pick up where you left off."
                : "Start collaborating with your team in seconds."}
            </p>

            <form onSubmit={submit}>
              {authMode === "register" && (
                <label>
                  Full name
                  <input
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Alex Morgan"
                    required
                    minLength="2"
                  />
                </label>
              )}

              <label>
                Email address
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="you@company.com"
                  required
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="At least 8 characters"
                  required
                  minLength="8"
                />
              </label>

              {error && (
                <div className="error-box">{error}</div>
              )}

              <button
                className="primary-btn full"
                disabled={busy}
              >
                {busy
                  ? "Please wait…"
                  : authMode === "login"
                    ? "Sign in to NEXUS"
                    : "Create account"}

                <ArrowUpRight size={17} />
              </button>
            </form>

            <div className="auth-switch">
              {authMode === "login"
                ? "New to NEXUS?"
                : "Already have an account?"}

              <button
                onClick={() => {
                  setAuthMode(
                    authMode === "login" ? "register" : "login"
                  );
                  setError("");
                }}
              >
                {authMode === "login"
                  ? "Create account"
                  : "Sign in"}
              </button>
            </div>

            <div className="secure-foot">
              <Lock size={13} />
              Your credentials are protected with secure hashing.
            </div>
          </motion.div>
        </section>

        <footer className="page-foot">
          <span>© 2026 NEXUS COLLABORATION</span>
          <span>BUILT FOR BETTER CONNECTIONS</span>
        </footer>
      </main>
    );
  }

  return (
    <main className="dashboard-shell">
      <div className="ambient ambient-one" />

      <nav className="top-nav">
        <div className="brand">
          <span className="brand-mark">
            <AudioLines size={19} />
          </span>
          NEXUS<span className="brand-dot">.</span>
        </div>

        <div className="profile-area">
          <span className="avatar">
            {user.name.slice(0, 1).toUpperCase()}
          </span>

          <div>
            <b>{user.name}</b>
            <small>{user.email}</small>
          </div>

          <button
            className="icon-btn"
            onClick={logout}
            title="Sign out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </nav>

      <section className="dashboard-content">
        <motion.div
          initial="hidden"
          animate="show"
          variants={fade}
        >
          <div className="eyebrow">
            <span />
            YOUR COLLABORATION HUB
          </div>

          <h1 className="dash-title">
            Good to see you,
            <br />
            <span>{user.name.split(" ")[0]}.</span>
          </h1>

          <p className="hero-lead dash-lead">
            Make room for great work. Start a new room or
            join your team with a room code.
          </p>
        </motion.div>

        <div className="room-actions">
          <motion.div
            className="action-card create-card"
            whileHover={{ y: -5 }}
          >
            <div className="action-icon">
              <Plus size={22} />
            </div>

            <div className="card-kicker">HOST A SESSION</div>
            <h2>Start a new room</h2>

            <p>
              Create a private space for your next conversation.
              Invite others with a room code.
            </p>

            <label className="compact-label">
              ROOM ENCRYPTION PHRASE
              <span> (8+ characters)</span>

              <input
                type="password"
                value={roomPass}
                onChange={(e) => setRoomPass(e.target.value)}
                placeholder="Choose a shared phrase"
                minLength="8"
              />
            </label>

            <button
              className="primary-btn"
              disabled={roomPass.length < 8}
              onClick={createRoom}
            >
              Create room <ArrowUpRight size={17} />
            </button>
          </motion.div>

          <motion.div
            className="action-card join-card"
            whileHover={{ y: -5 }}
          >
            <div className="action-icon purple">
              <Link2 size={21} />
            </div>

            <div className="card-kicker">JOIN YOUR TEAM</div>
            <h2>Enter a room</h2>

            <p>
              Have a room code? Join an existing session
              and get straight to work.
            </p>

            <form onSubmit={joinRoom}>
              <label className="compact-label">
                ROOM CODE
                <input
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value)}
                  placeholder="e.g. 8F3A2C1B"
                  required
                />
              </label>

              <label className="compact-label">
                ROOM ENCRYPTION PHRASE
                <input
                  type="password"
                  value={roomPass}
                  onChange={(e) => setRoomPass(e.target.value)}
                  placeholder="Enter shared phrase"
                  required
                />
              </label>

              <button
                className="secondary-btn"
                disabled={!roomInput.trim() || roomPass.length < 8}
              >
                Join room <ArrowUpRight size={17} />
              </button>
            </form>
          </motion.div>
        </div>

        <div className="security-strip">
          <ShieldCheck size={19} />

          <div>
            <b>Private sessions, protected files.</b>
            <span>
              Passwords are hashed. Shared files are encrypted
              in your browser before upload.
            </span>
          </div>

          <div className="security-tags">
            <span>AES-256-GCM</span>
            <span>WEBRTC</span>
          </div>
        </div>
      </section>

      <footer className="page-foot">
        <span>© 2026 NEXUS COLLABORATION</span>
        <span>MAKE SPACE FOR BETTER WORK</span>
      </footer>
    </main>
  );
}
