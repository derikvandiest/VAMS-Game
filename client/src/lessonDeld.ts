/**
 * "Designated ELD": a short (2–3 minute) interactive part of today's ELD PD, facilitated by Mr. Somoza in his
 * classroom (7th grade LMU humanities).
 *
 * Built from assets/Designated-ELD-Middle-School-Room-Blueprint.md (CA ELA/ELD Framework Ch. 2; Saunders, Goldenberg
 * & Marcelletti's 14 ELD guidelines; the Californians Together Counselor Toolkit) plus how designated ELD works at our
 * school this year: the National Geographic Lift curriculum, Intermediate ELD (levels 1–2), Advanced ELD (level 3),
 * the Wednesday support ELD classes for our highest-needs students, reading comprehension as the year's focus, and
 * ELPAC practice for February. Five quick stations: integrated vs. designated, our dELD classes, making inferences
 * with a short story, corrective feedback, and the takeaways. Finishing the last station completes the assignment.
 */
import somozaPortrait from "./assets/somoza_portrait.png";
import { esc, rerender, type LessonDef, type LessonStep } from "./lessonEngine";

const fresh = () => ({
  sort: new Map<number, number>(),
  place: new Map<number, number>(),
  infer: -1,
  fb: new Map<number, number>(),
});
let state = fresh();

const BOTH = ["Integrated ELD", "Designated ELD"];
const CARDS: Array<{ t: string; a: number }> = [
  { t: "All teachers, all day, in every content class", a: 0 },
  { t: "A protected time with the ELD Standards as the focus", a: 1 },
  { t: "Students grouped by English proficiency level", a: 1 },
  { t: "Content with language support", a: 0 },
];

const CLASSES = ["Intermediate ELD", "Advanced ELD", "Intermediate ELD + Wednesday support", "Reclassify: exits ELD"];
const STUDENTS: Array<{ s: string; a: number; why: string }> = [
  { s: "ELPAC Level 1, arrived last year", a: 0, why: "Intermediate ELD is for our levels 1–2." },
  { s: "ELPAC Level 3, strong talker, writing still growing", a: 1, why: "Advanced ELD is for our level 3's." },
  { s: "ELPAC Level 2, struggling most with reading comprehension", a: 2, why: "Our Wednesday support class focuses heavily on reading comprehension for our highest-needs students." },
  { s: "Overall Level 4 on last spring's ELPAC", a: 3, why: "Under AB 2555, Level 4 means reclassify and exit designated ELD." },
];

const STORY =
  "Marisol checked the clock for the fifth time. Her backpack was already on, and her shoes were tied, a whole hour before the bus would come. She kept smoothing the wrinkles out of her new shirt.";
const INFERS = [
  "Marisol is excited or nervous about something happening today",
  "Marisol is late for the bus",
  "Marisol doesn't like her new shirt",
];

const KIND = ["Recast ✓", "Prompt ✓", "Not helpful"];
const FEEDBACK: Array<{ t: string; a: number; why: string }> = [
  { t: "“Oh, the plants got smaller because there was no rain?”", a: 0, why: "You restate it correctly, and the talk keeps going." },
  { t: "“Can you say that again using ‘because’ and a complete sentence?”", a: 1, why: "You signal the error and the student fixes it." },
  { t: "“No, that's wrong. Say it the right way.”", a: 2, why: "Feedback should feel like part of learning, not a judgment." },
];

const STEPS: LessonStep[] = [
  {
    title: "Both, not either",
    learn: `<table><tr><th></th><th>Integrated ELD</th><th>Designated ELD</th></tr>
<tr><td><b>When</b></td><td>All day, in every content class</td><td>A protected time in the school day</td></tr>
<tr><td><b>Who teaches</b></td><td>All teachers with ELs</td><td>EL-authorized teachers trained in ELD</td></tr>
<tr><td><b>Grouping</b></td><td>ELs with English-proficient peers</td><td>ELs grouped by English proficiency level</td></tr>
<tr><td><b>Focus</b></td><td>Content standards, with ELD standards</td><td>ELD Standards, using content for context</td></tr>
<tr><td><b>In short</b></td><td>Content with language support</td><td>Language, using content</td></tr></table>
<div class="lo-key">Every EL gets <b>both</b>, every day. Designated ELD isn't reteaching content, ELA or a reading intervention class.</div>`,
    say:
      "Hey, welcome in! I teach 7th grade humanities, and today I'm facilitating part of our ELD PD: Designated ELD. Every English learner gets BOTH integrated and designated ELD, every day. Sort these.",
    body: () => `
      <div class="lo-sort">
        ${CARDS.map((c, i) => {
          const pick = state.sort.get(i);
          const right = pick === c.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p>${esc(c.t)}</p>
            ${right ? `<small>${BOTH[c.a]} ✓</small>` : `<div class="lo-btns">${BOTH.map((o, k) => `<button type="button" data-sort="${i}" data-v="${k}">${o}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>
      ${
        CARDS.every((c, i) => state.sort.get(i) === c.a)
          ? `<div class="lo-reveal"><p><b>Designated ELD is language, using content for context.</b> It's not reteaching content, not ELA, and not a reading intervention class. One never replaces the other.</p></div>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-sort]").forEach((b) =>
        b.addEventListener("click", () => {
          state.sort.set(Number(b.dataset.sort), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => CARDS.every((c, i) => state.sort.get(i) === c.a),
    need: "Sort all four",
  },
  {
    title: "Designated ELD at our school",
    learn: `<p>How designated ELD works for us this year:</p>
<ul><li><b>Curriculum:</b> National Geographic <b>Lift</b></li>
<li><b>Intermediate ELD:</b> for students at ELPAC <b>levels 1–2</b></li>
<li><b>Advanced ELD:</b> for students at <b>level 3</b></li>
<li><b>Support ELD on Wednesdays:</b> focuses heavily on <b>reading comprehension</b> for our highest-needs students</li>
<li><b>Our focus for the year:</b> reading comprehension</li></ul>
<div class="lo-key">Students who reach ELPAC Overall <b>Level 4</b> reclassify under AB 2555 and leave designated ELD.</div>`,
    say:
      "Here's how designated ELD works for us this year. We teach with the National Geographic Lift curriculum, and our focus for the whole year is reading comprehension. Place each student in the right class.",
    body: () => `
      <div class="dl-ours">
        <div><b>📗 Intermediate ELD</b><span>Levels 1–2</span></div>
        <div><b>📘 Advanced ELD</b><span>Level 3</span></div>
        <div><b>📙 Support ELD · Wednesdays</b><span>Reading comprehension for our highest-needs students</span></div>
      </div>
      <div class="lo-sort">
        ${STUDENTS.map((s, i) => {
          const pick = state.place.get(i);
          const right = pick === s.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p>${esc(s.s)}</p>
            ${
              right
                ? `<small>${CLASSES[s.a]} ✓ ${esc(s.why)}</small>`
                : `<select class="rd-pick" data-place="${i}"><option value="">Choose a class…</option>${CLASSES.map((c, k) => `<option value="${k}" ${pick === k ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>`
            }
          </div>`;
        }).join("")}
      </div>`,
    wire: (root) => {
      root.querySelectorAll<HTMLSelectElement>("[data-place]").forEach((s) =>
        s.addEventListener("change", () => {
          if (s.value === "") return;
          state.place.set(Number(s.dataset.place), Number(s.value));
          rerender();
        })
      );
    },
    ready: () => STUDENTS.every((s, i) => state.place.get(i) === s.a),
    need: "Place all four students",
  },
  {
    title: "Reading between the lines",
    learn: `<p>An <b>inference</b> is a conclusion the text doesn't state directly:</p>
<div class="lo-key">Clues in the text + what you already know = an inference</div>
<ul><li>Look at what characters <b>do</b>, <b>say</b> and <b>notice</b>, not just what the narrator tells you.</li>
<li>Example: “Leo hid his report card under his books.” → he's probably worried about his grades.</li>
<li>Frame for students: “I think ___ because the text says ___.”</li></ul>
<p>Every unit, our classes build vocabulary, read short stories and practice inferences, which is great preparation for the ELPAC reading tasks in February.</p>`,
    say:
      "In every unit, our classes build vocabulary, read short stories and practice making inferences, which is great practice for the ELPAC in February. Try one! What can you infer?",
    body: () => `
      <div class="dl-story"><span>📖 Short story</span>${esc(STORY)}</div>
      <div class="lo-chips mp-one">${INFERS.map((o, k) => `<button type="button" class="lo-chip ${state.infer === k ? (k === 0 ? "good" : "bad") : ""}" data-infer="${k}">${esc(o)}</button>`).join("")}</div>
      ${state.infer > 0 ? `<p class="el-no">Look for clues in the text: what is she doing, and when?</p>` : ""}
      ${
        state.infer === 0
          ? `<div class="lo-reveal"><p><b>Clues + what you know = an inference.</b> Give students a frame: “I think <u>___</u> because the text says <u>___</u>.” Then have partners say it aloud before they write it: talk first, then write.</p></div>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-infer]").forEach((b) =>
        b.addEventListener("click", () => {
          state.infer = Number(b.dataset.infer);
          rerender();
        })
      );
    },
    ready: () => state.infer === 0,
    need: "Make the inference",
  },
  {
    title: "The feedback booth",
    learn: `<p>Corrective feedback on language form helps English learners grow (Saunders, Goldenberg &amp; Marcelletti). Two kinds work:</p>
<table><tr><th>Type</th><th>What the teacher does</th><th>Example (student: “He goed to the store.”)</th></tr>
<tr><td><b>Recast</b></td><td>Restates it correctly and keeps the talk going</td><td>“Oh, he <b>went</b> to the store?”</td></tr>
<tr><td><b>Prompt</b></td><td>Signals the error so the student fixes it</td><td>“Can you say that again in the past tense?”</td></tr></table>
<div class="lo-key">Keep it supportive and in the moment. Feedback should feel like part of learning, never a judgment.</div>`,
    say:
      "A student tells you: “The plants more less because no rain.” Good corrective feedback is part of designated ELD. Which kind is each response?",
    body: () => `
      <div class="mp-cases">
        ${FEEDBACK.map((f, i) => {
          const pick = state.fb.get(i);
          const right = pick === f.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p>${esc(f.t)}</p>
            ${right ? `<small>${KIND[f.a].replace(" ✓", "")} ✓ ${esc(f.why)}</small>` : `<div class="lo-btns">${KIND.map((o, k) => `<button type="button" data-fb="${i}" data-v="${k}">${o.replace(" ✓", "")}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>
      ${
        FEEDBACK.every((f, i) => state.fb.get(i) === f.a)
          ? `<p class="lo-tip">Both <b>recasts</b> and <b>prompts</b> help English learners grow (Saunders, Goldenberg &amp; Marcelletti). Keep it supportive and in the moment.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-fb]").forEach((b) =>
        b.addEventListener("click", () => {
          state.fb.set(Number(b.dataset.fb), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => FEEDBACK.every((f, i) => state.fb.get(i) === f.a),
    need: "Label all three",
  },
  {
    title: "You're a Language Architect!",
    say:
      "Thanks for stopping by! Remember our focus this year: reading comprehension. Every unit, our students grow their vocabulary, read short stories, and make inferences, so they're ready for the ELPAC in February.",
    body: () => `
      <div class="lo-badge"><span>🏗️</span><div><b>Language Architect</b><small>Designated ELD · ELD PD with Mr. Somoza</small></div></div>
      <ul class="lo-takeaways">
        <li><b>Every English learner, every day:</b> integrated ELD in every class AND designated ELD.</li>
        <li><b>Our classes:</b> Intermediate ELD (levels 1–2), Advanced ELD (level 3), and support ELD on Wednesdays for reading comprehension, all with National Geographic Lift.</li>
        <li><b>A language objective every lesson:</b> what students will do with language, and how.</li>
        <li><b>Talk first:</b> partner tasks where students must use the target language, then write.</li>
        <li><b>Teach how English works:</b> build longer sentences, connect ideas with <i>because, although, which</i>.</li>
        <li><b>Supportive feedback:</b> recasts and prompts, never judgment.</li>
        <li><b>Students who reach ELPAC Level 4 reclassify</b> and leave designated ELD.</li>
      </ul>`,
  },
];

export const DELD_LESSON: LessonDef = {
  roomId: "7th-lmu-humanities",
  title: "Designated ELD",
  kicker: "ELD PD · facilitated by Mr. Somoza",
  teacher: "Mr. Somoza",
  portrait: somozaPortrait,
  steps: STEPS,
  reset: () => {
    state = fresh();
  },
};
