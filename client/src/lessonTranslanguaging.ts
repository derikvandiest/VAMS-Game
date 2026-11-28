/**
 * "Translanguaging & Biliteracy": a short (2–3 minute) interactive part of today's ELD PD in Ms. Rae's classroom
 * (8th grade CSUN English). Ms. Rae is out today (she isn't in the game yet), so a substitute introduces it and it runs
 * on the Chromebooks on every desk (device: "chromebook").
 *
 * Built from assets/Translanguaging-and-Biliteracy-Room-Blueprint.md (García / CUNY-NYSIEB; Steele et al., RAND 2017;
 * Umansky & Reardon 2014; Cummins; Saunders, Goldenberg & Marcelletti; CDE biliteracy guidance), as the blueprint's
 * "Language Bridge", boiled down to five quick stations: flip the "English Only" sign, weigh the research honestly,
 * the balance beam (home language or English output?), the biliteracy pathway, and the takeaways. Finishing the last
 * station completes the assignment.
 */
import { esc, rerender, type LessonDef, type LessonStep } from "./lessonEngine";
import { SUB_PORTRAIT } from "./substitute";

const fresh = () => ({
  sign: -1,
  evidence: new Map<number, number>(),
  beam: new Map<number, number>(),
  path: [] as number[],
  wrongStep: -1,
});
let state = fresh();

const SIGNS = [
  "“English only, please. Leave your other languages at the door.”",
  "“Bring all of your languages. They help you learn.”",
  "“Use your home language only when you're in trouble.”",
];

const LEVEL = ["Strong evidence", "Still developing"];
const EVIDENCE: Array<{ t: string; a: number; why: string }> = [
  { t: "Dual-language immersion in Portland: students were about 9 months ahead in English reading by middle school", a: 0, why: "A randomized (lottery) study by RAND" },
  { t: "Latino ELs in bilingual programs ended with higher English proficiency and reclassification", a: 0, why: "Umansky & Reardon, 2014" },
  { t: "Classroom translanguaging strategies raise overall English proficiency", a: 1, why: "Promising, but studies are mostly small and qualitative" },
  { t: "Translanguaging helps students participate and feel their identities are valued", a: 1, why: "Many classroom studies, few rigorous trials" },
];

const BEAM = ["Home language helps", "Push for English"];
const MOMENTS: Array<{ t: string; a: number }> = [
  { t: "Brainstorming ideas before writing an essay", a: 0 },
  { t: "Speaking practice in designated ELD", a: 1 },
  { t: "A student is stuck understanding a hard concept", a: 0 },
  { t: "The final presentation to the class", a: 1 },
];

const PATH = [
  { t: "Spanish for Native Speakers in middle school", s: "Not beginning Spanish 1!" },
  { t: "Middle School Biliteracy Recognition (end of 8th)", s: "ELs can qualify by reaching ELPAC proficiency or growing one level" },
  { t: "High school Spanish courses (toward AP)", s: "Keep building literacy in both languages" },
  { t: "State Seal of Biliteracy on the diploma", s: "California was the first state to offer it (2011)" },
];
const SHUFFLED = [2, 0, 3, 1]; // the order the cards are shown in

const STEPS: LessonStep[] = [
  {
    title: "Flip the sign",
    say:
      "Hi everyone, I'm the substitute today! Ms. Rae is out, but she left today's ELD PD on the Chromebooks: Translanguaging & Biliteracy. Let's start with an old sign some classrooms used to have. What should it say instead?",
    body: () => `
      <div class="tl-sign">🚫 ENGLISH ONLY</div>
      <div class="lo-chips mp-one">${SIGNS.map((o, k) => `<button type="button" class="lo-chip ${state.sign === k ? (k === 1 ? "good" : "bad") : ""}" data-sign="${k}">${esc(o)}</button>`).join("")}</div>
      ${state.sign >= 0 && state.sign !== 1 ? `<p class="el-no">That still treats students' languages as a problem.</p>` : ""}
      ${
        state.sign === 1
          ? `<div class="lo-reveal"><p><b>Translanguaging</b> means bilingual people use their <b>whole language repertoire</b> to think and learn, and teachers use it <b>on purpose</b> as a resource. Skills learned in one language <b>transfer</b> to the other, so students never start from zero.</p></div>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-sign]").forEach((b) =>
        b.addEventListener("click", () => {
          state.sign = Number(b.dataset.sign);
          rerender();
        })
      );
    },
    ready: () => state.sign === 1,
    need: "Pick the new sign",
  },
  {
    title: "Weigh the research",
    say: "Let's be honest about the evidence. Is each claim backed by strong evidence, or is the research still developing?",
    body: () => `
      <div class="lo-sort">
        ${EVIDENCE.map((e, i) => {
          const pick = state.evidence.get(i);
          const right = pick === e.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p>${esc(e.t)}</p>
            ${right ? `<small>${LEVEL[e.a]} ✓ ${esc(e.why)}</small>` : `<div class="lo-btns">${LEVEL.map((o, k) => `<button type="button" data-ev="${i}" data-v="${k}">${o}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>
      ${
        EVIDENCE.every((e, i) => state.evidence.get(i) === e.a)
          ? `<p class="lo-tip"><b>The takeaway:</b> developing the home language <b>does not slow down English</b> in the long run; it supports it. Classroom strategies are promising, so use them <b>with a clear purpose</b>, alongside strong ELD.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-ev]").forEach((b) =>
        b.addEventListener("click", () => {
          state.evidence.set(Number(b.dataset.ev), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => EVIDENCE.every((e, i) => state.evidence.get(i) === e.a),
    need: "Weigh all four",
  },
  {
    title: "The balance beam",
    say: "Translanguaging doesn't mean less English. For each moment, does the home language help, or is it time to push for English output?",
    body: () => `
      <div class="lo-sort">
        ${MOMENTS.map((m, i) => {
          const pick = state.beam.get(i);
          const right = pick === m.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p>${esc(m.t)}</p>
            ${right ? `<small>${BEAM[m.a]} ✓</small>` : `<div class="lo-btns">${BEAM.map((o, k) => `<button type="button" data-beam="${i}" data-v="${k}">${o}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>
      ${
        MOMENTS.every((m, i) => state.beam.get(i) === m.a)
          ? `<div class="lo-reveal"><p><b>Plan the purpose of each home-language use, and move toward English output.</b> Avoid the pitfalls: don't make bilingual students the class translators, don't have students interpret for their parents, and ask about students' languages, including Indigenous languages like Mixteco or K'iche'.</p></div>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-beam]").forEach((b) =>
        b.addEventListener("click", () => {
          state.beam.set(Number(b.dataset.beam), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => MOMENTS.every((m, i) => state.beam.get(i) === m.a),
    need: "Balance all four moments",
  },
  {
    title: "The biliteracy pathway",
    say:
      "Biliteracy means reading and writing in two languages, and it's a goal, not a problem! Map the path for a 6th grader who speaks Spanish at home. Tap the steps in order.",
    body: () => {
      const done = state.path.length === PATH.length;
      return `
      <div class="tl-path">
        ${SHUFFLED.map((i) => {
          const pos = state.path.indexOf(i);
          return `<button type="button" class="mp-strat ${pos >= 0 ? "on" : state.wrongStep === i ? "bad" : ""}" data-path="${i}" ${pos >= 0 ? "disabled" : ""}>
            ${pos >= 0 ? `<span class="mp-num">${pos + 1}</span>` : ""}<b>${esc(PATH[i].t)}</b>${pos >= 0 ? `<small>${esc(PATH[i].s)}</small>` : ""}
          </button>`;
        }).join("")}
      </div>
      ${state.wrongStep >= 0 && !done ? `<p class="el-no">Not yet. What comes first in middle school?</p>` : ""}
      ${done ? `<p class="lo-tip">An English learner can be recognized as <b>on the path to biliteracy</b>. For many middle schoolers, that's a powerful motivator.</p>` : ""}`;
    },
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-path]").forEach((b) =>
        b.addEventListener("click", () => {
          const i = Number(b.dataset.path);
          if (i === state.path.length) {
            state.path.push(i);
            state.wrongStep = -1;
          } else state.wrongStep = i;
          rerender();
        })
      );
    },
    ready: () => state.path.length === PATH.length,
    need: "Put all four steps in order",
  },
  {
    title: "You're a Bridge Builder!",
    say:
      "Great work! I'll let Ms. Rae know you stopped by. Remember: any teacher can do this, even if you only speak English.",
    body: () => `
      <div class="lo-badge"><span>🌉</span><div><b>Bridge Builder</b><small>Translanguaging &amp; Biliteracy · ELD PD in Ms. Rae's room</small></div></div>
      <div class="rd-bda">
        <div><b>📘 Before</b><span>Brainstorm in any language</span><span>Preview the topic in the home language</span><span>A short text in the home language first</span></div>
        <div><b>📖 During</b><span>Home-language partners, then share in English</span><span>Multilingual word walls with cognates</span><span>Bilingual glossaries</span></div>
        <div><b>✍️ After</b><span>Plan in any language, write in English</span><span>Bilingual posters and identity texts</span><span>Family interviews</span></div>
      </div>
      <p class="lo-tip"><b>Stance, design, shifts:</b> believe students' languages belong, plan for them on purpose, and make quick moves in the moment (“Say it in Spanish first, then let's find the English together”).</p>`,
  },
];

export const TRANSLANGUAGING_LESSON: LessonDef = {
  roomId: "8th-csun-english",
  title: "Translanguaging & Biliteracy",
  kicker: "ELD PD · Ms. Rae's class (substitute today)",
  teacher: "Substitute Teacher",
  portrait: SUB_PORTRAIT,
  device: "chromebook",
  steps: STEPS,
  reset: () => {
    state = fresh();
  },
};
