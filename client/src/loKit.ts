/**
 * Building blocks for the 16 "Learning Objectives" rooms (loWing5.ts … loWing8.ts): each builder makes one station (a
 * LessonStep with its own state, a Learn screen first, then a short activity), so a room is just a list of stations.
 *
 * Station types: sort (cards into categories), choose (one right answer), multi (tap all that apply), order (tap in
 * order), build (pick one piece per slot to assemble an objective), write (write your own, then compare with a model),
 * game (a quick-fire quiz show), connect (link each term to its match), and the final badge.
 *
 * Every station scores points (first-try answers earn the most); the room adds them up (shown at the top of the lesson)
 * and the badge screen shows the total and 1–3 stars.
 */
import { esc, rerender, type LessonDef, type LessonStep } from "./lessonEngine";

export type Station = LessonStep & {
  reset?: () => void;
  /** [points earned, points possible] */
  points?: () => [number, number];
  /** The room's badge (only on the badge station) */
  badgeInfo?: { icon: string; name: string };
  /** The badge station is told how to read the room's total score */
  setScore?: (fn: () => [number, number]) => void;
};

interface Base {
  title: string;
  /** The teacher's line above the activity */
  say: string;
  /** The Learn screen (HTML) shown before the activity */
  learn: string;
  learnSay?: string;
  /** Shown once the activity is complete (HTML) */
  after?: string;
  need?: string;
}

const tip = (html?: string): string => (html ? `<p class="lo-tip">${html}</p>` : "");

/** Sort each card into one of the options (2–4 buttons, or a dropdown with `select`) */
export function sort(b: Base & { prompt?: string; options: string[]; cards: Array<{ t: string; a: number; why?: string }>; cols?: 1 | 2 | 3; select?: boolean }): Station {
  let picks = new Map<number, number>();
  let missed = new Set<number>();
  const done = () => b.cards.every((c, i) => picks.get(i) === c.a);
  return {
    title: b.title,
    say: b.say,
    learn: b.learn,
    learnSay: b.learnSay,
    body: () => `
      ${b.prompt ? `<p class="kb-prompt">${b.prompt}</p>` : ""}
      <div class="kb-grid c${b.cols ?? 2}">
        ${b.cards
          .map((c, i) => {
            const pick = picks.get(i);
            const right = pick === c.a;
            return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
              <p>${c.t}</p>
              ${
                right
                  ? `<small>✓ ${esc(b.options[c.a])}${c.why ? ` · ${c.why}` : ""}</small>`
                  : b.select
                    ? `<select class="rd-pick" data-ks="${i}"><option value="">Choose…</option>${b.options.map((o, k) => `<option value="${k}" ${pick === k ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`
                    : `<div class="lo-btns">${b.options.map((o, k) => `<button type="button" data-kc="${i}" data-v="${k}">${esc(o)}</button>`).join("")}</div>`
              }
              ${pick !== undefined && !right ? `<small class="lo-try">Not quite. Try another.</small>` : ""}
            </div>`;
          })
          .join("")}
      </div>
      ${done() ? tip(b.after) : ""}`,
    wire: (root) => {
      const pick = (i: number, v: number) => {
        picks.set(i, v);
        if (v !== b.cards[i].a) missed.add(i);
        rerender();
      };
      root.querySelectorAll<HTMLElement>("[data-kc]").forEach((el) => el.addEventListener("click", () => pick(Number(el.dataset.kc), Number(el.dataset.v))));
      root.querySelectorAll<HTMLSelectElement>("[data-ks]").forEach((el) =>
        el.addEventListener("change", () => {
          if (el.value !== "") pick(Number(el.dataset.ks), Number(el.value));
        })
      );
    },
    ready: done,
    need: b.need ?? "Sort them all",
    points: () => [b.cards.filter((c, i) => picks.get(i) === c.a && !missed.has(i)).length * 100, b.cards.length * 100],
    reset: () => {
      picks = new Map();
      missed = new Set();
    },
  };
}

/** One question, one right answer (the other choices explain why they're not it) */
export function choose(b: Base & { prompt: string; options: string[]; answer: number; right: string; wrong?: string }): Station {
  let pick = -1;
  let missedOnce = false;
  return {
    title: b.title,
    say: b.say,
    learn: b.learn,
    learnSay: b.learnSay,
    body: () => `
      <div class="kb-prompt">${b.prompt}</div>
      ${
        pick === b.answer
          ? `<div class="lo-chips mp-one"><button type="button" class="lo-chip good" disabled>${esc(b.options[b.answer])}</button></div>
             <div class="lo-reveal"><p>${b.right}</p></div>${tip(b.after)}`
          : `<div class="lo-chips mp-one">${b.options.map((o, k) => `<button type="button" class="lo-chip ${pick === k ? "bad" : ""}" data-kp="${k}">${esc(o)}</button>`).join("")}</div>
             ${pick >= 0 ? `<p class="el-no">${b.wrong ?? "Not quite. Look back at the Learn notes (📖 Review) and try again."}</p>` : ""}`
      }`,
    wire: (root) =>
      root.querySelectorAll<HTMLElement>("[data-kp]").forEach((el) =>
        el.addEventListener("click", () => {
          pick = Number(el.dataset.kp);
          if (pick !== b.answer) missedOnce = true;
          rerender();
        })
      ),
    ready: () => pick === b.answer,
    need: b.need ?? "Pick the best answer",
    points: () => [pick === b.answer && !missedOnce ? 100 : 0, 100],
    reset: () => {
      pick = -1;
      missedOnce = false;
    },
  };
}

/** Tap every item that fits (the others say why they don't) */
export function multi(b: Base & { prompt: string; items: Array<{ t: string; ok: boolean; why?: string }>; cols?: 1 | 2 | 3 }): Station {
  let tapped = new Set<number>();
  const goal = b.items.filter((x) => x.ok).length;
  const found = () => b.items.filter((x, i) => x.ok && tapped.has(i)).length;
  return {
    title: b.title,
    say: b.say,
    learn: b.learn,
    learnSay: b.learnSay,
    body: () => `
      <div class="kb-prompt">${b.prompt}</div>
      <div class="kb-grid c${b.cols ?? 2}">
        ${b.items
          .map((x, i) => {
            const on = tapped.has(i);
            return `<button type="button" class="kb-tap ${on ? (x.ok ? "good" : "bad") : ""}" data-km="${i}" ${on ? "disabled" : ""}>
              <span>${x.t}</span>${on && x.why ? `<small>${x.why}</small>` : ""}</button>`;
          })
          .join("")}
      </div>
      <p class="lt-count">${found()} of ${goal} found</p>
      ${found() === goal ? tip(b.after) : ""}`,
    wire: (root) =>
      root.querySelectorAll<HTMLElement>("[data-km]").forEach((el) =>
        el.addEventListener("click", () => {
          tapped.add(Number(el.dataset.km));
          rerender();
        })
      ),
    ready: () => found() === goal,
    need: b.need ?? `Find all ${goal}`,
    points: () => [Math.max(0, found() * 100 - b.items.filter((x, i) => !x.ok && tapped.has(i)).length * 50), goal * 100],
    reset: () => (tapped = new Set()),
  };
}

/** Tap the steps in the right order (`items` are listed in the right order; `show` is the order they appear in) */
export function order(b: Base & { prompt: string; items: Array<{ t: string; s?: string }>; show: number[]; cols?: 2 | 3 | 4 | 5 }): Station {
  let seq: number[] = [];
  let wrong = -1;
  let slipped = new Set<number>(); // positions where a wrong card was tapped first
  const done = () => seq.length === b.items.length;
  return {
    title: b.title,
    say: b.say,
    learn: b.learn,
    learnSay: b.learnSay,
    body: () => `
      <div class="kb-prompt">${b.prompt}</div>
      <div class="kb-grid c${b.cols ?? b.items.length}">
        ${b.show
          .map((i) => {
            const pos = seq.indexOf(i);
            return `<button type="button" class="mp-strat ${pos >= 0 ? "on" : wrong === i ? "bad" : ""}" data-ko="${i}" ${pos >= 0 ? "disabled" : ""}>
              ${pos >= 0 ? `<span class="mp-num">${pos + 1}</span>` : ""}<b>${b.items[i].t}</b>${pos >= 0 && b.items[i].s ? `<small>${b.items[i].s}</small>` : ""}
            </button>`;
          })
          .join("")}
      </div>
      ${wrong >= 0 && !done() ? `<p class="el-no">Not that one yet. What comes next?</p>` : ""}
      ${done() ? tip(b.after) : ""}`,
    wire: (root) =>
      root.querySelectorAll<HTMLElement>("[data-ko]").forEach((el) =>
        el.addEventListener("click", () => {
          const i = Number(el.dataset.ko);
          if (i === seq.length) {
            seq.push(i);
            wrong = -1;
          } else {
            wrong = i;
            slipped.add(seq.length);
          }
          rerender();
        })
      ),
    ready: done,
    need: b.need ?? "Put them all in order",
    points: () => [seq.filter((_, k) => !slipped.has(k)).length * 100, b.items.length * 100],
    reset: () => {
      seq = [];
      wrong = -1;
      slipped = new Set();
    },
  };
}

/**
 * Build something piece by piece: pick one option per slot. `ok` lists the options that work for that slot; the
 * finished sentence shows as `lead` + the picked pieces.
 */
export function build(b: Base & { prompt: string; lead: string; slots: Array<{ name: string; options: string[]; ok: number[]; hint: string }>; end?: string }): Station {
  let picks: number[] = b.slots.map(() => -1);
  let missed = new Set<number>();
  const good = (s: number) => b.slots[s].ok.includes(picks[s]);
  const done = () => b.slots.every((_, s) => good(s));
  return {
    title: b.title,
    say: b.say,
    learn: b.learn,
    learnSay: b.learnSay,
    body: () => `
      <div class="kb-prompt">${b.prompt}</div>
      <div class="kb-build">
        ${b.slots
          .map(
            (sl, s) => `<div class="kb-slot ${picks[s] < 0 ? "" : good(s) ? "good" : "bad"}"><span class="kb-slotname">${sl.name}</span>
              <div class="kb-opts">${sl.options.map((o, k) => `<button type="button" class="${picks[s] === k ? "on" : ""}" data-kb="${s}" data-v="${k}">${o}</button>`).join("")}</div>
              ${picks[s] >= 0 && !good(s) ? `<small class="lo-try">${sl.hint}</small>` : ""}</div>`
          )
          .join("")}
      </div>
      <div class="kb-result ${done() ? "good" : ""}">${b.lead} ${b.slots.map((sl, s) => (picks[s] >= 0 ? `<b>${sl.options[picks[s]]}</b>` : `<i>[${sl.name}]</i>`)).join(" ")}${b.end ?? "."}</div>
      ${done() ? tip(b.after) : ""}`,
    wire: (root) =>
      root.querySelectorAll<HTMLElement>("[data-kb]").forEach((el) =>
        el.addEventListener("click", () => {
          const s = Number(el.dataset.kb);
          picks[s] = Number(el.dataset.v);
          if (!good(s)) missed.add(s);
          rerender();
        })
      ),
    ready: done,
    need: b.need ?? "Fill every slot so it works",
    points: () => [b.slots.filter((_, s) => good(s) && !missed.has(s)).length * 100, b.slots.length * 100],
    reset: () => {
      picks = b.slots.map(() => -1);
      missed = new Set();
    },
  };
}

/** Write your own (a sentence or two), then compare it with a model answer */
export function write(b: Base & { prompt: string; placeholder: string; model: string; check?: string[] }): Station {
  let text = "";
  let shown = false;
  const longEnough = () => text.trim().length >= 15;
  return {
    title: b.title,
    say: b.say,
    learn: b.learn,
    learnSay: b.learnSay,
    body: () => `
      <div class="kb-prompt">${b.prompt}</div>
      <textarea class="kb-write" data-kw rows="3" placeholder="${esc(b.placeholder)}">${esc(text)}</textarea>
      ${
        shown
          ? `<div class="kb-model"><b>A model answer to compare with yours:</b><p>${b.model}</p>${b.check ? `<ul>${b.check.map((c) => `<li>${c}</li>`).join("")}</ul>` : ""}</div>`
          : `<div class="lo-tryrow"><button type="button" class="lo-try-it" data-kshow ${longEnough() ? "" : "disabled"}>Compare with a model →</button></div>`
      }`,
    wire: (root) => {
      const ta = root.querySelector<HTMLTextAreaElement>("[data-kw]")!;
      const btn = root.querySelector<HTMLButtonElement>("[data-kshow]");
      ta.addEventListener("input", () => {
        text = ta.value;
        if (btn) btn.disabled = !longEnough();
      });
      btn?.addEventListener("click", () => {
        shown = true;
        rerender();
      });
    },
    ready: () => shown,
    need: b.need ?? "Write yours, then compare",
    points: () => [shown ? 100 : 0, 100],
    reset: () => {
      text = "";
      shown = false;
    },
  };
}

/**
 * A quick-fire game: one card per round, tap the answer. A first-try answer scores 100 points plus a streak bonus;
 * a miss resets the streak (try again until you get it). Stars at the end for first-try accuracy.
 */
export function game(b: Base & { prompt?: string; options?: string[]; rounds: Array<{ t: string; a: number; why?: string; options?: string[] }> }): Station {
  let i = 0;
  let score = 0;
  let streak = 0;
  let firstTry = 0;
  let missed = -1; // the wrong option picked this round
  let missedThisRound = false;
  let answered = false;
  const N = b.rounds.length;
  const done = () => i >= N;
  const opts = (k: number) => b.rounds[k].options ?? b.options ?? [];
  return {
    title: b.title,
    say: b.say,
    learn: b.learn,
    learnSay: b.learnSay,
    body: () => {
      const bar = `<div class="kg-board"><span>⭐ <b>${score}</b> pts</span><span>🔥 streak <b>${streak}</b></span><span>Round <b>${Math.min(i + 1, N)}</b> / ${N}</span>
        <div class="kg-prog"><i style="width:${Math.round((Math.min(i + (answered ? 1 : 0), N) / N) * 100)}%"></i></div></div>`;
      if (done()) {
        const stars = firstTry === N ? 3 : firstTry >= N * 0.75 ? 2 : 1;
        return `${bar}<div class="kg-end"><div class="kg-stars">${"★".repeat(stars)}<span>${"★".repeat(3 - stars)}</span></div>
          <b>${score} points!</b><small>${firstTry} of ${N} on the first try</small></div>${tip(b.after)}`;
      }
      const r = b.rounds[i];
      return `${bar}${b.prompt ? `<p class="kb-prompt">${b.prompt}</p>` : ""}
        <div class="kg-card ${answered ? "win" : missed >= 0 ? "miss" : ""}" ${missed >= 0 && !answered ? `data-shake="${Date.now()}"` : ""}>${r.t}</div>
        <div class="kg-opts">${opts(i)
          .map((o, k) => `<button type="button" class="${answered && k === r.a ? "right" : !answered && k === missed ? "wrong" : ""}" data-kg="${k}" ${answered ? "disabled" : ""}>${esc(o)}</button>`)
          .join("")}</div>
        ${
          answered
            ? `<div class="kg-why"><b>${missedThisRound ? "✓ Got it." : `✓ +${100 + 25 * Math.max(0, streak - 1)}!`}</b> ${r.why ?? ""}</div>
               <div class="lo-tryrow"><button type="button" class="lo-try-it" data-kgnext>${i === N - 1 ? "See my score →" : "Next round →"}</button></div>`
            : missed >= 0
              ? `<p class="el-no">Not quite. Try again!</p>`
              : ""
        }`;
    },
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-kg]").forEach((el) =>
        el.addEventListener("click", () => {
          const k = Number(el.dataset.kg);
          if (k === b.rounds[i].a) {
            answered = true;
            if (!missedThisRound) {
              streak += 1;
              firstTry += 1;
              score += 100 + 25 * (streak - 1);
            }
          } else {
            missed = k;
            missedThisRound = true;
            streak = 0;
          }
          rerender();
        })
      );
      root.querySelector("[data-kgnext]")?.addEventListener("click", () => {
        i += 1;
        missed = -1;
        missedThisRound = false;
        answered = false;
        rerender();
      });
    },
    ready: done,
    need: b.need ?? "Finish every round",
    points: () => [score, N * 100 + (25 * N * (N - 1)) / 2],
    reset: () => {
      i = score = streak = firstTry = 0;
      missed = -1;
      missedThisRound = answered = false;
    },
  };
}

/**
 * Connect: terms on the left, their matches shuffled on the right. Tap a term, then its match: a correct link locks in
 * with a numbered color, a wrong one shakes. Each pair linked on the first try earns 100 (+25 per streak).
 */
export function connect(b: Base & { prompt?: string; pairs: Array<[string, string]>; cols?: number }): Station {
  const N = b.pairs.length;
  // a fixed shuffle of the right column (the same every time) where no match sits beside its own term
  let seed = b.pairs.reduce((h, [l]) => (h * 31 + l.length) >>> 0, 7);
  const rand = () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 1000) / 1000;
  let right: number[] = [];
  for (let tries = 0; tries < 50; tries++) {
    right = b.pairs.map((_, i) => i);
    for (let i = N - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [right[i], right[j]] = [right[j], right[i]];
    }
    if (right.every((v, j) => v !== j)) break;
  }
  let linked = new Map<number, number>(); // left index → link number (1, 2, 3…)
  let picked = -1; // left index picked, waiting for its match
  let wrong = -1; // right index just tried and wrong
  let missed = new Set<number>(); // left items that had a wrong try
  let streak = 0;
  let pts = 0;
  return {
    title: b.title,
    say: b.say,
    learn: b.learn,
    learnSay: b.learnSay,
    body: () => `
      ${b.prompt ? `<p class="kb-prompt">${b.prompt}</p>` : ""}
      <div class="kg-board"><span>⭐ <b>${pts}</b> pts</span><span>🔥 streak <b>${streak}</b></span><span>Linked <b>${linked.size}</b> / ${N}</span>
        <div class="kg-prog"><i style="width:${Math.round((linked.size / N) * 100)}%"></i></div></div>
      <div class="kc-cols">
        <div class="kc-col">${b.pairs
          .map(([l], i) => {
            const n = linked.get(i);
            return `<button type="button" class="kc-item l ${n ? `done c${n % 6}` : picked === i ? "picked" : ""}" data-kcl="${i}" ${n ? "disabled" : ""}>${n ? `<b class="kc-n">${n}</b>` : ""}<span>${l}</span></button>`;
          })
          .join("")}</div>
        <div class="kc-col">${right
          .map((i) => {
            const n = linked.get(i);
            return `<button type="button" class="kc-item r ${n ? `done c${n % 6}` : wrong === i ? "wrong" : ""}" data-kcr="${i}" ${n || picked < 0 ? "disabled" : ""}>${n ? `<b class="kc-n">${n}</b>` : ""}<span>${b.pairs[i][1]}</span></button>`;
          })
          .join("")}</div>
      </div>
      ${linked.size === N ? tip(b.after ?? "All linked!") : picked < 0 ? `<p class="kc-hint">Tap a card on the left, then its match on the right.</p>` : `<p class="kc-hint">Now tap its match on the right →</p>`}`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-kcl]").forEach((el) =>
        el.addEventListener("click", () => {
          picked = Number(el.dataset.kcl);
          wrong = -1;
          rerender();
        })
      );
      root.querySelectorAll<HTMLElement>("[data-kcr]").forEach((el) =>
        el.addEventListener("click", () => {
          const r = Number(el.dataset.kcr);
          if (picked < 0) return;
          if (r === picked) {
            linked.set(picked, linked.size + 1);
            if (!missed.has(picked)) {
              streak += 1;
              pts += 100 + 25 * (streak - 1);
            }
            picked = -1;
            wrong = -1;
          } else {
            wrong = r;
            missed.add(picked);
            streak = 0;
          }
          rerender();
        })
      );
    },
    ready: () => linked.size === N,
    need: b.need ?? "Link every pair",
    points: () => [pts, N * 100 + (25 * N * (N - 1)) / 2],
    reset: () => {
      linked = new Map();
      picked = wrong = -1;
      missed = new Set();
      streak = pts = 0;
    },
  };
}

/** 1–3 stars for a score */
export const starsFor = (got: number, max: number): number => (max <= 0 ? 3 : got / max >= 0.9 ? 3 : got / max >= 0.65 ? 2 : 1);

/** The last station: the room's badge (with the room's score and stars) and takeaways */
export function badge(b: { title: string; say: string; icon: string; name: string; sub: string; html: string }): Station {
  let score: () => [number, number] = () => [0, 0];
  return {
    title: b.title,
    say: b.say,
    badgeInfo: { icon: b.icon, name: b.name },
    setScore: (fn) => (score = fn),
    body: () => {
      const [got, max] = score();
      const stars = starsFor(got, max);
      return `<div class="lo-badge kb-earned"><span>${b.icon}</span><div><b>${b.name}</b><small>${b.sub}</small></div>
        <div class="kb-score"><div class="kg-stars">${"★".repeat(stars)}<span>${"★".repeat(3 - stars)}</span></div><b>${got}</b><small>of ${max} points</small></div></div>
        ${b.html}<p class="kb-folder">📁 Your badge is in your <b>Assignment Folder</b>: click it in your backpack to see your whole collection!</p>`;
    },
  };
}

/** A room: its stations, a running score, the badge for the folder, and "Start over" clearing every station */
export function room(def: Omit<LessonDef, "steps" | "reset">, steps: Station[]): LessonDef {
  const score = (): [number, number] =>
    steps.reduce<[number, number]>(
      (acc, s) => {
        const [g, m] = s.points?.() ?? [0, 0];
        return [acc[0] + g, acc[1] + m];
      },
      [0, 0]
    );
  const b = steps.find((s) => s.badgeInfo);
  b?.setScore?.(score);
  return { ...def, steps, badge: b?.badgeInfo, score, reset: () => steps.forEach((s) => s.reset?.()) };
}
