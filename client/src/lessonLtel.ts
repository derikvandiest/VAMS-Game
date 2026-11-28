/**
 * "Long-Term English Learners": a short (2–3 minute) interactive part of today's ELD PD, facilitated by Mr. Norori in
 * his classroom (6th grade UCLA humanities).
 *
 * Built from assets/Long-Term-English-Learners-Room-Blueprint.md (Olsen, Reparable Harm; LPI 2024; CDE LTEL data;
 * Californians Together; WIDA on the label), as the blueprint's "Unlock the Door" escape room around one student,
 * Daniel, boiled down to five quick stations: Daniel's locker (who LTELs are), the label and the data, how Daniel
 * became an LTEL (the harm points on his timeline), building his program (and dodging the traps), and the door opens
 * (the takeaways). Finishing the last station completes the assignment.
 */
import noroPortrait from "./assets/norori_portrait.png";
import { esc, rerender, type LessonDef, type LessonStep } from "./lessonEngine";

const fresh = () => ({
  barrier: -1,
  say: -1,
  harms: new Set<number>(),
  miss: -1,
  build: new Map<number, number>(),
});
let state = fresh();

const BARRIERS = ["Speaking English", "Reading and writing (his Written score)", "He doesn't care about school"];

const SAYS = [
  { t: "“You're an LTEL, so you'll stay in intervention again this year.”", ok: false },
  { t: "“You've been building English for years. You're close. Let's get you reclassified.”", ok: true },
  { t: "“Your English is fine, you just need to try harder.”", ok: false },
];

const TIMELINE: Array<{ g: string; t: string; harm: boolean }> = [
  { g: "K", t: "Starts school speaking Spanish; identified as an EL", harm: false },
  { g: "2nd", t: "No designated ELD time: “sink or swim”", harm: true },
  { g: "3rd", t: "New school, a different ELD program again", harm: true },
  { g: "4th", t: "Pulled from science for a reading intervention class", harm: true },
  { g: "5th", t: "Joins a soccer team and makes lots of friends", harm: false },
  { g: "6th", t: "Placed in ELD with brand-new newcomers", harm: true },
  { g: "7th", t: "Family told he's “fine in English” because he speaks it well", harm: true },
];

const BUILD = ["Build it", "Trap!"];
const PROGRAM: Array<{ t: string; a: number; why: string }> = [
  { t: "A small LTEL Academic Language Development class, in addition to ELA", a: 0, why: "Oral language, reading, writing, academic vocabulary" },
  { t: "Put LTELs in ELD with newcomers", a: 1, why: "Their needs are very different" },
  { t: "Replace his elective with another intervention class", a: 1, why: "Protect electives and access" },
  { t: "Cluster LTELs in grade-level and advanced classes", a: 0, why: "Rigor with integrated ELD support" },
  { t: "Spanish for Native Speakers, toward the Seal of Biliteracy", a: 0, why: "The home language is an asset" },
  { t: "A data conference: his ELPAC domains and the Level 4 target", a: 0, why: "Students need to know where they stand" },
];

const harmCount = TIMELINE.filter((e) => e.harm).length;

const STEPS: LessonStep[] = [
  {
    title: "Daniel's locker",
    learn: `<p>California's definitions:</p>
<table><tr><th>Term</th><th>Who</th></tr>
<tr><td><b>Long-term English learner (LTEL)</b></td><td>An EL in grades 6–12, in U.S. schools <b>6+ years</b>, who hasn't progressed to proficiency</td></tr>
<tr><td><b>At risk of becoming an LTEL</b></td><td>An EL in grades 3–12, in U.S. schools 4–5 years, scoring intermediate or below</td></tr></table>
<p>A typical LTEL sounds fluent socially and is often <b>orally bilingual</b>, but academic <b>reading and writing</b> lag behind. On the ELPAC, the <b>Written</b> score (Reading + Writing) is the most common barrier.</p>`,
    say:
      "Welcome to my room! Today I'm facilitating our ELD PD on long-term English learners. Let's unlock the door to reclassification for a student named Daniel. Here's his locker.",
    body: () => `
      <div class="lt-locker">
        <div class="lt-card"><b>🧑‍🎓 Daniel, 7th grade</b><span>Born in California · Spanish at home · an English learner since kindergarten</span></div>
        <div class="lt-card"><b>📊 ELPAC</b><span>Oral <b class="lt-good">Level 4</b> · Written <b class="lt-low">Level 2</b> → Overall <b>Level 3</b></span></div>
        <div class="lt-card"><b>🗓️ Schedule</b><span>Reading intervention instead of an elective, since 4th grade</span></div>
        <div class="lt-card"><b>⚽ Notes</b><span>Funny, social, plays soccer · C's and D's · rarely turns in writing · “I want to be an engineer.”</span></div>
      </div>
      <div class="al-q"><b>What's really standing between Daniel and reclassifying?</b>
        ${
          state.barrier === 1
            ? `<small class="ok">✓ Reading and writing. He speaks English well, but academic reading and writing are the gap.</small>`
            : `<div class="lo-btns">${BARRIERS.map((o, k) => `<button type="button" class="${state.barrier === k ? "wrong" : ""}" data-bar="${k}">${o}</button>`).join("")}</div>
               ${state.barrier >= 0 ? `<small class="no">Look at his ELPAC scores again.</small>` : ""}`
        }
      </div>
      ${
        state.barrier === 1
          ? `<p class="lo-tip"><b>Daniel is an LTEL:</b> an English learner in grades 6–12, in U.S. schools 6+ years, who hasn't reached proficiency. Students in their 4th–5th year are <b>at risk</b> of becoming LTELs.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-bar]").forEach((b) =>
        b.addEventListener("click", () => {
          state.barrier = Number(b.dataset.bar);
          rerender();
        })
      );
    },
    ready: () => state.barrier === 1,
    need: "Find Daniel's barrier",
  },
  {
    title: "The label and the data",
    learn: `<p>“LTEL” is useful for <b>data, funding and accountability</b>, but researchers warn the label can:</p>
<ul><li>blame students instead of the system that underserved them</li>
<li>overlook how well they actually use English and their home language</li></ul>
<div class="lo-key">Use “LTEL” for policy and data. With students, talk about them as capable, experienced bilinguals, never “you're an LTEL.”</div>
<p>The stakes are real: the longer students stay English learners, the lower their outcomes tend to be. Middle school is the critical window.</p>`,
    say:
      "“LTEL” is a useful word for data and funding, but never use it as a student's identity. What would you say to Daniel?",
    body: () => `
      <div class="lo-chips mp-one">${SAYS.map((o, k) => `<button type="button" class="lo-chip ${state.say === k ? (o.ok ? "good" : "bad") : ""}" data-say="${k}">${esc(o.t)}</button>`).join("")}</div>
      ${state.say >= 0 && !SAYS[state.say].ok ? `<p class="el-no">That puts the problem on Daniel. Try again.</p>` : ""}
      ${
        state.say === 1
          ? `<div class="lt-stats">
              <div><b>69%</b><span>of LTELs earn a diploma, vs. 86% of other former ELs</span></div>
              <div><b>28%</b><span>of LTELs are in special education, vs. 11%</span></div>
              <div><b>≈3%</b><span>of LTELs meet the math standard on CAASPP</span></div>
            </div>
            <p class="lo-tip">The longer students stay English learners, the lower their outcomes tend to be. Middle school is the <b>critical window</b>.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-say]").forEach((b) =>
        b.addEventListener("click", () => {
          state.say = Number(b.dataset.say);
          rerender();
        })
      );
    },
    ready: () => state.say === 1,
    need: "Choose what to say",
  },
  {
    title: "How did Daniel become an LTEL?",
    learn: `<p>Laurie Olsen's research (<i>Reparable Harm</i>): students <b>become</b> LTELs through their schooling. Common causes:</p>
<ul><li>No designated ELD, or ELD that's skipped or weak</li>
<li>Switching programs from year to year or school to school</li>
<li>Being pulled from science, social studies or electives for intervention</li>
<li>Isolation from English-proficient peers, or being grouped with newcomers</li>
<li>Families not told what EL status and reclassification mean</li></ul>
<div class="lo-key">It's the system, not the student, and the harm is reparable.</div>`,
    say:
      "Students don't arrive as LTELs. They BECOME LTELs through their schooling. Laurie Olsen calls it “reparable harm.” Tap every point on Daniel's timeline where school let him down.",
    body: () => `
      <div class="lt-time">
        ${TIMELINE.map((e, i) => {
          const found = state.harms.has(i);
          const miss = state.miss === i;
          return `<button type="button" class="lt-ev ${found ? "harm" : miss ? "ok" : ""}" data-ev="${i}" ${found ? "disabled" : ""}>
            <span class="lt-g">${e.g}</span><span>${esc(e.t)}</span>${found ? `<b>⚠️</b>` : miss ? `<b>👍</b>` : ""}
          </button>`;
        }).join("")}
      </div>
      <p class="lt-count">${state.harms.size} of ${harmCount} harm points found${state.miss >= 0 && state.harms.size < harmCount ? " · that one wasn't the school's fault" : ""}</p>
      ${
        state.harms.size === harmCount
          ? `<p class="lo-tip">No ELD, switching programs, losing classes to intervention, isolation with newcomers, families left uninformed: <b>it's the system, not the student</b>, and it can be repaired.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-ev]").forEach((b) =>
        b.addEventListener("click", () => {
          const i = Number(b.dataset.ev);
          if (TIMELINE[i].harm) {
            state.harms.add(i);
            state.miss = -1;
          } else state.miss = i;
          rerender();
        })
      );
    },
    ready: () => state.harms.size === harmCount,
    need: `Find all ${harmCount} harm points`,
  },
  {
    title: "Build Daniel's program",
    learn: `<p>A strong middle school LTEL program includes:</p>
<ul><li><b>A small Academic Language Development class</b> (8–10 students), in addition to ELA, never with newcomers</li>
<li><b>Grade-level and advanced classes</b>, with LTELs clustered for integrated ELD support</li>
<li><b>Home-language courses</b> like Spanish for Native Speakers, toward the Seal of Biliteracy</li>
<li><b>Protected electives</b>: no trading them away for more intervention</li>
<li><b>Data conferences:</b> students see their ELPAC domains and their Level 4 target</li>
<li><b>Mentors and family partnership</b></li></ul>`,
    say:
      "Now build a program that speeds Daniel toward Level 4. Watch out for traps!",
    body: () => `
      <div class="lo-sort">
        ${PROGRAM.map((c, i) => {
          const pick = state.build.get(i);
          const right = pick === c.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p>${esc(c.t)}</p>
            ${right ? `<small>${c.a === 0 ? "🧱 Build it ✓" : "🚫 Trap ✓"} ${esc(c.why)}</small>` : `<div class="lo-btns">${BUILD.map((o, k) => `<button type="button" data-build="${i}" data-v="${k}">${o}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-build]").forEach((b) =>
        b.addEventListener("click", () => {
          state.build.set(Number(b.dataset.build), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => PROGRAM.every((c, i) => state.build.get(i) === c.a),
    need: "Sort all six cards",
  },
  {
    title: "The door is open!",
    say:
      "You did it! Under the new law, Daniel's target is simple: Overall Level 4 on the ELPAC. With rigor, support and someone who cares, he can get there by 8th grade. Thanks for helping unlock the door!",
    body: () => `
      <div class="lo-badge"><span>🚪</span><div><b>Door Opener</b><small>Long-Term English Learners · ELD PD with Mr. Norori</small></div></div>
      <ul class="lo-takeaways">
        <li><b>Caused by schooling, not by the student,</b> and the harm is reparable.</li>
        <li><b>Build on their oral strengths</b> toward academic reading and writing: daily writing, juicy sentences, word parts.</li>
        <li><b>Rigor plus support,</b> never watered-down work, and never grouped with newcomers.</li>
        <li><b>Every teacher</b> teaches the language of their subject.</li>
        <li><b>Show students their ELPAC domains</b> and set goals toward Level 4. Protect their electives.</li>
        <li><b>Relationships and the home language matter.</b> “I need to know someone cares… about ME.”</li>
        <li><b>Prevent it:</b> catch at-risk ELs in grades 3–6 with strong, consistent ELD.</li>
      </ul>`,
  },
];

export const LTEL_LESSON: LessonDef = {
  roomId: "6th-ucla-humanities",
  title: "Long-Term English Learners",
  kicker: "ELD PD · facilitated by Mr. Norori",
  teacher: "Mr. Norori",
  portrait: noroPortrait,
  steps: STEPS,
  reset: () => {
    state = fresh();
  },
};
