/**
 * ELD PD Game — Node server (Milestone 1)
 *
 * This one server does two jobs (PROJECT.md section 2):
 *   1. Serves the game files to the browser (the built files in /dist).
 *   2. Handles multiplayer through Socket.io — WebSockets with an automatic
 *      long-polling fallback for restrictive networks.
 *
 * In later milestones it will also validate movement, quizzes, stamps, and
 * email sending. Game content lives in /content — never hard-code it here.
 */
import { timingSafeEqual } from "node:crypto";
import express from "express";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Server } from "socket.io";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** Port can be overridden with an environment variable (see .env.example). Hosts set PORT for you. */
const PORT = Number(process.env.PORT) || 3001;
/** Listen on every network interface so a hosting provider (or a Docker container) can reach the server. */
const HOST = process.env.HOST || "0.0.0.0";
const IS_PROD = process.env.NODE_ENV === "production";

const app = express();
// Behind a hosting provider's proxy / load balancer: trust its X-Forwarded-* headers (real client IP, https).
app.set("trust proxy", 1);
app.disable("x-powered-by");
const httpServer = createServer(app);

/**
 * Socket.io automatically falls back to long-polling if WebSockets are blocked.
 * ALLOWED_ORIGINS (comma-separated) lets game pages hosted elsewhere connect, e.g. the Vercel site:
 * ALLOWED_ORIGINS=https://eld-pd-game.vercel.app. Pages served by this server itself never need it.
 */
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);
const io = new Server(httpServer, {
  // no game message comes close to 16 KB; a bigger one is a bug or an attack, and the connection is dropped
  maxHttpBufferSize: 16_384,
  ...(ALLOWED_ORIGINS.length ? { cors: { origin: ALLOWED_ORIGINS, methods: ["GET", "POST"] } } : {}),
});

/**
 * ACCESS_PASSWORD (set on the host, never in the code): only players who typed it on the game's password screen may
 * connect. Compared like the screen does: no surrounding spaces, capital letters don't matter. Unset = open (local).
 */
const ACCESS_PASSWORD = (process.env.ACCESS_PASSWORD ?? "").trim().toLowerCase();
if (IS_PROD && !ACCESS_PASSWORD) {
  console.error("[server] FATAL: ACCESS_PASSWORD is not set. In production the game must not be open to anyone on the internet — set ACCESS_PASSWORD on the host and restart.");
  process.exit(1);
}
if (IS_PROD && !ALLOWED_ORIGINS.length) {
  console.warn("[server] WARNING: ALLOWED_ORIGINS is not set — game pages hosted elsewhere (e.g. the Vercel site) cannot connect.");
}

// Everything (chat, players, the shared world) lives in memory: a crash would wipe the event. Log and keep running.
process.on("uncaughtException", (err) => console.error("[server] uncaught exception (still running):", err));
process.on("unhandledRejection", (reason) => console.error("[server] unhandled promise rejection (still running):", reason));
io.use((socket, next) => {
  if (!ACCESS_PASSWORD) return next();
  const key = String((socket.handshake.auth as { key?: unknown })?.key ?? "").trim().toLowerCase();
  const a = Buffer.from(key), b = Buffer.from(ACCESS_PASSWORD);
  if (a.length === b.length && timingSafeEqual(a, b)) return next();
  next(new Error("access denied"));
});

// --- Serving the game -------------------------------------------------------
// In production (`npm run build` then `npm start`) the browser files live in /dist.
const distFolder = path.resolve(__dirname, "../../dist");
// Basic security headers for a public website.
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  next();
});
// Files Vite builds into /assets have a content hash in their name, so browsers may keep them for a year.
app.use(
  "/assets",
  express.static(path.join(distFolder, "assets"), { immutable: true, maxAge: "365d", fallthrough: true })
);
// The 3D models and other public files change rarely: cache for a week (re-checked after that).
app.use(
  express.static(distFolder, {
    maxAge: IS_PROD ? "7d" : 0,
    setHeaders(res, filePath) {
      // the page itself is never cached, so a new release is picked up right away
      if (filePath.endsWith("index.html")) res.setHeader("Cache-Control", "no-cache");
    },
  })
);

// Health check so we (and the hosting provider) can confirm the server is alive.
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, players: io.engine.clientsCount, version: process.env.npm_package_version ?? "dev", uptime: Math.round(process.uptime()) });
});

// Any other page request gets the game's main page (a single-page app).
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api/") || path.extname(req.path)) return next(); // missing files stay 404s
  res.setHeader("Cache-Control", "no-cache");
  res.sendFile(path.join(distFolder, "index.html"), (err) => {
    if (err) next(); // /dist not built yet — normal during development
  });
});

// --- Multiplayer (Milestone 1: connection tracking only) --------------------
// --- Multiplayer & Chat Management -----------------------------------------
interface Player {
  socketId: string;
  name: string;
}

interface ChatReactions {
  likes: string[]; // array of socketIds who liked
  hearts: string[]; // array of socketIds who hearted
}

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  isPrivate: boolean;
  recipientName?: string;
  recipientId?: string;
  isSystem?: boolean;
  reactions: ChatReactions;
}

const players = new Map<string, Player>();
const messageHistory: ChatMessage[] = []; // recent public messages (the last hour, at most 60)
const allMessages = new Map<string, ChatMessage>(); // messages of the last hour, for reaction lookup
/** Chat messages are kept for an hour after they're sent: public ones then leave everyone's chat */
const CHAT_TTL_MS = Number(process.env.CHAT_TTL_MS) || 60 * 60 * 1000; // (CHAT_TTL_MS shortens it for testing)
/** Forget messages older than an hour, and tell everyone which public ones to take off their screens */
function pruneChat(): void {
  const cutoff = Date.now() - CHAT_TTL_MS;
  const expired: string[] = [];
  while (messageHistory.length > 0 && messageHistory[0].timestamp < cutoff) expired.push(messageHistory.shift()!.id);
  for (const [id, m] of allMessages) if (m.timestamp < cutoff) allMessages.delete(id);
  if (expired.length > 0) io.emit("chat:expire", expired);
}
setInterval(pruneChat, 30 * 1000);
/** At most this many messages are kept for reaction lookup (the oldest go first), on top of the hour limit */
const MAX_MESSAGES = 3000;
function rememberMessage(msg: ChatMessage): void {
  allMessages.set(msg.id, msg);
  while (allMessages.size > MAX_MESSAGES) {
    const oldest = allMessages.keys().next().value;
    if (oldest === undefined) break;
    allMessages.delete(oldest);
  }
}
/** Keep a public message: in the reaction lookup and in the history late joiners get */
function rememberPublic(msg: ChatMessage): void {
  rememberMessage(msg);
  messageHistory.push(msg);
  if (messageHistory.length > 60) messageHistory.shift();
}
let peakPlayers = 0;

const MAX_NAME = 16;
function sanitizeName(raw: any): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[^a-zA-Z0-9_\-\s]/g, "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME).trim();
}

/** Names nobody may use (capital letters don't matter): they would look like official messages */
const RESERVED_NAMES = new Set(["system", "admin", "server", "moderator"]);
const isReserved = (name: string): boolean => RESERVED_NAMES.has(name.toLowerCase());
/** Is this name (capital letters don't matter) used by a connected player other than `exceptId`? */
function nameTaken(name: string, exceptId: string): boolean {
  const lower = name.toLowerCase();
  for (const p of players.values()) if (p.socketId !== exceptId && p.name.toLowerCase() === lower) return true;
  return false;
}
/** No two players share a name: "Ana" taken → "Ana2", "Ana3"… (shortening the name to stay within 16 letters) */
function uniqueName(base: string, socketId: string): string {
  if (!nameTaken(base, socketId) && !isReserved(base)) return base;
  for (let n = 2; ; n++) {
    const suffix = String(n);
    const candidate = (base.slice(0, MAX_NAME - suffix.length).trimEnd() || "Player") + suffix;
    if (!nameTaken(candidate, socketId)) return candidate;
  }
}

/** A small token bucket: `rate` actions a second on average, up to `burst` at once */
class RateLimit {
  private tokens: number;
  private last = Date.now();
  constructor(private readonly rate: number, private readonly burst: number) {
    this.tokens = burst;
  }
  take(): boolean {
    const now = Date.now();
    this.tokens = Math.min(this.burst, this.tokens + ((now - this.last) / 1000) * this.rate);
    this.last = now;
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }
}

function sanitizeText(raw: any): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, 500);
}

function generateDefaultName(): string {
  return `Player_${Math.floor(100 + Math.random() * 900)}`;
}

function broadcastStats(): void {
  const count = io.engine.clientsCount;
  peakPlayers = Math.max(peakPlayers, count);
  io.emit("stats", { players: count, peak: peakPlayers });
}

function broadcastOnlineUsers(): void {
  const list = Array.from(players.values()).map((p) => ({
    socketId: p.socketId,
    name: p.name,
  }));
  io.emit("chat:users", list);
}


// --- Presence: players see each other in the same place ---------------------
// Every player is in one "zone": the outdoor campus, the MPR, or one classroom. A player only receives the
// movement of the players in the same zone (a Socket.io room per zone), so every room is its own shared space.
interface Presence {
  zone: string;
  profile: unknown; // the player's character (appearance); the client sanitizes it before use
  x: number;
  y: number;
  z: number;
  rotY: number;
  seatY: number | null; // height of the seat when sitting
  driving: number | null; // id of the car being driven
  hidden: boolean; // e.g. driving a car (the car itself is not synced yet)
  lastTs: number;
  /** When the player sent their latest position (their own clock, ms): passed on for smooth movement */
  t: number;
}
const presence = new Map<string, Presence>();

/** How many players are in each classroom (zones other than the campus and the MPR); sent whenever it changes */
let lastOccupancy = "{}";
function occupancy(): Record<string, number> {
  const counts = new Map<string, number>();
  for (const p of presence.values()) {
    if (p.zone && p.zone !== "campus" && p.zone !== "mpr") counts.set(p.zone, (counts.get(p.zone) ?? 0) + 1);
  }
  return Object.fromEntries(counts);
}
function broadcastOccupancy(): void {
  const counts = occupancy();
  const json = JSON.stringify(counts);
  if (json === lastOccupancy) return;
  lastOccupancy = json;
  io.emit("world:occupancy", counts);
}

const zoneRoom = (zone: string): string => `zone:${zone}`;
/**
 * Movement is sent in bundles: each place's players who moved since the last bundle, with their latest position,
 * 20 times a second. One message per player per bundle instead of one per player per update from every other player
 * (with 60 players moving in one room that's ~1,200 messages a second instead of ~70,000). Each entry keeps its own
 * send time, so other players' smoothing is unchanged.
 */
const PRESENCE_TICK_MS = 50;
const movedByZone = new Map<string, Set<string>>();
function markMoved(zone: string, id: string): void {
  let set = movedByZone.get(zone);
  if (!set) movedByZone.set(zone, (set = new Set()));
  set.add(id);
}
setInterval(() => {
  for (const [zone, ids] of movedByZone) {
    const list: unknown[] = [];
    for (const id of ids) {
      const p = presence.get(id);
      if (p && p.zone === zone) list.push(publicState(id, p));
    }
    // volatile: a bundle that can't be sent right away is skipped, the next one carries the newer positions
    if (list.length > 0) io.to(zoneRoom(zone)).volatile.emit("presence:batch", list);
  }
  movedByZone.clear();
}, PRESENCE_TICK_MS);
function cleanZone(raw: unknown): string {
  return typeof raw === "string" && /^[a-z0-9-]{1,40}$/.test(raw) ? raw : "campus";
}
function num(raw: unknown, lo: number, hi: number, fallback = 0): number {
  const n = typeof raw === "number" && Number.isFinite(raw) ? raw : fallback;
  return Math.min(hi, Math.max(lo, n));
}
/** Keep the character profile small and plain (only strings/booleans, bounded length) */
function cleanProfile(raw: unknown): Record<string, string | boolean> {
  const out: Record<string, string | boolean> = {};
  if (raw && typeof raw === "object") {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, 40)) {
      if (typeof v === "string") out[k.slice(0, 30)] = v.slice(0, 60);
      else if (typeof v === "boolean") out[k.slice(0, 30)] = v;
    }
  }
  return out;
}
function publicState(id: string, p: Presence): Record<string, unknown> {
  return { id, x: p.x, y: p.y, z: p.z, rotY: p.rotY, seatY: p.seatY, driving: p.driving, hidden: p.hidden, t: p.t };
}
/** Put a player into a zone: tell the old zone they left, give them the zone's current players, announce them. */
function enterZone(socket: import("socket.io").Socket, p: Presence, zone: string): void {
  const old = p.zone;
  if (old && old !== zone) {
    socket.leave(zoneRoom(old));
    socket.to(zoneRoom(old)).emit("presence:left", socket.id);
  }
  p.zone = zone;
  socket.join(zoneRoom(zone));
  const others: unknown[] = [];
  for (const [id, other] of presence) {
    if (id !== socket.id && other.zone === zone) others.push({ ...publicState(id, other), profile: other.profile });
  }
  socket.emit("presence:snapshot", others);
  socket.to(zoneRoom(zone)).emit("presence:update", { ...publicState(socket.id, p), profile: p.profile });
  broadcastOccupancy();
}
/**
 * The name on a player's 3D name tag comes from their presence profile: once they have a (unique) chat name, the
 * profile always carries that name, so name tags and chat agree. Returns true if the profile's name was changed.
 */
function stampProfileName(socketId: string, p: Presence): boolean {
  const player = players.get(socketId);
  if (!player) return false;
  const profile = p.profile as Record<string, string | boolean>;
  if (profile.name === player.name) return false;
  profile.name = player.name;
  return true;
}
/** After a chat name change: fix the name in the presence profile and show it to everyone in the player's zone */
function syncProfileName(socket: import("socket.io").Socket): void {
  const p = presence.get(socket.id);
  if (p && stampProfileName(socket.id, p)) {
    socket.to(zoneRoom(p.zone)).emit("presence:update", { ...publicState(socket.id, p), profile: p.profile });
  }
}


// --- Shared world: gate, elevator, cars, soccer ball, basketball ------------
// The gate and the elevator are shared switches. Each car has at most one driver, who simulates it and sends its
// position. Each ball has an owner (the last player to touch it) who simulates it and sends its position; everybody
// else sees the owner's version. The server keeps the latest of everything so that late joiners see the same world.
type Vec = Record<string, number>;
interface CarSync {
  driver: string | null;
  state: Vec | null;
  /** when the driver last sent the car's position (ms): a car silent for too long is given back */
  lastSeen?: number;
}
interface BallSync {
  owner: string | null;
  state: (Vec & { held?: number }) | null;
}
const ELEVATOR_CALL_TIME = 12; // the slow trip to a caller (seconds); must match client/src/elevator.ts
const ELEVATOR_RIDE_TIME = 3.2;
const world = {
  gate: false,
  vehicleGate: false,
  elevator: { level: 0 as 0 | 1, busyUntil: 0 },
  cars: new Map<number, CarSync>(),
  balls: { soccer: { owner: null, state: null } as BallSync, basket: { owner: null, state: null } as BallSync },
};
const ballKey = (raw: unknown): "soccer" | "basket" | null => (raw === "soccer" || raw === "basket" ? raw : null);
const carId = (raw: unknown): number | null => (typeof raw === "number" && Number.isInteger(raw) && raw >= 0 && raw < 64 ? raw : null);
function cleanVec(raw: unknown, keys: string[]): Vec | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const out: Vec = {};
  for (const k of keys) {
    const v = o[k];
    if (typeof v !== "number" || !Number.isFinite(v)) return null;
    out[k] = Math.min(5000, Math.max(-5000, v));
  }
  return out;
}
const CAR_KEYS = ["x", "z", "rotY", "speed", "steer"];
const BALL_KEYS = ["x", "y", "z", "vx", "vy", "vz", "held"];
function carSync(id: number): CarSync {
  let c = world.cars.get(id);
  if (!c) {
    c = { driver: null, state: null };
    world.cars.set(id, c);
  }
  return c;
}
function releaseCar(id: number, car: CarSync): void {
  car.driver = null;
  io.emit("world:car:driver", { id, driver: null });
}
function releaseWorldItems(socketId: string): void {
  for (const [id, car] of world.cars) {
    if (car.driver === socketId) releaseCar(id, car);
  }
  for (const key of ["soccer", "basket"] as const) {
    const b = world.balls[key];
    if (b.owner === socketId) {
      b.owner = null;
      io.emit("world:ball:owner", { ball: key, owner: null });
    }
  }
}

// A driver whose car has sent no position for 30 s (closed laptop, background tab…) gives the car back
const CAR_IDLE_MS = 30 * 1000;
setInterval(() => {
  const now = Date.now();
  for (const [id, car] of world.cars) {
    if (car.driver && now - (car.lastSeen ?? 0) > CAR_IDLE_MS) releaseCar(id, car);
  }
}, 10 * 1000);

const RATE_ERROR_TEXT = "You're sending messages too fast. Wait a moment.";

io.on("connection", (socket) => {
  console.log(`[server] player connected (${socket.id})`);
  broadcastStats();

  // Per-player rate limits: too many actions are dropped (chat says so, at most every few seconds)
  const limits = {
    chat: new RateLimit(1, 5),
    react: new RateLimit(5, 10),
    rename: new RateLimit(0.1, 2),
    profile: new RateLimit(1, 3),
    zone: new RateLimit(4, 4),
    sync: new RateLimit(1, 3),
  };
  const worldLimits = new Map<string, RateLimit>();
  /** gate, elevator, claims and resets: about 2 a second each (bursts of 4) */
  const worldOk = (event: string): boolean => {
    let l = worldLimits.get(event);
    if (!l) worldLimits.set(event, (l = new RateLimit(2, 4)));
    return l.take();
  };
  let lastRateError = 0;
  const chatTooFast = (): void => {
    const now = Date.now();
    if (now - lastRateError < 3000) return;
    lastRateError = now;
    socket.emit("chat:error", { text: RATE_ERROR_TEXT });
  };
  const assigned = (name: string): void => void socket.emit("player:assigned", { name, socketId: socket.id });

  /** Give a registered player a new name (made unique), with a notice in the chat if it really changed */
  const changeName = (player: Player, requested: string): void => {
    const name = uniqueName(requested, socket.id);
    if (name === player.name) {
      assigned(name); // the client may have shown the name it asked for: confirm the real one
      return;
    }
    const oldName = player.name;
    player.name = name;
    assigned(name);
    broadcastOnlineUsers();
    syncProfileName(socket);
    const sysMsg: ChatMessage = {
      id: `sys_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      senderId: "system",
      senderName: "System",
      text: `${oldName} is now known as @${name}`,
      timestamp: Date.now(),
      isPrivate: false,
      isSystem: true,
      reactions: { likes: [], hearts: [] },
    };
    rememberPublic(sysMsg);
    io.emit("chat:message", sysMsg);
  };

  // 1) Player Registration / Join (once per connection; a second join is a rename)
  socket.on("player:join", (data: { name?: string }) => {
    const existing = players.get(socket.id);
    if (existing) {
      if (!limits.rename.take()) return assigned(existing.name);
      const clean = sanitizeName(data?.name);
      if (!clean || isReserved(clean)) return assigned(existing.name);
      return changeName(existing, clean);
    }
    let clean = sanitizeName(data?.name);
    if (!clean || isReserved(clean)) clean = generateDefaultName();
    const name = uniqueName(clean, socket.id);

    players.set(socket.id, { socketId: socket.id, name });
    assigned(name);
    broadcastOnlineUsers();
    syncProfileName(socket); // presence may have arrived first: its name tag now shows the unique name

    // Send recent public messages history to the joining player (the last hour)
    pruneChat();
    socket.emit("chat:history", messageHistory);
  });

  // 2) Player Rename
  socket.on("player:rename", (data: { name?: string }) => {
    const player = players.get(socket.id);
    if (!player) return;
    const clean = sanitizeName(data?.name);
    if (!clean || clean === player.name) return assigned(player.name);
    if (isReserved(clean)) {
      socket.emit("chat:error", { text: `"${clean}" is reserved. Please choose another name.` });
      return assigned(player.name);
    }
    if (!limits.rename.take()) {
      socket.emit("chat:error", { text: "You're changing your name too often. Wait a few seconds and try again." });
      return assigned(player.name);
    }
    changeName(player, clean);
  });

  // 3) Sending Chat Messages (Public or Private)
  socket.on(
    "chat:send",
    (data: { text: string; isPrivate?: boolean; recipientName?: string }) => {
      const sender = players.get(socket.id);
      if (!sender) return;
      if (!limits.chat.take()) return chatTooFast();

      const rawText = sanitizeText(data?.text);
      if (!rawText) return;

      let isPrivate = Boolean(data?.isPrivate);
      let recipientName = sanitizeName(data?.recipientName);
      let messageText = rawText;

      // "@Name message" (or "@Name: message") is a private message. Names may contain spaces, so the text is
      // matched against the names of the players online (longest first, capital letters don't matter).
      if (rawText.startsWith("@")) {
        const rest = rawText.slice(1);
        const lowerRest = rest.toLowerCase();
        const online = Array.from(players.values()).sort((a, b) => b.name.length - a.name.length);
        const hit = online.find((p) => {
          const n = p.name.toLowerCase();
          if (!lowerRest.startsWith(n)) return false;
          const next = rest.charAt(n.length);
          return next === "" || next === ":" || /\s/.test(next);
        });
        if (hit) {
          isPrivate = true;
          recipientName = hit.name;
          messageText = rest.slice(hit.name.length).replace(/^[:\s]+/, "").trim();
          if (!messageText) return;
        } else {
          // nobody online by that name: say so (instead of sending the private note to everyone)
          const mentionMatch = rawText.match(/^@([a-zA-Z0-9_\-]+)[:\s]+([\s\S]*)$/);
          if (mentionMatch) {
            isPrivate = true;
            recipientName = mentionMatch[1];
            messageText = mentionMatch[2].trim();
            if (!messageText) return;
          }
        }
      }

      if (isPrivate && !recipientName) {
        socket.emit("chat:error", { text: "Choose who your private message is for: pick an online player or type @name." });
        return;
      }

      if (isPrivate) {
        // Find recipient in online players (case-insensitive)
        const recipient = Array.from(players.values()).find(
          (p) => p.name.toLowerCase() === recipientName.toLowerCase()
        );

        if (!recipient) {
          socket.emit("chat:error", {
            text: `Player @${recipientName} is not online right now.`,
          });
          return;
        }

        const msg: ChatMessage = {
          id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          senderId: socket.id,
          senderName: sender.name,
          text: messageText,
          timestamp: Date.now(),
          isPrivate: true,
          recipientName: recipient.name,
          recipientId: recipient.socketId,
          reactions: { likes: [], hearts: [] },
        };

        rememberMessage(msg);

        // Deliver only to sender and recipient
        socket.emit("chat:message", msg);
        if (recipient.socketId !== socket.id) {
          io.to(recipient.socketId).emit("chat:message", msg);
        }
      } else {
        // Public server broadcast
        const msg: ChatMessage = {
          id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          senderId: socket.id,
          senderName: sender.name,
          text: messageText,
          timestamp: Date.now(),
          isPrivate: false,
          reactions: { likes: [], hearts: [] },
        };

        rememberPublic(msg);
        io.emit("chat:message", msg);
      }
    }
  );

  // 4) Message Reactions (Likes 👍 and Hearts ❤️)
  socket.on(
    "chat:react",
    (data: { messageId: string; reaction: "like" | "heart" }) => {
      if (!limits.react.take()) return;
      const msg = allMessages.get(data?.messageId);
      if (!msg) return;
      // a private message's reactions belong to its two people only
      if (msg.isPrivate && socket.id !== msg.senderId && socket.id !== msg.recipientId) return;

      const reactionType = data.reaction;
      if (reactionType !== "like" && reactionType !== "heart") return;

      const targetList = reactionType === "like" ? msg.reactions.likes : msg.reactions.hearts;
      const index = targetList.indexOf(socket.id);

      if (index >= 0) {
        // Toggle off
        targetList.splice(index, 1);
      } else {
        // Toggle on
        targetList.push(socket.id);
      }

      const updatePayload = {
        messageId: msg.id,
        reactions: msg.reactions,
      };

      if (msg.isPrivate) {
        // Only emit to private participants
        socket.emit("chat:reaction_updated", updatePayload);
        if (msg.recipientId && msg.recipientId !== socket.id) {
          io.to(msg.recipientId).emit("chat:reaction_updated", updatePayload);
        }
        if (msg.senderId !== socket.id && msg.senderId !== msg.recipientId) {
          io.to(msg.senderId).emit("chat:reaction_updated", updatePayload);
        }
      } else {
        // Broadcast to all clients
        io.emit("chat:reaction_updated", updatePayload);
      }
    }
  );


  // 5) Presence (see other players in the same zone)
  socket.on("presence:join", (data: { profile?: unknown; zone?: unknown }) => {
    const existing = presence.get(socket.id);
    if (existing) {
      // joined again (e.g. the scene restarted): keep the record, refresh the look, and resend the zone
      if (!limits.profile.take()) return;
      existing.profile = cleanProfile(data?.profile);
      stampProfileName(socket.id, existing);
      enterZone(socket, existing, cleanZone(data?.zone));
      return;
    }
    const p: Presence = {
      zone: "",
      profile: cleanProfile(data?.profile),
      x: 0,
      y: 0,
      z: 0,
      rotY: 0,
      seatY: null,
      driving: null,
      hidden: false,
      lastTs: 0,
      t: 0,
    };
    stampProfileName(socket.id, p); // the name tag shows the unique chat name (if the chat joined first)
    presence.set(socket.id, p);
    enterZone(socket, p, cleanZone(data?.zone));
  });

  socket.on("presence:profile", (data: { profile?: unknown }) => {
    const p = presence.get(socket.id);
    if (!p) return;
    if (!limits.profile.take()) return;
    p.profile = cleanProfile(data?.profile);
    stampProfileName(socket.id, p);
    socket.to(zoneRoom(p.zone)).emit("presence:update", { ...publicState(socket.id, p), profile: p.profile });
  });

  socket.on(
    "presence:state",
    (d: { zone?: unknown; x?: unknown; y?: unknown; z?: unknown; rotY?: unknown; seatY?: unknown; driving?: unknown; hidden?: unknown; t?: unknown }) => {
      const p = presence.get(socket.id);
      if (!p) return;
      const now = Date.now();
      if (now - p.lastTs < 10) return; // flood guard only: clients send ~15 a second, and two can arrive close together
      p.lastTs = now;
      p.x = num(d?.x, -2000, 2000);
      p.y = num(d?.y, -20, 50);
      p.z = num(d?.z, -2000, 2000);
      p.rotY = num(d?.rotY, -10, 10);
      p.seatY = typeof d?.seatY === "number" && Number.isFinite(d.seatY) ? num(d.seatY, 0, 5) : null;
      p.driving = carId(d?.driving);
      p.hidden = d?.hidden === true;
      p.t = num(d?.t, 0, 1e13); // when they sent it (their clock): others place the update on a smooth timeline
      const zone = cleanZone(d?.zone);
      // zone changes are limited (each one sends snapshots); extra ones are ignored, the position still goes out
      if (zone !== p.zone && limits.zone.take()) {
        enterZone(socket, p, zone);
      } else {
        markMoved(p.zone, socket.id); // goes out in the next movement bundle
      }
    }
  );


  // 6) Shared world
  const sendWorldSnapshot = (): void => {
    socket.emit("world:snapshot", {
      gate: world.gate,
      vehicleGate: world.vehicleGate,
      occupancy: occupancy(),
      elevatorLevel: world.elevator.level,
      cars: Array.from(world.cars, ([id, c]) => ({ id, driver: c.driver, state: c.state })),
      balls: { soccer: world.balls.soccer, basket: world.balls.basket },
    });
  };
  sendWorldSnapshot();
  // the game scene asks again once it is ready to listen (it starts after the connection is made)
  socket.on("world:sync", () => {
    if (limits.sync.take()) sendWorldSnapshot();
  });

  socket.on("world:gate", (open: unknown) => {
    if (!worldOk("gate")) return void socket.emit("world:gate", world.gate); // dropped: show them the real gate
    world.gate = open === true;
    socket.broadcast.emit("world:gate", world.gate);
  });

  socket.on("world:vgate", (open: unknown) => {
    if (!worldOk("vgate")) return void socket.emit("world:vgate", world.vehicleGate);
    world.vehicleGate = open === true;
    socket.broadcast.emit("world:vgate", world.vehicleGate);
  });

  socket.on("world:elevator:request", (d: { dest?: unknown; call?: unknown }) => {
    if (!worldOk("elevator")) return void socket.emit("world:elevator:denied");
    const dest = d?.dest === 1 ? 1 : 0;
    const now = Date.now();
    if (now < world.elevator.busyUntil || dest === world.elevator.level) {
      socket.emit("world:elevator:denied");
      return;
    }
    const call = d?.call === true;
    world.elevator.level = dest;
    // closing doors + the trip + opening doors (a little extra margin)
    world.elevator.busyUntil = now + ((call ? ELEVATOR_CALL_TIME : ELEVATOR_RIDE_TIME) + 2.6) * 1000;
    io.emit("world:elevator:go", { dest, call });
  });

  socket.on("world:car:claim", (d: { id?: unknown }) => {
    const id = carId(d?.id);
    if (id === null) return;
    const car = carSync(id);
    if ((car.driver && car.driver !== socket.id) || !worldOk("car:claim")) {
      socket.emit("world:car:denied", { id });
      return;
    }
    car.driver = socket.id;
    car.lastSeen = Date.now();
    io.emit("world:car:driver", { id, driver: socket.id });
  });

  socket.on("world:car:state", (d: { id?: unknown } & Record<string, unknown>) => {
    const id = carId(d?.id);
    if (id === null) return;
    const car = carSync(id);
    if (car.driver !== socket.id) return;
    const st = cleanVec(d, CAR_KEYS);
    if (!st) return;
    car.state = st;
    car.lastSeen = Date.now();
    socket.broadcast.emit("world:car:state", { id, ...st });
  });

  socket.on("world:car:release", (d: { id?: unknown } & Record<string, unknown>) => {
    const id = carId(d?.id);
    if (id === null) return;
    const car = carSync(id);
    if (car.driver !== socket.id) return;
    const st = cleanVec(d, CAR_KEYS);
    if (st) {
      car.state = st;
      socket.broadcast.emit("world:car:state", { id, ...st });
    }
    releaseCar(id, car);
  });

  socket.on("world:cars:reset", () => {
    if (!worldOk("cars:reset")) return;
    for (const [id, car] of world.cars) {
      if (!car.driver) world.cars.set(id, { driver: null, state: null });
    }
    socket.broadcast.emit("world:cars:reset");
  });

  // Personal basketballs: each player simulates their own and shares where it is (at most ~30x a second)
  let lastPball = 0;
  socket.on("world:pball:state", (d: { x?: unknown; y?: unknown; z?: unknown }) => {
    const now = Date.now();
    if (now - lastPball < 30) return;
    lastPball = now;
    socket.broadcast.emit("world:pball:state", { id: socket.id, x: num(d?.x, -2000, 2000), y: num(d?.y, -20, 60), z: num(d?.z, -2000, 2000) });
  });
  socket.on("world:pball:gone", () => socket.broadcast.emit("world:pball:gone", { id: socket.id }));

  socket.on("world:ball:claim", (d: { ball?: unknown }) => {
    const key = ballKey(d?.ball);
    if (!key) return;
    // dropped: tell them who really has the ball, so they stop simulating it
    if (!worldOk("ball:claim")) return void socket.emit("world:ball:owner", { ball: key, owner: world.balls[key].owner });
    world.balls[key].owner = socket.id;
    io.emit("world:ball:owner", { ball: key, owner: socket.id });
  });

  socket.on("world:ball:state", (d: { ball?: unknown } & Record<string, unknown>) => {
    const key = ballKey(d?.ball);
    if (!key) return;
    const b = world.balls[key];
    if (b.owner !== socket.id) return;
    const st = cleanVec(d, BALL_KEYS);
    if (!st) return;
    b.state = st;
    socket.broadcast.emit("world:ball:state", { ball: key, ...st });
  });

  // which: "soccer" (the field's reset grate) or anything else = both balls
  socket.on("world:balls:reset", (d?: { which?: unknown }) => {
    if (!worldOk("balls:reset")) return;
    const which = d?.which === "soccer" ? "soccer" : "all";
    const keys = which === "soccer" ? (["soccer"] as const) : (["soccer", "basket"] as const);
    for (const key of keys) world.balls[key] = { owner: null, state: null };
    socket.broadcast.emit("world:balls:reset", { which });
  });

  socket.on("disconnect", () => {
    socket.broadcast.emit("world:pball:gone", { id: socket.id });
    console.log(`[server] player disconnected (${socket.id})`);
    releaseWorldItems(socket.id);
    const gone = presence.get(socket.id);
    if (gone) {
      socket.to(zoneRoom(gone.zone)).emit("presence:left", socket.id);
      presence.delete(socket.id);
      broadcastOccupancy();
    }
    players.delete(socket.id);
    broadcastOnlineUsers();
    broadcastStats();
  });
});

httpServer.listen(PORT, HOST, () => {
  console.log(`[server] ELD PD Game server running on port ${PORT}${IS_PROD ? " (production)" : ""}`);
  if (!IS_PROD) console.log(`[server] Open http://localhost:${PORT} (built game) — or http://localhost:5173 during development.`);
});

// Hosts stop the server with SIGTERM when deploying a new version: tell players, give the message a moment to go
// out, then close (io.close also closes the HTTP server — closing that again would throw).
let shuttingDown = false;
function shutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[server] ${signal} received, shutting down…`);
  io.emit("server:shutdown");
  setTimeout(() => io.close(() => process.exit(0)), 500);
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
