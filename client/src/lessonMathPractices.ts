/**
 * "Best Practices for Teaching Math to MLLs": a short (2–3 minute) interactive part of today's ELD PD in the 5th grade
 * LMU math room. Ms. Bautista is out today (she isn't in the game yet), so a substitute introduces it and it runs on
 * the Chromebooks on every desk (device: "chromebook").
 *
 * Built from assets/Math-Best-Practices-for-MLLs-Room-Blueprint.md (Moschkovich 2013; NCTM 2022; NCSM & TODOS 2021;
 * Darling in the CA Math Framework; Chval et al. 2021; WWC 2012; Smith & Stein's 5 Practices), boiled down to five
 * quick stations: the mirror (deficit → asset), the math-or-language lens, the 5 Practices share-out order, amplify vs.
 * simplify, and the takeaways. Finishing the last station completes the assignment.
 */
import { esc, rerender, type LessonDef, type LessonStep } from "./lessonEngine";
import { SUB_PORTRAIT } from "./substitute";

const fresh = () => ({
  flips: new Set<number>(),
  mathOk: -1,
  next: -1,
  order: [] as number[],
  wrongPick: -1,
  cases: new Map<number, number>(),
});
let state = fresh();

const MIRROR = [
  { d: "They need to learn English before they can do real math.", a: "Math learning doesn't wait for English: give them the real math now." },
  { d: "Simplify the math and give them worksheets.", a: "Give rich tasks with low floors and high ceilings." },
  { d: "Their home language gets in the way.", a: "Home languages are math resources. Translanguaging is a strength." },
  { d: "Correct their English when they explain.", a: "Listen for their reasoning, not perfect English." },
];

const NEXT = [
  "Full credit for the math, plus language feedback: “___ is greater than ___ because ___.”",
  "Mark it wrong until it's written in correct English",
  "Give partial credit because of the grammar",
];

const STRATS = [
  { icon: "✖️", t: "0.70 × $40 = $28", who: "Jordan" },
  { icon: "📊", t: "Drew a percent bar and shaded 30% off", who: "Ana, an MLL (rehearsed with you first)" },
  { icon: "🔟", t: "Found 10% ($4), then 3 × $4 = $12 off", who: "Luis, who learned “10% first” in Mexico" },
];
const RIGHT_ORDER = [1, 2, 0]; // concrete → abstract

const CHOICE = ["Amplify", "Simplify"];
const CASES = [
  { t: "Teaching a new word problem in class", a: 0, why: "Scaffold it (Three Reads, visuals, talk) so students learn to handle complex math text." },
  { t: "A unit test question with confusing wording that isn't what's being tested", a: 1, why: "Remove the language that isn't being tested, so the score shows the math." },
  { t: "The agua fresca ratio task (3 cups watermelon for every 2 cups water)", a: 0, why: "Keep the rich context and add a double number line and the frame “For every ___, there are ___.”" },
];

const STEPS: LessonStep[] = [
  {
    title: "The mirror: deficit or asset?",
    learn: `<p>National math organizations (NCTM, 2022; NCSM &amp; TODOS, 2021) call for an <b>asset view</b> of multilingual learners:</p>
<ul><li><b>Math doesn't wait for English:</b> students learn math and English at the same time.</li>
<li><b>Keep it rigorous:</b> rich tasks with a <b>low floor and a high ceiling</b>, not simplified worksheets.</li>
<li><b>Home languages are resources:</b> using one's first language is a right, and translanguaging is a strength.</li>
<li><b>Listen for reasoning,</b> not perfect English.</li></ul>
<div class="lo-key">A deficit view focuses on what students lack. An asset view builds on what they bring.</div>`,
    say:
      "Hi, I'm the substitute today! Ms. Bautista is out, but she left today's ELD PD on the Chromebooks: Best Practices for Teaching Math to MLLs. Start with the mirror: tap each statement to flip it from a deficit view to an asset view.",
    body: () => `
      <div class="lo-sort">
        ${MIRROR.map((m, i) => {
          const on = state.flips.has(i);
          return `<button type="button" class="lo-chip mp-flip ${on ? "good" : ""}" data-flip="${i}" ${on ? "disabled" : ""}>
            ${on ? `<span class="mp-tag a">✅ Asset</span>${esc(m.a)}` : `<span class="mp-tag d">❌ Deficit</span>${esc(m.d)}<small>Tap to flip</small>`}
          </button>`;
        }).join("")}
      </div>
      ${
        state.flips.size === MIRROR.length
          ? `<p class="lo-tip">“Students' mathematics learning should <b>not be put on hold</b> as they learn English.” (NCTM, 2022)</p>`
          : ""
      }`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-flip]").forEach((b) =>
        b.addEventListener("click", () => {
          state.flips.add(Number(b.dataset.flip));
          rerender();
        })
      );
    },
    ready: () => state.flips.size === MIRROR.length,
    need: "Flip all four",
  },
  {
    title: "Math or language?",
    learn: `<p>Researcher Judit Moschkovich: <b>focus on students' mathematical reasoning, not their accuracy in English.</b></p>
<ul><li>Look at student work through two lenses: the <b>math</b> (is the reasoning right?) and the <b>language</b> (what's still developing?).</li>
<li>Give full credit for correct math, even when the English has errors.</li>
<li>Give language feedback separately, with a frame students can use next time, like “___ is greater than ___ because ___.”</li></ul>
<div class="lo-key">If we focus only on language accuracy, we miss the mathematical reasoning.</div>`,
    say:
      "Here's a real kind of answer from one of our students. Look at it twice: once for the math, once for the language.",
    body: () => `
      <div class="mp-work">“The 2 is more big because is 3 parts and the 1 is 4 parts. So 2/3 more big.”<small>Task: Which is greater, 2/3 or 1/4? Explain.</small></div>
      <div class="lo-two">
        <div class="al-q"><b>🔢 Math lens: is the reasoning correct?</b>
          <div class="lo-btns">${["Yes", "No"].map((o, k) => `<button type="button" class="${state.mathOk === k ? (k === 0 ? "right" : "wrong") : ""}" data-ok="${k}">${o}</button>`).join("")}</div>
          ${state.mathOk === 0 ? `<small class="ok">✓ Yes! 2/3 &gt; 1/4, reasoning about the size of the parts.</small>` : state.mathOk === 1 ? `<small class="no">Look again: is 2/3 really greater than 1/4?</small>` : ""}
        </div>
        <div class="al-q"><b>💬 Language lens</b><small>Comparatives are still developing: “more big” → “bigger / greater than.”</small></div>
      </div>
      ${
        state.next === 0
          ? `<div class="al-q"><b>So what's your next step?</b><small class="ok">✓ ${esc(NEXT[0])}</small></div>`
          : state.mathOk === 0
          ? `<div class="al-q"><b>So what's your next step?</b>
              <div class="lo-chips mp-one">${NEXT.map((o, k) => `<button type="button" class="lo-chip ${state.next === k ? (k === 0 ? "good" : "bad") : ""}" data-next="${k}">${esc(o)}</button>`).join("")}</div>
            </div>`
          : ""
      }
      ${state.next === 0 ? `<p class="lo-tip"><b>Listen for reasoning, not perfect English</b> (Moschkovich). Score the math and the language separately, like the two-row rubric in Grading for Equity.</p>` : ""}`,
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-ok]").forEach((b) =>
        b.addEventListener("click", () => {
          state.mathOk = Number(b.dataset.ok);
          rerender();
        })
      );
      root.querySelectorAll<HTMLElement>("[data-next]").forEach((b) =>
        b.addEventListener("click", () => {
          state.next = Number(b.dataset.next);
          rerender();
        })
      );
    },
    ready: () => state.mathOk === 0 && state.next === 0,
    need: "Check the math, then pick a next step",
  },
  {
    title: "Plan the share-out",
    learn: `<p>Smith &amp; Stein's <b>5 Practices</b> for a math discussion:</p>
<table><tr><td><b>1. Anticipate</b></td><td>predict the strategies students will use</td></tr>
<tr><td><b>2. Monitor</b></td><td>listen in while they work</td></tr>
<tr><td><b>3. Select</b></td><td>choose whose work to share, including MLLs</td></tr>
<tr><td><b>4. Sequence</b></td><td>order the sharing from <b>concrete to abstract</b>: drawings and models → numbers → symbols</td></tr>
<tr><td><b>5. Connect</b></td><td>help students see how the strategies relate</td></tr></table>
<div class="lo-key">Position MLLs as experts: rehearse with them first, let a visual do some of the explaining, and value methods learned in other countries.</div>`,
    say:
      "A 7th grade class found the sale price of a $40 jacket at 30% off. You get to run the discussion: tap the strategies in the order you'd have students share, from concrete to abstract.",
    body: () => {
      const done = state.order.length === STRATS.length;
      return `
      <div class="mp-strats">
        ${STRATS.map((s, i) => {
          const pos = state.order.indexOf(i);
          return `<button type="button" class="mp-strat ${pos >= 0 ? "on" : state.wrongPick === i ? "bad" : ""}" data-strat="${i}" ${pos >= 0 ? "disabled" : ""}>
            ${pos >= 0 ? `<span class="mp-num">${pos + 1}</span>` : ""}<span class="mp-icon">${s.icon}</span><b>${esc(s.t)}</b><small>${esc(s.who)}</small>
          </button>`;
        }).join("")}
      </div>
      ${state.wrongPick >= 0 && !done ? `<p class="el-no">Start with the one you can see and touch, then move toward the numbers.</p>` : ""}
      ${
        done
          ? `<div class="lo-reveal"><p><b>Concrete → abstract, and the MLL goes first.</b> While monitoring, find an MLL with a strong strategy, <b>rehearse</b> with them, then share it so their idea is valued publicly. Luis's method from another country is an asset too. Finish by <b>connecting</b> all three, and revoice ideas in precise math language.</p></div>`
          : ""
      }`;
    },
    wire: (root) => {
      root.querySelectorAll<HTMLElement>("[data-strat]").forEach((b) =>
        b.addEventListener("click", () => {
          const i = Number(b.dataset.strat);
          if (RIGHT_ORDER[state.order.length] === i) {
            state.order.push(i);
            state.wrongPick = -1;
          } else state.wrongPick = i;
          rerender();
        })
      );
    },
    ready: () => state.order.length === STRATS.length,
    need: "Put all three in order",
  },
  {
    title: "Amplify or simplify?",
    learn: `<p>The answer depends on the <b>purpose</b>:</p>
<table><tr><th>When you're…</th><th>Do this</th></tr>
<tr><td><b>Teaching</b> (learning)</td><td><b>Amplify:</b> keep the rich language and context, and add scaffolds like Three Reads, visuals and partner talk</td></tr>
<tr><td><b>Testing</b> (measuring)</td><td><b>Simplify:</b> remove confusing wording that isn't what's being tested, so the score reflects math, not English</td></tr></table>
<div class="lo-key">Changing the words of a problem can change the math, and students need practice with complex math text.</div>`,
    say:
      "Should we simplify the language of math problems for MLLs? It depends on the purpose: learning or measuring. Decide each one.",
    body: () => `
      <div class="mp-cases">
        ${CASES.map((c, i) => {
          const pick = state.cases.get(i);
          const right = pick === c.a;
          return `<div class="lo-card ${pick !== undefined ? (right ? "good" : "bad") : ""}">
            <p>${esc(c.t)}</p>
            ${
              right
                ? `<small>${CHOICE[c.a]} ✓ ${esc(c.why)}</small>`
                : `<div class="lo-btns">${CHOICE.map((o, k) => `<button type="button" data-case="${i}" data-v="${k}">${o}</button>`).join("")}</div>
                   ${pick !== undefined ? `<small class="lo-try">Is this for learning, or for measuring?</small>` : ""}`
            }
          </div>`;
        }).join("")}
      </div>
      ${
        CASES.every((c, i) => state.cases.get(i) === c.a)
          ? `<p class="lo-tip"><b>“Amplify, don't simplify”</b> while teaching (Stanford). Changing the words can change the math. On tests, remove language that isn't what's being measured.</p>`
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
    need: "Decide all three",
  },
  {
    title: "You're a Math for All Champion!",
    say:
      "Thanks for stopping by! I'll let Ms. Bautista know you were here. Keep the math rigorous, make it visual, and get every student talking. Our MLLs are math thinkers in any language.",
    body: () => `
      <div class="lo-badge"><span>🏆</span><div><b>Math for All Champion</b><small>Best Practices for Teaching Math to MLLs · ELD PD in 5 LMU Math</small></div></div>
      <div class="mp-best">
        <div><b>1</b>Keep the math rigorous: low floor, high ceiling</div>
        <div><b>2</b>Listen for reasoning, not perfect English</div>
        <div><b>3</b>Make thinking visible: visuals, drawings, tools</div>
        <div><b>4</b>Talk every day, in structured ways</div>
        <div><b>5</b>Experience first, vocabulary second</div>
        <div><b>6</b>Home languages are math resources</div>
        <div><b>7</b>Connect to students' lives and cultures</div>
        <div><b>8</b>Groupwork with roles, norms and status in mind</div>
        <div><b>9</b>Pre-teach key ideas strategically</div>
        <div><b>10</b>Frames as starters; teach reading math text</div>
      </div>
      <p class="lo-tip">Try a warm-up tomorrow: <b>Notice and Wonder</b> (“I notice ___. I wonder ___.”) has no wrong answers, so every student can enter.</p>`,
  },
];

export const MATH_PRACTICES_LESSON: LessonDef = {
  roomId: "5th-lmu-math",
  title: "Best Practices for Teaching Math to MLLs",
  kicker: "ELD PD · Ms. Bautista's class (substitute today)",
  teacher: "Substitute Teacher",
  portrait: SUB_PORTRAIT,
  device: "chromebook",
  steps: STEPS,
  reset: () => {
    state = fresh();
  },
};
