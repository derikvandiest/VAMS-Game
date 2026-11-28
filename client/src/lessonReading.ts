/**
 * "Reading Across the Content Areas for MLLs": a short (2–3 minute) interactive part of today's ELD PD, facilitated by
 * Ms. Getis in her classroom (5th grade UCLA English).
 *
 * Built from assets/Reading-Across-Content-Areas-for-MLLs-Room-Blueprint.md (WWC practice guides 2008/2014/2022;
 * PACT, CSR, ALIAS, Word Generation; Lily Wong Fillmore's juicy sentences; the CA ELA/ELD Framework's sentence
 * unpacking, Fig. 2.20), boiled down to five quick stations: amplify, don't simplify (pick the plan), cognates and
 * false friends, sentence surgery on a juicy sentence, different MLLs and their reading needs, and the takeaways with
 * the before/during/after routines. Finishing the last station completes the assignment.
 */
import getisPortrait from "./assets/getis_portrait.png";
import { esc, rerender, type LessonDef, type LessonStep } from "./lessonEngine";

const fresh = () => ({
  plan: -1,
  cognates: new Map<number, number>(),
  signal: "",
  para: -1,
  profiles: new Map<number, number>(),
});
let state = fresh();

const PLANS = [
  { t: "Give MLLs only a simplified, shorter version of the article", ok: false, why: "Easier texts are fine as an on-ramp, but not as a replacement. MLLs need the language of grade-level text to grow." },
  { t: "Give everyone the grade-level article, with background, 3–5 key words, a read-aloud and partner talk", ok: true, why: "" },
  { t: "Skip the reading and just tell them what it says", ok: false, why: "Then students never learn to read complex text, and that's the skill they need most." },
];

const KIND = ["True cognate", "False friend"];
const COGNATES: Array<{ en: string; es: string; a: number; note: string }> = [
  { en: "evidence", es: "evidencia", a: 0, note: "same meaning" },
  { en: "cell", es: "célula", a: 0, note: "same meaning (in science)" },
  { en: "actual", es: "actual", a: 1, note: "in Spanish it means “current”" },
  { en: "exit", es: "éxito", a: 1, note: "éxito means “success”" },
];

const SENTENCE = "Although many countries are addressing pollution, environmental degradation continues to create devastating human health problems each year.";
const SIGNALS = ["Although", "addressing", "continues", "devastating"];
const PARAS = [
  "Even though many countries are trying to fix pollution, the damaged environment is still making people very sick every year.",
  "Many countries have fixed pollution, so people are healthier every year.",
  "Pollution is caused by countries that make people sick.",
];

const READERS = [
  { p: "Newcomer, literate in Spanish", a: 0 },
  { p: "Newcomer with interrupted schooling (SIFE)", a: 1 },
  { p: "Long-term English learner (LTEL)", a: 2 },
  { p: "Recently reclassified (RFEP)", a: 3 },
];
const SUPPORTS = [
  "L1 texts on the same topic, cognates, a same-language partner",
  "Foundational reading intervention, plus visuals and read-alouds",
  "Juicy sentences, word parts, reading groups with roles",
  "Keep the scaffolds and monitor for 4 years",
];

const STEPS: LessonStep[] = [
  {
    title: "Amplify, don't simplify",
    learn: `<p>Lily Wong Fillmore found that English learners' progress <b>stalled when they didn't get complex, compelling text</b>. Struggling with grade-level sentences doesn't mean students can't understand them with support.</p>
<ul><li><b>Give everyone grade-level text,</b> and scaffold it: build background (video, images), pre-teach 3–5 key words, read aloud first, talk with a partner, reread.</li>
<li><b>Easier or home-language texts</b> are great as an on-ramp, not as a replacement.</li></ul>
<div class="lo-key">Amplify, don't simplify: more support, not less text.</div>`,
    say:
      "Hi, welcome to my room! I teach 5th grade English, and today I'm facilitating part of our ELD PD: Reading Across the Content Areas. Every teacher is a reading teacher! Your class has a hard science article tomorrow. What's your plan for your MLLs?",
    body: () => `
      <div class="lo-chips mp-one">${PLANS.map((o, k) => `<button type="button" class="lo-chip ${state.plan === k ? (o.ok ? "good" : "bad") : ""}" data-plan="${k}">${esc(o.t)}</button>`).join("")}</div>
      ${
        state.plan === 1
          ? `<div class="lo-reveal"><p><b>Amplify, don't simplify.</b> Lily Wong Fillmore found that English learners' progress <b>stalled when they didn't get complex, compelling text</b>. Struggling with grade-level sentences doesn't mean they can't understand them with support.</p></div>`
          : state.plan >= 0
            ? `<p class="el-no">${esc(PLANS[state.plan].why)}</p>`
            : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-plan]").forEach((b) =>
        b.addEventListener("click", () => {
          state.plan = Number(b.dataset.plan);
          rerender();
        })
      );
    },
    ready: () => state.plan === 1,
    need: "Pick the best plan",
  },
  {
    title: "Cognates and false friends",
    learn: `<p><b>Cognates</b> are words with the same origin, similar spelling and meaning in two languages. Many English academic words have Spanish cognates:</p>
<p>information / información · analyze / analizar · conclusion / conclusión · energy / energía</p>
<p><b>False friends</b> look alike but mean something different:</p>
<table><tr><td><b>embarrassed</b> ≠ embarazada</td><td>embarazada means pregnant</td></tr>
<tr><td><b>carpet</b> ≠ carpeta</td><td>carpeta means folder</td></tr>
<tr><td><b>library</b> ≠ librería</td><td>librería means bookstore</td></tr></table>
<div class="lo-key">Pre-teach just 3–5 key words: say it, see it, cognate?, a student-friendly definition, an example, then use it in a frame.</div>`,
    say:
      "Pre-teach just 3 to 5 key words, not a list of 20, and teach students to look for cognates. Many English academic words have Spanish cousins! But watch out for false friends. Which is which?",
    body: () => `
      <div class="lo-sort">
        ${COGNATES.map((c, i) => {
          const pick = state.cognates.get(i);
          const right = pick === c.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p class="rd-pair"><span>${c.en}</span> · <span lang="es">${c.es}</span></p>
            ${right ? `<small>${KIND[c.a]} ✓ ${esc(c.note)}</small>` : `<div class="lo-btns">${KIND.map((o, k) => `<button type="button" data-cog="${i}" data-v="${k}">${o}</button>`).join("")}</div>`}
          </div>`;
        }).join("")}
      </div>
      ${
        COGNATES.every((c, i) => state.cognates.get(i) === c.a)
          ? `<p class="lo-tip"><b>Word parts unlock thousands of words too:</b> <i>bio-, geo-, -ology, -tion, un-, re-</i>. For each key word: say it, see it, cognate?, a friendly definition, an example, then <b>use it</b> in a sentence frame.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-cog]").forEach((b) =>
        b.addEventListener("click", () => {
          state.cognates.set(Number(b.dataset.cog), Number(b.dataset.v));
          rerender();
        })
      );
    },
    ready: () => COGNATES.every((c, i) => state.cognates.get(i) === c.a),
    need: "Sort all four",
  },
  {
    title: "Sentence surgery",
    learn: `<p>A <b>juicy sentence</b> is one complex, important sentence from the text that the class unpacks together:</p>
<ol style="margin:6px 0;padding-left:20px"><li>What is it mostly about?</li><li>Chunk it into meaningful parts.</li><li>Notice the language: <b>signal words</b> show how ideas connect.</li><li>Say it in your own words (paraphrase: same meaning, simpler words).</li><li>Reuse the structure in a new sentence.</li></ol>
<p><b>Contrast</b> signal words: <i>although, even though, however, whereas, but</i>. They mean “one thing is true, but something else is also true.”</p>
<div class="lo-key">Example: “<b>Even though</b> the desert gets little rain, many plants survive.” → Plants live there anyway, despite the dry weather.</div>`,
    say:
      "Pick ONE juicy sentence per text and unpack it together. Here's one from the California ELA/ELD Framework. First, tap the word that signals a contrast.",
    body: () => `
      <div class="rd-sentence">“${SENTENCE.split(/(\s+)/)
        .map((w) => {
          const bare = w.replace(/[^A-Za-z]/g, "");
          if (!SIGNALS.includes(bare)) return esc(w);
          const cls = state.signal === bare ? (bare === "Although" ? "good" : "bad") : "";
          return `<button type="button" class="rd-word ${cls}" data-sig="${bare}">${esc(w)}</button>`;
        })
        .join("")}”</div>
      ${state.signal && state.signal !== "Although" ? `<p class="el-no">Not that one. Which word tells you “but something else is still true”?</p>` : ""}
      ${
        state.signal === "Although"
          ? `<div class="al-q"><b>✓ <i>Although</i> signals a contrast. Now, which says it best in your own words?</b>
              ${
                state.para === 0
                  ? `<small class="ok">✓ ${esc(PARAS[0])}</small>`
                  : `<div class="lo-chips mp-one">${PARAS.map((o, k) => `<button type="button" class="lo-chip ${state.para === k ? "bad" : ""}" data-para="${k}">${esc(o)}</button>`).join("")}</div>`
              }
            </div>`
          : ""
      }
      ${state.para === 0 ? `<p class="lo-tip"><b>Then use the structure:</b> students write their own “Although ___, ___.” sentence about the topic. Chunk it → unpack it → notice the language → paraphrase → reuse it.</p>` : ""}`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-sig]").forEach((b) =>
        b.addEventListener("click", () => {
          if (state.signal === "Although") return;
          state.signal = b.dataset.sig ?? "";
          rerender();
        })
      );
      root.querySelectorAll<HTMLElement>("[data-para]").forEach((b) =>
        b.addEventListener("click", () => {
          state.para = Number(b.dataset.para);
          rerender();
        })
      );
    },
    ready: () => state.signal === "Although" && state.para === 0,
    need: "Find the signal word, then the paraphrase",
  },
  {
    title: "Different readers, different needs",
    learn: `<table><tr><th>Reader</th><th>Strengths</th><th>Key supports</th></tr>
<tr><td>Newcomer, literate in L1</td><td>Reading skills transfer</td><td>L1 texts on the topic, cognates, a same-language partner</td></tr>
<tr><td>Interrupted schooling (SIFE)</td><td>Life experience, oral language</td><td>Foundational reading intervention, plus visuals and read-alouds</td></tr>
<tr><td>Long-term EL (LTEL)</td><td>Conversational English</td><td>Juicy sentences, word parts, reading groups with roles</td></tr>
<tr><td>Reclassified (RFEP)</td><td>Proficient on the ELPAC</td><td>Keep scaffolds; monitor for 4 years</td></tr></table>`,
    say: "Not every MLL needs the same reading support. Match each reader to the support that fits.",
    body: () => `
      <div class="lo-sort">
        ${READERS.map((r, i) => {
          const pick = state.profiles.get(i);
          const right = pick === r.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p>${esc(r.p)}</p>
            ${
              right
                ? `<small>✓ ${esc(SUPPORTS[r.a])}</small>`
                : `<select class="rd-pick" data-prof="${i}"><option value="">Choose a support…</option>${SUPPORTS.map((s, k) => `<option value="${k}" ${pick === k ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>`
            }
          </div>`;
        }).join("")}
      </div>
      ${
        READERS.every((r, i) => state.profiles.get(i) === r.a)
          ? `<p class="lo-tip">Reading skills in a first language <b>transfer</b>. LTELs often speak English well but struggle with academic text, which is the gap on the ELPAC's Written score.</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLSelectElement>("[data-prof]").forEach((s) =>
        s.addEventListener("change", () => {
          if (s.value === "") return;
          state.profiles.set(Number(s.dataset.prof), Number(s.value));
          rerender();
        })
      );
    },
    ready: () => READERS.every((r, i) => state.profiles.get(i) === r.a),
    need: "Match all four readers",
  },
  {
    title: "You're a Literacy Champion!",
    say:
      "Wonderful! Whether you teach science, history, math or an elective, you can use these routines tomorrow. Teach students to read like an expert in YOUR subject.",
    body: () => `
      <div class="lo-badge"><span>📚</span><div><b>Literacy Champion</b><small>Reading Across the Content Areas for MLLs · ELD PD with Ms. Getis</small></div></div>
      <div class="rd-bda">
        <div><b>📘 Before</b><span>Build background (video, images, an L1 text)</span><span>Pre-teach 3–5 key words</span><span>Preview headings and images</span></div>
        <div><b>📖 During</b><span>Read aloud first, then reread</span><span>Chunk it and “Get the Gist” in 15 words</span><span>Click &amp; Clunk fix-up strategies</span></div>
        <div><b>✍️ After</b><span>Talk about the text with roles and frames</span><span>Write: summary, evidence, claims</span><span>Reread for fluency</span></div>
      </div>
      <p class="lo-tip">Research: programs like PACT, CSR, ALIAS and Word Generation all build background, teach vocabulary in depth, use structured discussion, and keep students in grade-level content.</p>`,
  },
];

export const READING_LESSON: LessonDef = {
  roomId: "5th-ucla-english",
  title: "Reading Across the Content Areas for MLLs",
  kicker: "ELD PD · facilitated by Ms. Getis",
  teacher: "Ms. Getis",
  portrait: getisPortrait,
  steps: STEPS,
  reset: () => {
    state = fresh();
  },
};
