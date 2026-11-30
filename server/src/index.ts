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
const io = new Server(httpServer, ALLOWED_ORIGINS.length ? { cors: { origin: ALLOWED_ORIGINS, methods: ["GET", "POST"] } } : {});

/**
 * ACCESS_PASSWORD (set on the host, never in the code): only players who typed it on the game's password screen may
 * connect. Compared like the screen does: no surrounding spaces, capital letters don't matter. Unset = open (local).
 */
const ACCESS_PASSWORD = (process.env.ACCESS_PASSWORD ?? "").trim().toLowerCase();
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
let peakPlayers = 0;

function sanitizeName(raw: any): string {
  if (typeof raw !== "string") return "";
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_\-\s]/g, "").slice(0, 16);
  return cleaned;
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
  const counts: Record<string, number> = {};
  for (const p of presence.values()) {
    if (p.zone && p.zone !== "campus" && p.zone !== "mpr") counts[p.zone] = (counts[p.zone] ?? 0) + 1;
  }
  return counts;
}
function broadcastOccupancy(): void {
  const counts = occupancy();
  const json = JSON.stringify(counts);
  if (json === lastOccupancy) return;
  lastOccupancy = json;
  io.emit("world:occupancy", counts);
}

const zoneRoom = (zone: string): string => `zone:${zone}`;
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


// --- Shared world: gate, elevator, cars, soccer ball, basketball ------------
// The gate and the elevator are shared switches. Each car has at most one driver, who simulates it and sends its
// position. Each ball has an owner (the last player to touch it) who simulates it and sends its position; everybody
// else sees the owner's version. The server keeps the latest of everything so that late joiners see the same world.
type Vec = Record<string, number>;
interface CarSync {
  driver: string | null;
  state: Vec | null;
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
function releaseWorldItems(socketId: string): void {
  for (const [id, car] of world.cars) {
    if (car.driver === socketId) {
      car.driver = null;
      io.emit("world:car:driver", { id, driver: null });
    }
  }
  for (const key of ["soccer", "basket"] as const) {
    const b = world.balls[key];
    if (b.owner === socketId) {
      b.owner = null;
      io.emit("world:ball:owner", { ball: key, owner: null });
    }
  }
}

io.on("connection", (socket) => {
  console.log(`[server] player connected (${socket.id})`);
  broadcastStats();

  // 1) Player Registration / Join
  socket.on("player:join", (data: { name?: string }) => {
    let clean = sanitizeName(data?.name);
    if (!clean) clean = generateDefaultName();

    players.set(socket.id, { socketId: socket.id, name: clean });
    socket.emit("player:assigned", { name: clean, socketId: socket.id });
    broadcastOnlineUsers();

    // Send recent public messages history to the joining player (the last hour)
    pruneChat();
    socket.emit("chat:history", messageHistory);
  });

  // 2) Player Rename
  socket.on("player:rename", (data: { name?: string }) => {
    const player = players.get(socket.id);
    const clean = sanitizeName(data?.name);
    if (!player || !clean || clean === player.name) return;

    const oldName = player.name;
    player.name = clean;
    socket.emit("player:assigned", { name: clean, socketId: socket.id });
    broadcastOnlineUsers();

    // Broadcast system notification of name change
    const sysMsg: ChatMessage = {
      id: `sys_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      senderId: "system",
      senderName: "System",
      text: `${oldName} is now known as @${clean}`,
      timestamp: Date.now(),
      isPrivate: false,
      isSystem: true,
      reactions: { likes: [], hearts: [] },
    };
    allMessages.set(sysMsg.id, sysMsg);
    messageHistory.push(sysMsg);
    if (messageHistory.length > 60) messageHistory.shift();
    io.emit("chat:message", sysMsg);
  });

  // 3) Sending Chat Messages (Public or Private)
  socket.on(
    "chat:send",
    (data: { text: string; isPrivate?: boolean; recipientName?: string }) => {
      const sender = players.get(socket.id);
      if (!sender) return;

      const rawText = sanitizeText(data?.text);
      if (!rawText) return;

      let isPrivate = Boolean(data?.isPrivate);
      let recipientName = sanitizeName(data?.recipientName);
      let messageText = rawText;

      // Auto-detect @mention at start of message if not explicitly flagged as private
      // e.g. "@Alex hey how are you" or "@Player_123: secret note"
      const mentionMatch = rawText.match(/^@([a-zA-Z0-9_\-]+)[:\s]+([\s\S]*)$/);
      if (mentionMatch) {
        isPrivate = true;
        recipientName = mentionMatch[1];
        messageText = mentionMatch[2].trim();
        if (!messageText) return;
      }

      if (isPrivate && recipientName) {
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

        allMessages.set(msg.id, msg);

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

        allMessages.set(msg.id, msg);
        messageHistory.push(msg);
        if (messageHistory.length > 60) messageHistory.shift();

        io.emit("chat:message", msg);
      }
    }
  );

  // 4) Message Reactions (Likes 👍 and Hearts ❤️)
  socket.on(
    "chat:react",
    (data: { messageId: string; reaction: "like" | "heart" }) => {
      const msg = allMessages.get(data?.messageId);
      if (!msg) return;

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
    presence.set(socket.id, p);
    enterZone(socket, p, cleanZone(data?.zone));
  });

  socket.on("presence:profile", (data: { profile?: unknown }) => {
    const p = presence.get(socket.id);
    if (!p) return;
    p.profile = cleanProfile(data?.profile);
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
      if (zone !== p.zone) {
        enterZone(socket, p, zone);
      } else {
        socket.to(zoneRoom(zone)).emit("presence:update", publicState(socket.id, p));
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
  socket.on("world:sync", sendWorldSnapshot);

  socket.on("world:gate", (open: unknown) => {
    world.gate = open === true;
    socket.broadcast.emit("world:gate", world.gate);
  });

  socket.on("world:vgate", (open: unknown) => {
    world.vehicleGate = open === true;
    socket.broadcast.emit("world:vgate", world.vehicleGate);
  });

  socket.on("world:elevator:request", (d: { dest?: unknown; call?: unknown }) => {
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
    if (car.driver && car.driver !== socket.id) {
      socket.emit("world:car:denied", { id });
      return;
    }
    car.driver = socket.id;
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
    car.driver = null;
    io.emit("world:car:driver", { id, driver: null });
  });

  socket.on("world:cars:reset", () => {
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
    const which = d?.which === "soccer" ? "soccer" : "all";
    const keys = which === "soccer" ? (["soccer"] as const) : (["soccer", "basket"] as const);
    for (const key of keys) world.balls[key] = { owner: null, state: null };
    socket.broadcast.emit("world:balls:reset", { which });
  });

  socket.on("world:event", (d: { type?: unknown; text?: unknown }) => {
    if ((d?.type !== "goal" && d?.type !== "bucket") || typeof d.text !== "string") return;
    socket.broadcast.emit("world:event", { type: d.type, text: d.text.slice(0, 60) });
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

// Hosts stop the server with SIGTERM when deploying a new version: finish open requests, tell players, then exit.
function shutdown(signal: string): void {
  console.log(`[server] ${signal} received, shutting down…`);
  io.emit("server:shutdown");
  io.close();
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
