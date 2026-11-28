/**
 * "The ELPAC & Reclassification (AB 2555)": a short (2–3 minute) interactive part of today's ELD PD in Mrs. Trae's
 * room (5th grade USC science). Mrs. Trae is out on campus today, so her class's presentation runs from the
 * whiteboard.
 *
 * Built from assets/ELPAC-and-Reclassification-AB2555-Room-Blueprint.md (CDE AB 2555 FAQs; ETS ELPAC information
 * guide and scale score ranges; SFUSD, SJUSD, Californians Together, PIQE), boiled down to five quick stations:
 * breaking news (the law changed), the domain machine (4 domains → 2 composites → overall, 50/50), old law vs. new
 * law, the case files (reclassify or not yet?), and the takeaways with the timeline. Finishing the last station
 * completes the assignment.
 */
import traePortrait from "./assets/trae_portrait.png";
import { esc, rerender, type LessonDef, type LessonStep } from "./lessonEngine";

const fresh = () => ({
  news: -1,
  domains: new Map<number, number>(),
  criteria: new Map<number, number>(),
  cases: new Map<number, number>(),
});
let state = fresh();

const NEWS_OPTS = [
  "The ELPAC is now the ONLY thing that decides reclassification",
  "Grades now decide reclassification instead of the ELPAC",
  "English learners take the ELPAC twice a year now",
];

const COMPOSITES = ["Oral", "Written"];
const DOMAINS: Array<{ name: string; icon: string; a: number }> = [
  { name: "Listening", icon: "👂", a: 0 },
  { name: "Reading", icon: "📖", a: 1 },
  { name: "Speaking", icon: "🗣️", a: 0 },
  { name: "Writing", icon: "✍️", a: 1 },
];

const KEEP = ["Still counts", "Removed"];
const CRITERIA: Array<{ t: string; a: number; why: string }> = [
  { t: "Summative ELPAC: Overall Level 4", a: 0, why: "The only criterion now" },
  { t: "Teacher evaluation (grades)", a: 1, why: "A D in English no longer blocks it" },
  { t: "Basic skills test cut score (CAASPP / local)", a: 1, why: "No more district-by-district cut points" },
  { t: "Parent consultation", a: 1, why: "No longer a condition, but still inform families" },
];

const VERDICT = ["Reclassify ✓", "Not yet"];
const CASES: Array<{ who: string; t: string; a: number; why: string }> = [
  { who: "8th grader", t: "Overall Level 4 on the Summative ELPAC, but a D in English", a: 0, why: "Level 4 is all it takes now." },
  { who: "7th grader", t: "Overall Level 3, and an A in science", a: 1, why: "Grades don't count either way: the target is Level 4." },
  { who: "6th grader", t: "Overall Level 3 on the Summative ALTERNATE ELPAC", a: 0, why: "Alternate ELPAC Level 3 (Fluent English Proficient) qualifies." },
  { who: "8th grader", t: "Overall Level 4; the family hasn't come to a meeting yet", a: 0, why: "Parent meetings are no longer a condition. Still let them know!" },
];

const STEPS: LessonStep[] = [
  {
    title: "Breaking news",
    learn: `<p>Key terms:</p>
<ul><li><b>ELPAC:</b> California's English language proficiency test. The <b>Initial</b> ELPAC identifies English learners; the <b>Summative</b> ELPAC is taken every spring.</li>
<li><b>Reclassification:</b> when an English learner is officially redesignated <b>RFEP</b> (Reclassified Fluent English Proficient) and leaves EL services.</li>
<li><b>AB 2555:</b> a new California law, signed <b>September 27, 2026</b>, that changes how students are reclassified.</li></ul>
<div class="lo-key">Before the law, a student needed <b>four</b> things to reclassify, set partly by each district. Now the state uses one clear rule, based on the ELPAC alone.</div>`,
    say:
      "Hi everyone! I'm out on campus today, so my class and I left you our presentation. Big news first: on September 27, 2026, California signed AB 2555. What do you think changed?",
    body: () => `
      <div class="el-news"><span class="el-live">● LIVE</span><b>AB 2555 SIGNED INTO LAW</b><small>New rules for reclassifying English learners · effective immediately</small></div>
      <div class="lo-chips el-one">${NEWS_OPTS.map((o, k) => `<button type="button" class="lo-chip ${state.news === k ? (k === 0 ? "good" : "bad") : ""}" data-news="${k}">${esc(o)}</button>`).join("")}</div>
      ${
        state.news === 0
          ? `<div class="lo-reveal"><p><b>Exactly!</b> Reclassifying an English learner as <b>RFEP</b> used to take four criteria. Now it takes one: <b>Overall Level 4 on the Summative ELPAC</b> (or Level 3 on the Alternate ELPAC).</p>
             <p class="el-quote">“One assessment classifies them as English learners, and now one assessment reclassifies them.” (San José USD)</p></div>`
          : state.news > 0
            ? `<p class="el-no">Not quite. Think about how many things used to decide it…</p>`
            : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-news]").forEach((b) =>
        b.addEventListener("click", () => {
          state.news = Number(b.dataset.news);
          rerender();
        })
      );
    },
    ready: () => state.news === 0,
    need: "Pick what changed",
  },
  {
    title: "The domain machine",
    learn: `<p>The ELPAC tests <b>four domains</b>, combined into two composite scores:</p>
<table><tr><th>Composite</th><th>Domains</th></tr>
<tr><td><b>Oral language</b></td><td>Listening + Speaking</td></tr>
<tr><td><b>Written language</b></td><td>Reading + Writing</td></tr></table>
<ul><li>In grades 1–12, Oral and Written each count <b>50%</b> of the Overall score.</li>
<li>The Overall score lands on <b>Level 1–4</b>; Level 4 means “well developed.”</li>
<li>The Summative ELPAC window is <b>February 1 – May 31</b>.</li></ul>`,
    say:
      "If the ELPAC is the whole decision now, we'd better know how it's scored! It tests four domains. Send each one to its composite.",
    body: () => {
      const done = DOMAINS.every((d, i) => state.domains.get(i) === d.a);
      return `
      <div class="el-machine">
        ${DOMAINS.map((d, i) => {
          const pick = state.domains.get(i);
          const right = pick === d.a;
          return `<div class="el-dom ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <span>${d.icon}</span><b>${d.name}</b>
            ${right ? `<small>→ ${COMPOSITES[d.a]} ✓</small>` : `<div class="lo-btns">${COMPOSITES.map((c, k) => `<button type="button" data-dom="${i}" data-v="${k}">${c}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>
      ${
        done
          ? `<div class="el-flow"><span>👂 + 🗣️ = <b>Oral</b></span><span class="el-plus">50% + 50%</span><span>📖 + ✍️ = <b>Written</b></span><span class="el-eq">= <b>Overall</b> level 1–4</span></div>
             <div class="el-targets"><b>Level 4 targets:</b><span>Grade 6 <b>1567</b></span><span>Grade 7 <b>1576</b></span><span>Grade 8 <b>1590</b></span></div>
             <p class="lo-tip">The <b>Written</b> Level 4 bar is noticeably higher than Oral. Many middle school LTELs talk well but stall in reading and writing, so <b>reading and writing growth is often the key to Level 4.</b></p>`
          : ""
      }`;
    },
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-dom]").forEach((b) =>
        b.addEventListener("click", () => {
          state.domains.set(Number(b.dataset.dom), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => DOMAINS.every((d, i) => state.domains.get(i) === d.a),
    need: "Send all four domains",
  },
  {
    title: "Old law vs. new law",
    learn: `<table><tr><th>Before AB 2555 (4 criteria)</th><th>After AB 2555</th></tr>
<tr><td>1. ELPAC Overall Level 4</td><td><b>Still required: the only criterion</b></td></tr>
<tr><td>2. Teacher evaluation (grades)</td><td>Removed</td></tr>
<tr><td>3. Basic skills test cut score (CAASPP or local)</td><td>Removed</td></tr>
<tr><td>4. Parent consultation</td><td>Removed as a condition; families are still informed</td></tr></table>
<div class="lo-key">Why? Many students who tested fluent stayed labeled EL because of a local cut score, a grade or a missed meeting, and the rules varied from district to district.</div>`,
    say:
      "Before AB 2555, a student needed four things to reclassify. Which ones still count, and which were removed?",
    body: () => `
      <div class="lo-sort">
        ${CRITERIA.map((c, i) => {
          const pick = state.criteria.get(i);
          const right = pick === c.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p>${esc(c.t)}</p>
            ${right ? `<small>${KEEP[c.a]} ✓ ${esc(c.why)}</small>` : `<div class="lo-btns">${KEEP.map((o, k) => `<button type="button" data-crit="${i}" data-v="${k}">${o}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>
      ${
        CRITERIA.every((c, i) => state.criteria.get(i) === c.a)
          ? `<div class="lo-reveal"><p><b>Why?</b> Many students who tested fluent stayed labeled EL because they missed a local cut score, a grade, or a meeting, and the rules changed from district to district. Staying EL often cost them electives and advanced classes.</p></div>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-crit]").forEach((b) =>
        b.addEventListener("click", () => {
          state.criteria.set(Number(b.dataset.crit), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => CRITERIA.every((c, i) => state.criteria.get(i) === c.a),
    need: "Sort all four",
  },
  {
    title: "The case files",
    learn: `<p>The new rule, all on its own:</p>
<ul><li><b>Summative ELPAC Overall Level 4</b> → reclassify.</li>
<li><b>Summative Alternate ELPAC Overall Level 3</b> (for students with the most significant cognitive disabilities) → reclassify.</li>
<li>Grades, CAASPP scores and parent meetings <b>no longer decide</b> it, in either direction.</li></ul>
<div class="lo-key">Once reclassified, a student <b>stays RFEP</b> (they can't be moved back to EL), and schools <b>monitor them for 4 years</b>. Students with 2025–26 Level 4 scores must be reclassified by <b>January 31, 2027</b>.</div>`,
    say: "Now you decide, using the new rule. Reclassify, or not yet?",
    body: () => `
      <div class="lo-sort">
        ${CASES.map((c, i) => {
          const pick = state.cases.get(i);
          const right = pick === c.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p><span class="el-who">📁 ${c.who}</span> ${esc(c.t)}</p>
            ${
              right
                ? `<small>${VERDICT[c.a]}${c.a === 0 ? "" : " ✓"} ${esc(c.why)}</small>`
                : `<div class="lo-btns">${VERDICT.map((o, k) => `<button type="button" data-case="${i}" data-v="${k}">${o}</button>`).join("")}</div>
                   ${pick !== undefined ? `<small class="lo-try">Look only at the ELPAC level.</small>` : ""}`
            }
          </div>`;
        }).join("")}
      </div>
      ${
        CASES.every((c, i) => state.cases.get(i) === c.a)
          ? `<p class="lo-tip"><b>Once RFEP, always RFEP:</b> a reclassified student can't be moved back to EL status, but schools <b>monitor them for 4 years</b> and keep the supports coming.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-case]").forEach((b) =>
        b.addEventListener("click", () => {
          state.cases.set(Number(b.dataset.case), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => CASES.every((c, i) => state.cases.get(i) === c.a),
    need: "Decide all four cases",
  },
  {
    title: "You're a Reclassification Navigator!",
    say:
      "Thank you for visiting my room! One last thing: this year our ELPAC testing starts in February and runs until the end of March. Testing every domain takes a long time, so students will test first thing in the morning, and we'll provide snacks for them!",
    body: () => `
      <div class="lo-badge"><span>🧭</span><div><b>Reclassification Navigator</b><small>The ELPAC &amp; Reclassification (AB 2555) · ELD PD in Mrs. Trae's room</small></div></div>
      <div class="el-time">
        <div><b>Sept 27, 2026</b><small>AB 2555 signed (guidance still being updated)</small></div>
        <div><b>By Jan 31, 2027</b><small>Reclassify students with Level 4 on their 2025–26 ELPAC</small></div>
        <div><b>Feb 1 – May 31</b><small>Summative ELPAC, every spring</small></div>
        <div><b>Spring 2028 results</b><small>The state starts reclassifying automatically</small></div>
      </div>
      <ul class="lo-takeaways">
        <li><b>Teachers:</b> build the skills the ELPAC measures every day, especially reading and writing.</li>
        <li><b>Keep supporting RFEP students:</b> scaffolds for everyone, and flag concerns for the 4-year monitoring.</li>
        <li><b>Counselors:</b> move newly RFEP students into electives and advanced classes, and show LTELs their Level 4 target.</li>
        <li><b>Familiarity, not drilling:</b> try the official practice tests.</li>
      </ul>`,
  },
];

export const ELPAC_LESSON: LessonDef = {
  roomId: "5th-usc-science",
  title: "The ELPAC & Reclassification (AB 2555)",
  kicker: "ELD PD · Mrs. Trae's class presentation",
  teacher: "Mrs. Trae",
  portrait: traePortrait,
  steps: STEPS,
  reset: () => {
    state = fresh();
  },
};
