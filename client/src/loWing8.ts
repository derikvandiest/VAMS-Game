/**
 * Learning Objectives campus, 🏆 8th Grade Wing: MASTERY (⭐⭐⭐⭐), Rooms 13–16 (with the Capstone).
 * Built from assets/Learning-Objectives-16-Room-Game-Blueprint.md and assets/Learning-Objectives-Rooms/Room-13…16.
 */
import kurisuPortrait from "./assets/kurisu_portrait.png";
import ramirezPortrait from "./assets/ramirez_portrait.png";
import { SUB_PORTRAIT } from "./substitute";
import { badge, build, choose, multi, order, room, sort, write } from "./loKit";

const WING = "🏆 8th Grade Wing · Mastery ⭐⭐⭐⭐";

// ---------------------------------------------------------------------------------------------------------------
// Room 13: Make It Visible (substitute for Ms. Rae, 8th CSUN, on the Chromebooks)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_13 = room(
  {
    roomId: "8th-csun-english",
    title: "Make It Visible",
    kicker: `${WING} · Room 13 of 16 · Ms. Rae's class (substitute today)`,
    teacher: "Substitute Teacher",
    portrait: SUB_PORTRAIT,
    device: "chromebook",
  },
  [
    choose({
      title: "Translator booth",
      say: "Turn this teacher objective into a student-friendly one. Which version works best for students?",
      learnSay: "Hi, I'm the substitute today! Ms. Rae is out, but she left this room's lesson on the Chromebooks: making objectives visible to students.",
      learn: `<p><b>Posting isn't enough.</b> Objectives help when students <b>understand, use and return to</b> them.</p>
<table><tr><th>Teacher version</th><th>Student-friendly version</th></tr>
<tr><td>Students will explain energy flow in a food web using <i>because</i> and <i>as a result</i> in a partner discussion and two written sentences.</td><td><b>I can</b> explain how energy moves in a food web using <b>because</b> and <b>as a result</b> when I talk and write. 🗣️✍️</td></tr>
<tr><td>Students will compare two characters using <i>both, whereas</i> in a written paragraph.</td><td><b>I can</b> compare two characters using <b>both</b> and <b>whereas</b> in my writing. ✍️</td></tr></table>
<p><b>Tips:</b> start with “I can” or “We are learning to” · keep the <b>target words</b> (bold or color them) · add <b>domain icons</b> 👂🗣️📖✍️ · offer L1 support · read it aloud together and have students paraphrase it.</p>`,
      prompt: `<span class="kb-task"><b>Teacher version:</b> Students will justify a solution using “I know ___ because ___” to a partner.</span>`,
      options: [
        "I can do math today.",
        "I can prove my answer is right by telling my partner, “I know ___ because ___.” 🗣️👂",
        "SWBAT justify solutions (CCSS 8.EE.7).",
      ],
      answer: 1,
      right: "<b>Yes!</b> Student-friendly words, the <b>target language kept</b>, and icons for the domains. (Standard codes guide <i>your</i> planning, not students.)",
    }),
    sort({
      title: "Success criteria builder",
      say: "Success criteria show what success looks and sounds like. Is each one about the product, the process, or the language?",
      learn: `<p>The <b>learning intention</b> says what students will <b>learn</b>. The <b>success criteria</b> say how they'll <b>know</b> they learned it.</p>
<div class="kb-ex"><b>We are learning to</b> explain how energy moves in a food web. <b>I'm successful when I…</b> ✅ name the producer and two consumers ✅ use <i>because</i> or <i>as a result</i> ✅ speak in complete sentences ✅ write two sentences</div>
<table><tr><th>Type</th><th>Example</th></tr>
<tr><td><b>Product</b>: what the final work includes</td><td>“My paragraph has a claim and two pieces of evidence.”</td></tr>
<tr><td><b>Process</b>: steps to take</td><td>“I read the text twice before writing.”</td></tr>
<tr><td><b>Language</b>: the target language</td><td>“I used <i>whereas</i> to show a difference.”</td></tr></table>
<div class="lo-key">In grades 6–8, <b>co-create</b> criteria: show an exemplar, ask “What makes this strong?”, and turn the answers into criteria. (Success criteria: reported effect ≈ 0.88 in Visible Learning syntheses.)</div>`,
      options: ["Product", "Process", "Language"],
      cards: [
        { t: "“My paragraph has a claim, 2 pieces of evidence and a conclusion.”", a: 0 },
        { t: "“I read the text twice and talked with my partner before writing.”", a: 1 },
        { t: "“I used <i>although</i> to show a contrast.”", a: 2 },
        { t: "“I named the producer and at least two consumers.”", a: 0 },
        { t: "“I highlighted my evidence before I started writing.”", a: 1 },
        { t: "“I used <i>because</i> or <i>as a result</i> to connect cause and effect.”", a: 2 },
      ],
    }),
    multi({
      title: "Classroom makeover",
      say: "Make it visible and concrete! Tap every idea that makes a language objective visible for MLLs.",
      learn: `<p>Classrooms make the objective visible with:</p>
<ul><li><b>“At Table 4, we are…”</b> boards with domain icons and clips marking today's domains</li>
<li>A <b>domain cube</b> (one domain on each face) rolled to choose a practice mode</li>
<li>Colored <b>domain keys</b> (<i>Hablar, Escuchar, Escribir, Leer</i>) next to an <b>“I CAN…”</b> chart</li>
<li><b>Gestures</b> for domains: hand to ear = listening, hand to mouth = speaking</li></ul>
<table><tr><th>Grade band</th><th>Idea</th></tr>
<tr><td>5th</td><td>Icon cards, picture-supported “I can” charts</td></tr>
<tr><td>6th–7th</td><td>Bolded target language, a criteria checklist on desks</td></tr>
<tr><td>8th</td><td>Student-written “I can”s, goal trackers tied to ELPAC domains</td></tr></table>`,
      prompt: "Which of these make the objective visible and concrete?",
      items: [
        { t: "Domain icons on the board", ok: true },
        { t: "A bilingual objective poster", ok: true },
        { t: "Reading it once in the morning, then never again", ok: false, why: "Revisit it: start, middle and end." },
        { t: "A domain cube students roll", ok: true },
        { t: "Only the standard's code, like “ELD.PI.8.11”", ok: false, why: "Students need words they understand." },
        { t: "Gestures for each domain", ok: true },
      ],
    }),
    order({
      title: "Revisit it",
      say: "An objective works when you come back to it. Put these moves in order through the lesson.",
      learn: `<table><tr><th>When</th><th>Move</th></tr>
<tr><td><b>Start</b></td><td>Read the objective together; students paraphrase it to a partner; highlight the target language</td></tr>
<tr><td><b>Middle</b></td><td>“Which success criterion are we working on now?” Point to the visual</td></tr>
<tr><td><b>End</b></td><td>Students self-assess (thumbs, a 1–4 rating, a checklist) and do an exit ticket using the target language</td></tr></table>
<p><b>Self-assessment tools:</b> fist-to-five, checklists, “I used ___ today when I said ___,” and for LTELs, a <b>language goal tracker</b> tied to their ELPAC domains.</p>`,
      prompt: "Tap the moves in lesson order.",
      items: [
        { t: "Read it together and paraphrase it", s: "Start" },
        { t: "“Which criterion are we working on now?”", s: "Middle" },
        { t: "Self-assess and do the exit ticket", s: "End" },
      ],
      show: [2, 0, 1],
      cols: 3,
    }),
    badge({
      title: "You're a Visibility Pro!",
      say: "Great work! I'll let Ms. Rae know you stopped by. Student-friendly, visual, and revisited: that's how objectives come alive.",
      icon: "🔦",
      name: "Visibility Pro",
      sub: "Room 13 · Make It Visible",
      html: `<ul class="lo-takeaways">
<li>Turn objectives into <b>“I can” / “We are learning to”</b> statements, and keep the target language.</li>
<li><b>Success criteria</b> (product, process, language) show what success looks and sounds like; co-create them.</li>
<li>Make it <b>visual and multilingual</b>: icons, cubes, gestures, bilingual posters.</li>
<li><b>Revisit</b> the objective at the start, middle and end; students self-assess.</li></ul>
<p class="lo-tip">🗂️ <b>Success Criteria Builder</b> earned. Try it: post a student-friendly objective with 3 success criteria.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 14: Teach to the Objective (Mr. Kurisu, 8th UCLA)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_14 = room(
  { roomId: "8th-ucla-math", title: "Teach to the Objective", kicker: `${WING} · Room 14 of 16 · with Mr. Kurisu`, teacher: "Mr. Kurisu", portrait: kurisuPortrait },
  [
    order({
      title: "The language cycle",
      say: "An objective is only as good as the practice behind it. Put the gradual-release steps in order.",
      learnSay: "Hey, welcome in! I teach 8th grade math. If students never USE the language, they won't learn it. Let's plan the practice.",
      learn: `<table><tr><th>Phase</th><th>What happens with the target language</th></tr>
<tr><td><b>I Do</b>: model</td><td>The teacher <b>thinks aloud</b> using it: “The deer decreased. <b>As a result</b>, the wolves…”</td></tr>
<tr><td><b>We Do</b>: guided</td><td>The class builds sentences together; the teacher <b>revoices</b> and records student language</td></tr>
<tr><td><b>You Do Together</b></td><td>Partners or groups <b>must</b> use the language to complete a task</td></tr>
<tr><td><b>You Do Alone</b></td><td>Students write or speak on their own; the teacher gathers evidence</td></tr></table>
<div class="lo-key"><b>Talk before writing</b>: oral rehearsal builds the language students need to write.</div>`,
      prompt: "Tap the four phases in order.",
      items: [
        { t: "I Do", s: "model with a think-aloud" },
        { t: "We Do", s: "build it together" },
        { t: "You Do Together", s: "structured partner talk" },
        { t: "You Do Alone", s: "independent work + evidence" },
      ],
      show: [3, 1, 0, 2],
      cols: 4,
    }),
    sort({
      title: "Routine toolbox",
      say: "Pick the talk routine that fits each objective. Many are Math Language Routines built into Illustrative Math!",
      learn: `<table><tr><th>Routine</th><th>How it works</th><th>Best for</th></tr>
<tr><td><b>MLR1 Stronger &amp; Clearer</b></td><td>Write → share with 2–3 partners → revise</td><td>explain, justify</td></tr>
<tr><td><b>MLR4 Information Gap</b></td><td>Partners hold different information and <b>must</b> ask and explain</td><td>ask/answer, describe</td></tr>
<tr><td><b>MLR6 Three Reads</b></td><td>Read a problem 3 times, each with a different focus</td><td>interpret a word problem</td></tr>
<tr><td><b>MLR7 Compare &amp; Connect</b></td><td>Compare strategies or representations</td><td>compare, analyze</td></tr>
<tr><td><b>Structured debate</b></td><td>Pro/con roles with argument frames</td><td>argue, justify</td></tr></table>
<p>Also great: Think-Pair-Share, Stand Up-Hand Up-Pair Up, Inside-Outside Circle.</p>`,
      options: ["MLR1 Stronger & Clearer", "MLR4 Information Gap", "MLR6 Three Reads", "MLR7 Compare & Connect", "Structured debate"],
      select: true,
      cards: [
        { t: "Justify a solution, then revise the explanation after feedback", a: 0 },
        { t: "Ask questions to get the missing data from a partner", a: 1 },
        { t: "Make sense of a long word problem before solving", a: 2 },
        { t: "Compare two solution strategies", a: 3 },
        { t: "Argue whether phones should be allowed in class", a: 4 },
      ],
      cols: 1,
    }),
    choose({
      title: "Make it essential",
      say: "The best practice tasks make the target language ESSENTIAL. Which activity makes students use it?",
      learn: `<p>Research on ELD (Saunders, Goldenberg &amp; Marcelletti, 2013): interactive tasks work best when the target language is <b>essential</b> to finish the task and students <b>must produce it</b>.</p>
<table><tr><th>Objective</th><th>✅ Aligned</th><th>❌ Misaligned</th></tr>
<tr><td>Compare two characters using <i>whereas</i> in writing</td><td>Venn → partner talk → comparison paragraph</td><td>Watching a clip with no discussion</td></tr>
<tr><td>Justify a math solution orally using “I know ___ because ___”</td><td>MLR1 partner rounds</td><td>An independent practice set only</td></tr></table>
<p><b>Scaffolds match the demand:</b> words → word wall with visuals and cognates; sentences → frames; organization → graphic organizers; concepts → manipulatives.</p>`,
      prompt: `<span class="kb-task"><b>Objective:</b> Explain cause and effect using <i>as a result</i> in speaking and writing.</span>`,
      options: [
        "A silent worksheet: fill in the vocabulary blanks",
        "An info gap: partners hold cause and effect cards and must say each match aloud using “as a result”",
        "Watch a video about ecosystems",
      ],
      answer: 1,
      right: "<b>Yes!</b> Students <b>can't finish without saying</b> the target language. Follow it with a talk → write step.",
    }),
    sort({
      title: "Teacher moves",
      say: "Your words build students' language too. A student says something, and the teacher responds. Name each teacher move.",
      learn: `<table><tr><th>Move</th><th>Example</th></tr>
<tr><td><b>Recast</b></td><td>Restate it correctly: Student: “The fox no eat.” → “Right, the fox <b>wouldn't eat</b>.”</td></tr>
<tr><td><b>Prompt</b></td><td>Signal so the student fixes it: “Try that again in the past tense.”</td></tr>
<tr><td><b>Revoice</b></td><td>Restate the idea in academic language and build on it: “So you're saying ___. What happens next?”</td></tr>
<tr><td><b>Press for details</b></td><td>“Can you say more? Why do you think that?”</td></tr></table>
<p>Also: <b>model</b> with a think-aloud, give <b>wait time</b> (5–10 seconds; MLLs may be translating), and <b>collect and display</b> student language on a chart.</p>`,
      options: ["Recast", "Prompt", "Revoice", "Press for details"],
      cards: [
        { t: "Student: “The plants more less.” → “Yes, the plants <b>decreased</b>.”", a: 0 },
        { t: "“Try that again using <i>as a result</i>.”", a: 1 },
        { t: "“So you're saying the fox wouldn't have food. As a result, what would happen?”", a: 2 },
        { t: "“Can you say more? Why do you think that?”", a: 3 },
      ],
      cols: 1,
    }),
    badge({
      title: "You're a Practice Designer!",
      say: "Awesome! Practice makes the objective real. Model it, guide it, and give students a reason to use the language.",
      icon: "🏋️",
      name: "Practice Designer",
      sub: "Room 14 · Teach to the Objective",
      html: `<ul class="lo-takeaways">
<li><b>Model → guide → partners → independent</b>, with talk before writing.</li>
<li>Choose routines (MLRs, debates, Think-Pair-Share) where the language is <b>essential</b>.</li>
<li>Match <b>scaffolds to the demand</b>: words, sentences, organization, concepts.</li>
<li>Use <b>recasts, prompts, revoicing</b> and wait time.</li></ul>
<p class="lo-tip"><b>Try it:</b> plan one objective's activities with modeling, one structured talk task, and a talk → write step.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 15: Assess the Objective (Mr. Ramirez, 8th LMU)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_15 = room(
  { roomId: "8th-lmu-humanities", title: "Assess the Objective", kicker: `${WING} · Room 15 of 16 · with Mr. Ramirez`, teacher: "Mr. Ramirez", portrait: ramirezPortrait },
  [
    sort({
      title: "Evidence planner",
      say: "If you don't check it, you don't know. Choose the best evidence for each objective.",
      learnSay: "Welcome! I teach 8th grade history. Plan the evidence BEFORE the lesson: what will students say or write that shows they met the objective?",
      learn: `<p>Match the evidence to the <b>domain</b> and the <b>timing</b>:</p>
<table><tr><th>Check</th><th>Good for</th></tr>
<tr><td><b>Listening checklist</b> (teacher or co-teacher)</td><td>Speaking, during partner talk</td></tr>
<tr><td><b>Exit ticket</b> / quick write / mini whiteboards</td><td>Writing, at the end or during</td></tr>
<tr><td><b>Recording or observation notes</b> of a group</td><td>Discussions</td></tr>
<tr><td><b>Gist statements + summary</b></td><td>Reading and summarizing</td></tr>
<tr><td><b>Partner “say it back”</b>, thumbs or 1–4 self-rating</td><td>Quick checks for everyone</td></tr></table>`,
      options: ["2-sentence exit ticket", "Listening checklist during partner talk", "Recording or notes from the group discussion", "Gist statements + a summary"],
      select: true,
      cards: [
        { t: "Explain energy flow using <i>as a result</i> <b>in writing</b>", a: 0 },
        { t: "Justify a math answer <b>orally</b> using “I know ___ because ___”", a: 1 },
        { t: "Compare two characters using <i>whereas</i> <b>in a group discussion</b>", a: 2 },
        { t: "Summarize a text <b>in writing</b> while reading", a: 3 },
      ],
      cols: 1,
    }),
    build({
      title: "Two-row rubric lab",
      say: "Score this answer on two separate rows: the history content, and the language.",
      learn: `<p><b>Grade the content, coach the language.</b> A correct idea in developing English <b>still shows content understanding</b> (Moschkovich).</p>
<table><tr><th>Row</th><th>4</th><th>3</th><th>2</th><th>1</th></tr>
<tr><td><b>Content</b></td><td>Accurate, complete</td><td>Accurate, mostly complete</td><td>Partly accurate</td><td>Inaccurate</td></tr>
<tr><td><b>Language</b></td><td>Varied connectors, complex sentences</td><td>Target language used accurately</td><td>Uses it with support</td><td>Ideas listed, no connectors</td></tr></table>
<ul><li>The <b>content row</b> → the content grade</li><li>The <b>language row</b> → feedback and ELD progress (not a penalty)</li><li>Look for content in <b>any</b> form: a drawing, L1 notes, a gesture</li></ul>`,
      prompt: `<span class="kb-task"><b>Q:</b> Why did the colonists protest the Stamp Act? <b>Student:</b> <i>“The tax maked the colonists angry becaus they had no vote in parlament. They said no taxation without representation.”</i></span>`,
      lead: "Scores:",
      slots: [
        { name: "Content row", options: ["1 · Inaccurate", "2 · Partly accurate", "3 · Accurate"], ok: [2], hint: "Look only at the history. Is the reason correct?" },
        { name: "Language row", options: ["Lower the history grade for spelling", "Developing: give language feedback (made, because)"], ok: [1], hint: "Language growth gets feedback, not a penalty." },
      ],
      after: "Correct history, developing English: a strong content score, plus specific language feedback.",
    }),
    choose({
      title: "Feedback booth",
      say: "Now give feedback on a student's sentence. Which feedback helps most?",
      learn: `<table><tr><th>Effective feedback is…</th><th>Example</th></tr>
<tr><td><b>Specific to the objective</b></td><td>“You used <i>as a result</i> to connect your evidence: exactly our goal.”</td></tr>
<tr><td><b>A next step</b></td><td>“Next, try <i>consequently</i> in your second sentence.”</td></tr>
<tr><td><b>Positive</b></td><td>Language growth is learning, not a mistake to punish</td></tr>
<tr><td><b>Timely and actionable</b></td><td>During the lesson, with time to revise</td></tr></table>
<p><b>Fair grading:</b> don't lower content grades for grammar or spelling; allow oral, visual or L1 ways to show content; allow retakes.</p>`,
      prompt: `<span class="kb-task"><b>Objective:</b> justify a claim using <i>because</i>. <b>Student:</b> “The colonists protested because the tax was unfair.”</span>`,
      options: ["“Good job!”", "“−2 for a short answer.”", "“You used because to connect your reason: that's our goal! Next, add a piece of evidence with according to.”"],
      answer: 2,
      right: "<b>Yes:</b> specific to the objective, positive, and it gives a <b>next step</b>.",
    }),
    sort({
      title: "Close the loop",
      say: "Use the evidence to plan tomorrow. What's the next step for each result?",
      learn: `<table><tr><th>If the evidence shows…</th><th>Then…</th></tr>
<tr><td>Most students used the target language accurately</td><td><b>Raise the demand</b> (a new connector, a longer response) and fade the frames</td></tr>
<tr><td>Some students need more support</td><td><b>Small-group reteach</b> with tiered frames</td></tr>
<tr><td>Content understood, language still developing</td><td>Keep the content moving; add language practice in <b>designated ELD</b> or warm-ups</td></tr>
<tr><td>Content not understood</td><td><b>Reteach the content</b> with visuals and manipulatives</td></tr></table>
<div class="lo-key">Daily language evidence connects to the <b>ELPAC</b> domains, and to students' goal of reclassifying.</div>`,
      options: ["Raise the demand, fade frames", "Small-group reteach", "Keep moving; add language practice", "Reteach the content"],
      select: true,
      cards: [
        { t: "Almost everyone used <i>as a result</i> accurately.", a: 0 },
        { t: "Five students couldn't use it yet, even with the frame.", a: 1 },
        { t: "Students understood the history, but their English is still developing.", a: 2 },
        { t: "Most students misunderstood why the colonists protested.", a: 3 },
      ],
      cols: 1,
    }),
    badge({
      title: "You're an Evidence Expert!",
      say: "Excellent! Plan the evidence first, grade the content, coach the language, and use what you learn to plan tomorrow.",
      icon: "📝",
      name: "Evidence Expert",
      sub: "Room 15 · Assess the Objective",
      html: `<ul class="lo-takeaways">
<li><b>Plan the evidence first</b>, matched to the domain.</li>
<li>Use a <b>two-row rubric</b>: grade the content, coach the language.</li>
<li>Give feedback that's <b>specific, positive and has a next step</b>.</li>
<li><b>Close the loop</b>: the evidence plans tomorrow's lesson.</li></ul>
<p class="lo-tip">📝 <b>Two-Row Rubric</b> earned. Try it: create a two-row rubric and an exit ticket for one of your objectives.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 16: Objectives Over Time + the Capstone (substitute for Mr. Drori, 8th USC, on the Chromebooks)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_16 = room(
  {
    roomId: "8th-usc-science",
    title: "Objectives Over Time & the Capstone",
    kicker: `${WING} · Room 16 of 16 · Mr. Drori's class (substitute today)`,
    teacher: "Substitute Teacher",
    portrait: SUB_PORTRAIT,
    device: "chromebook",
  },
  [
    order({
      title: "Unit staircase",
      say: "One lesson's objective is a step; a unit's objectives are a staircase. Put this 3-week ecosystems unit in order.",
      learnSay: "Hi, I'm the substitute today! Mr. Drori is out, but he left the final room's lesson on the Chromebooks: objectives over time, and the Capstone.",
      learn: `<p>Language should <b>build</b> across a unit: from simpler to more complex functions, and from receptive to productive.</p>
<table><tr><th>Week</th><th>Function</th><th>Demand</th><th>Domains</th></tr>
<tr><td>1</td><td><b>Describe, classify</b></td><td><i>producer, consumer</i>; <i>is a type of</i></td><td>Listening, speaking</td></tr>
<tr><td>2</td><td><b>Explain</b> cause and effect</td><td><i>because, as a result, if…would</i></td><td>Speaking → writing</td></tr>
<tr><td>3</td><td><b>Argue</b> from evidence</td><td>claim + data + reasoning; <i>although</i>; <i>should, may</i></td><td>Reading → writing</td></tr></table>
<div class="lo-key">The pattern: describe → explain → argue · words → sentences → discourse · oral → written. Use your <b>Unit Map's “Language” section</b> as the backbone.</div>`,
      prompt: "Tap the weeks' language objectives in order.",
      items: [
        { t: "Describe and classify the parts of an ecosystem", s: "Week 1" },
        { t: "Explain how energy flows, using cause and effect", s: "Week 2" },
        { t: "Argue from evidence about human impact", s: "Week 3" },
      ],
      show: [2, 0, 1],
      cols: 3,
    }),
    choose({
      title: "The iELD / dELD bridge",
      say: "Integrated and designated ELD reinforce each other. Which designated ELD lesson fits how designated ELD works at our school?",
      learn: `<table><tr><th></th><th>Integrated ELD</th><th>Designated ELD</th></tr>
<tr><td><b>Who</b></td><td>Every content teacher</td><td>Our ELD teachers</td></tr>
<tr><td><b>Focus</b></td><td>Content + ELD standards in tandem</td><td>The ELD standards: <b>how English works</b></td></tr>
<tr><td><b>Content</b></td><td>The class's own subject</td><td>Our ELD curriculum, <b>National Geographic Lift</b></td></tr></table>
<p><b>At our school,</b> designated ELD uses <b>Lift</b> stories, articles and vocabulary, not content from science, math or other subjects: Intermediate ELD (levels 1–2), Advanced ELD (level 3), and support ELD on Wednesdays focused on reading comprehension, our focus this year.</p>
<div class="lo-key"><b>The bridge:</b> language students practice in designated ELD (like cause-and-effect connectors) is the same language they use in every class, and content teachers can call on it in their language objectives.</div>`,
      prompt: `<span class="kb-task"><b>Science (integrated):</b> Students will explain energy flow using <i>as a result</i> in partner talk and writing.</span>`,
      options: [
        "dELD: Students reteach the science lesson on food webs.",
        "dELD: Students practice cause-and-effect connectors (because, as a result, which caused) with a Lift story, then use them in a partner retell.",
        "dELD: Free reading time with no language focus.",
      ],
      answer: 1,
      right: "<b>Yes!</b> Designated ELD targets <b>how English works</b> using our Lift curriculum, and that same cause-and-effect language helps students in science. It's not reteaching another subject's content.",
    }),
    order({
      title: "The reclassification pathway",
      say: "Daily objectives add up! Trace how they lead to reclassification.",
      learn: `<p>Under <b>AB 2555</b> (signed September 27, 2026), the Summative ELPAC <b>Overall Level 4</b> is the only reclassification criterion. Daily, intentional language instruction is how students get there.</p>
<ul><li>Middle school LTELs often reach <b>oral</b> Level 4, but need <b>written</b> growth: plan writing-focused objectives regularly.</li>
<li>This year our ELPAC testing runs from <b>February through the end of March</b>, first thing in the morning (with snacks!).</li></ul>
<p><b>Long-term focus by group:</b> newcomers grow fast with visuals, L1 and frames · LTELs need academic writing and goal-setting · dually identified students' objectives align with their IEP language goals · RFEP students get light support and 4 years of monitoring.</p>`,
      prompt: "Tap the steps from daily lessons to reclassification.",
      items: [
        { t: "Daily language objectives in every class", s: "practice + feedback" },
        { t: "Growth in listening, speaking, reading and writing" },
        { t: "ELPAC Oral and Written scores rise" },
        { t: "Overall Level 4: reclassified!", s: "AB 2555" },
      ],
      show: [2, 0, 3, 1],
      cols: 4,
    }),
    write({
      title: "Capstone & commitment",
      say: "The Capstone: plan with language development in mind! Write one commitment you'll make with language objectives.",
      learn: `<p><b>🏆 Capstone: “Design the Lesson.”</b> For one real lesson you'll teach, plan:</p>
<table><tr><td>1. Content objective</td><td>6. E/X/B supports, plus one LTEL and one IEP adjustment</td></tr>
<tr><td>2. Your MLL Heart Student</td><td>7. A student-friendly “I can” + success criteria</td></tr>
<tr><td>3. An exemplar, with demands highlighted</td><td>8. Activities: modeling, essential talk, talk → write</td></tr>
<tr><td>4. DO + USE + HOW, anchored to an ELD standard</td><td>9. Exit ticket + two-row rubric + feedback</td></tr>
<tr><td>5. A check against the 3 criteria</td><td>10. Where it fits in the unit (and dELD)</td></tr></table>
<div class="lo-key">“Language objectives make language development <b>intentional</b> by identifying the language MLLs need alongside grade-level content. <b>Plan with language development in mind!</b>”</div>`,
      prompt: "Your <b>public commitment</b>: what's one thing you'll do with language objectives?",
      placeholder: "I will…",
      model: "Some commitments from colleagues:",
      check: [
        "“I'll write and post one language objective every day in my 2nd period.”",
        "“I'll write an exemplar before every major task.”",
        "“I'll add one structured talk routine where students must use the target language.”",
        "“I'll use a two-row rubric on my next assignment.”",
        "“I'll co-plan language objectives with our ELD teacher monthly.”",
      ],
      need: "Write your commitment, then compare",
    }),
    badge({
      title: "You're an Objective Architect!",
      say: "Congratulations! I'll let Mr. Drori know. You've reached the top of the Learning Objectives campus. Plan with language development in mind!",
      icon: "🏆",
      name: "Objective Architect",
      sub: "Room 16 · Objectives Over Time & the Capstone",
      html: `<ul class="lo-takeaways">
<li><b>Build language across units</b>: describe → explain → argue, oral → written.</li>
<li><b>Integrated + designated ELD</b> reinforce each other.</li>
<li>Daily objectives → <b>ELPAC growth</b> → <b>reclassification</b> (Overall Level 4).</li>
<li><b>Collaborate:</b> content, ELD and SPED teachers co-plan objectives.</li></ul>
<p class="lo-tip">🏆 Visit any rooms you missed. Every wing has its own lessons, and together they make the whole Capstone.</p>`,
    }),
  ]
);
