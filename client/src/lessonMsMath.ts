/**
 * "Supporting ELs in Middle School Math": a short (2–3 minute) interactive part of today's ELD PD, facilitated by
 * Ms. Aparicio in her classroom (6th grade CSUN math).
 *
 * Built from assets/Supporting-ELs-in-Middle-School-Math-Room-Blueprint.md (CA Math Framework; EdTrust-West; the CA
 * Math Placement Act; UChicago Education Lab tutoring study; Illustrative Math 6–8's "Access for English Learners";
 * NCTM on cross-cultural notation), focused on what's specific to grades 6–8 (the general principles are in the 5 LMU
 * room, the language of algebra and the 10% data in Mr. Kurisu's). Five quick stations: "EL is not a math level"
 * (three student profiles), everyday vs. math meanings, the placement office, the world math museum, and the
 * takeaways with Illustrative Math's built-in supports. Finishing the last station completes the assignment.
 */
import aparicioPortrait from "./assets/aparicio_portrait.png";
import { esc, rerender, type LessonDef, type LessonStep } from "./lessonEngine";

const fresh = () => ({
  profiles: new Map<number, number>(),
  words: new Map<number, number>(),
  place: -1,
  museum: new Map<number, number>(),
});
let state = fresh();

const SUPPORTS = ["Accelerate; assess math in L1", "Concrete-first gap filling + grade-level tasks", "Explain, justify and write every day"];
const PROFILES: Array<{ icon: string; who: string; t: string; a: number }> = [
  { icon: "✈️", who: "Newcomer, strong schooling", t: "Arrived from Mexico City; knows fraction division, but with different notation", a: 0 },
  { icon: "🧭", who: "Newcomer, interrupted schooling", t: "Strong with money and measurement from work, gaps in operations", a: 1 },
  { icon: "🗣️", who: "Long-term English learner", t: "Fluent socially, OK with procedures, stuck on word problems", a: 2 },
];

const WORDS: Array<{ w: string; every: string; math: string }> = [
  { w: "mean", every: "unkind", math: "the average of a data set" },
  { w: "volume", every: "how loud it is", math: "the space inside a 3-D figure" },
  { w: "base", every: "a base in baseball", math: "the side a figure's height is measured from" },
  { w: "rate", every: "how fast you go", math: "a ratio comparing two quantities, like $3 per pound" },
];
// which button is the math meaning, per word (so it isn't always on the same side)
const MATH_SIDE = [1, 0, 1, 0];

const PLACES = [
  "Grade-level math (or accelerated) with language supports and a bilingual glossary",
  "A lower math class until her English catches up",
  "Pull her out of math for extra ELD",
];

const MUSEUM: Array<{ show: string; q: string; opts: [string, string]; a: number; move: string }> = [
  { show: "3,5", q: "In much of Latin America, this means…", opts: ["three and a half", "thirty-five"], a: 0, move: "Show both the decimal comma and the decimal point." },
  { show: "1.000.000", q: "This number is…", opts: ["one", "one million"], a: 1, move: "Post a number conventions anchor chart." },
  { show: "un billón", q: "In English, this is…", opts: ["a billion", "a trillion"], a: 1, move: "Talk about it when reading data or the news." },
  { show: "a different long division layout", q: "Treat it as…", opts: ["another valid algorithm", "doing it backwards"], a: 0, move: "“In other countries, you might see it done this way…”" },
];

const STEPS: LessonStep[] = [
  {
    title: "“EL” is not a math level",
    learn: `<p>English learners in middle school math often fit one of three profiles:</p>
<table><tr><th>Profile</th><th>Typical picture</th><th>Needs most</th></tr>
<tr><td>Newcomer, strong schooling</td><td>Often strong or ahead in math; different notation</td><td>Math assessed in L1, grade-level or accelerated math</td></tr>
<tr><td>Interrupted schooling (SIFE)</td><td>Real-world math (money, measuring), gaps in operations</td><td>Concrete-first gap filling, plus grade-level tasks</td></tr>
<tr><td>Long-term EL</td><td>Fluent socially, OK with procedures, stuck on word problems</td><td>Academic math language: explain, justify, write</td></tr></table>`,
    say:
      "Welcome! I teach 6th grade math, and today I'm facilitating part of our ELD PD: Supporting ELs in Middle School Math. Three of my students are all English learners, but they need very different things in math. Match each one.",
    body: () => `
      <div class="ms-prof">
        ${PROFILES.map((p, i) => {
          const pick = state.profiles.get(i);
          const right = pick === p.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p><span class="ms-ic">${p.icon}</span> ${esc(p.who)}</p>
            <span class="ms-t">${esc(p.t)}</span>
            ${right ? `<small>✓ ${esc(SUPPORTS[p.a])}</small>` : `<div class="ms-col">${SUPPORTS.map((s, k) => `<button type="button" data-prof="${i}" data-v="${k}">${esc(s)}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>
      ${
        PROFILES.every((p, i) => state.profiles.get(i) === p.a)
          ? `<p class="lo-tip"><b>Assess math and English separately.</b> A newcomer from Mexico City may be <b>ahead</b> in math, while a long-term English learner can be fluent in English but stuck on academic math language.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-prof]").forEach((b) =>
        b.addEventListener("click", () => {
          state.profiles.set(Number(b.dataset.prof), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => PROFILES.every((p, i) => state.profiles.get(i) === p.a),
    need: "Match all three students",
  },
  {
    title: "Everyday meaning or math meaning?",
    learn: `<p>In grades 6–8, everyday words take on new math meanings, and MLLs may only know the everyday one:</p>
<table><tr><th>Word</th><th>Everyday</th><th>Math</th></tr>
<tr><td>range</td><td>mountains, or a stove</td><td>the spread of a data set</td></tr>
<tr><td>plane</td><td>an airplane</td><td>a flat surface that goes on forever</td></tr>
<tr><td>degree</td><td>temperature, or a diploma</td><td>a unit for measuring angles</td></tr>
<tr><td>scale</td><td>for weighing things</td><td>the ratio on a map or drawing</td></tr></table>
<div class="lo-key">Add these to the word wall with a picture of each meaning, <b>after</b> students experience the math.</div>`,
    say:
      "In grades 6–8 the math gets more abstract, and so does the language. These everyday words mean something else in math class! Tap the MATH meaning of each.",
    body: () => `
      <div class="lo-sort">
        ${WORDS.map((w, i) => {
          const pick = state.words.get(i);
          const side = MATH_SIDE[i];
          const opts = side === 0 ? [w.math, w.every] : [w.every, w.math];
          const right = pick === side;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p class="ms-word">${w.w}</p>
            ${right ? `<small>✓ Math: ${esc(w.math)} (everyday: ${esc(w.every)})</small>` : `<div class="lo-btns">${opts.map((o, k) => `<button type="button" data-word="${i}" data-v="${k}">${esc(o)}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>
      ${
        WORDS.every((_, i) => state.words.get(i) === MATH_SIDE[i])
          ? `<p class="lo-tip">Fun one for Spanish speakers: in math, a <b>translation</b> slides a figure (<i>traslación</i>), but translating a language is <i>traducción</i>. Add these words to the word wall with a picture, <b>after</b> students experience the math.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-word]").forEach((b) =>
        b.addEventListener("click", () => {
          state.words.set(Number(b.dataset.word), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => WORDS.every((_, i) => state.words.get(i) === MATH_SIDE[i]),
    need: "Find all four math meanings",
  },
  {
    title: "The placement office",
    learn: `<ul><li><b>Place by math evidence, not English.</b> Use multiple measures (California Math Placement Act, 2015).</li>
<li>For newcomers: check transcripts and schooling history, give a <b>math screener in the home language</b> or with visuals, and ask them to show methods they learned.</li>
<li><b>Re-check placement after 4–6 weeks</b>: newcomers' math is often underestimated at first.</li>
<li><b>Protect the path to 8th grade Algebra</b> for ELs who are ready.</li></ul>
<div class="lo-key">Intervention <b>adds to</b> grade-level math, never replaces it. In New Mexico, in-school, high-dosage tutoring helped middle schoolers learn about <b>38% more math</b> in a year.</div>`,
    say:
      "A new student, Valeria, just arrived from Mexico. Her transcript shows she finished fractions and ratios, and she scored 85% on a math screener in Spanish. Her ELPAC is Level 1. Where should she go for math?",
    body: () => `
      <div class="lo-chips mp-one">${PLACES.map((o, k) => `<button type="button" class="lo-chip ${state.place === k ? (k === 0 ? "good" : "bad") : ""}" data-place="${k}">${esc(o)}</button>`).join("")}</div>
      ${state.place > 0 ? `<p class="el-no">That places her by her English, not her math.</p>` : ""}
      ${
        state.place === 0
          ? `<div class="lo-reveal"><p><b>Place by math evidence, not English.</b> Use multiple measures (CA Math Placement Act), re-check after 4–6 weeks, and protect access to 8th grade Algebra. Intervention <b>adds to</b> grade-level math, never replaces it: in New Mexico, in-school, high-dosage tutoring helped middle schoolers learn about <b>38% more math</b> in a year.</p></div>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-place]").forEach((b) =>
        b.addEventListener("click", () => {
          state.place = Number(b.dataset.place);
          rerender();
        })
      );
    },
    ready: () => state.place === 0,
    need: "Place Valeria",
  },
  {
    title: "The world math museum",
    learn: `<p>Math notation isn't universal. Newcomers may have learned different conventions:</p>
<ul><li><b>Decimals and thousands:</b> much of Latin America and Europe swaps them: a <b>comma</b> marks decimals and <b>periods</b> group thousands.</li>
<li><b>Large numbers:</b> in Spanish, <i>un billón</i> is a million millions (10<sup>12</sup>), not a thousand millions.</li>
<li><b>Symbols:</b> a raised dot (·) for multiplication, a colon (:) for division.</li>
<li><b>Algorithms:</b> long division and other operations may be laid out differently.</li>
<li><b>Units:</b> many newcomers know the metric system better than U.S. units.</li></ul>
<div class="lo-key">Treat other methods as valid: “In other countries, you might see it done this way…”</div>`,
    say: "Math isn't as universal as we think! Newcomers may write numbers differently. What does each exhibit mean?",
    body: () => `
      <div class="lo-sort">
        ${MUSEUM.map((m, i) => {
          const pick = state.museum.get(i);
          const right = pick === m.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p><span class="ms-exhibit">${esc(m.show)}</span> ${esc(m.q)}</p>
            ${right ? `<small>✓ ${esc(m.opts[m.a])}. ${esc(m.move)}</small>` : `<div class="lo-btns">${m.opts.map((o, k) => `<button type="button" data-mus="${i}" data-v="${k}">${esc(o)}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>
      ${
        MUSEUM.every((m, i) => state.museum.get(i) === m.a)
          ? `<p class="lo-tip">Newcomers often know the <b>metric system</b> better than inches and pounds. Build on it, and teach U.S. units explicitly.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-mus]").forEach((b) =>
        b.addEventListener("click", () => {
          state.museum.set(Number(b.dataset.mus), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => MUSEUM.every((m, i) => state.museum.get(i) === m.a),
    need: "Visit all four exhibits",
  },
  {
    title: "You're a Middle School Math Navigator!",
    say:
      "Thanks for visiting! Our curriculum, Illustrative Math, already has supports for English learners built into every lesson. Here's how to use them well.",
    body: () => `
      <div class="lo-badge"><span>🧮</span><div><b>Middle School Math Navigator</b><small>Supporting ELs in Middle School Math · ELD PD with Ms. Aparicio</small></div></div>
      <div class="ms-im">
        <div>📝 Read the <b>“Access for English Learners”</b> note while planning each lesson</div>
        <div>🎯 Pick <b>1–2 Math Language Routines</b> per lesson, not all of them</div>
        <div>🪜 <b>Fade the supports</b> as students grow</div>
        <div>👀 Launch with <b>Notice and Wonder</b>: a low floor for everyone</div>
      </div>
      <ul class="lo-takeaways">
        <li><b>“EL” is not a math level:</b> assess math and English separately.</li>
        <li><b>Teach the language of each math unit:</b> words like <i>mean, volume, base, rate</i>, plus traps like “5 less than x” = x − 5.</li>
        <li><b>Place by math evidence</b> and protect the path to Algebra.</li>
        <li><b>Welcome other ways of doing math,</b> and make homework practice that families can support.</li>
      </ul>`,
  },
];

export const MS_MATH_LESSON: LessonDef = {
  roomId: "6th-csun-math",
  title: "Supporting ELs in Middle School Math",
  kicker: "ELD PD · facilitated by Ms. Aparicio",
  teacher: "Ms. Aparicio",
  portrait: aparicioPortrait,
  steps: STEPS,
  reset: () => {
    state = fresh();
  },
};
