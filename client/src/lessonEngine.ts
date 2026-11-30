
/** The grade wings of the Learning Objectives campus (the level of each room's assignment) */
const WINGS: Record<5 | 6 | 7 | 8, string> = {
  5: "🧱 5th Grade Wing · Foundations ⭐",
  6: "🔧 6th Grade Wing · Building Blocks ⭐⭐",
  7: "🎯 7th Grade Wing · Applying ⭐⭐⭐",
  8: "🏆 8th Grade Wing · Mastery ⭐⭐⭐⭐",
};
/** Every assignment's header line: its grade wing, facilitated by Mr. Van Diest (the same format in all 16 rooms) */
export const assignmentKicker = (grade: 5 | 6 | 7 | 8): string => `${WINGS[grade]} · facilitated by Mr. Van Diest`;
/**
 * The interactive classroom lessons (a few quick stations a teacher walks the player through, then the assignment is
 * complete). Each lesson is a LessonDef (the 16 Learning Objectives rooms: loWing5.ts … loWing8.ts, built with
 * loKit.ts); lessons.ts lists them by room.
 */

export interface LessonStep {
  title: string;
  /** The facilitating teacher's line at the top of the step */
  say: string;
  body: () => string;
  /** Wire up the step's buttons after it is drawn */
  wire?: (root: HTMLElement) => void;
  /** Whether Next is allowed yet (the activity is done) */
  ready?: () => boolean;
  /** Shown beside a disabled Next */
  need?: string;
  /**
   * What the player needs to know for this station, shown first on its own screen (HTML). "Try it →" then opens the
   * activity, and "📖 Review" goes back to it.
   */
  learn?: string;
  /** The teacher's line on the learn screen (default: a generic "here's what you need to know") */
  learnSay?: string;
}

export interface LessonDef {
  roomId: string;
  title: string;
  /** Small line above the title: always assignmentKicker(grade), the same format in every room */
  kicker: string;
  teacher: string;
  portrait: string;
  steps: LessonStep[];
  /** "chromebook": the lesson shows on a Chromebook (a laptop frame around it), e.g. when the teacher is out */
  device?: "chromebook";
  /** Clear everything the player did (the "Start over" button) */
  reset: () => void;
  /** The badge earned at the end (shown in the Assignment Folder) */
  badge?: { icon: string; name: string };
  /** The room's running score [earned, possible], shown in the header */
  score?: () => [number, number];
}

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

let overlay: HTMLElement | null = null;
let lesson: LessonDef | null = null;
let onDone: (() => void) | null = null;
/** Where the player is in each lesson (kept while the game is open, so closing and reopening resumes) */
const stepOf = new Map<string, number>();
/** The stations whose learn screen the player has read (by lesson), so they see the activity when they come back */
const learned = new Map<string, Set<number>>();
const learnedIn = (id: string): Set<number> => {
  let s = learned.get(id);
  if (!s) learned.set(id, (s = new Set()));
  return s;
};

/** Lessons opened in this tab (their stations remember what the player did) */
const touched = new Set<LessonDef>();

/** A new game is starting (maybe another save slot): every lesson starts fresh */
export function resetAllLessons(): void {
  closeLesson();
  for (const def of touched) {
    try {
      def.reset();
    } catch (err) {
      console.warn(`[lessons] Couldn't reset ${def.roomId}:`, err);
    }
  }
  touched.clear();
  stepOf.clear();
  learned.clear();
  onDone = null;
}

export function isLessonOpen(): boolean {
  return !!overlay;
}

export function closeLesson(): void {
  if (!overlay) return;
  window.removeEventListener("keydown", onKey, true);
  overlay.remove();
  overlay = null;
  lesson = null;
}

function onKey(e: KeyboardEvent): void {
  if (!overlay) return;
  e.stopImmediatePropagation(); // the lesson has the keyboard while it is open (typing in its boxes still works)
  if (e.key === "Escape") {
    e.preventDefault();
    closeLesson();
  }
}

/** Redraw the current step (after the player does something in it) */
export function rerender(): void {
  if (!overlay || !lesson) return;
  const step = stepOf.get(lesson.roomId) ?? 0;
  const steps = lesson.steps;
  const s = steps[step];
  const id = lesson.roomId;
  const learning = !!s.learn && !learnedIn(id).has(step); // the station's learn screen comes first
  const ready = !learning && (s.ready ? s.ready() : true);
  const last = step === steps.length - 1;
  const sc = overlay.querySelector<HTMLElement>(".lo-score")!;
  // every assignment shows its score in the header; a lesson without its own scoring earns 100 per station solved
  const pts = lesson.score ? lesson.score()[0] : steps.slice(0, -1).filter((x) => x.ready?.() ?? false).length * 100;
  sc.hidden = false;
  sc.textContent = `⭐ ${pts} pts`;
  overlay.querySelector(".lo-dots")!.innerHTML = steps.map((_, i) => `<span class="${i < step ? "done" : i === step ? "now" : ""}"></span>`).join("");
  const name = overlay.querySelector<HTMLElement>(".lo-stepname")!;
  name.innerHTML = `<span>Station ${step + 1} of ${steps.length} · ${esc(s.title)}${learning ? " · Learn" : ""}</span>${
    s.learn && !learning ? `<button type="button" class="lo-review">📖 Review</button>` : ""
  }`;
  name.querySelector(".lo-review")?.addEventListener("click", () => {
    learnedIn(id).delete(step);
    rerender();
  });
  const scroll = overlay.querySelector<HTMLElement>(".lo-main")!;
  const view = `${step}${learning ? "L" : ""}`;
  const keep = scroll.dataset.step === view ? scroll.scrollTop : 0;
  scroll.dataset.step = view;
  scroll.innerHTML = learning
    ? `
    <div class="lo-weber"><img src="${lesson.portrait}" alt="" /><div class="lo-bubble"><b>${esc(lesson.teacher)}</b>${esc(s.learnSay ?? "Here's what you need to know first. Read it, then try it!")}</div></div>
    <h2>📖 ${esc(s.title)}</h2>
    <div class="lo-learn">${s.learn}</div>
    <div class="lo-tryrow"><button type="button" class="lo-try-it">Try it →</button></div>`
    : `
    <div class="lo-weber"><img src="${lesson.portrait}" alt="" /><div class="lo-bubble"><b>${esc(lesson.teacher)}</b>${esc(s.say)}</div></div>
    <h2>${esc(s.title)}</h2>
    ${s.body()}`;
  scroll.scrollTop = keep;
  if (learning)
    scroll.querySelector(".lo-try-it")!.addEventListener("click", () => {
      learnedIn(id).add(step);
      rerender();
    });
  else s.wire?.(scroll);
  const back = overlay.querySelector<HTMLButtonElement>(".lo-back")!;
  const next = overlay.querySelector<HTMLButtonElement>(".lo-next")!;
  back.disabled = step === 0;
  next.disabled = !ready;
  next.textContent = last ? "Finish ✓" : "Next →";
  overlay.querySelector(".lo-need")!.textContent = ready ? "" : learning ? "Read it, then tap Try it" : s.need ?? "";
}

/**
 * Open a lesson. `alreadyDone`: the player finished it before (they can go through it again). `complete` runs once,
 * when the player finishes the last station.
 */
export function openLessonDef(def: LessonDef, alreadyDone: boolean, complete: () => void): void {
  if (overlay) return;
  touched.add(def);
  lesson = def;
  onDone = alreadyDone ? null : () => {
    onDone = null;
    complete();
  };
  overlay = document.createElement("div");
  const cb = def.device === "chromebook";
  overlay.className = "modal-overlay lo-overlay" + (cb ? " lo-cb" : "");
  overlay.innerHTML = `
    ${cb ? `<div class="lo-laptop"><div class="lo-bezel"><div class="lo-cam"></div>` : ""}
    <div class="lo-wrap" role="dialog" aria-modal="true" aria-label="${esc(def.title)} with ${esc(def.teacher)}">
      <div class="lo-top">
        <div><span class="lo-kicker">${esc(def.kicker)}</span><b>${esc(def.title)}</b></div>
        <div class="lo-dots"></div>
        <div class="lo-score" hidden></div>
        <button type="button" class="lo-close" aria-label="Close (you can come back)">✕</button>
      </div>
      <div class="lo-stepname"></div>
      <div class="lo-main"></div>
      <div class="lo-foot">
        <button type="button" class="lo-back">← Back</button>
        <button type="button" class="lo-reset" title="Start the assignment over from the first station">↺ Start over</button>
        <span class="lo-confirm" hidden>Start over from station 1? <button type="button" class="lo-yes">Yes, start over</button><button type="button" class="lo-no">No</button></span>
        <span class="lo-need"></span>
        <button type="button" class="lo-next">Next →</button>
      </div>
    </div>
    ${cb ? `</div><div class="lo-hinge"></div></div>` : ""}`;
  document.body.appendChild(overlay);
  const id = def.roomId;
  overlay.querySelector(".lo-close")!.addEventListener("click", closeLesson);
  // Start over: a quick confirm right in the footer, then every station is fresh again
  const confirmBar = overlay.querySelector<HTMLElement>(".lo-confirm")!;
  const resetBtn = overlay.querySelector<HTMLElement>(".lo-reset")!;
  resetBtn.addEventListener("click", () => {
    confirmBar.hidden = false;
    resetBtn.hidden = true;
  });
  const hideConfirm = () => {
    confirmBar.hidden = true;
    resetBtn.hidden = false;
  };
  overlay.querySelector(".lo-no")!.addEventListener("click", hideConfirm);
  overlay.querySelector(".lo-yes")!.addEventListener("click", () => {
    def.reset();
    stepOf.set(id, 0);
    learned.delete(id);
    hideConfirm();
    rerender();
  });
  overlay.querySelector(".lo-back")!.addEventListener("click", () => {
    stepOf.set(id, Math.max(0, (stepOf.get(id) ?? 0) - 1));
    rerender();
  });
  overlay.querySelector(".lo-next")!.addEventListener("click", () => {
    const step = stepOf.get(id) ?? 0;
    if (step === def.steps.length - 1) {
      onDone?.(); // finishing the last station completes the assignment
      closeLesson();
      stepOf.set(id, 0);
      return;
    }
    stepOf.set(id, step + 1);
    rerender();
  });
  window.addEventListener("keydown", onKey, true);
  rerender();
}
