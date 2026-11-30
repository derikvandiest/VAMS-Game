/**
 * Save Manager & Objective Persistence System.
 * Handles slot-based localStorage persistence (Slots 1-3), objective tracking,
 * autosaves on objective completion, and HUD save notifications.
 */

import { CharacterProfile, loadCharacterProfile, sanitizeProfile } from "./profile";

export interface ObjectiveDef {
  id: string;
  title: string;
  roomName: string;
  description: string;
  isStamp: boolean;
}

export const GAME_OBJECTIVES: ObjectiveDef[] = [
  // Welcome
  { id: "obj_mpr_seat", title: "Welcome to the PD", roomName: "Multi-Purpose Room (MPR)", description: "Go to the MPR and take a seat at one of the tables", isStamp: false },

  // 5th Grade
  { id: "obj_5th_csun", title: "5th Grade CSUN", roomName: "5th Grade CSUN (History)", description: "Visit 5th Grade CSUN and earn stamp", isStamp: true },
  { id: "obj_5th_lmu", title: "5th Grade LMU", roomName: "5th Grade LMU (Math)", description: "Visit 5th Grade LMU and earn stamp", isStamp: true },
  { id: "obj_5th_ucla", title: "5th Grade UCLA", roomName: "5th Grade UCLA (English)", description: "Visit 5th Grade UCLA and earn stamp", isStamp: true },
  { id: "obj_5th_usc", title: "5th Grade USC", roomName: "5th Grade USC (Science)", description: "Visit 5th Grade USC and earn stamp", isStamp: true },

  // 6th Grade
  { id: "obj_6th_csun", title: "6th Grade CSUN", roomName: "6th Grade CSUN (Math)", description: "Visit 6th Grade CSUN and earn stamp", isStamp: true },
  { id: "obj_6th_lmu", title: "6th Grade LMU", roomName: "6th Grade LMU (Science)", description: "Visit 6th Grade LMU and earn stamp", isStamp: true },
  { id: "obj_6th_ucla", title: "6th Grade UCLA", roomName: "6th Grade UCLA (History)", description: "Visit 6th Grade UCLA and earn stamp", isStamp: true },
  { id: "obj_6th_usc", title: "6th Grade USC", roomName: "6th Grade USC (English)", description: "Visit 6th Grade USC and earn stamp", isStamp: true },

  // 7th Grade
  { id: "obj_7th_csun", title: "7th Grade CSUN", roomName: "7th Grade CSUN (Math)", description: "Visit 7th Grade CSUN and earn stamp", isStamp: true },
  { id: "obj_7th_lmu", title: "7th Grade LMU", roomName: "7th Grade LMU (History)", description: "Visit 7th Grade LMU and earn stamp", isStamp: true },
  { id: "obj_7th_ucla", title: "7th Grade UCLA", roomName: "7th Grade UCLA (Science)", description: "Visit 7th Grade UCLA and earn stamp", isStamp: true },
  { id: "obj_7th_usc", title: "7th Grade USC", roomName: "7th Grade USC (English)", description: "Visit 7th Grade USC and earn stamp", isStamp: true },

  // 8th Grade
  { id: "obj_8th_csun", title: "8th Grade CSUN", roomName: "8th Grade CSUN (English)", description: "Visit 8th Grade CSUN and earn stamp", isStamp: true },
  { id: "obj_8th_lmu", title: "8th Grade LMU", roomName: "8th Grade LMU (History)", description: "Visit 8th Grade LMU and earn stamp", isStamp: true },
  { id: "obj_8th_ucla", title: "8th Grade UCLA", roomName: "8th Grade UCLA (Math)", description: "Visit 8th Grade UCLA and earn stamp", isStamp: true },
  { id: "obj_8th_usc", title: "8th Grade USC", roomName: "8th Grade USC (Science)", description: "Visit 8th Grade USC and earn stamp", isStamp: true },

  // Culminating Objectives
  { id: "obj_turn_in", title: "Turn in your assignments", roomName: "ELD Classroom", description: "Turn in all 16 assignments to Mrs. Carmona, the ELD Director", isStamp: false },
  { id: "obj_exit_campus", title: "Go home for the day", roomName: "Parking Lot", description: "Get in a car in the parking lot and drive away", isStamp: false },

  // Optional: Mr. Van Diest's feedback survey (removes the "!" over his head)
  { id: "obj_survey", title: "Feedback Survey", roomName: "MPR", description: "Complete the feedback survey with Mr. Van Diest", isStamp: false },
];

export interface SaveSlotData {
  id: number;
  name: string;
  mode: "singleplayer" | "multiplayer";
  lastSaved: string; // ISO date
  playtimeSeconds: number;
  profile: CharacterProfile;
  objectives: {
    completedIds: string[];
    currentObjectiveId: string;
    stampsCount: number; // out of 16
  };
  playerTransform: {
    x: number;
    y: number;
    z: number;
    rotY: number;
  };
}

const STORAGE_PREFIX = "eld_save_slot_";
const ACTIVE_SLOT_KEY = "eld_active_save_slot";
const TOTAL_STAMPS = 16;

let activeSlotId: number = 1;
let lastAutosaveTime = Date.now();

/** The localStorage key of a save slot's backpack/inventory (used by inventory.ts) */
export function inventoryStorageKey(slotId: number): string {
  return `eld_inventory_slot_${slotId}`;
}

/** Start counting playtime from now (a game is launching: time spent on the menu doesn't count) */
export function resetPlaytimeBaseline(): void {
  lastAutosaveTime = Date.now();
}

export function getActiveSlotId(): number {
  try {
    const stored = localStorage.getItem(ACTIVE_SLOT_KEY);
    if (stored) {
      const num = parseInt(stored, 10);
      if (num >= 1 && num <= 3) return num;
    }
  } catch {
    /* storage blocked: fall back to the slot chosen in this tab */
  }
  return activeSlotId >= 1 && activeSlotId <= 3 ? activeSlotId : 1;
}

export function setActiveSlotId(slotId: number): void {
  activeSlotId = slotId;
  try {
    localStorage.setItem(ACTIVE_SLOT_KEY, String(slotId));
  } catch (err) {
    console.warn("[saveManager] Couldn't remember the active save slot:", err);
  }
}

const isFiniteNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Checks and repairs a stored save; null when it can't be used */
function normalizeSlot(raw: unknown, slotId: number): SaveSlotData | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  const obj = p.objectives as Record<string, unknown> | undefined;
  if (!obj || typeof obj !== "object" || !Array.isArray(obj.completedIds)) return null;
  const completedIds = (obj.completedIds as unknown[]).filter((x): x is string => typeof x === "string");
  const stampsCount = isFiniteNum(obj.stampsCount)
    ? Math.max(0, Math.min(TOTAL_STAMPS, Math.floor(obj.stampsCount)))
    : completedIds.filter((id) => GAME_OBJECTIVES.some((o) => o.id === id && o.isStamp)).length;
  const t = p.playerTransform as Record<string, unknown> | undefined;
  const transformOk = !!t && typeof t === "object" && isFiniteNum(t.x) && isFiniteNum(t.y) && isFiniteNum(t.z);
  const profile = sanitizeProfile(p.profile);
  const name = typeof p.name === "string" && p.name.trim() ? p.name.slice(0, 40) : profile.name || "Teacher";
  return {
    id: slotId,
    name,
    mode: p.mode === "multiplayer" ? "multiplayer" : "singleplayer",
    lastSaved: typeof p.lastSaved === "string" && !isNaN(new Date(p.lastSaved).getTime()) ? p.lastSaved : new Date(0).toISOString(),
    playtimeSeconds: isFiniteNum(p.playtimeSeconds) && p.playtimeSeconds >= 0 ? p.playtimeSeconds : 0,
    profile,
    objectives: {
      completedIds,
      currentObjectiveId: typeof obj.currentObjectiveId === "string" ? obj.currentObjectiveId : GAME_OBJECTIVES[0].id,
      stampsCount,
    },
    playerTransform: transformOk
      ? { x: t!.x as number, y: t!.y as number, z: t!.z as number, rotY: isFiniteNum(t!.rotY) ? t!.rotY : 0 }
      : { x: -36.8, y: 0, z: 22.0, rotY: 0 },
  };
}

export function loadSlot(slotId: number): SaveSlotData | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + slotId);
    if (!raw) return null;
    const slot = normalizeSlot(JSON.parse(raw), slotId);
    if (!slot) console.warn(`[saveManager] Slot ${slotId} is damaged and can't be loaded.`);
    return slot;
  } catch (err) {
    console.error(`[saveManager] Error loading slot ${slotId}:`, err);
  }
  return null;
}

export function getSaveSlots(): (SaveSlotData | null)[] {
  return [loadSlot(1), loadSlot(2), loadSlot(3)];
}

export function getLatestSlot(): SaveSlotData | null {
  const slots = getSaveSlots().filter((s): s is SaveSlotData => s !== null);
  if (slots.length === 0) return null;
  slots.sort((a, b) => new Date(b.lastSaved).getTime() - new Date(a.lastSaved).getTime());
  return slots[0];
}

export function saveSlot(slotId: number, data: Partial<SaveSlotData>): SaveSlotData {
  const existing = loadSlot(slotId);
  const profile = data.profile || existing?.profile || loadCharacterProfile();
  const name = data.name || profile.name || existing?.name || "Teacher";

  const updated: SaveSlotData = {
    id: slotId,
    name,
    mode: data.mode || existing?.mode || "singleplayer",
    lastSaved: new Date().toISOString(),
    playtimeSeconds: (existing?.playtimeSeconds || 0) + Math.max(0, Math.floor((Date.now() - lastAutosaveTime) / 1000)),
    profile,
    objectives: {
      completedIds: data.objectives?.completedIds || existing?.objectives.completedIds || [],
      currentObjectiveId: data.objectives?.currentObjectiveId || existing?.objectives.currentObjectiveId || GAME_OBJECTIVES[0].id,
      stampsCount: data.objectives?.stampsCount ?? existing?.objectives.stampsCount ?? 0,
    },
    playerTransform: data.playerTransform || existing?.playerTransform || {
      x: -36.8, // Parking lot initial spawn
      y: 0,
      z: 22.0,
      rotY: 0,
    },
  };

  lastAutosaveTime = Date.now();
  try {
    localStorage.setItem(STORAGE_PREFIX + slotId, JSON.stringify(updated));
    localStorage.setItem(ACTIVE_SLOT_KEY, String(slotId));
  } catch (err) {
    console.error(`[saveManager] Error saving slot ${slotId}:`, err);
  }
  return updated;
}

// ---------------------------------------------------------------------------------------------------------------
// Private chats: kept with the save slot (this browser only), the most recent PRIVATE_CHAT_LIMIT messages
// ---------------------------------------------------------------------------------------------------------------
const PRIVATE_CHAT_SUFFIX = "_dms";
/** Enough for a whole PD day and more, and well clear of the browser's storage limit */
export const PRIVATE_CHAT_LIMIT = 300;

/** This slot's saved private messages, oldest first (any shape: chat.ts checks them) */
export function loadPrivateChats<T>(slotId: number): T[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + slotId + PRIVATE_CHAT_SUFFIX);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? (list as T[]) : [];
  } catch {
    return [];
  }
}

/** Save this slot's private messages (only the most recent PRIVATE_CHAT_LIMIT are kept) */
export function savePrivateChats<T>(slotId: number, list: T[]): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + slotId + PRIVATE_CHAT_SUFFIX, JSON.stringify(list.slice(-PRIVATE_CHAT_LIMIT)));
  } catch (err) {
    console.error(`[saveManager] Couldn't save private chats for slot ${slotId}:`, err);
  }
}

function clearPrivateChats(slotId: number): void {
  try {
    localStorage.removeItem(STORAGE_PREFIX + slotId + PRIVATE_CHAT_SUFFIX);
  } catch {
    /* nothing saved */
  }
}

function clearInventory(slotId: number): void {
  try {
    localStorage.removeItem(inventoryStorageKey(slotId));
  } catch {
    /* nothing saved */
  }
}

export function deleteSlot(slotId: number): void {
  clearPrivateChats(slotId); // a deleted save takes its private chats with it
  clearInventory(slotId); // ...and its backpack (and optional objectives)
  try {
    localStorage.removeItem(STORAGE_PREFIX + slotId);
  } catch (err) {
    console.error(`[saveManager] Error deleting slot ${slotId}:`, err);
  }
}

export function createNewSave(
  slotId: number,
  mode: "singleplayer" | "multiplayer",
  profile: CharacterProfile
): SaveSlotData {
  setActiveSlotId(slotId);
  const newSave: SaveSlotData = {
    id: slotId,
    name: profile.name || "Teacher",
    mode,
    lastSaved: new Date().toISOString(),
    playtimeSeconds: 0,
    profile,
    objectives: {
      completedIds: [],
      currentObjectiveId: GAME_OBJECTIVES[0].id,
      stampsCount: 0,
    },
    playerTransform: {
      x: -36.8,
      y: 0,
      z: 22.0,
      rotY: 0,
    },
  };

  clearPrivateChats(slotId); // a new save in this slot starts with no private chats
  clearInventory(slotId); // ...and an empty backpack
  try {
    localStorage.setItem(STORAGE_PREFIX + slotId, JSON.stringify(newSave));
    localStorage.setItem(ACTIVE_SLOT_KEY, String(slotId));
  } catch (err) {
    console.error(`[saveManager] Failed to create new save in slot ${slotId}:`, err);
  }
  return newSave;
}

export function autoSave(currentTransform?: { x: number; y: number; z: number; rotY: number }): SaveSlotData {
  const currentSlotId = getActiveSlotId();
  const current = loadSlot(currentSlotId);
  const profile = loadCharacterProfile();

  const saved = saveSlot(currentSlotId, {
    profile,
    playerTransform: currentTransform || current?.playerTransform,
  });

  showSaveToast();
  return saved;
}

/**
 * Marks an objective complete, updates stamp count, and triggers an autosave.
 */
export function completeObjective(
  objectiveId: string,
  currentTransform?: { x: number; y: number; z: number; rotY: number }
): { completed: boolean; stampsCount: number; alreadyDone: boolean } {
  const currentSlotId = getActiveSlotId();
  const slot = loadSlot(currentSlotId) || createNewSave(currentSlotId, "singleplayer", loadCharacterProfile());

  if (slot.objectives.completedIds.includes(objectiveId)) {
    return { completed: true, stampsCount: slot.objectives.stampsCount, alreadyDone: true };
  }

  const def = GAME_OBJECTIVES.find((o) => o.id === objectiveId);
  const isStamp = def ? def.isStamp : false; // an unknown id never counts as an assignment
  const newCompleted = [...slot.objectives.completedIds, objectiveId];
  const newStampsCount = isStamp
    ? Math.min(TOTAL_STAMPS, slot.objectives.stampsCount + 1)
    : slot.objectives.stampsCount;

  // Determine next objective
  let nextObjId = "obj_turn_in";
  for (const obj of GAME_OBJECTIVES) {
    if (!newCompleted.includes(obj.id)) {
      nextObjId = obj.id;
      break;
    }
  }

  saveSlot(currentSlotId, {
    objectives: {
      completedIds: newCompleted,
      currentObjectiveId: nextObjId,
      stampsCount: newStampsCount,
    },
    playerTransform: currentTransform,
  });

  window.dispatchEvent(new CustomEvent("eld-objective-complete", { detail: { id: objectiveId } }));
  const objTitle = def ? def.title : "Objective";
  showSaveToast(`Objective Completed: ${objTitle}! Progress Saved.`);
  return { completed: true, stampsCount: newStampsCount, alreadyDone: false };
}

type ObjectiveResult = { completed: boolean; stampsCount: number; alreadyDone: boolean };
let objectiveHandler: ((objectiveId: string) => ObjectiveResult) | null = null;

/** main.ts installs the game's objective handler (saves, updates the HUD, announces the next step) */
export function setObjectiveHandler(fn: ((objectiveId: string) => ObjectiveResult) | null): void {
  objectiveHandler = fn;
}

/** Complete an objective from game code (dialogues, assignments, seats, the car): goes through main.ts's handler */
export function completeGameObjective(objectiveId: string): ObjectiveResult | undefined {
  return objectiveHandler?.(objectiveId);
}

let toastTimeout: number | undefined;

export function showSaveToast(customMessage?: string): void {
  let toast = document.getElementById("save-toast-banner");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "save-toast-banner";
    toast.className = "save-toast-banner";
    document.body.appendChild(toast);
  }

  const message = customMessage || "💾 Progress Saved";
  toast.innerHTML = `<span class="save-toast-icon">💾</span> <span class="save-toast-text">${message}</span>`;
  toast.classList.add("visible");

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    toast?.classList.remove("visible");
  }, 3200);
}
