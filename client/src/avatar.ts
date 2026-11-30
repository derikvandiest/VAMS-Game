/**
 * Quaternius character rig (CC0, Ultimate Modular Men & Women packs).
 *
 * Each "look" (content/character-options.json) is one fully rigged GLB with
 * built-in Idle / Walk / Run / Wave clips. Per profile we tint:
 *   - Skin / Skin_Darker materials  -> skin tone
 *   - the look's "shirt" parts      -> homeroom color
 *   - the look's hair/brow materials -> hair color
 * Props (Icosphere, Pistol) are hidden. Animation is driven by syncSkeleton(),
 * which reads the proxy leg/arm pivots that scene.ts animates.
 */

import * as THREE from "three";
import { GLTFLoader, GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { transplant, recolor, matchesEntry, partName, buildProcedural, Role, RoleColors, EyeInfo } from "./accessories";
import {
  CharacterProfile,
  getHairStyle,
  getFacialHair,
  getHat,
  getGlasses,
  getShoes,
  isTall,
  HAIR_STYLES,
  FACIAL_HAIR,
  HATS,
  SHOES,
  shirtColorFor,
  Homeroom,
  HOMEROOM_INFO,
  LOOKS,
  getLook,
  sanitizeProfile,
  loadCharacterProfile,
} from "./profile";

export interface AvatarRig {
  player: THREE.Group;
  bodyGroup: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftKneePivot: THREE.Group;
  rightKneePivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftElbowPivot: THREE.Group;
  rightElbowPivot: THREE.Group;
  apply: (profile: CharacterProfile) => void;
  setStudioPose?: (poseName: string | null) => void;
  syncSkeleton?: () => void;
  /** bodyGroup.y that puts the seated thighs on a seat surface at height `seatY` */
  seatDrop?: (seatY: number) => number;
  /** Actual ground speed in world units/second this frame (0 = standing). Drives walk/run blending and stride. */
  setLocomotion?: (speed: number) => void;
  /** World-space targets for the left/right hand (ball handling). null releases that arm back to the animation. */
  setHands?: (left: THREE.Vector3 | null, right: THREE.Vector3 | null) => void;
  /** Called at the end of every skeleton update (after the animation): adjust bones by hand here */
  postPose?: (() => void) | null;
  /**
   * Remote players only (createAvatarRig({ remote: true })): distance from the local player, every frame. Near ones
   * cast shadows; far or off-screen ones animate at a lower rate.
   */
  setRemoteLod?: (distance: number) => void;
}


// ---------------------------------------------------------------------------
// Looks: each look (content/character-options.json) is one Quaternius model.
// ---------------------------------------------------------------------------

export function resolveLookUrl(lookId: string): string {
  return `/models/quaternius/${getLook(lookId).model}.glb`;
}

/** Skin materials on the Quaternius rigs (lower-cased names). */
const SKIN_MAT_NAMES = new Set(["skin", "skin_darker"]);

// ---------------------------------------------------------------------------
// GLB loading with cache
// ---------------------------------------------------------------------------

// The GLBs are meshopt-compressed (EXT_meshopt_compression, decoded by a small WASM module) with quantized
// normals / UVs / skin weights / colors. Positions stay float: the add-on code reads them in model units.
const gltfLoader = new GLTFLoader();
gltfLoader.setMeshoptDecoder(MeshoptDecoder);

const glbCache = new Map<string, GLTF>();
const glbPromises = new Map<string, Promise<GLTF>>();
const activeRigs = new Set<WeakRef<() => void>>();

/**
 * Turn the quantized (normalized integer) vertex attributes back into plain Float32 ones, as in the original files:
 * the add-on code clones and edits geometry (cuts, lengthened hair with recomputed normals, swollen boots), which
 * assumes float attributes. skinIndex stays integer.
 */
function dequantize(gltf: GLTF): void {
  gltf.scene.traverse((o) => {
    const geo = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
    if (!(o as THREE.Mesh).isMesh || !geo || geo.userData.dequantized) return;
    geo.userData.dequantized = true;
    for (const [name, attr] of Object.entries(geo.attributes)) {
      const a = attr as THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
      const interleaved = (a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute === true;
      if (name === "skinIndex") {
        if (interleaved) geo.setAttribute(name, (a as THREE.InterleavedBufferAttribute).clone());
        continue;
      }
      if (!interleaved && !a.normalized && a.array instanceof Float32Array) continue;
      const n = a.count;
      const size = a.itemSize;
      const out = new Float32Array(n * size);
      for (let i = 0; i < n; i++) for (let c = 0; c < size; c++) out[i * size + c] = a.getComponent(i, c);
      geo.setAttribute(name, new THREE.BufferAttribute(out, size));
    }
  });
}

function loadGlbUrl(url: string): Promise<GLTF> {
  if (glbCache.has(url)) return Promise.resolve(glbCache.get(url)!);
  if (glbPromises.has(url)) return glbPromises.get(url)!;
  const p = new Promise<GLTF>((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => { dequantize(gltf); glbCache.set(url, gltf); resolve(gltf); },
      undefined,
      (err) => { glbPromises.delete(url); reject(err); }
    );
  });
  glbPromises.set(url, p);
  return p;
}

/**
 * Every live rig's refresh (rebuild once a GLB it waits for has arrived). Weak: remote players' rigs are dropped
 * when they leave or change zone, and must not be kept (and rebuilt on every later load) forever.
 */
function refreshRigs(): void {
  for (const ref of activeRigs) {
    const refresh = ref.deref();
    if (refresh) refresh();
    else activeRigs.delete(ref);
  }
}

/** URLs a rig is waiting for: one refresh of all rigs when each arrives (not one per request) */
const awaited = new Set<string>();

function getOrLoadGlb(url: string): GLTF | null {
  if (glbCache.has(url)) return glbCache.get(url)!;
  if (!awaited.has(url)) {
    awaited.add(url);
    loadGlbUrl(url).then(
      () => { awaited.delete(url); refreshRigs(); },
      () => { awaited.delete(url); } // tried again the next time a rig asks for it
    );
  }
  return null;
}

// ---------------------------------------------------------------------------
// Which GLBs to load when. Nothing is fetched up front for everyone: the local player's own look (and the
// donors of its add-ons) first, while the password / start screens are up; the models the scene's NPCs and
// other players need are fetched when their rigs ask for them; the rest of the catalog only in the background
// once the game world is running (or right away when the character studio opens: preloadAvatarAssets).
// ---------------------------------------------------------------------------

const donorUrl = (m: string): string => `/models/quaternius/${m}.glb`;
const ALL_AVATAR_URLS: string[] = [
  ...new Set([
    ...LOOKS.map((l) => resolveLookUrl(l.id)),
    ...HAIR_STYLES.filter((h) => h.donor).map((h) => donorUrl(h.donor!)),
    ...FACIAL_HAIR.filter((h) => h.donor).map((h) => donorUrl(h.donor!)),
    ...HATS.flatMap((h) => Object.values(h.donors ?? {}).map(donorUrl)),
    ...SHOES.flatMap((s) => Object.values(s.donors ?? {}).map(donorUrl)),
  ]),
];

/** The GLBs one profile needs (mirrors applyAddons): its look plus borrowed hair, beard, hat, shoes and leg fill. */
export function avatarUrlsFor(profile: CharacterProfile): string[] {
  const p = sanitizeProfile(profile);
  const g = p.gender;
  const urls = [resolveLookUrl(p.look)];
  const hair = getHairStyle(p.hairStyle);
  if (hair.donor && !p.noHair) urls.push(donorUrl(hair.donor));
  const fh = getFacialHair(p.facialHair);
  if (fh.donor) urls.push(donorUrl(fh.donor));
  const hat = getHat(p.hat);
  if (hat.id !== "none" && hat.donors?.[g]) urls.push(donorUrl(hat.donors[g]!));
  const shoe = getShoes(p.shoes);
  if (shoe.donors?.[g]) urls.push(donorUrl(shoe.donors[g]!));
  if (getLook(p.look).fillLegs) urls.push(donorUrl("Female/Formal"));
  return [...new Set(urls)];
}

let coreAssetsReady = false;
let preloadAllPromise: Promise<void> | null = null;

/** Load the whole catalog (the character studio's thumbnails need every look and donor). */
export function preloadAvatarAssets(): Promise<void> {
  if (preloadAllPromise) return preloadAllPromise;

  preloadAllPromise = Promise.all(
    ALL_AVATAR_URLS.map((u) => loadGlbUrl(u).catch(() => null))
  ).then(() => {
    coreAssetsReady = true;
    refreshRigs();
  });

  return preloadAllPromise;
}

const whenIdle = (fn: () => void, timeout: number): void => {
  if (typeof window === "undefined") return;
  if ("requestIdleCallback" in window) window.requestIdleCallback(fn, { timeout });
  else setTimeout(fn, 200);
};

// The local player's own look first: fetched while the password / start screens are up, after the page's own
// scripts and styles (idle time), so their character is there when the game starts.
whenIdle(() => {
  for (const u of avatarUrlsFor(loadCharacterProfile())) void loadGlbUrl(u).catch(() => null);
}, 1500);

let backgroundStarted = false;
/**
 * The rest of the catalog, one file at a time so it never competes much with what the scene needs right now:
 * started a few seconds after the game world's first frame (the first in-world rig), so a player who changes
 * their look or meets someone in a rare outfit rarely waits for a download.
 */
function startBackgroundPreload(): void {
  if (backgroundStarted || typeof window === "undefined") return;
  backgroundStarted = true;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    setTimeout(async () => {
      for (const u of ALL_AVATAR_URLS) {
        if (glbCache.has(u)) continue;
        await new Promise<void>((r) => whenIdle(r, 2000));
        await loadGlbUrl(u).catch(() => null);
      }
      coreAssetsReady = true;
    }, 4000);
  }));
}

export function areAvatarAssetsReady(): boolean {
  return coreAssetsReady;
}

// ---------------------------------------------------------------------------
// Name-tag sprite helper (unchanged from previous system)
// ---------------------------------------------------------------------------

function makeNameTagTexture(name: string, homeroom: Homeroom, noHomeroom = false, title = ""): THREE.CanvasTexture {
  const info = HOMEROOM_INFO[homeroom] ?? HOMEROOM_INFO.UCLA;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, c.width, c.height);

  if (title) {
    // Name with a job title underneath (NPCs)
    ctx.font = "bold 36px system-ui, -apple-system, Segoe UI, sans-serif";
    const nameW = ctx.measureText(name).width;
    ctx.font = "600 23px system-ui, -apple-system, Segoe UI, sans-serif";
    // a title too long for one line goes on two, split after a comma (else at the space) nearest the middle
    let lines = [title];
    if (ctx.measureText(title).width > 444) {
      const cuts = [...title.matchAll(/, /g)].map((m) => m.index! + 1);
      const spaces = [...title.matchAll(/ /g)].map((m) => m.index!);
      const pick = (cuts.length ? cuts : spaces).reduce((a, b) => (Math.abs(b - title.length / 2) < Math.abs(a - title.length / 2) ? b : a));
      lines = [title.slice(0, pick).trim(), title.slice(pick).trim()];
    }
    const titleFont = lines.length > 1 ? "600 21px system-ui, -apple-system, Segoe UI, sans-serif" : ctx.font;
    ctx.font = titleFont;
    const titleW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const w = Math.min(500, Math.max(220, Math.ceil(Math.max(nameW, titleW) + 56)));
    const h = 108;
    const x = (c.width - w) / 2;
    const y = (c.height - h) / 2;
    const r = 30;
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px system-ui, -apple-system, Segoe UI, sans-serif";
    const two = lines.length > 1;
    if (two) ctx.font = "bold 32px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(name, c.width / 2, y + (two ? 28 : 38));
    ctx.fillStyle = "#facc15";
    ctx.font = titleFont;
    if (two) {
      ctx.fillText(lines[0], c.width / 2, y + 62);
      ctx.fillText(lines[1], c.width / 2, y + 87);
    } else ctx.fillText(title, c.width / 2, y + 78);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  ctx.font = "bold 36px system-ui, -apple-system, Segoe UI, sans-serif";
  const nameW = ctx.measureText(name).width;
  ctx.font = "bold 26px system-ui, -apple-system, Segoe UI, sans-serif";
  const tagW = noHomeroom ? 0 : ctx.measureText(info.label).width + 28;
  const padX = 28;
  const gap = noHomeroom ? 0 : 14;
  const w = Math.min(492, Math.max(200, Math.ceil(nameW + tagW + padX * 2 + gap)));
  const h = 76;
  const x = (c.width - w) / 2;
  const y = (c.height - h) / 2;
  const r = h / 2;

  ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!noHomeroom) {
    const pillH = 44;
    const pillY = y + (h - pillH) / 2;
    const pillX = x + 16;
    const pillR = pillH / 2;
    ctx.fillStyle = info.shirtColor;
    ctx.beginPath();
    ctx.moveTo(pillX + pillR, pillY);
    ctx.arcTo(pillX + tagW, pillY, pillX + tagW, pillY + pillH, pillR);
    ctx.arcTo(pillX + tagW, pillY + pillH, pillX, pillY + pillH, pillR);
    ctx.arcTo(pillX, pillY + pillH, pillX, pillY, pillR);
    ctx.arcTo(pillX, pillY, pillX + tagW, pillY, pillR);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = info.textHex;
    ctx.font = "bold 26px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(info.label, pillX + tagW / 2, c.height / 2 + 1);

  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 36px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(name, x + (noHomeroom ? padX : 16) + tagW + gap, c.height / 2 + 2);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// createAvatarRig — main factory
// ---------------------------------------------------------------------------

/**
 * Character scale factor:  Quaternius models are ~2 m tall in Y-up space.
 * We scale them down so the character fits the existing campus (designed for ~1.7m avatars).
 */
const QUAT_SCALE = 0.78;

/** Scale used in the game world, where doors are 2.6 units high (the character screens use QUAT_SCALE). */
export const GAME_AVATAR_SCALE = 1.2;


/** Y-offset to bring the model's feet exactly to y=0 */
const QUAT_Y_OFFSET = 0.0;

/** Time-step accumulator driving the AnimationMixer */

/**
 * Other players' characters (createAvatarRig({ remote: true })). With 40-60 players in one room, drawing every one of
 * them every frame, into the shadow map too, and running their skeletons every frame costs hundreds of draw calls and
 * much of the frame. For them only (the local player and NPCs are unchanged):
 *  - frustum culling stays on, with a generous bounding sphere (the animated limbs never pop at the screen's edge);
 *  - only those within REMOTE_SHADOW_NEAR of the local player cast shadows;
 *  - those farther than REMOTE_ANIM_FAR, or not drawn lately (off-screen), update their skeleton about every 4th frame.
 */
const REMOTE_SHADOW_NEAR = 12;
const REMOTE_ANIM_FAR = 35;
const REMOTE_SLOW_MS = 62; // skeleton update interval for far / off-screen remote players (~every 4th frame at 60 fps)
const REMOTE_OFFSCREEN_MS = 250; // not drawn for this long = off-screen
/** Bounding sphere around the whole character in model units (the models are about 1.86 tall, arms out ~1.8 wide) */
const REMOTE_SPHERE_CENTER = new THREE.Vector3(0, 0.95, 0);
const REMOTE_SPHERE_RADIUS = 1.6;

export function createAvatarRig(opts: { nameTag?: boolean; scale?: number; remote?: boolean } = {}): AvatarRig {
  const modelScale = opts.scale ?? QUAT_SCALE;
  const remote = !!opts.remote;
  const player = new THREE.Group();

  const scaleContainer = new THREE.Group();
  player.add(scaleContainer);

  const bodyGroup = new THREE.Group();
  scaleContainer.add(bodyGroup);

  // ---- Proxy pivot groups kept for scene.ts / settings.ts compatibility ----
  // These are NOT attached to the visual model — they just carry rotation state
  // that syncSkeleton reads to drive the AnimationMixer time.

  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.84, 0);
  bodyGroup.add(torsoGroup);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.46, 0);
  torsoGroup.add(headGroup);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(0.11, 0.82, 0);
  bodyGroup.add(leftLegPivot);

  const leftKneePivot = new THREE.Group();
  leftKneePivot.position.set(0, -0.38, 0);
  leftLegPivot.add(leftKneePivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(-0.11, 0.82, 0);
  bodyGroup.add(rightLegPivot);

  const rightKneePivot = new THREE.Group();
  rightKneePivot.position.set(0, -0.38, 0);
  rightLegPivot.add(rightKneePivot);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.17, 0.40, 0);
  torsoGroup.add(leftArmPivot);

  const leftElbowPivot = new THREE.Group();
  leftElbowPivot.position.set(0, -0.25, 0);
  leftArmPivot.add(leftElbowPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.17, 0.40, 0);
  torsoGroup.add(rightArmPivot);

  const rightElbowPivot = new THREE.Group();
  rightElbowPivot.position.set(0, -0.25, 0);
  rightArmPivot.add(rightElbowPivot);

  // ---- Quaternius model container ----
  const modelRoot = new THREE.Group();
  modelRoot.scale.setScalar(modelScale);
  modelRoot.position.y = QUAT_Y_OFFSET;
  bodyGroup.add(modelRoot);

  // ---- Name tag sprite ----
  let nameTagSprite: THREE.Sprite | null = null;
  let lastTagKey = "";
  if (opts.nameTag) {
    const spriteMat = new THREE.SpriteMaterial({ transparent: true, depthTest: false });
    nameTagSprite = new THREE.Sprite(spriteMat);
    nameTagSprite.scale.set(2.2, 0.55, 1);
    nameTagSprite.position.set(0, 2.4, 0);
    player.add(nameTagSprite);
  }

  // ---- Runtime state ----
  let activeOutfitUrl = "";
  let armatureScene: THREE.Object3D | null = null;
  /** Add-on slots (hair, hat, ...): the objects currently attached and the key they were built for */
  const slots = new Map<string, { key: string; objs: THREE.Object3D[] }>();
  let headBox: THREE.Box3 | null = null; // bind-pose head size in model space (for procedural add-ons)
  let hideBakedHair = false;
  let hideBakedFeet = false;
  let mixer: THREE.AnimationMixer | null = null;
  let idleAction: THREE.AnimationAction | null = null;
  let walkAction: THREE.AnimationAction | null = null;
  let runAction: THREE.AnimationAction | null = null;
  let waveAction: THREE.AnimationAction | null = null;
  let currentProfile: CharacterProfile | null = null;
  let currentStudioPose: string | null = null;
  let _mixerTime = 0;
  /** Skeleton bones used by the seated pose (names lose their dots when three.js loads the GLB) */
  type SitBones = Record<"upLegL" | "upLegR" | "loLegL" | "loLegR" | "footL" | "footR" | "toeL" | "toeR" | "upArmL" | "upArmR" | "loArmL" | "loArmR", THREE.Object3D>;
  let sitBones: SitBones | null = null;
  /** Foot position in each shin bone's own space at rest (the foot bones are not children of the shins) */
  const footRest = { L: new THREE.Vector3(), R: new THREE.Vector3() };
  /** The bones the code poses by hand, with the pose the mixer last gave them (rest at first), restored before each update */
  let restPose: Array<[THREE.Object3D, THREE.Vector3, THREE.Quaternion]> = [];
  let legPivotHeight = 1.0 * modelScale; // standing height of the hip joint in player space
  // Locomotion: the scene reports the real ground speed and the walk/run cycles are driven from it
  let locoSpeed = 0; // reported speed (world units/s)
  let locoStamp = 0; // when it was reported (ms); stale = fall back to the leg-pivot heuristic
  let smoothSpeed = 0;
  let gaitPhase = 0; // 0..1 position in the shared walk/run cycle
  let gait = { walkCycle: 1.85, runCycle: 1.15, walkDur: 1.33, runDur: 0.8 }; // measured per model (native units)
  // Ball handling: world-space hand targets (scene)
  const handTarget: Array<THREE.Vector3 | null> = [null, null];
  let handStamp = 0;
  const handW = [0, 0];
  let lastBob = 0; // torsoGroup bob already applied to bodyGroup
  let lastSyncMs = 0; // per rig: each rig has its own clock
  let seatBlend = 0; // 0 = standing animation, 1 = fully in the seated pose
  // Remote players' level of detail (see REMOTE_SHADOW_NEAR)
  let lodShadow = false; // cast shadows (near the local player)
  let lodFar = false; // far away: slow skeleton updates
  let lastDrawnMs = 0; // when one of the character's meshes was last drawn by a camera (not the shadow pass)
  const markDrawn = (): void => {
    lastDrawnMs = performance.now();
  };

  // Auto-advancing sync trigger mesh (zero-area triangle, invisible)
  const syncTriggerGeo = new THREE.BufferGeometry();
  syncTriggerGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([0, 0.8, 0, 0.001, 0.8, 0, 0, 0.801, 0]), 3)
  );
  const syncTriggerMat = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    transparent: true,
    opacity: 0,
  });
  const syncTriggerMesh = new THREE.Mesh(syncTriggerGeo, syncTriggerMat);
  syncTriggerMesh.frustumCulled = false;
  syncTriggerMesh.renderOrder = -1000;
  syncTriggerMesh.onBeforeRender = () => {
    syncSkeleton();
  };
  modelRoot.add(syncTriggerMesh);

  // ---------------------------------------------------------------------------
  // applyMaterials — tint Skin / outfit materials from profile colors
  // ---------------------------------------------------------------------------
  /** NPC part color: a "Part:Material" key (e.g. "Legs:Suit") wins over a plain material name */
  function partColorFor(colors: Record<string, string>, meshName: string, mat: string): string | undefined {
    for (const [k, v] of Object.entries(colors)) if (k.includes(":") && matchesEntry([k], meshName, mat)) return v;
    return colors[mat];
  }

  /** Printed patterns drawn in the shader from the model-space position (the outfit models have no texture UVs) */
  function addPolkaDots(std: THREE.MeshStandardMaterial, base: string, dot: string, accent = dot, shape: "dots" | "diamonds" | "ribs" | "plaid" | "sleeves" | "stripes" | "hstripes" | "tweed" = "dots", sleeveX = 1): void {
    std.color.set(base);
    const dotColor = new THREE.Color(dot);
    const accentColor = new THREE.Color(accent);
    const body =
      shape === "tweed"
        ? // boucle tweed: fine random flecks of the dot and accent colors in a woven grid
          "vec2 c = floor(uv * vec2(150.0, 190.0)); float h = fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); float h2 = fract(sin(dot(c, vec2(39.346, 11.135))) * 24634.6345); diffuseColor.rgb = mix(diffuseColor.rgb, polkaColor, step(0.8, h) * 0.85); diffuseColor.rgb = mix(diffuseColor.rgb, polkaAccent, step(0.85, h2) * 0.7);"
        : shape === "hstripes"
        ? // horizontal stripes (a striped button-up): thin light stripes in the dot color across the base
          "float st = fract(vPolkaPos.y * 30.0); float m = smoothstep(0.55, 0.62, st) - smoothstep(0.80, 0.87, st); diffuseColor.rgb = mix(diffuseColor.rgb, polkaColor, m);"
        : shape === "stripes"
        ? // a classic striped shirt: crisp vertical stripes in the dot color on the base
          "float st = fract(uv.x * 46.0); float m = smoothstep(0.45, 0.52, st) - smoothstep(0.88, 0.95, st); diffuseColor.rgb = mix(diffuseColor.rgb, polkaColor, m);"
        : shape === "sleeves"
        ? // varsity jacket: the arms (measured in the bind pose, arms out) in the dot color
          "float sx = abs(vBindPos.x) / polkaSleeveX; float arm = smoothstep(0.98, 1.02, sx); diffuseColor.rgb = mix(diffuseColor.rgb, polkaColor, arm);"
        : shape === "plaid"
        ? // flannel: wide dark bands both ways (darker where they cross) and thin light stripes
          "vec2 f = fract(uv * 7.0); float bx = 1.0 - smoothstep(0.34, 0.37, f.x); float by = 1.0 - smoothstep(0.34, 0.37, f.y); float tx = 1.0 - smoothstep(0.025, 0.045, abs(f.x - 0.68)); float ty = 1.0 - smoothstep(0.025, 0.045, abs(f.y - 0.68)); vec3 c = mix(diffuseColor.rgb, polkaColor, 0.55 * bx); c = mix(c, polkaColor, 0.55 * by); diffuseColor.rgb = mix(c, polkaAccent, 0.85 * max(tx, ty));"
        : shape === "ribs"
        ? "float rib = abs(fract(uv.x * 46.0) - 0.5) * 2.0; float m = smoothstep(0.55, 0.95, rib); float tint = 0.5 + 0.5 * sin(vPolkaPos.y * 9.0 + vPolkaPos.x * 5.0); diffuseColor.rgb = mix(mix(diffuseColor.rgb, polkaAccent, 0.25 * tint), polkaColor, m * 0.55);"
        : shape === "diamonds"
        ? "vec2 cell = uv * 22.0; vec2 q = fract(cell) - 0.5; float dd = abs(q.x) + abs(q.y); float fill = 1.0 - smoothstep(0.36, 0.40, dd); vec2 k = fract(cell + 0.5) - 0.5; float sq = 1.0 - smoothstep(0.08, 0.11, max(abs(k.x), abs(k.y))); diffuseColor.rgb = mix(mix(diffuseColor.rgb, polkaColor, fill), polkaAccent, sq);"
        : "vec2 cell = uv * 30.0; cell.x += 0.5 * step(1.0, mod(floor(cell.y), 2.0)); vec2 q = fract(cell) - 0.5; float m = 1.0 - smoothstep(0.2, 0.26, length(q)); diffuseColor.rgb = mix(diffuseColor.rgb, polkaColor, m);";
    std.onBeforeCompile = (sh) => {
      sh.uniforms.polkaColor = { value: dotColor };
      sh.uniforms.polkaAccent = { value: accentColor };
      sh.uniforms.polkaSleeveX = { value: sleeveX };
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vPolkaPos;\nvarying vec3 vPolkaN;\nvarying vec3 vBindPos;")
        .replace("#include <skinning_vertex>", "#include <skinning_vertex>\nvPolkaPos = transformed;\nvPolkaN = objectNormal;\nvBindPos = position;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vPolkaPos;\nvarying vec3 vPolkaN;\nuniform vec3 polkaColor;\nuniform vec3 polkaAccent;\nvarying vec3 vBindPos;\nuniform float polkaSleeveX;")
        .replace(
          "#include <color_fragment>",
          "#include <color_fragment>\n{ vec3 an = abs(normalize(vPolkaN)); vec2 uv = an.x > an.z ? vPolkaPos.zy : vPolkaPos.xy; " + body + " }"
        );
    };
    std.customProgramCacheKey = () => "pattern-" + shape;
  }

  function applyMaterials(p: CharacterProfile): void {
    if (!armatureScene) return;
    const look = getLook(p.look);
    const skin = new THREE.Color(p.skinTone);
    const skinDark = skin.clone().multiplyScalar(0.85);
    const shirt = new THREE.Color(p.outfitColor || shirtColorFor(p.homeroom));
    const hair = new THREE.Color(p.hairColor);
    const hairDark = hair.clone().multiplyScalar(0.55);
    const brows = hair.clone().multiplyScalar(0.7);

    armatureScene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh || obj.userData.role) return; // skip add-ons (hair, hats, ...)
      const mesh = obj as THREE.Mesh;
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Part name: the mesh's own name or, for multi-material meshes, its parent's
      const meshName = partName(obj);
      // Earrings are not offered: hide them wherever a model has them
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (/earring/i.test(meshName) || mats.some((mm) => /earring/i.test(mm?.name ?? ""))) {
        mesh.visible = false;
        return;
      }
      if (meshName.includes("_Feet")) mesh.visible = !hideBakedFeet;
      // NOTE: keep the material shape. A single-element array on a mesh without
      // geometry groups renders nothing in three.js (the original "invisible character" bug).
      const tint = (m: THREE.Material): THREE.Material => {
        const std = (m as THREE.MeshStandardMaterial).clone();
        const name = std.name || "";
        const key = name.toLowerCase();
        const partColor = p.partColors ? partColorFor(p.partColors, meshName, name) : undefined;
        if (partColor) {
          std.color.set(partColor);
        } else if (SKIN_MAT_NAMES.has(key)) {
          std.color.copy(key === "skin" ? skin : skinDark);
        } else if (matchesEntry(look.shirt, meshName, name)) {
          std.color.copy(shirt);
        } else if (matchesEntry(look.hair, meshName, name)) {
          if (!Array.isArray(mesh.material)) mesh.visible = !hideBakedHair; // replaced by a borrowed hairstyle
          std.color.copy(look.hair.length > 1 && name !== look.hair[0].split(":")[1] ? hairDark : hair);
        } else if (matchesEntry(look.brows, meshName, name)) {
          std.color.copy(brows);
        }
        if (p.polkaDots && p.polkaDots.parts.some((e) => (e.includes(":") ? matchesEntry([e], meshName, name) : e === name))) {
          // sleeves start a fixed fraction of the bind-pose arm span out from the middle
          let sleeveX = 1;
          if (p.polkaDots.shape === "sleeves") {
            mesh.geometry.computeBoundingBox();
            const bb = mesh.geometry.boundingBox!;
            sleeveX = (bb.max.x - bb.min.x) * (p.polkaDots.sleeveStart ?? 0.17);
          }
          addPolkaDots(std, p.polkaDots.base, p.polkaDots.dot, p.polkaDots.accent, p.polkaDots.shape, sleeveX);
        }
        return std;
      };
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(tint) : tint(mesh.material);
    });
  }

  // ---------------------------------------------------------------------------
  // Add-ons: hair / facial hair / hat / glasses / shoes
  // ---------------------------------------------------------------------------
  function setSlot(name: string, key: string, build: () => THREE.Object3D[] | null): THREE.Object3D[] {
    const cur = slots.get(name);
    if (cur && cur.key === key) return cur.objs;
    if (cur) for (const o of cur.objs) o.removeFromParent();
    slots.delete(name);
    if (key === "") return [];
    const objs = build();
    if (!objs) return []; // donor model still loading; refreshed when it arrives
    slots.set(name, { key, objs });
    return objs;
  }

  /** Lift parts of a donor model onto this skeleton. role(i, mat) picks the color role for entry i. */
  function borrow(donor: string, entries: string[], role: (i: number, mat: string) => Role | null): THREE.Object3D[] | null {
    const g = getOrLoadGlb(donorUrl(donor));
    if (!g || !armatureScene) return null;
    return transplant(g.scene, armatureScene, (part, mat) => {
      const i = entries.findIndex((e) => matchesEntry([e], part, mat));
      return i < 0 ? null : role(i, mat);
    });
  }

  /**
   * Some donor hairstyles have a beard modelled into the same mesh. Keep only the beard triangles
   * (lower face, in front of the ears) or only everything else, so beards can be a separate option.
   */
  const GOATEE_HALF_WIDTH = 0.068; // how far out from the middle of the face a goatee reaches (model units)
  function cutRegion(objs: THREE.Object3D[] | null, cut?: "beard" | "goatee" | "goatee-narrow" | "rest" | "rest-nape" | "rest-sideburns"): THREE.Object3D[] | null {
    if (!objs || !cut) return objs;
    for (const o of objs) {
      const mesh = o as THREE.Mesh;
      const geo = mesh.geometry.clone();
      const pos = geo.getAttribute("position");
      const idx = geo.getIndex();
      if (!idx) continue;
      const keep: number[] = [];
      const matName = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material)?.name ?? "";
      for (let t = 0; t < idx.count; t += 3) {
        let y = 0;
        let z = 0;
        let x = 0;
        for (let k = 0; k < 3; k++) {
          y += pos.getY(idx.getX(t + k)) / 3;
          z += pos.getZ(idx.getX(t + k)) / 3;
          x += Math.abs(pos.getX(idx.getX(t + k))) / 3;
        }
        // strips of hair running down in front of the ears (sideburns)
        if (cut === "rest-sideburns" && y < 1.66 && x > 0.05 && z > 0.04) continue;
        const isBeard = y < 1.655 && z > 0.05;
        // the Punk's dark undercut band leaves a patch at the nape: drop it
        if (cut === "rest-nape" && /dark/i.test(matName) && y < 1.68 && z < 0.0) continue;
        // a moustache and goatee: the beard without the cheeks and jaw sides
        if (cut === "goatee" || cut === "goatee-narrow") {
          // the narrow one is also short: trimmed just under the chin
          if (isBeard && x < (cut === "goatee" ? GOATEE_HALF_WIDTH : 0.045) && (cut === "goatee" || y > 1.565)) keep.push(idx.getX(t), idx.getX(t + 1), idx.getX(t + 2));
          continue;
        }
        if (isBeard === (cut === "beard")) keep.push(idx.getX(t), idx.getX(t + 1), idx.getX(t + 2));
      }
      geo.setIndex(keep);
      geo.clearGroups();
      mesh.geometry = geo;
    }
    return objs;
  }

  /**
   * NPCs: longer modelled hair. Strands reaching below about mouth level get (k - 1) x 16 cm more length, which drapes
   * outward (forward over the chest in front, back over the shoulder blades behind) so it does not sink into the body.
   */
  function lengthenHair(objs: THREE.Object3D[] | null, k?: number): THREE.Object3D[] | null {
    if (!objs || !k || k <= 1) return objs;
    const box = measureHead();
    if (!box) return objs;
    const top = box.max.y;
    const h = box.max.y - box.min.y;
    const y0 = top - h * 0.55; // about ear level: hair above this keeps its shape
    const zc = (box.min.z + box.max.z) / 2;
    const xc = (box.min.x + box.max.x) / 2;
    const hw = (box.max.x - box.min.x) / 2;
    for (const o of objs) {
      const mesh = o as THREE.Mesh;
      const geo = mesh.geometry.clone();
      const pos = geo.getAttribute("position");
      for (let v = 0; v < pos.count; v++) {
        const y = pos.getY(v);
        if (y >= y0) continue;
        const below = y0 - y;
        // every strand that reaches below the line gets the same extra length (eased in just under the line), so
        // short front strands grow as much as the long ones at the back
        const s = Math.min(1, below / 0.05);
        const extra = (k - 1) * 0.16 * s * s * (3 - 2 * s);
        pos.setY(v, y - extra);
        // drape: push away from the body's centre line, more the further down it hangs
        const dz = pos.getZ(v) - zc;
        const dx = pos.getX(v) - xc;
        const out = Math.min(0.09, extra * 0.45);
        // the side strands (level with the ears or in front) fall forward over the shoulders, the rest down the back
        const side = Math.abs(dx) > hw * 0.55; // a strand at the side of the head, not down the middle of the back
        pos.setZ(v, pos.getZ(v) + (side || dz > 0 ? out * 1.6 : -out));
        pos.setX(v, pos.getX(v) + Math.sign(dx) * out * 0.6);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
      mesh.geometry = geo;
    }
    return objs;
  }

  /** Bind-pose size of the head (skin meshes only), measured once per model. */
  function measureHead(): THREE.Box3 | null {
    if (headBox) return headBox;
    const root = armatureScene;
    if (!root) return null;
    player.updateMatrixWorld(true);
    const box = new THREE.Box3();
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (m.isSkinnedMesh && !m.userData.role && /_Head/.test(partName(m)) && /^skin/i.test(mat?.name ?? "")) {
        box.union(new THREE.Box3().setFromObject(m, true));
      }
    });
    if (box.isEmpty()) return null;
    headBox = box.applyMatrix4(root.matrixWorld.clone().invert());
    return headBox;
  }

  /**
   * A buzz cut: the scalp part of the head's own skin mesh (above a hairline that is high at the front and low at
   * the back), pushed out a hair's width and colored as hair. It is skinned to the same bones, so it hugs the skull.
   */
  const BUZZ_FRONT = 0.72; // hairline height at the forehead (fraction of the head skin's height)
  const BUZZ_BACK = 0.5; // ... and at the nape
  const BUZZ_FADE = 0.16; // height of the fade at the sides and back
  /**
   * scalp = true: the same hair-colored scalp, but as full coverage under long hair and a hat: the forehead stays
   * clear in the middle, while the temples, sides and back are covered down to about eye / ear level, with no fade.
   */
  function buildBuzzCut(scalp = false): THREE.Object3D[] | null {
    const root = armatureScene;
    const m = measureNow();
    if (!root || !m) return null;
    let head: THREE.SkinnedMesh | null = null;
    root.traverse((o) => {
      const s = o as THREE.SkinnedMesh;
      if (head || !s.isSkinnedMesh || s.userData.role || !/_Head/.test(partName(s))) return;
      const name = (Array.isArray(s.material) ? s.material[0] : s.material)?.name ?? "";
      if (/^skin$/i.test(name)) head = s;
    });
    if (!head) return null;
    const src = head as THREE.SkinnedMesh;
    root.updateMatrixWorld(true);
    const toModel = root.matrixWorld.clone().invert().multiply(src.matrixWorld).multiply(src.bindMatrix);
    const geo = src.geometry;
    const pos = geo.getAttribute("position");
    // the head skin's own extent (same space as the test below): chin/neck at the bottom, crown at the top
    const v = new THREE.Vector3();
    const pts: THREE.Vector3[] = [];
    let yMin = Infinity, yMax = -Infinity, zMin = Infinity, zMax = -Infinity, xMin = Infinity, xMax = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(toModel);
      pts.push(v.clone());
      yMin = Math.min(yMin, v.y); yMax = Math.max(yMax, v.y);
      zMin = Math.min(zMin, v.z); zMax = Math.max(zMax, v.z);
      xMin = Math.min(xMin, v.x); xMax = Math.max(xMax, v.x);
    }
    const h = yMax - yMin;
    const d = zMax - zMin;
    // hairline: high on the forehead at the front, lower at the sides, down to the nape at the back
    const frontCut = yMin + h * BUZZ_FRONT;
    const backCut = yMin + h * BUZZ_BACK;
    const front = (p: THREE.Vector3): number => Math.min(1, Math.max(0, (p.z - (zMin + 0.3 * d)) / (0.55 * d)));
    const xc = (xMin + xMax) / 2, hw = (xMax - xMin) / 2;
    const sideAmt = (p: THREE.Vector3): number => {
      const s = Math.min(1, Math.max(0, (Math.abs(p.x - xc) / hw - 0.3) / 0.4));
      return s * s * (3 - 2 * s);
    };
    const cutAt = scalp
      ? (p: THREE.Vector3): number => {
          // forehead (middle) stays high; temples and sides come down to about eye level; the back to the nape
          const fr = yMin + h * (BUZZ_FRONT - (BUZZ_FRONT - 0.5) * sideAmt(p));
          return yMin + h * 0.4 + (fr - (yMin + h * 0.4)) * front(p);
        }
      : (p: THREE.Vector3): number => backCut + (frontCut - backCut) * front(p);
    const keepVert = pts.map((p) => p.y > cutAt(p));
    // fade: the sides and back thin out toward the skin over a band above the cut; the front hairline stays crisp
    const fadeBand = h * BUZZ_FADE;
    const alpha = pts.map((p) => {
      if (scalp) return 1;
      const band = fadeBand * (1 - 0.85 * front(p));
      const a = Math.min(1, Math.max(0, (p.y - cutAt(p)) / band));
      return a * a * (3 - 2 * a);
    });
    const index = geo.getIndex();
    const tris: number[] = [];
    const triCount = index ? index.count / 3 : pos.count / 3;
    for (let t = 0; t < triCount; t++) {
      const a = index ? index.getX(t * 3) : t * 3;
      const b = index ? index.getX(t * 3 + 1) : t * 3 + 1;
      const c = index ? index.getX(t * 3 + 2) : t * 3 + 2;
      if (keepVert[a] && keepVert[b] && keepVert[c]) tris.push(a, b, c);
    }
    if (tris.length === 0) return null;
    const cap = geo.clone();
    cap.setIndex(tris);
    const colors = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i++) colors.set([1, 1, 1, alpha[i]], i * 4);
    cap.setAttribute("color", new THREE.BufferAttribute(colors, 4));
    // drawn just in front of the skin it copies (no gaps between its flat-shaded faces)
    const mat = new THREE.MeshStandardMaterial({
      color: 0x141110,
      roughness: 0.95,
      vertexColors: true, // alpha in the vertex colors = the fade
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
    });
    const mesh = new THREE.SkinnedMesh(cap, mat);
    mesh.name = "BuzzCut";
    mesh.userData.role = "hair";
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    src.parent?.add(mesh);
    mesh.position.copy(src.position);
    mesh.quaternion.copy(src.quaternion);
    mesh.scale.copy(src.scale);
    mesh.updateMatrixWorld(true);
    mesh.bind(src.skeleton, src.bindMatrix);
    return [mesh];
  }

  /** Skin box of the head and the eye position, measured in the current pose (model space). */
  function measureNow(): { box: THREE.Box3; eye?: EyeInfo } | null {
    const root = armatureScene;
    if (!root) return null;
    player.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const eyes = new THREE.Box3();
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh || m.userData.role || !/_Head/.test(partName(m))) return;
      const name = (Array.isArray(m.material) ? m.material[0] : m.material)?.name ?? "";
      if (/^skin/i.test(name)) box.union(new THREE.Box3().setFromObject(m, true));
      else if (/^(eye|brown)$/i.test(name)) eyes.union(new THREE.Box3().setFromObject(m, true));
    });
    if (box.isEmpty()) return null;
    const inv = root.matrixWorld.clone().invert();
    box.applyMatrix4(inv);
    let eye: EyeInfo | undefined;
    if (!eyes.isEmpty()) {
      eyes.applyMatrix4(inv);
      eye = { y: (eyes.min.y + eyes.max.y) / 2, z: eyes.max.z, span: eyes.max.x - eyes.min.x };
    }
    return { box, eye };
  }

  /**
   * A backpack on the character's back: sized from the torso (so every outfit and both genders fit), attached to
   * the Chest bone so it moves with the upper body (no straps).
   */
  function buildBackpack(color: string): THREE.Object3D[] | null {
    const root = armatureScene;
    const chest = root?.getObjectByName("Chest") as THREE.Bone | undefined;
    if (!root || !chest) return null;
    root.updateMatrixWorld(true);
    const inv = root.matrixWorld.clone().invert();
    // the torso: body meshes between the chest bone and a little below it, arms excluded by width
    const c = chest.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
    const body = new THREE.Box3();
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh || m.userData.role || !/_Body/.test(partName(m))) return;
      body.union(new THREE.Box3().setFromObject(m, true));
    });
    if (body.isEmpty()) return null;
    body.applyMatrix4(inv);
    // depth of the torso at chest height: sample the body's vertices near the chest bone
    let back = Infinity;
    let front = -Infinity;
    const v = new THREE.Vector3();
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh || m.userData.role || !/_Body/.test(partName(m))) return;
      const pos = m.geometry.getAttribute("position");
      const toModel = inv.clone().multiply(m.matrixWorld).multiply(m.bindMatrix);
      for (let i = 0; i < pos.count; i += 2) {
        v.fromBufferAttribute(pos, i).applyMatrix4(toModel);
        if (Math.abs(v.y - c.y) < 0.12 && Math.abs(v.x - c.x) < 0.12) {
          back = Math.min(back, v.z);
          front = Math.max(front, v.z);
        }
      }
    });
    if (!isFinite(back)) {
      back = c.z - 0.12;
      front = c.z + 0.12;
    }
    const W = 0.34;
    const H = 0.42;
    const D = 0.15;
    const g = new THREE.Group();
    const fabric = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
    const trim = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.6), roughness: 0.8 });
    const zipper = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.4, metalness: 0.6 });
    const cy = c.y - 0.1; // the pack hangs from the shoulders, centred a little below the chest bone
    const cz = back - D / 2 - 0.01;
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.userData.role = "fixed";
      g.add(mesh);
      return mesh;
    };
    // main bag with rounded top
    add(new THREE.BoxGeometry(W, H * 0.82, D), fabric, c.x, cy - H * 0.09, cz);
    const top = add(new THREE.CylinderGeometry(D / 2, D / 2, W, 16), fabric, c.x, cy + H * 0.32, cz);
    top.rotation.z = Math.PI / 2; // a rounded top running across the bag
    // front pocket, its zipper and the carry handle
    add(new THREE.BoxGeometry(W * 0.72, H * 0.36, D * 0.4), trim, c.x, cy - H * 0.22, cz - D / 2 - D * 0.18);
    add(new THREE.BoxGeometry(W * 0.6, 0.012, 0.012), zipper, c.x, cy - H * 0.05, cz - D / 2 - D * 0.39);
    const handle = add(new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI), trim, c.x, cy + H * 0.41, cz);
    handle.rotation.y = Math.PI / 2;
    // shoulder straps: over each shoulder and down the front of the chest
    root.add(g);
    root.updateMatrixWorld(true);
    chest.attach(g); // keeps the placement and follows the upper body from now on
    return [g];
  }

  /** Build a procedural accessory, fit it to the head as it is now, and attach it to the head bone. */
  function buildOnHead(kind: Parameters<typeof buildProcedural>[0]): THREE.Object3D[] | null {
    const root = armatureScene;
    const bone = root?.getObjectByName("Head") as THREE.Bone | undefined;
    const m = measureNow();
    if (!root || !bone || !m) return null;
    const obj = buildProcedural(kind, m.box, currentProfile?.gender === "feminine" ? 1.15 : 1, m.eye);
    root.add(obj);
    root.updateMatrixWorld(true);
    bone.attach(obj); // keeps the world placement and follows the head from now on
    return [obj];
  }

  /**
   * Tall boots are modelled around a bare leg: with trousers or a different leg shape under them the
   * leg pokes through the shaft while walking. Swell the shaft slightly around each leg's axis.
   */
  function swellBoots(objs: THREE.Object3D[] | null): THREE.Object3D[] | null {
    const root = armatureScene;
    if (!objs || !root || !sitBones) return objs;
    root.updateMatrixWorld(true);
    const axis = (bone: THREE.Object3D) => root.worldToLocal(bone.getWorldPosition(new THREE.Vector3()));
    const left = axis(sitBones.loLegL);
    const right = axis(sitBones.loLegR);
    for (const o of objs) {
      const geo = (o as THREE.Mesh).geometry.clone();
      const pos = geo.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const k = 1 + 0.12 * Math.min(1, Math.max(0, (y - 0.05) / 0.12)); // 1 at the sole, 1.12 up the shaft
        const c = pos.getX(i) >= 0 ? left : right;
        pos.setX(i, c.x + (pos.getX(i) - c.x) * k);
        pos.setZ(i, c.z + (pos.getZ(i) - c.z) * k);
      }
      pos.needsUpdate = true;
      (o as THREE.Mesh).geometry = geo;
    }
    return objs;
  }

  /**
   * Tall boots: the model's own legs run down inside the boot and poke out through the shaft (or hang over
   * it). Drop the leg triangles below the boot top so the trousers end inside the boots; restore otherwise.
   */
  function tuckTrousers(boots: THREE.Object3D[] | null): void {
    const root = armatureScene;
    if (!root) return;
    let top = -Infinity;
    for (const o of boots ?? []) {
      const geo = (o as THREE.Mesh).geometry;
      geo.computeBoundingBox();
      top = Math.max(top, geo.boundingBox!.max.y);
    }
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh || m.userData.role || !/_Legs/.test(partName(m))) return;
      if (!m.userData.origGeo) m.userData.origGeo = m.geometry;
      const orig = m.userData.origGeo as THREE.BufferGeometry;
      if (!boots) {
        m.geometry = orig;
        return;
      }
      // Flatten everything below the boot top onto one plane (no gaps, no jagged edge): the legs end cleanly
      // inside the boot and the triangles underneath collapse to nothing.
      const geo = orig.clone();
      const pos = geo.getAttribute("position");
      const cut = top - 0.06;
      // Leg axis of each side at the boot top (mean of the vertices just above it), used to slim the leg
      // towards the boot opening so it never pokes through the shaft.
      const axis = [{ x: 0, z: 0, n: 0 }, { x: 0, z: 0, n: 0 }];
      for (let v = 0; v < pos.count; v++) {
        const y = pos.getY(v);
        if (y < cut || y > top + 0.12) continue;
        const a2 = axis[pos.getX(v) >= 0 ? 0 : 1];
        a2.x += pos.getX(v);
        a2.z += pos.getZ(v);
        a2.n++;
      }
      for (let v = 0; v < pos.count; v++) {
        let y = pos.getY(v);
        const a2 = axis[pos.getX(v) >= 0 ? 0 : 1];
        if (y < top + 0.1 && a2.n > 0) {
          const k = 0.8 + 0.2 * Math.min(1, Math.max(0, (y - (top - 0.02)) / 0.12));
          const cx = a2.x / a2.n;
          const cz = a2.z / a2.n;
          pos.setX(v, cx + (pos.getX(v) - cx) * k);
          pos.setZ(v, cz + (pos.getZ(v) - cz) * k);
        }
        if (y < cut) y = cut;
        pos.setY(v, y);
      }
      pos.needsUpdate = true;
      m.geometry = geo;
    });
  }

  /**
   * Tall hairstyles (spikes, a mohawk) would poke through a hat. While a hat is worn, squash the hair that
   * rises above the crown so it stays underneath; restore the original shape when the hat comes off.
   */
  function fitHairUnderHat(hair: THREE.Object3D[], hat: THREE.Object3D[] | null, crest?: string[]): void {
    let limit = Infinity;
    for (const o of hat ?? []) {
      const geo = (o as THREE.Mesh).geometry;
      geo.computeBoundingBox();
      limit = Math.min(limit, geo.boundingBox!.max.y);
    }
    limit -= 0.045; // the crown has some thickness
    for (const o of hair) {
      const m = o as THREE.Mesh;
      if (!m.userData.hairGeo) m.userData.hairGeo = m.geometry;
      const orig = m.userData.hairGeo as THREE.BufferGeometry;
      if (!hat) {
        m.geometry = orig;
        continue;
      }
      const geo = orig.clone();
      const pos = geo.getAttribute("position");
      const start = limit - 0.07; // hair below this is left alone
      const room = limit - start;
      for (let v = 0; v < pos.count; v++) {
        const y = pos.getY(v);
        if (y <= start) continue;
        const over = y - start;
        pos.setY(v, start + room * (1 - Math.exp(-over / room)));
        // pull only the tips that rise well above the crown in towards the head; hair near the head keeps its
        // shape, so it still reaches up to the hat's brim instead of disappearing into the scalp
        const shrink = 1 - Math.min(0.35, Math.max(0, over - room * 0.8) * 2.5);
        pos.setX(v, pos.getX(v) * shrink);
        pos.setZ(v, (pos.getZ(v) - 0.04) * shrink + 0.04);
      }
      pos.needsUpdate = true;
      // Whatever still reaches above the crown (a mohawk crest, tall spikes) is cut away: under a hat it
      // could only show through it.
      const idx = geo.getIndex();
      const matName = (Array.isArray(m.material) ? m.material[0] : m.material)?.name ?? "";
      const isCrest = !!crest?.includes(matName);
      if (idx) {
        const keep: number[] = [];
        const orig0 = orig.getAttribute("position");
        for (let t = 0; t < idx.count; t += 3) {
          const a2 = idx.getX(t);
          const b2 = idx.getX(t + 1);
          const c2 = idx.getX(t + 2);
          // a mohawk crest under a hat has nowhere to go: drop it entirely (measured on the unsquashed hair)
          if (isCrest && (Math.abs(orig0.getX(a2)) + Math.abs(orig0.getX(b2)) + Math.abs(orig0.getX(c2))) / 3 < 0.045) continue;
          if (Math.max(pos.getY(a2), pos.getY(b2), pos.getY(c2)) <= limit - 0.005) keep.push(a2, b2, c2);
        }
        geo.setIndex(keep);
        geo.clearGroups();
        if (Array.isArray(m.material)) geo.addGroup(0, keep.length, 0);
      }
      m.geometry = geo;
    }
  }

  /** Donor hats are sized for a bare head: enlarge them slightly so they sit over the hair. */
  function growOverHair(objs: THREE.Object3D[] | null): THREE.Object3D[] | null {
    const box = measureHead();
    if (!objs || !box) return objs;
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    c.y = box.max.y - 0.45 * size.x;
    for (const o of objs) {
      const m = o as THREE.Mesh;
      m.geometry = m.geometry.clone().translate(-c.x, -c.y, -c.z).scale(1.16, 1.1, 1.16).translate(c.x, c.y + 0.012, c.z);
    }
    return objs;
  }

  function applyAddons(p: CharacterProfile): void {
    const g = p.gender;
    const L = (id: string) => `${activeOutfitUrl}|${id}`;

    const hair = getHairStyle(p.hairStyle);
    const hairObjs = setSlot("hair", hair.donor && !p.noHair ? L(hair.id + (p.hairLength ? `@${p.hairLength}` : "")) : "", () =>
      lengthenHair(cutRegion(borrow(hair.donor!, hair.parts ?? [], (i) => (i === 0 ? "hair" : "hairDark")), hair.cut), p.hairLength)
    );
    hideBakedHair = hairObjs.length > 0 || !!p.noHair;
    setSlot("extraHair", p.extraHair ? L(p.extraHair) : "", () =>
      p.extraHair === "buzz" || p.extraHair === "scalp" ? buildBuzzCut(p.extraHair === "scalp") : buildOnHead(p.extraHair!)
    );

    const fh = getFacialHair(p.facialHair);
    setSlot("facial", fh.donor ? L(fh.id) : "", () => cutRegion(borrow(fh.donor!, fh.parts ?? [], () => (fh.cut ? "hair" : "hairDark")), fh.cut));

    const hat = getHat(p.hat);
    const hatObjs = setSlot("hat", hat.id === "none" ? "" : L(hat.id), () =>
      growOverHair(borrow(hat.donors![g]!, hat.parts ?? [], () => "fixed"))
    );
    fitHairUnderHat(hairObjs, hatObjs.length > 0 ? hatObjs : null, hair.crest);

    const gl = getGlasses(p.glasses);
    setSlot("glasses", gl.proc ? L(gl.id) : "", () => buildOnHead(gl.proc!));

    setSlot("backpack", p.backpack ? L(`backpack-${p.backpack}-${p.gender}`) : "", () => buildBackpack(p.backpack));

    const shoe = getShoes(p.shoes);
    const tint = shoe.tint?.[g] ?? [];
    const shoeObjs = setSlot("shoes", shoe.donors ? L(shoe.id) : "", () => {
      const objs = borrow(shoe.donors![g]!, ["Feet:Skin", "Feet:Skin_Darker", ...tint.map((t) => `Feet:${t}`), ...donorFeetRest(shoe.donors![g]!, tint)], (i, mat) =>
        /^skin_darker$/i.test(mat) ? "skinDark" : /^skin$/i.test(mat) ? "skin" : tint.includes(mat) ? "shoe" : "fixed"
      );
      return isTall(shoe, g) ? swellBoots(objs) : objs;
    });
    hideBakedFeet = shoeObjs.length > 0;
    tuckTrousers(isTall(shoe, g) && shoeObjs.length > 0 ? shoeObjs : null);

    // Looks whose legs end above the ankle (tall boots) would show a gap under swapped shoes:
    // add bare skin legs borrowed from another feminine model to fill the shins and ankles.
    const fill = hideBakedFeet && !isTall(shoe, g) && getLook(p.look).fillLegs;
    setSlot("legfill", fill ? L("legfill") : "", () => borrow("Female/Formal", ["Legs:Skin"], () => "skin"));
  }

  /** Every other material on the donor's Feet (soles, laces...), so the whole shoe is borrowed. */
  function donorFeetRest(donor: string, tint: string[]): string[] {
    const g = getOrLoadGlb(donorUrl(donor));
    const out: string[] = [];
    g?.scene.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isSkinnedMesh && partName(m).includes("_Feet")) {
        const n = (Array.isArray(m.material) ? m.material[0] : m.material).name;
        if (n && !tint.includes(n)) out.push(`Feet:${n}`);
      }
    });
    return out;
  }

  function recolorAddons(p: CharacterProfile): void {
    const hair = new THREE.Color(p.hairColor);
    const skin = new THREE.Color(p.skinTone);
    const base: RoleColors = {
      hair,
      hairDark: hair.clone().multiplyScalar(0.55),
      skin,
      skinDark: skin.clone().multiplyScalar(0.85),
    };
    const objs = (n: string) => slots.get(n)?.objs ?? [];
    recolor([...objs("hair"), ...objs("extraHair")], base);
    // NPCs: the hair fades to another color toward the ends (measured on each hair mesh, top to bottom)
    for (const root of objs("hair")) root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (!p.hairTips) {
        if (mat.userData.tips) { mat.onBeforeCompile = () => {}; mat.userData.tips = false; mat.needsUpdate = true; }
        return;
      }
      m.geometry.computeBoundingBox();
      const bb = m.geometry.boundingBox!;
      const h = bb.max.y - bb.min.y;
      const tip = new THREE.Color(p.hairTips);
      const y0 = bb.min.y + h * 0.5; // the fade starts halfway down
      const y1 = bb.min.y + h * 0.08; // and is complete near the ends
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.tipColor = { value: tip };
        sh.vertexShader = sh.vertexShader
          .replace("#include <common>", "#include <common>\nvarying float vTipY;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTipY = position.y;");
        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying float vTipY;\nuniform vec3 tipColor;")
          .replace("#include <color_fragment>", `#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, tipColor, 0.9 * (1.0 - smoothstep(${y1.toFixed(4)}, ${y0.toFixed(4)}, vTipY)));`);
      };
      mat.customProgramCacheKey = () => `hairtips-${y0.toFixed(3)}-${y1.toFixed(3)}`;
      mat.userData.tips = true;
      mat.needsUpdate = true;
    });
    if (p.beardColor) {
      const b = new THREE.Color(p.beardColor);
      recolor(objs("facial"), { ...base, hair: b, hairDark: b.clone().multiplyScalar(0.8) });
    } else recolor(objs("facial"), base);
    recolor(objs("legfill"), { skin: base.skin ?? skin });
    recolor(objs("shoes"), { ...base, ...(p.shoeColor ? { shoe: new THREE.Color(p.shoeColor) } : {}) });
    recolor(objs("hat"), { accent: new THREE.Color(p.hatColor || shirtColorFor(p.homeroom)) });
    // NPCs: exact colors for a borrowed hat's materials, e.g. partColors { "Hat:Beige": "#17171a" }
    if (p.partColors) {
      for (const root of objs("hat")) root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const mat = m.material as THREE.MeshStandardMaterial;
        const c = p.partColors![`Hat:${mat.name}`];
        if (c) mat.color.set(c);
      });
    }
    recolor(objs("glasses"), { accent: new THREE.Color(p.glassesColor) });
  }

  // ---------------------------------------------------------------------------
  // rebuildAvatarMeshes — load/swap the GLB and wire up animations
  // ---------------------------------------------------------------------------
  function rebuildAvatarMeshes(): void {
    if (!currentProfile) return;
    const p = currentProfile;

    const outfitUrl = resolveLookUrl(p.look);
    const gltf = getOrLoadGlb(outfitUrl);
    if (!gltf) return; // will auto-refresh when loaded

    // Swap the armature scene when the outfit changes
    if (!armatureScene || activeOutfitUrl !== outfitUrl) {
      if (armatureScene) {
        modelRoot.remove(armatureScene);
        if (mixer) { mixer.stopAllAction(); mixer.uncacheRoot(armatureScene); }
      }
      activeOutfitUrl = outfitUrl;
      slots.clear(); // add-ons belonged to the previous armature
      headBox = null;
      armatureScene = SkeletonUtils.clone(gltf.scene);

      // Remove the decorative Icosphere (Quaternius always includes one)
      armatureScene.traverse((obj) => {
        // Icosphere is a decorative blob; the Pistol/Sword props (a Group when they have several
        // materials) is not for a school game. Hiding the node hides all its children.
        if (obj.name === "Icosphere" || /^(Pistol|Sword)/.test(obj.name)) {
          obj.visible = false;
        }
      });

      modelRoot.add(armatureScene);

      findSitBones();

      // Wire up AnimationMixer using the clips embedded in the GLB
      mixer = new THREE.AnimationMixer(armatureScene);
      idleAction = null; walkAction = null; runAction = null; waveAction = null;

      for (const clip of gltf.animations) {
        const name = clip.name;
        const action = mixer.clipAction(clip, armatureScene);
        action.setLoop(THREE.LoopRepeat, Infinity);

        if (name === "Idle" || name === "Idle_Neutral") {
          idleAction = action;
        } else if (name === "Walk") {
          walkAction = action;
        } else if (name === "Run") {
          runAction = action;
        } else if (name === "Wave") {
          waveAction = action;
        }
      }

      // Start idle playing at zero weight; we'll blend in syncSkeleton
      if (idleAction) { idleAction.play(); idleAction.weight = 1; }
      if (walkAction) { walkAction.play(); walkAction.weight = 0; }
      if (runAction) { runAction.play(); runAction.weight = 0; }
      if (waveAction) { waveAction.play(); waveAction.weight = 0; }

      _mixerTime = 0;
      measureGait(gltf);
    }

    applyAddons(p);
    // Always re-apply materials (profile colors may have changed)
    applyMaterials(p);
    recolorAddons(p);
    applyRemoteLod();
  }

  /**
   * Remote players: culling on (with a sphere around the whole character in each skinned mesh's own space, so it
   * covers every pose), shadows by distance, and a note of when they were last drawn (= on screen).
   */
  function applyRemoteLod(): void {
    if (!remote || !armatureScene) return;
    player.updateMatrixWorld(true);
    const toMesh = new THREE.Matrix4();
    modelRoot.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || m === syncTriggerMesh) return;
      m.castShadow = lodShadow;
      m.onBeforeRender = markDrawn;
      const sm = m as THREE.SkinnedMesh;
      if (sm.isSkinnedMesh) {
        sm.frustumCulled = true;
        toMesh.copy(sm.matrixWorld).invert().multiply(modelRoot.matrixWorld);
        sm.boundingSphere = new THREE.Sphere(
          REMOTE_SPHERE_CENTER.clone().applyMatrix4(toMesh),
          REMOTE_SPHERE_RADIUS * toMesh.getMaxScaleOnAxis()
        );
      }
    });
  }

  function setRemoteShadows(on: boolean): void {
    if (on === lodShadow) return;
    lodShadow = on;
    modelRoot.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o !== syncTriggerMesh) o.castShadow = on;
    });
  }

  activeRigs.add(new WeakRef(rebuildAvatarMeshes));
  if (opts.nameTag) startBackgroundPreload(); // an in-world rig: the game is running

  // ---------------------------------------------------------------------------
  // Seated pose. The Quaternius clips have no sitting animation, so while the scene
  // reports "seated" (legs pivots folded) the leg and arm bones are aimed by hand:
  // thighs forward, shins down to the floor, forearms resting forward.
  // ---------------------------------------------------------------------------
  function findSitBones(): void {
    const root = armatureScene;
    if (!root) return;
    const get = (n: string) => root.getObjectByName(n);
    const b = {
      upLegL: get("UpperLegL"), upLegR: get("UpperLegR"), loLegL: get("LowerLegL"), loLegR: get("LowerLegR"),
      footL: get("FootL"), footR: get("FootR"), toeL: get("PTL"), toeR: get("PTR"), upArmL: get("UpperArmL"), upArmR: get("UpperArmR"),
      loArmL: get("LowerArmL"), loArmR: get("LowerArmR"),
    };
    sitBones = Object.values(b).every(Boolean) ? (b as SitBones) : null;
    restPose = [...Object.values(b), get("Body"), get("PTL"), get("PTR")]
      .filter((o): o is THREE.Object3D => !!o)
      .map((o) => [o, o.position.clone(), o.quaternion.clone()] as [THREE.Object3D, THREE.Vector3, THREE.Quaternion]);
    // Standing height of the hip joint relative to the player origin
    player.updateMatrixWorld(true);
    if (sitBones) {
      const p = new THREE.Vector3();
      sitBones.upLegL.getWorldPosition(p);
      legPivotHeight = player.worldToLocal(p).y - bodyGroup.position.y * scaleContainer.scale.y;
      sitBones.footL.getWorldPosition(p);
      footRest.L.copy(sitBones.loLegL.worldToLocal(p.clone()));
      sitBones.footR.getWorldPosition(p);
      footRest.R.copy(sitBones.loLegR.worldToLocal(p.clone()));
    }
  }

  const _v1 = new THREE.Vector3();
  const _v2 = new THREE.Vector3();
  const _q1 = new THREE.Quaternion();
  const _q2 = new THREE.Quaternion();
  const _q3 = new THREE.Quaternion();

  /**
   * Rotate `bone` about its joint so that its axis points along dirPlayer (player space).
   * The axis is the direction to `child`, or `axisLocal` (in the bone's own space) when it has no child.
   */
  function aimBone(bone: THREE.Object3D, child: THREE.Object3D | null, axisLocal: THREE.Vector3 | null, dirPlayer: THREE.Vector3, t: number, worldDir = false): void {
    if (t <= 0.001 || !bone.parent) return;
    bone.updateWorldMatrix(true, true);
    if (child) {
      bone.getWorldPosition(_v1);
      child.getWorldPosition(_v2);
      _v2.sub(_v1).normalize();
    } else {
      bone.getWorldQuaternion(_q1);
      _v2.copy(axisLocal!).normalize().applyQuaternion(_q1);
    }
    player.getWorldQuaternion(_q1);
    const dirW = worldDir ? dirPlayer.clone().normalize() : dirPlayer.clone().normalize().applyQuaternion(_q1);
    _q2.setFromUnitVectors(_v2, dirW); // world-space delta
    bone.getWorldQuaternion(_q3);
    _q2.multiply(_q3); // new world rotation
    bone.parent.getWorldQuaternion(_q1);
    _q1.invert().multiply(_q2); // as a local rotation
    bone.quaternion.slerp(_q1, t);
    bone.updateMatrixWorld(true);
  }

  function applySeatedPose(t: number): void {
    const s = sitBones;
    if (!s || t <= 0.001) return;
    player.updateMatrixWorld(true);

    // Hip joint height above the floor right now (bodyGroup has been dropped onto the seat)
    s.upLegL.getWorldPosition(_v1);
    const hipY = player.worldToLocal(_v1.clone()).y;
    s.loLegL.getWorldPosition(_v1);
    const shinLen = _v1.distanceTo(s.loLegL.localToWorld(footRest.L.clone()));
    // Shins go straight down when the seat is high enough, otherwise they angle forward to reach the floor
    const ankleY = 0.06 * modelScale;
    const drop = Math.max(0.05, hipY - ankleY);
    const down = Math.min(1, drop / shinLen);
    const fwd = Math.sqrt(1 - down * down);

    // Feet and toes are driven by the walk animation, not by the shins: remember where they were
    const footW = [s.footL, s.footR].map((f) => f.getWorldPosition(new THREE.Vector3()));
    const toeW = [s.toeL, s.toeR].map((f) => f?.getWorldPosition(new THREE.Vector3()));

    const dir = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    aimBone(s.upLegL, s.loLegL, null, dir(0.1, -0.03, 1), t);
    aimBone(s.upLegR, s.loLegR, null, dir(-0.1, -0.03, 1), t);
    aimBone(s.loLegL, null, footRest.L, dir(0, -down, fwd), t);
    aimBone(s.loLegR, null, footRest.R, dir(0, -down, fwd), t);
    aimBone(s.upArmL, s.loArmL, null, dir(0.12, -1, 0.25), t);
    aimBone(s.upArmR, s.loArmR, null, dir(-0.12, -1, 0.25), t);
    aimBone(s.loArmL, s.loArmL.children[0] ?? null, null, dir(-0.2, -0.25, 1), t);
    aimBone(s.loArmR, s.loArmR.children[0] ?? null, null, dir(0.2, -0.25, 1), t);

    // Move each foot (and its toe) to the end of its shin, keeping the foot flat
    const rests = [footRest.L, footRest.R];
    [s.footL, s.footR].forEach((foot, i) => {
      const shin = i === 0 ? s.loLegL : s.loLegR;
      const target = shin.localToWorld(rests[i].clone());
      const cur = footW[i];
      const next = cur.clone().lerp(target, t);
      const delta = next.clone().sub(cur);
      const root = foot.parent!;
      root.updateWorldMatrix(true, false);
      foot.position.copy(root.worldToLocal(next.clone()));
      foot.updateMatrixWorld(true);
      const toe = i === 0 ? s.toeL : s.toeR;
      const tw = toeW[i];
      if (toe && tw && toe.parent) {
        toe.position.copy(toe.parent.worldToLocal(tw.clone().add(delta)));
        toe.updateMatrixWorld(true);
      }
    });
  }

  /**
   * Stride lengths of the Walk and Run clips: the distance the body travels in one cycle, taken from how fast
   * the planted foot moves backwards relative to the hips. Used to match animation speed to movement speed.
   */
  function measureGait(gltf: GLTF): void {
    const root = armatureScene;
    const foot = root?.getObjectByName("FootL");
    if (!root || !foot) return;
    const probe = new THREE.AnimationMixer(root);
    const out = { ...gait };
    for (const kind of ["walk", "run"] as const) {
      const clip = gltf.animations.find((c) => c.name === (kind === "walk" ? "Walk" : "Run"));
      if (!clip) continue;
      const act = probe.clipAction(clip);
      act.play();
      act.paused = true;
      const N = 96;
      const zs: number[] = [];
      const ys: number[] = [];
      const v = new THREE.Vector3();
      for (let i = 0; i < N; i++) {
        act.time = (clip.duration * i) / N;
        probe.update(0);
        root.updateMatrixWorld(true);
        foot.getWorldPosition(v);
        root.worldToLocal(v);
        zs.push(v.z);
        ys.push(v.y);
      }
      const lo = Math.min(...ys);
      const dt = clip.duration / N;
      const contact = ys.map((y, i) => (y < lo + 0.04 ? (zs[(i + 1) % N] - zs[i]) / dt : null)).filter((x): x is number => x !== null);
      if (contact.length) {
        const speed = -contact.reduce((s, x) => s + x, 0) / contact.length; // native units / s
        if (speed > 0.2) out[kind === "walk" ? "walkCycle" : "runCycle"] = speed * clip.duration;
      }
      out[kind === "walk" ? "walkDur" : "runDur"] = clip.duration;
      act.stop();
    }
    probe.stopAllAction();
    probe.uncacheRoot(root);
    gait = out;
  }

  // ---------------------------------------------------------------------------
  // Foot glue. The foot/toe bones are not children of the shins, so while the clips blend (walk <-> run,
  // changing stride) the shoes can drift away from the ankles and the legs seem to break. After all
  // animation, put each foot back at the end of its shin (toes move with it).
  // ---------------------------------------------------------------------------
  function glueFeet(): void {
    const s = sitBones;
    if (!s || !armatureScene) return;
    armatureScene.updateMatrixWorld(true);
    const shins = [s.loLegL, s.loLegR];
    const rests = [footRest.L, footRest.R];
    const feet = [s.footL, s.footR];
    const toes = [s.toeL, s.toeR];
    for (let i = 0; i < 2; i++) {
      const foot = feet[i];
      const root = foot.parent;
      if (!root) continue;
      const cur = foot.getWorldPosition(new THREE.Vector3());
      const target = shins[i].localToWorld(rests[i].clone());
      const delta = target.clone().sub(cur);
      if (delta.lengthSq() < 1e-10) continue;
      const toe = toes[i];
      const tw = toe?.getWorldPosition(new THREE.Vector3());
      root.updateWorldMatrix(true, false);
      foot.position.copy(root.worldToLocal(target.clone()));
      foot.updateMatrixWorld(true);
      if (toe && tw && toe.parent) {
        toe.parent.updateWorldMatrix(true, false);
        toe.position.copy(toe.parent.worldToLocal(tw.add(delta)));
        toe.updateMatrixWorld(true);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Ball handling. Arms are solved with two-bone IK to reach world-space hand targets (dribbling, holding,
  // shooting).
  // ---------------------------------------------------------------------------
  function applyHands(): void {
    const s = sitBones;
    if (!s) return;
    const playerQ = player.getWorldQuaternion(new THREE.Quaternion());
    const arms = [
      { up: s.upArmL, lo: s.loArmL, sx: 1 },
      { up: s.upArmR, lo: s.loArmR, sx: -1 },
    ];
    arms.forEach((arm, i) => {
      const w = handW[i];
      const target = handTarget[i];
      if (w < 0.002 || !target) return;
      const hand = arm.lo.children[0];
      if (!hand) return;
      armatureScene!.updateMatrixWorld(true);
      const shoulder = arm.up.getWorldPosition(new THREE.Vector3());
      const elbow0 = arm.lo.getWorldPosition(new THREE.Vector3());
      const hand0 = hand.getWorldPosition(new THREE.Vector3());
      const a1 = shoulder.distanceTo(elbow0);
      const b1 = elbow0.distanceTo(hand0);
      const toT = target.clone().sub(shoulder);
      const d = Math.min(Math.max(toT.length(), Math.abs(a1 - b1) + 1e-3), a1 + b1 - 1e-3);
      const u = toT.normalize();
      const x = (a1 * a1 - b1 * b1 + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(a1 * a1 - x * x, 0));
      // elbows point down, back and a little outward
      const pole = new THREE.Vector3(arm.sx * 0.5, -0.8, -0.45).applyQuaternion(playerQ);
      pole.sub(u.clone().multiplyScalar(pole.dot(u))).normalize();
      const elbow = shoulder.clone().add(u.clone().multiplyScalar(x)).add(pole.multiplyScalar(h));
      aimBone(arm.up, arm.lo, null, elbow.clone().sub(shoulder), w, true);
      aimBone(arm.lo, hand, null, target.clone().sub(elbow), w, true);
    });
  }

  // ---------------------------------------------------------------------------
  // syncSkeleton — called every frame by scene.ts (also via onBeforeRender)
  // ---------------------------------------------------------------------------
  function syncSkeleton(): void {
    if (!armatureScene || !mixer) return;

    const nowMs = typeof performance !== "undefined" ? performance.now() : 0;
    // Remote players far away or off-screen: skip this update unless REMOTE_SLOW_MS have passed. Nothing is touched,
    // so the last pose simply stays; the next update gets the whole elapsed time (dt below), so they keep pace.
    if (remote && lastSyncMs > 0 && (lodFar || nowMs - lastDrawnMs > REMOTE_OFFSCREEN_MS) && nowMs - lastSyncMs < REMOTE_SLOW_MS) return;
    const dt = lastSyncMs > 0 ? Math.min(0.1, (nowMs - lastSyncMs) * 0.001) : 0.016;
    lastSyncMs = nowMs;

    // Derive motion intensity from the leg pivot angles that scene.ts drives
    const legSwing = Math.abs(leftLegPivot.rotation.x) + Math.abs(rightLegPivot.rotation.x);
    const armActivity = Math.abs(leftArmPivot.rotation.x) + Math.abs(rightArmPivot.rotation.x);
    const isSeated = leftLegPivot.rotation.x < -1.1 && rightLegPivot.rotation.x < -1.1;
    const driven = nowMs - locoStamp < 250 && !isSeated; // scene reports real speed this frame
    const isWaving = armActivity > 1.8 && legSwing <= 0.04;

    let targetIdle: number;
    let targetWalk: number;
    let targetRun: number;
    let mixerDt = dt;

    if (driven) {
      // Speed-driven locomotion. World speed -> animation speed so feet don't skate, with limits that keep
      // the legs looking human (the game's walk/sprint speeds are fast for a character this size).
      smoothSpeed += (locoSpeed - smoothSpeed) * Math.min(1, dt * 9);
      const scale = modelScale * scaleContainer.scale.y;
      const walkWorld = gait.walkCycle * scale; // world distance per walk cycle
      const runWorld = gait.runCycle * scale;
      const v = smoothSpeed;
      const smooth = (e0: number, e1: number, x: number) => {
        const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
        return t * t * (3 - 2 * t);
      };
      const wRun = smooth(2.2, 4.2, v); // walk -> jog/run blend
      const moveW = smooth(0.12, 0.6, v); // idle -> moving
      targetIdle = 1 - moveW;
      targetWalk = moveW * (1 - wRun);
      targetRun = moveW * wRun;
      // cycles per second for each clip, clamped to a natural cadence
      const walkRate = Math.min(1.45, Math.max(0.55, v / (walkWorld / gait.walkDur))) / gait.walkDur;
      const runRate = Math.min(1.75, Math.max(0.8, v / (runWorld / gait.runDur))) / gait.runDur;
      gaitPhase = (gaitPhase + dt * (walkRate * (1 - wRun) + runRate * wRun) * moveW) % 1;
      if (walkAction) { walkAction.paused = true; walkAction.time = gaitPhase * gait.walkDur; }
      if (runAction) { runAction.paused = true; runAction.time = gaitPhase * gait.runDur; }
      // Forward lean grows with speed (a sprint leans more than a jog)
      modelRoot.rotation.x = 0;
      bodyGroup.rotation.x = 0.02 + 0.1 * smooth(4, 9, v) * moveW;
    } else {
      // Fallback (previews, seated, driving): infer from the leg pivots the scene animates
      smoothSpeed = 0;
      const isMoving = legSwing > 0.04;
      const isSprinting = legSwing > 0.75;
      targetIdle = isSeated ? 1 : (isMoving ? 0 : 1);
      targetWalk = isMoving && !isSprinting && !isSeated ? 1 : 0;
      targetRun = isSprinting && !isSeated ? 1 : 0;
      if (walkAction) walkAction.paused = false;
      if (runAction) runAction.paused = false;
      mixerDt = isSeated ? dt * 0.2 : dt * (isSprinting ? 1.4 : 1.0);
    }
    const targetWave = isWaving ? 1 : 0;

    const lerpSpeed = Math.min(1, dt * 8);

    if (idleAction) idleAction.weight += (targetIdle - idleAction.weight) * lerpSpeed;
    if (walkAction) walkAction.weight += (targetWalk - walkAction.weight) * lerpSpeed;
    if (runAction)  runAction.weight  += (targetRun  - runAction.weight)  * lerpSpeed;
    if (waveAction) waveAction.weight += (targetWave - waveAction.weight) * lerpSpeed;

    // Undo the last call's hand-made poses (seat, hands, feet) by putting these bones back where the MIXER last left
    // them, not at rest: three.js only writes a bone when its animated value differs from the previous update, so a
    // bone reset to rest and then given the same value again (a walking player synced twice in one frame, or any
    // repeated pose) would be left at rest for that frame: the flickering hands and feet of other players.
    for (const [o, p, q] of restPose) {
      o.position.copy(p);
      o.quaternion.copy(q);
    }
    mixer.update(Math.max(1e-5, mixerDt));
    for (const [o, p, q] of restPose) {
      p.copy(o.position);
      q.copy(o.quaternion);
    }

    // Blend into / out of the procedural seated pose
    seatBlend += ((isSeated ? 1 : 0) - seatBlend) * Math.min(1, dt * 8);
    if (seatBlend < 0.002) seatBlend = 0;
    if (seatBlend > 0.998) seatBlend = 1;
    applySeatedPose(seatBlend);

    // Ball handling: blend hands in/out
    const handsLive = nowMs - handStamp < 250 && !isSeated;
    for (let i = 0; i < 2; i++) handW[i] += (((handsLive && handTarget[i]) ? 1 : 0) - handW[i]) * Math.min(1, dt * 14);
    if (!isSeated) {
      applyHands();
    }

    glueFeet();
    rigApi.postPose?.();

    // Sync bodyGroup height to torsoGroup for scene.ts bob (keeps feet on ground)
    // (apply only the change, so a seat drop set by scene.ts is kept)
    const bob = torsoGroup.position.y - 0.84;
    bodyGroup.position.y += bob - lastBob;
    lastBob = bob;

    // Keep model root flat (scene.ts may tilt torsoGroup for running lean)
    modelRoot.rotation.x = 0;
    modelRoot.rotation.z = 0;
  }

  // ---------------------------------------------------------------------------
  // apply — called when profile changes
  // ---------------------------------------------------------------------------
  function apply(profile: CharacterProfile): void {
    profile = sanitizeProfile(profile);
    currentProfile = { ...profile };

    // Slightly smaller feminine models
    const s = profile.gender === "feminine" ? 0.96 : 1.0;
    scaleContainer.scale.set(s, s, s);

    if (nameTagSprite) {
      const key = `${profile.name}|${profile.homeroom}|${profile.noHomeroom}|${profile.title}`;
      if (key !== lastTagKey) {
        lastTagKey = key;
        const mat = nameTagSprite.material as THREE.SpriteMaterial;
        if (mat.map) mat.map.dispose();
        mat.map = makeNameTagTexture(profile.name, profile.homeroom, profile.noHomeroom, profile.title);
        mat.needsUpdate = true;
      }
      nameTagSprite.position.y = (1.73 * modelScale + 0.32 + (profile.title ? 0.05 : 0)) * s;
    }

    rebuildAvatarMeshes();
  }

  function setStudioPose(poseName: string | null): void {
    currentStudioPose = poseName;
    // With Quaternius AnimationMixer animations, studio poses are handled
    // via the pivot groups that syncSkeleton reads — no extra bone work needed.
  }

  const rigApi: AvatarRig = {
    player,
    bodyGroup,
    torsoGroup,
    headGroup,
    leftLegPivot,
    rightLegPivot,
    leftKneePivot,
    rightKneePivot,
    leftArmPivot,
    rightArmPivot,
    leftElbowPivot,
    rightElbowPivot,
    apply,
    setStudioPose,
    syncSkeleton,
    setHands: (left: THREE.Vector3 | null, right: THREE.Vector3 | null) => {
      handTarget[0] = left ? left.clone() : null;
      handTarget[1] = right ? right.clone() : null;
      handStamp = typeof performance !== "undefined" ? performance.now() : 0;
    },
    setLocomotion: (speed: number) => {
      locoSpeed = speed;
      locoStamp = typeof performance !== "undefined" ? performance.now() : 0;
    },
    seatDrop: (seatY: number) => (seatY + 0.01 + 0.095 * modelScale - legPivotHeight) / scaleContainer.scale.y,
    postPose: null,
  };
  if (remote) {
    rigApi.setRemoteLod = (distance: number) => {
      lodFar = distance > REMOTE_ANIM_FAR;
      // a little hysteresis, so a player standing right at the limit doesn't flicker their shadow
      setRemoteShadows(lodShadow ? distance < REMOTE_SHADOW_NEAR + 0.5 : distance < REMOTE_SHADOW_NEAR - 0.5);
    };
  }
  return rigApi;
}

// ---------------------------------------------------------------------------
// animateAvatar — drives the proxy pivot groups from scene.ts walk loops
// (scene.ts uses this for remote player animations too)
// ---------------------------------------------------------------------------

export function animateAvatar(
  rig: AvatarRig,
  t: number,
  walkSpeed: number,
  opts: { wave?: number; cheer?: number; seated?: boolean } = {}
): void {
  const wave = opts.wave ?? 0;
  const cheer = opts.cheer ?? 0;

  if (opts.seated) {
    rig.torsoGroup.position.y = 0.62;
    rig.torsoGroup.rotation.set(0, 0, 0);
    rig.leftLegPivot.rotation.set(-1.45, 0, 0);
    rig.rightLegPivot.rotation.set(-1.45, 0, 0);
    rig.leftKneePivot.rotation.set(1.45, 0, 0);
    rig.rightKneePivot.rotation.set(1.45, 0, 0);
    rig.leftArmPivot.rotation.set(-0.35, 0, 0);
    rig.rightArmPivot.rotation.set(-0.35, 0, 0);
    rig.leftElbowPivot.rotation.set(-0.4, 0, 0);
    rig.rightElbowPivot.rotation.set(-0.4, 0, 0);
    rig.syncSkeleton?.();
    return;
  }

  const moving = Math.min(1, walkSpeed);
  const swing = Math.sin(t * 7) * 0.52 * moving;
  const bounce = Math.abs(Math.cos(t * 7)) * 0.032 * moving;
  const breathe = Math.sin(t * 2.1) * 0.012 * (1 - moving * 0.5);

  rig.torsoGroup.position.y = 0.84 + bounce + breathe;
  rig.torsoGroup.rotation.x = 0.04 * moving;
  rig.torsoGroup.rotation.y = Math.sin(t * 7) * 0.045 * moving;
  rig.torsoGroup.rotation.z = Math.cos(t * 7) * 0.018 * moving;

  rig.headGroup.rotation.y = Math.sin(t * 1.1) * 0.05 * (1 - moving);
  rig.headGroup.rotation.x = Math.sin(t * 1.6) * 0.025 * (1 - moving);

  rig.leftLegPivot.rotation.x = swing;
  rig.rightLegPivot.rotation.x = -swing;
  rig.leftKneePivot.rotation.x = Math.max(0, -swing * 0.78);
  rig.rightKneePivot.rotation.x = Math.max(0, swing * 0.78);

  rig.leftArmPivot.rotation.set(-swing * 0.65, 0, 0);
  rig.leftElbowPivot.rotation.set(-Math.max(0.08, -swing * 0.35), 0, 0);

  if (cheer > 0.01) {
    const pump = Math.sin(t * 11) * 0.25;
    rig.leftArmPivot.rotation.set(-2.5 + pump, 0, 0.22);
    rig.rightArmPivot.rotation.set(-2.5 - pump, 0, -0.22);
    rig.leftElbowPivot.rotation.set(-0.25, 0, 0);
    rig.rightElbowPivot.rotation.set(-0.25, 0, 0);
  } else if (wave > 0.01) {
    rig.rightArmPivot.rotation.set(-2.35, 0, -0.3 + Math.sin(t * 10) * 0.28);
    rig.rightElbowPivot.rotation.set(-0.45 + Math.cos(t * 10) * 0.2, 0, 0);
  } else {
    rig.rightArmPivot.rotation.set(swing * 0.65, 0, 0);
    rig.rightElbowPivot.rotation.set(-Math.max(0.08, swing * 0.35), 0, 0);
  }

  rig.syncSkeleton?.();
}
