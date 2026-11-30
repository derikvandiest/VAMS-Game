/**
 * Multiplayer presence: other players are visible, and move around, in the same place as you (the outdoor campus,
 * the MPR, or inside the same classroom). The server only sends you the players in your current zone.
 *
 * The local player's position is sent about 15 times a second; remote players are drawn as normal characters
 * (their own look and name tag) that glide between the updates and walk, stand or sit like anyone else.
 */
import * as THREE from "three";
import type { Socket } from "socket.io-client";
import { createAvatarRig, animateAvatar, GAME_AVATAR_SCALE, AvatarRig } from "./avatar";
import { sanitizeProfile, loadCharacterProfile, onProfileChange } from "./profile";
import { getSocket, isMultiplayerActive } from "./net";

export interface LocalPresence {
  zone: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  /** Height of the seat while sitting, otherwise null */
  seatY: number | null;
  /** Id of the car being driven (the player is then drawn at the wheel), otherwise null */
  driving: number | null;
  /** Not drawn for others */
  hidden: boolean;
}

/** Lets presence put a remote driver at the wheel of the (shared) car they are driving */
export interface CarSeats {
  getCar(id: number): { group: THREE.Group; seat: THREE.Vector3 } | null;
}

interface Remote {
  id: string;
  rig: AvatarRig;
  pos: THREE.Vector3;
  rotY: number;
  seatY: number | null;
  driving: number | null;
  inCar: THREE.Group | null;
  lastSeen: number;
  clock: number;
  speed: number;
  /** Recent position updates, each placed on this computer's clock by when the other player SENT it */
  buffer: Sample[];
  /** This computer's clock minus theirs (plus the fastest delivery seen): turns their send times into ours */
  clockOffset: number | null;
  /** Recent [arrival time, offset] pairs: the fastest delivery in the last few seconds is the offset to aim for */
  offsets: Array<[number, number]>;
  /** Their send time of the previous update (seconds, their clock) */
  lastSent: number | null;
  /** How late updates have been arriving lately: nearly the latest of the last few seconds, ignoring rare spikes */
  lateness: number;
  /** Recent [arrival time, lateness] pairs, for that */
  lates: Array<[number, number]>;
  /** How far in the past this player is drawn (seconds): enough to always have the next update in hand */
  delay: number;
}

interface Sample {
  t: number; // seconds, on this computer's clock
  x: number;
  y: number;
  z: number;
  rotY: number;
  seatY: number | null;
}

interface WireState {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  seatY: number | null;
  driving?: number | null;
  hidden: boolean;
  profile?: Record<string, unknown>;
  /** When the other player sent it (their clock, milliseconds) */
  t?: number;
}

const SEND_INTERVAL = 0.05; // seconds between position updates (20 a second while moving)
const STALE_AFTER = 8; // drop a remote player we have not heard from for this long (seconds)
/** A player standing still (or reading a lesson) only sends this often, so the others still know they're here */
const KEEPALIVE = 3; // seconds (well under STALE_AFTER)
/**
 * Other players are drawn a little in the past, gliding between two updates they really sent. Updates are placed by
 * SEND time (not arrival time), so bunched-up deliveries don't make them speed up, freeze or jump. How far in the past
 * adapts to each player's connection: one send interval plus how late their updates have been arriving, within these
 * limits. It (and the clock estimate) only ever changes gradually, at most this fraction of the time that passes, so
 * the others' speed never visibly surges or stalls while it adjusts.
 */
const MIN_DELAY = 0.075;
const MAX_DELAY = 0.5;
const START_DELAY = 0.15;
const RETIME = 0.05;
/** The drawing delay shrinks back this fast (a fraction of the time that passes) once the connection is steady again */
const DELAY_SHRINK = 0.08;
/** How long lateness is remembered (seconds), and the share of the latest updates in it that may run late anyway */
const LATE_WINDOW = 3;
const LATE_IGNORE = 0.1;
/** An update this much later than expected (seconds) means they've stopped, not that the network is slow */
const LATE_GRACE = 0.25;
/** Moving farther than this between two updates is a teleport (Unstuck, a door, the elevator): no walking across */
const TELEPORT = 4;

/** Everything the others see of us, rounded, to tell whether anything changed since the last update */
function stateKey(l: LocalPresence): string {
  const r = (v: number) => Math.round(v * 100);
  return `${l.zone}|${r(l.x)}|${r(l.y)}|${r(l.z)}|${Math.round(l.rotY * 50)}|${l.seatY ?? "-"}|${l.driving ?? "-"}|${l.hidden ? 1 : 0}`;
}

export interface Presence {
  update(dt: number, local: LocalPresence): void;
  /** Is another player sitting at (x, z)? (used to pick a free seat) */
  seatTaken(x: number, z: number): boolean;
  dispose(): void;
}

/** Starts presence for this scene, or returns null when not playing on the multiplayer server. */
export function startPresence(scene: THREE.Scene, cars?: CarSeats): Presence | null {
  if (!isMultiplayerActive()) return null;
  const socket: Socket = getSocket();

  const remotes = new Map<string, Remote>();
  let zone = "";
  let sendTimer = 0;
  let joined = false;
  let last: LocalPresence | null = null;

  const clearRemotes = (): void => {
    for (const r of remotes.values()) r.rig.player.removeFromParent();
    remotes.clear();
  };

  function upsert(w: WireState): void {
    if (w.hidden) {
      const gone = remotes.get(w.id);
      if (gone) {
        gone.rig.player.removeFromParent();
        remotes.delete(w.id);
      }
      return;
    }
    let r = remotes.get(w.id);
    if (!r) {
      if (!w.profile) return; // appearance not known yet (it arrives with the next update)
      const rig = createAvatarRig({ nameTag: true, scale: GAME_AVATAR_SCALE, remote: true }); // culled, shadows/animation by distance
      rig.apply(sanitizeProfile(w.profile));
      const pos = new THREE.Vector3(w.x, w.y, w.z);
      rig.player.position.copy(pos);
      rig.player.rotation.y = w.rotY;
      scene.add(rig.player);
      r = {
        id: w.id, rig, pos, rotY: w.rotY, seatY: w.seatY, driving: w.driving ?? null, inCar: null, lastSeen: 0, clock: Math.random() * 10, speed: 0,
        buffer: [], clockOffset: null, offsets: [], lastSent: null, lateness: 0, lates: [], delay: START_DELAY,
      };
      remotes.set(w.id, r);
    } else if (w.profile) {
      r.rig.apply(sanitizeProfile(w.profile)); // they changed their look
    }
    r.lastSeen = 0;
    if (!addSample(r, w)) return; // out of date
    r.seatY = w.seatY;
    r.driving = w.driving ?? null;
  }

  /** File an update under the time it was sent (converted to this computer's clock) */
  function addSample(r: Remote, w: WireState): boolean {
    const now = performance.now() * 0.001;
    let t = now;
    if (typeof w.t === "number" && Number.isFinite(w.t)) {
      const sent = w.t * 0.001;
      // an update older than one already here (overtaken on the way): its news is out of date, so skip it rather than
      // send them back a step
      if (r.lastSent !== null && sent <= r.lastSent && sent > r.lastSent - 2) return false;
      const o = now - sent; // their clock to ours, plus this update's travel time
      // aim for the fastest delivery of the last few seconds (it follows slow clock drift) ...
      r.offsets.push([now, o]);
      while (r.offsets.length > 1 && r.offsets[0][0] < now - 4) r.offsets.shift();
      let aim = Infinity;
      for (const [, v] of r.offsets) if (v < aim) aim = v;
      if (r.clockOffset === null || r.lastSent === null || sent - r.lastSent > 2) {
        r.clockOffset = aim; // first update, or after a long quiet stretch: nothing is moving, take it as is
      } else {
        // ... but move toward it only gradually: a sudden change would squeeze or stretch the recent updates in
        // time, and the player would rush or stall (the "vibrating" walk on a bumpy connection)
        const step = Math.max(0.001, (sent - r.lastSent) * RETIME);
        r.clockOffset += Math.max(-step, Math.min(step, aim - r.clockOffset));
      }
      r.lastSent = sent;
      // how late this one is compared with the fastest delivery. The drawing delay keeps ahead of nearly all of the
      // recent ones, but not the rare spike: one hiccup on Wi-Fi used to hold everyone half a second behind for many
      // seconds. A spike now means a brief pause in place instead (see update), and the picture stays close to live.
      r.lates.push([now, Math.max(0, o - r.clockOffset)]);
      while (r.lates.length > 1 && r.lates[0][0] < now - LATE_WINDOW) r.lates.shift();
      const sorted = r.lates.map((x) => x[1]).sort((a, b) => a - b);
      r.lateness = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * (1 - LATE_IGNORE)))];
      t = sent + r.clockOffset;
    }
    const buf = r.buffer;
    const prev = buf[buf.length - 1];
    if (prev) {
      if (t <= prev.t) t = prev.t + 0.001;
      // after standing still (only a keepalive now and then), start moving one send-interval before this update,
      // not stretched across the whole quiet stretch
      if (t - prev.t > SEND_INTERVAL * 4) buf.push({ ...prev, t: t - SEND_INTERVAL });
    }
    buf.push({ t, x: w.x, y: w.y, z: w.z, rotY: w.rotY, seatY: w.seatY });
    // keep about a second of history (and at least two updates)
    while (buf.length > 2 && buf[1].t < now - r.delay - 1) buf.shift();
    while (buf.length > 40) buf.shift();
    return true;
  }

  const onSnapshot = (list: WireState[]): void => {
    clearRemotes();
    for (const w of list) upsert(w);
  };
  const onUpdate = (w: WireState): void => upsert(w);
  // movement arrives bundled: the latest position of everyone in this place who moved, about 20 times a second
  // (each entry keeps its own send time, so the smoothing works exactly as with single updates)
  const onBatch = (list: WireState[]): void => {
    if (!Array.isArray(list)) return;
    for (const w of list) if (w && w.id !== socket.id) upsert(w);
  };
  const onLeft = (id: string): void => {
    const r = remotes.get(id);
    if (r) {
      r.rig.player.removeFromParent();
      remotes.delete(id);
    }
  };
  socket.on("presence:snapshot", onSnapshot);
  socket.on("presence:update", onUpdate);
  socket.on("presence:batch", onBatch);
  socket.on("presence:left", onLeft);

  const sendJoin = (l: LocalPresence): void => {
    socket.emit("presence:join", { profile: loadCharacterProfile(), zone: l.zone });
    zone = l.zone;
    joined = true;
  };
  // (re)join after a connection loss
  const onConnect = (): void => {
    joined = false;
    clearRemotes();
  };
  socket.on("connect", onConnect);
  const offProfile = onProfileChange((p) => {
    if (joined) socket.emit("presence:profile", { profile: p });
  });

  let lastSent = ""; // what we last told the server (positions rounded to a centimeter)
  let sinceSent = 0;
  const sendState = (l: LocalPresence): void => {
    lastSent = stateKey(l);
    sinceSent = 0;
    // facing as one turn (-π..π): the character's angle keeps adding up as they turn, and the server only accepts
    // -10..10, so after a few circles the others saw them facing the wrong way
    const rotY = Math.atan2(Math.sin(l.rotY), Math.cos(l.rotY));
    socket.emit("presence:state", { zone: l.zone, x: l.x, y: l.y, z: l.z, rotY, seatY: l.seatY, driving: l.driving, hidden: l.hidden, t: Math.round(performance.now()) });
  };

  // testing aid: where the other players are being drawn (read-only)
  (window as any).__remotes = () => [...remotes.values()].map((r) => ({ id: r.id, x: r.pos.x, z: r.pos.z, speed: r.speed, seatY: r.seatY, delay: r.delay, lateness: r.lateness, n: r.lates.length }));
  (window as any).__remoteRig = (i = 0) => [...remotes.values()][i]?.rig; // testing aid

  return {
    update(dt: number, local: LocalPresence): void {
      last = local;
      // --- send ---
      if (socket.connected) {
        if (!joined) {
          sendJoin(local);
        } else if (local.zone !== zone) {
          // moved to another place: forget everyone here, the server sends the new place's players
          clearRemotes();
          zone = local.zone;
          sendState(local);
          sendTimer = 0;
        } else {
          sendTimer += dt;
          sinceSent += dt;
          // only while something changed (moving, turning, sitting, driving), plus a slow keepalive when idle:
          // 75 players mostly standing in lessons then cost the server almost nothing
          if (sendTimer >= SEND_INTERVAL) {
            sendTimer = Math.min(sendTimer - SEND_INTERVAL, SEND_INTERVAL); // keep the remainder: a steady 20 a second
            if (stateKey(local) !== lastSent || sinceSent >= KEEPALIVE) sendState(local);
          }
        }
      }
      // --- draw the others ---
      for (const r of remotes.values()) {
        r.lastSeen += dt;
        if (r.lastSeen > STALE_AFTER) {
          r.rig.player.removeFromParent();
          remotes.delete(r.id);
          continue;
        }
        // level of detail by distance from us: shadows only nearby, slower skeleton updates far away (see avatar.ts)
        r.rig.setRemoteLod?.(Math.hypot(r.pos.x - local.x, r.pos.z - local.z));
        // At the wheel of a shared car: sit in the driver's seat of that car (it moves with the car)
        const car = r.driving !== null ? cars?.getCar(r.driving) : null;
        if (car) {
          if (r.inCar !== car.group) {
            car.group.add(r.rig.player);
            r.rig.player.scale.setScalar(0.55);
            r.inCar = car.group;
          }
          r.rig.player.position.copy(car.seat);
          r.rig.player.rotation.y = Math.PI / 2;
          r.clock += dt;
          animateAvatar(r.rig, r.clock, 0, { seated: true });
          r.rig.bodyGroup.position.y = r.rig.seatDrop ? r.rig.seatDrop(0.37 / 0.55) : 0;
          r.rig.setLocomotion?.(0);
          r.rig.syncSkeleton?.();
          const lastCar = r.buffer[r.buffer.length - 1];
          if (lastCar) {
            r.pos.set(lastCar.x, lastCar.y, lastCar.z);
            r.rotY = lastCar.rotY;
          }
          continue;
        }
        if (r.inCar) {
          // stepped out of the car
          r.inCar = null;
          r.rig.player.scale.setScalar(1);
          scene.add(r.rig.player);
          const lastCar = r.buffer[r.buffer.length - 1];
          if (lastCar) {
            r.pos.set(lastCar.x, lastCar.y, lastCar.z);
            r.rotY = lastCar.rotY;
          }
          r.rig.bodyGroup.position.y = 0;
        }
        // --- where they were `delay` ago: between the two updates around that moment ---
        const buf = r.buffer;
        if (buf.length === 0) continue;
        // the delay follows their connection (one send interval + lateness + a margin), changing only gradually
        // (growing 3x faster than shrinking: running out of updates looks worse than a slightly later picture)
        const want = Math.min(MAX_DELAY, Math.max(MIN_DELAY, SEND_INTERVAL + r.lateness + 0.02));
        r.delay += Math.max(-dt * DELAY_SHRINK, Math.min(dt * DELAY_SHRINK * 2, want - r.delay));
        const nowS = performance.now() * 0.001;
        const newest = buf[buf.length - 1].t;
        // Ran out of updates. Briefly, that's a late one: pause them where they are by drawing further in the past, so
        // they carry on from here when it arrives instead of jumping ahead. For longer, they've simply stopped (a
        // player standing still sends nothing new): they're already standing at their last update, so go straight back
        // to the normal delay. (Waiting it out used to leave a stopped-then-moving player half a second behind.)
        if (nowS - newest > want + LATE_GRACE) r.delay = want;
        else if (nowS - r.delay > newest) r.delay = Math.min(MAX_DELAY, nowS - newest);
        const target = nowS - r.delay;
        let p0 = buf[0];
        let p1 = buf[0];
        let f = 0;
        let vel = 0; // how fast they were really moving then (for the walk animation)
        if (target >= buf[buf.length - 1].t) {
          p0 = p1 = buf[buf.length - 1]; // nothing newer yet: hold the last place (no guessing, no jumping back)
        } else if (target > buf[0].t) {
          for (let i = 1; i < buf.length; i++) {
            if (buf[i].t > target) {
              p0 = buf[i - 1];
              p1 = buf[i];
              break;
            }
          }
          const span = p1.t - p0.t;
          const dist = Math.hypot(p1.x - p0.x, p1.z - p0.z);
          if (dist > TELEPORT) f = 1; // teleported: appear there, don't run across the map
          else {
            f = span > 0 ? Math.min(1, Math.max(0, (target - p0.t) / span)) : 1;
            vel = span > 0 ? dist / span : 0;
          }
        }
        r.pos.set(p0.x + (p1.x - p0.x) * f, p0.y + (p1.y - p0.y) * f, p0.z + (p1.z - p0.z) * f);
        r.speed += (vel - r.speed) * Math.min(1, dt * 10);
        if (r.speed < 0.05) r.speed = 0;
        let drot = p1.rotY - p0.rotY;
        drot = Math.atan2(Math.sin(drot), Math.cos(drot));
        r.rotY = p0.rotY + drot * f;
        // sitting down / standing up happens in step with the position (not `delay` early)
        r.seatY = (f < 1 ? p0 : p1).seatY;
        r.rig.player.position.copy(r.pos);
        r.rig.player.rotation.y = r.rotY;
        r.clock += dt;
        const seated = r.seatY !== null;
        if (seated) {
          animateAvatar(r.rig, r.clock, 0, { seated: true });
          if ((r.seatY as number) > 0.55) {
            // a high seat (the knee-high ledges): thighs tipped down, knees opened so the feet reach the ground
            for (const leg of [r.rig.leftLegPivot, r.rig.rightLegPivot]) leg.rotation.x = -1.32;
            for (const knee of [r.rig.leftKneePivot, r.rig.rightKneePivot]) knee.rotation.x = 1.12;
            r.rig.syncSkeleton?.();
          }
          r.rig.bodyGroup.position.y = r.rig.seatDrop ? r.rig.seatDrop(r.seatY as number) : 0;
          r.rig.setLocomotion?.(0);
        } else {
          animateAvatar(r.rig, r.clock, Math.min(1, r.speed / 3));
          r.rig.setLocomotion?.(r.speed > 0.15 ? r.speed : 0);
          r.rig.bodyGroup.position.y = 0;
        }
        r.rig.syncSkeleton?.();
      }
    },
    seatTaken(x: number, z: number): boolean {
      for (const r of remotes.values()) {
        // their latest update (not the slightly delayed one being drawn), so a seat counts as taken right away
        const last = r.buffer[r.buffer.length - 1];
        if (last && last.seatY !== null && Math.hypot(last.x - x, last.z - z) < 0.55) return true;
      }
      return false;
    },
    dispose(): void {
      socket.off("presence:snapshot", onSnapshot);
      socket.off("presence:update", onUpdate);
      socket.off("presence:batch", onBatch);
      socket.off("presence:left", onLeft);
      socket.off("connect", onConnect);
      offProfile?.();
      clearRemotes();
      void last;
    },
  };
}
