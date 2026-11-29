/**
 * Learning Objectives campus, 🎯 7th Grade Wing: APPLYING (⭐⭐⭐), Rooms 9–12.
 * Built from assets/Learning-Objectives-16-Room-Game-Blueprint.md and assets/Learning-Objectives-Rooms/Room-09…12.
 */
import martinezPortrait from "./assets/martinez_portrait.png";
import somozaPortrait from "./assets/somoza_portrait.png";
import bakooPortrait from "./assets/bakoo_portrait.png";
import weberPortrait from "./assets/weber_portrait.png";
import { badge, build, choose, multi, order, room, sort, write } from "./loKit";

const WING = "🎯 7th Grade Wing · Applying ⭐⭐⭐";

// ---------------------------------------------------------------------------------------------------------------
// Room 9: Plan Backward: The Exemplar Response (Ms. Martinez, 7th CSUN)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_09 = room(
  { roomId: "7th-csun-math", title: "Plan Backward: The Exemplar Response", kicker: `${WING} · Room 9 of 16 · with Ms. Martinez`, teacher: "Ms. Martinez", portrait: martinezPortrait },
  [
    order({
      title: "Let's try it",
      say: "Start at the end! Put the four planning steps from our deck in order.",
      learnSay: "Welcome! I teach 7th grade math. If you know what a great answer sounds like, you know the language students need. Let's plan backward.",
      learn: `<p>The <b>“Let's Try It”</b> process (deck, slide 16):</p>
<table><tr><th>Step</th><th>What to do</th></tr>
<tr><td><b>1</b></td><td>Choose a lesson and identify the <b>content objective</b></td></tr>
<tr><td><b>2</b></td><td><b>Write an exemplar student response</b> for the task, and notice the function and language it uses. Keep your <b>MLL Heart Student</b> in mind</td></tr>
<tr><td><b>3</b></td><td>Use the <b>formula</b> (DO + USE + HOW) to write the language objective</td></tr>
<tr><td><b>4</b></td><td><b>Check it</b> against the 3 criteria</td></tr></table>
<div class="lo-key">This is <b>backward design</b> (Wiggins &amp; McTighe): goals → evidence → learning activities.</div>`,
      prompt: "Tap the steps in order.",
      items: [{ t: "Identify the content objective" }, { t: "Write an exemplar student response" }, { t: "Write the language objective with the formula" }, { t: "Check it against the 3 criteria" }],
      show: [2, 0, 3, 1],
      cols: 4,
    }),
    multi({
      title: "Your MLL Heart Student",
      say: "Plan for one real student, not an imaginary “average” one. Which details belong in your Heart Student's profile?",
      learn: `<p>Your <b>MLL Heart Student</b> is one focal student whose real needs guide your planning (deck, slide 16):</p>
<table><tr><th>Profile element</th><th>Example</th></tr>
<tr><td>Typology</td><td>Long-term EL, 7th grade, 7 years as an EL</td></tr>
<tr><td>ELPAC</td><td>Oral <b>Level 4</b>, Written <b>Level 2</b></td></tr>
<tr><td>Strengths</td><td>Strong speaker, funny, loves soccer, bilingual</td></tr>
<tr><td>Needs</td><td>Academic writing, complex sentences, citing evidence</td></tr>
<tr><td>What helps</td><td>Talk before writing, frames, a partner</td></tr></table>
<div class="lo-key">Planning for one real student makes the language demands <b>concrete</b>, and everyone benefits.</div>`,
      prompt: "Tap everything that belongs in the profile.",
      items: [
        { t: "Typology (newcomer, LTEL…)", ok: true },
        { t: "ELPAC levels (oral, written)", ok: true },
        { t: "Their strengths and interests", ok: true },
        { t: "What they need, and what helps", ok: true },
        { t: "Their name posted on the board", ok: false, why: "Keep it private: it's a planning tool." },
        { t: "The class average score", ok: false, why: "Plan for a real student, not the “average.”" },
      ],
    }),
    sort({
      title: "Exemplar highlighter",
      say: "Here's the exemplar I wrote for my task. Highlight the demands: is each part a word, a sentence structure, or the organization?",
      learn: `<p><b>The exemplar reveals the demand.</b> Write a strong grade-level answer, then highlight what it uses:</p>
<div class="kb-ex"><b>Task (7th science):</b> “What would happen if the rabbits disappeared?”<br><i>“<b>If</b> the rabbits disappeared, the foxes <b>would</b> have less food, <b>so</b> their <b>population</b> would probably <b>decrease</b>. <b>As a result</b>, …”</i></div>
<table><tr><th>Level</th><th>In the exemplar</th></tr>
<tr><td><b>Words</b></td><td><i>population, decrease, herbivores</i>; <i>probably</i></td></tr>
<tr><td><b>Sentences</b></td><td><i>if…would</i>; connectors <i>so, because, as a result</i></td></tr>
<tr><td><b>Organization</b></td><td>change → effect → ripple effect</td></tr></table>`,
      prompt: `<span class="kb-task"><b>Task:</b> “Explain whether 3/4 or 5/8 is greater.” <b>Exemplar:</b> <i>“3/4 is greater than 5/8. First, I changed 3/4 to 6/8 so that both fractions have the same denominator. Since 6/8 is more than 5/8, 3/4 is greater.”</i></span>`,
      options: ["Word", "Sentence structure", "Organization"],
      cards: [
        { t: "<i>denominator</i>", a: 0 },
        { t: "“…<i>so that</i> both fractions have…” (a purpose clause)", a: 1 },
        { t: "“<i>Since</i> 6/8 is more than 5/8, …” (a reason clause)", a: 1 },
        { t: "Answer first → the steps → why it's correct", a: 2 },
        { t: "<i>greater than</i>", a: 0 },
      ],
      cols: 2,
    }),
    build({
      title: "From exemplar to objective",
      say: "Now turn what you highlighted into the language objective.",
      learn: `<p>From the rabbit exemplar, the objective writes itself:</p>
<div class="kb-ex">Students will <b>explain and predict</b> the effects of a change in a food web <b>using <i>if…would</i> and <i>so, because, as a result</i></b> <b>in a partner discussion and a written paragraph</b>.</div>
<p><b>Bonus:</b> write the exemplar at <b>three levels</b> to plan your differentiation:</p>
<table><tr><td><b>Emerging</b></td><td>“If rabbits go away, foxes have less food.”</td></tr>
<tr><td><b>Expanding</b></td><td>“If the rabbits disappeared, the foxes would have less food, so they would decrease.”</td></tr>
<tr><td><b>Bridging</b></td><td>“…the fox population would likely decline, while the grass would increase.”</td></tr></table>`,
      prompt: "Use the fraction exemplar you just highlighted.",
      lead: "Students will",
      slots: [
        { name: "DO", options: ["understand fractions", "justify which fraction is greater", "copy the answer"], ok: [1], hint: "What did the exemplar DO? It proved an answer." },
        { name: "USE", options: ["using academic language", "using greater than, denominator, so that and since", "using first, next, finally only"], ok: [1], hint: "Use the words and structures you highlighted." },
        { name: "HOW", options: ["on page 45", "to a partner and in writing", "in a gallery walk"], ok: [1], hint: "HOW = the domain(s)." },
      ],
      after: "Every piece came straight from the exemplar. That's why writing it first is worth it: it <b>reveals hidden demands</b>.",
    }),
    badge({
      title: "You're a Backward Planner!",
      say: "Excellent! Write the exemplar first, and keep your Heart Student in mind. Your curriculum's notes and Unit Map help too.",
      icon: "🔙",
      name: "Backward Planner",
      sub: "Room 9 · Plan Backward: The Exemplar Response",
      html: `<ul class="lo-takeaways">
<li><b>Write the exemplar first</b>: it shows you the language students need.</li>
<li>Plan for your <b>MLL Heart Student</b>, a real student, not an average.</li>
<li>Exemplars at <b>three levels</b> (E/X/B) set up your differentiation.</li>
<li>Use <b>curriculum supports</b>: Illustrative Math's “Access for English Learners” notes and the Unit Map.</li></ul>
<p class="lo-tip"><b>Try it:</b> for an upcoming task, write the exemplar, highlight it, and write the language objective it reveals.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 10: Anchoring Objectives in the CA ELD Standards (Mr. Somoza, 7th LMU)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_10 = room(
  { roomId: "7th-lmu-humanities", title: "Anchoring Objectives in the CA ELD Standards", kicker: `${WING} · Room 10 of 16 · with Mr. Somoza`, teacher: "Mr. Somoza", portrait: somozaPortrait },
  [
    sort({
      title: "Standards navigator",
      say: "Language objectives are anchored in the CA ELD Standards. Find the Part I strand behind each task.",
      learnSay: "Hey, welcome in! I teach 7th grade humanities. Language objectives aren't invented from scratch: they're anchored in the CA ELD Standards.",
      learn: `<table><tr><th>Part</th><th>Strands</th></tr>
<tr><td><b>Part I: Interacting in Meaningful Ways</b></td><td><b>Collaborative:</b> 1 exchanging ideas · 2 written exchanges · <b>3 supporting opinions &amp; persuading</b> · 4 adapting language<br><b>Interpretive:</b> 5 listening actively · <b>6 reading/viewing closely</b> · 7–8 evaluating and analyzing language choices<br><b>Productive:</b> <b>9 presenting</b> · <b>10 writing</b> · <b>11 justifying/arguing</b> · <b>12 selecting language resources</b></td></tr>
<tr><td><b>Part II: How English Works</b></td><td>Structuring cohesive texts · expanding and enriching ideas · connecting and condensing ideas</td></tr>
<tr><td><b>Part III</b></td><td>Foundational literacy skills</td></tr></table>
<div class="lo-key">In <b>integrated ELD</b>, content teachers use these <b>in tandem</b> with content standards.</div>`,
      options: ["I.3 Supporting opinions", "I.6 Reading closely", "I.9 Presenting", "I.10 Writing", "I.11 Justifying/arguing", "I.12 Selecting language"],
      select: true,
      cards: [
        { t: "A partner debate where students persuade each other", a: 0 },
        { t: "Reading an article closely to explain cause and effect", a: 1 },
        { t: "Giving a short presentation to the class", a: 2 },
        { t: "Writing a summary of a chapter", a: 3 },
        { t: "Defending a claim with text evidence", a: 4 },
        { t: "Choosing precise words like <i>gradual</i> instead of <i>slow</i>", a: 5 },
      ],
    }),
    multi({
      title: "Level lens",
      say: "Each standard is written at three levels. Look through the lens: what CHANGES from Emerging to Bridging?",
      learn: `<p><b>Part I.11 Justifying/arguing</b> (grade 7):</p>
<table><tr><th>Emerging</th><th>Expanding</th><th>Bridging</th></tr>
<tr><td>Justify opinions with <b>some</b> textual evidence, <b>substantial</b> support</td><td>…with <b>relevant</b> evidence, <b>moderate</b> support</td><td>…with <b>detailed and relevant</b> evidence, <b>light</b> support</td></tr>
<tr><td>Familiar modals (<i>can, may</i>)</td><td>A variety of familiar modals</td><td><b>Nuanced</b> modals</td></tr></table>
<div class="lo-key">Notice the pattern: across levels the <b>cognitive task stays rigorous</b>. What changes is the <b>complexity of the language</b> and the <b>amount of support</b>.</div>`,
      prompt: "Tap everything that changes across the levels.",
      items: [
        { t: "The amount of support (substantial → light)", ok: true },
        { t: "How complex the language is", ok: true },
        { t: "The thinking task (justifying)", ok: false, why: "It stays rigorous at every level." },
        { t: "How detailed the evidence is", ok: true },
        { t: "The grade-level content", ok: false, why: "Same content goal for everyone." },
        { t: "Modals: from can/may to nuanced ones", ok: true },
      ],
    }),
    build({
      title: "Anchor it",
      say: "Anchor this objective: which Part I strand and which Part II process does it come from?",
      learn: `<p><b>How to anchor an objective (5 steps):</b></p>
<ol style="margin:6px 0;padding-left:20px"><li>Start with the content standard and the task</li><li>Name the <b>function</b> (e.g., argue)</li><li>Find the matching <b>Part I strand</b> (e.g., I.11 justifying/arguing)</li><li>Find the <b>Part II process</b> that matches the demand (e.g., II.2b linking ideas: <i>for example, as a result</i>)</li><li>Read the level descriptors for <b>your students' levels</b>, then write the objective and supports</li></ol>
<div class="lo-key">Students see a student-friendly objective. The standard codes guide <b>your</b> planning.</div>`,
      prompt: `<span class="kb-task">“Students will <b>justify</b> their position on later school start times using text evidence, modals (<i>should, may</i>) and connectors (<i>as a result, for example</i>) in a written paragraph.”</span>`,
      lead: "Anchors:",
      slots: [
        { name: "Part I", options: ["I.5 Listening actively", "I.11 Justifying/arguing", "I.9 Presenting"], ok: [1], hint: "What is the student doing with the evidence?" },
        { name: "Part II", options: ["II.2b Linking ideas (as a result, for example)", "Part III foundational skills", "None needed"], ok: [0], hint: "Which part of the demand is about connecting ideas?" },
      ],
      after: "<b>Level adjustments:</b> Emerging: some evidence, <i>can/may</i>, frames · Expanding: relevant evidence, <i>as a result</i> · Bridging: detailed evidence, nuanced modals, <i>consequently</i>.",
    }),
    sort({
      title: "Integrated or designated?",
      say: "Both integrated and designated ELD use language objectives, with different focuses. Which is each?",
      learn: `<table><tr><th></th><th>Integrated ELD</th><th>Designated ELD</th></tr>
<tr><td><b>Focus standards</b></td><td>Content standards, with ELD standards in tandem</td><td><b>ELD standards</b></td></tr>
<tr><td><b>The objective…</b></td><td>supports learning and showing <b>content</b></td><td>targets <b>how English works</b>, using content from students' classes</td></tr>
<tr><td><b>Example</b></td><td>Science: explain energy flow using <i>as a result</i></td><td>dELD: practice cause-effect connectors using the science text</td></tr></table>
<p><b>At our school,</b> designated ELD uses National Geographic <b>Lift</b>: Intermediate ELD (levels 1–2), Advanced ELD (level 3), and support ELD on Wednesdays for reading comprehension.</p>`,
      options: ["Integrated ELD", "Designated ELD"],
      cards: [
        { t: "Science class: Students will explain energy flow using <i>as a result</i> in partner talk and writing.", a: 0 },
        { t: "Students will combine clauses with <i>because, as a result, which caused</i> using sentences from their science text.", a: 1 },
        { t: "Math class: Students will justify a solution using “I know ___ because ___” to a partner.", a: 0 },
        { t: "Students will practice modals (<i>may, should, must</i>) to soften claims, using the history article they read.", a: 1 },
      ],
      cols: 1,
    }),
    badge({
      title: "You're a Standards Anchor!",
      say: "Great work! Same rigor, different support: that's what the ELD Standards are built on.",
      icon: "⚓",
      name: "Standards Anchor",
      sub: "Room 10 · Anchoring Objectives in the CA ELD Standards",
      html: `<ul class="lo-takeaways">
<li>Anchor objectives in <b>Part I</b> (what students do, in 3 modes) and <b>Part II</b> (how English works).</li>
<li>Each standard has <b>Emerging, Expanding, Bridging</b> levels: same rigor, different support.</li>
<li><b>Integrated ELD</b> = content standards + ELD standards in tandem; <b>designated ELD</b> = ELD standards as the focus.</li>
<li>Find your students' levels on their <b>ELPAC</b> reports, plus your own classroom evidence.</li></ul>
<p class="lo-tip"><b>Try it:</b> name the Part I strand and Part II process behind one of your objectives.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 11: One Objective, Every Learner (Ms. Bakoo, 7th UCLA)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_11 = room(
  { roomId: "7th-ucla-science", title: "One Objective, Every Learner", kicker: `${WING} · Room 11 of 16 · with Ms. Bakoo`, teacher: "Ms. Bakoo", portrait: bakooPortrait },
  [
    sort({
      title: "The proficiency ladder",
      say: "Here are three versions of one objective. Which proficiency level is each written for?",
      learnSay: "Welcome! I teach 7th grade science. Same destination, different roads: one rigorous goal, with the support that each learner needs.",
      learn: `<p>The <b>content goal stays grade-level</b> for everyone (EL Roadmap Principle 2). The <b>language support</b> changes:</p>
<table><tr><th>Level</th><th>Example (7th science: photosynthesis)</th></tr>
<tr><td><b>Emerging</b></td><td>Explain how plants make food using a <b>labeled diagram, a word bank</b> and “Plants use ___ to make ___,” <b>with a partner</b></td></tr>
<tr><td><b>Expanding</b></td><td>Explain it using <i>because</i> and <i>as a result</i>, <b>to a partner and in two sentences</b></td></tr>
<tr><td><b>Bridging</b></td><td>Explain and justify it using <b>complex sentences and precise vocabulary</b> in a paragraph</td></tr></table>
<div class="lo-key">Two ways to do it: <b>tiered objectives</b> (E/X/B versions), or <b>one objective with tiered supports</b> (frames, word banks, partners).</div>`,
      prompt: "All three explain the connection between the French and Indian War and the American Revolution.",
      options: ["Emerging", "Expanding", "Bridging"],
      cards: [
        { t: "…using cause/effect connectives (<i>because, as a result</i>) by speaking with a partner and writing two sentences.", a: 1 },
        { t: "…and justify it using complex sentences, citation verbs and precise vocabulary in a discussion and a paragraph.", a: 2 },
        { t: "…one cause, using a word bank and the frame “One cause was ___ because ___,” by speaking with a partner.", a: 0 },
      ],
      cols: 1,
      after: "Same content. Same function (<b>explain</b>). Different language complexity and support.",
    }),
    sort({
      title: "Rigor check",
      say: "Amplify, don't simplify! These are versions for Emerging students. Did each keep the rigor, or water it down?",
      learn: `<table><tr><th>Stays the same ✅</th><th>Can change 🔄</th></tr>
<tr><td>The grade-level <b>content goal</b></td><td>The amount of <b>scaffolding</b></td></tr>
<tr><td>The <b>thinking</b> (explain, argue, analyze)</td><td>How complex the language is (phrases → sentences → paragraphs)</td></tr>
<tr><td>Access to the <b>same text or task</b></td><td>Frames, word banks, visuals, organizers, <b>L1</b> for planning</td></tr>
<tr><td>High <b>expectations</b></td><td>Talk first; product length or format</td></tr></table>
<div class="lo-key"><b>Fail</b> = the task got easier or changed. <b>Pass</b> = the same concept, with more support.</div>`,
      options: ["✅ Keeps rigor", "❌ Watered down"],
      cards: [
        { t: "Students will copy the definition of photosynthesis.", a: 1 },
        { t: "Students will explain photosynthesis using a labeled diagram, a word bank and “Plants use ___ to make ___.”", a: 0 },
        { t: "Students will color the parts of a plant.", a: 1 },
        { t: "Students will sequence the steps of photosynthesis using picture cards and <i>first, then, finally</i>, orally with a partner.", a: 0 },
      ],
      cols: 1,
    }),
    sort({
      title: "Student profile match",
      say: "“EL” isn't one group. Match each student to the support that helps most.",
      learn: `<table><tr><th>Profile</th><th>What helps</th></tr>
<tr><td><b>Newcomer, literate in L1</b></td><td>L1 texts and glossaries, cognates, a same-language partner; content stays grade-level</td></tr>
<tr><td><b>Interrupted schooling (SIFE)</b></td><td>Visuals, realia, manipulatives, oral first; foundational literacy <b>alongside</b> grade-level content</td></tr>
<tr><td><b>Long-term EL (LTEL)</b></td><td>Push <b>academic writing</b> and complex sentences; don't over-scaffold speaking</td></tr>
<tr><td><b>Dually identified</b> (EL + IEP)</td><td>ELD supports <b>plus</b> IEP accommodations; goals aligned with LAGOS</td></tr>
<tr><td><b>Reclassified (RFEP)</b></td><td>Light support for discipline-specific language; monitored for 4 years</td></tr></table>`,
      options: ["L1 texts, cognates, same-language partner", "Visuals, manipulatives, oral first", "Push academic writing and complex sentences", "ELD supports plus IEP accommodations", "Light support, monitored 4 years"],
      select: true,
      cards: [
        { t: "Newcomer who reads well in Spanish", a: 0 },
        { t: "Student with interrupted schooling", a: 1 },
        { t: "Long-term EL, strong speaker", a: 2 },
        { t: "EL with an IEP", a: 3 },
        { t: "Recently reclassified student", a: 4 },
      ],
      cols: 1,
    }),
    sort({
      title: "Accommodation or modification?",
      say: "For MLLs, we almost always want accommodations. Sort each support.",
      learn: `<table><tr><th>Accommodation (the usual goal)</th><th>Modification (rare; documented)</th></tr>
<tr><td>Changes <b>how</b> students access or show learning</td><td>Changes <b>what</b> students are expected to learn</td></tr>
<tr><td>Same standard and objective</td><td>A different standard (e.g., through an IEP)</td></tr>
<tr><td>Frames, word banks, oral responses, extra time</td><td>A lower-grade standard</td></tr></table>
<p><b>Avoid labels:</b> use flexible groups, offer supports to everyone (“use the frame if it helps”), and never announce levels out loud.</p>`,
      options: ["Accommodation", "Modification"],
      cards: [
        { t: "A sentence frame", a: 0 },
        { t: "Answering orally instead of in writing", a: 0 },
        { t: "Grading against a 5th grade standard in 7th grade", a: 1 },
        { t: "A bilingual word bank", a: 0 },
        { t: "Fewer and easier standards than classmates", a: 1 },
        { t: "Extra time", a: 0 },
      ],
    }),
    badge({
      title: "You're a Ladder Builder!",
      say: "Wonderful! One rigorous goal, many supports. And remember to fade the supports as students grow.",
      icon: "📏",
      name: "Ladder Builder",
      sub: "Room 11 · One Objective, Every Learner",
      html: `<ul class="lo-takeaways">
<li><b>One rigorous goal, many supports.</b> Amplify, don't simplify.</li>
<li>Differentiate with <b>tiered objectives</b> or <b>one objective + tiered supports</b>.</li>
<li>Different profiles need <b>different</b> supports; LTELs need academic writing.</li>
<li>Use <b>accommodations</b>, not modifications; <b>fade</b> supports and avoid labels.</li></ul>
<p class="lo-tip">📏 <b>Proficiency Ladder</b> earned. Try it: differentiate one objective for E, X and B without lowering the content.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 12: Objectives Across the Content Areas (Mrs. Weber, 7th USC)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_12 = room(
  { roomId: "7th-usc-english", title: "Objectives Across the Content Areas", kicker: `${WING} · Room 12 of 16 · with Mrs. Weber`, teacher: "Mrs. Weber", portrait: weberPortrait },
  [
    sort({
      title: "Trap finder",
      say: "Every subject has its own language, and its own traps for MLLs. Which subject does each trap belong to?",
      learnSay: "Welcome to my classroom! I teach 7th grade English. Mathematicians, scientists and historians all use language differently.",
      learn: `<table><tr><th>Subject</th><th>Common functions</th><th>Typical demands and traps</th></tr>
<tr><td>🔢 <b>Math</b></td><td>explain, justify, interpret</td><td>multiple meanings (<i>table, mean</i>); word order: “5 <b>less than</b> x” = x − 5</td></tr>
<tr><td>🔬 <b>Science</b></td><td>explain, predict, argue from evidence</td><td><b>passive voice</b> (<i>the water is heated</i>); cause-effect connectors; data language</td></tr>
<tr><td>🏛️ <b>Social studies</b></td><td>sequence, analyze sources, argue</td><td>past tense; <b>sourcing</b> language; <i>state, party, bill</i></td></tr>
<tr><td>📚 <b>ELA</b></td><td>summarize, analyze, interpret</td><td><b>idioms and figurative language</b>; shades of meaning</td></tr>
<tr><td>🎨 <b>PE / arts / electives</b></td><td>sequence, describe, give instructions</td><td><b>imperatives</b> (<i>hold, place, stretch</i>); sequence words</td></tr></table>`,
      options: ["Math", "Science", "Social studies", "ELA", "PE / electives"],
      select: true,
      cards: [
        { t: "“5 <b>less than</b> x” means x − 5", a: 0 },
        { t: "Passive voice: “The solution <b>was heated</b>.”", a: 1 },
        { t: "<i>state, party, bill</i> mean something new here", a: 2 },
        { t: "Idioms: “It's raining cats and dogs.”", a: 3 },
        { t: "Imperatives: “<b>Bend</b> your knees, <b>follow</b> through.”", a: 4 },
      ],
      cols: 1,
    }),
    build({
      title: "Subject doors: history",
      say: "Step through the history door. Build an objective that fits how historians use language.",
      learn: `<p><b>Disciplinary literacy:</b> experts in each subject read and write differently (Shanahan &amp; Shanahan; Reading Like a Historian).</p>
<table><tr><th>Subject</th><th>Sample objective</th></tr>
<tr><td>Math</td><td>Students will <b>interpret</b> slope in context using “The ___ represents ___ per ___” in writing.</td></tr>
<tr><td>Science</td><td>Students will <b>predict</b> what happens to a food web using <i>if…then</i> and <i>as a result</i> in a partner discussion.</td></tr>
<tr><td>ELA</td><td>Students will <b>summarize</b> a chapter using “Somebody-Wanted-But-So-Then” in writing.</td></tr>
<tr><td>PE</td><td>Students will <b>give instructions</b> for a layup using <i>first, next, then, finally</i> to a teammate.</td></tr></table>
<div class="lo-key">Historians <b>source</b> documents: who wrote it, when, and why?</div>`,
      prompt: `<span class="kb-task"><b>Task:</b> Read a soldier's letter from 1776 and discuss what it tells us.</span>`,
      lead: "Students will",
      slots: [
        { name: "DO", options: ["analyze a primary source", "color a map", "learn about 1776"], ok: [0], hint: "What do historians do with a letter?" },
        { name: "USE", options: ["using if…then and probably", "using “The author was ___, so they might believe ___”", "using first, next, finally"], ok: [1], hint: "Pick the sourcing language historians use." },
        { name: "HOW", options: ["in a small-group discussion", "by finishing the packet", "in a gallery walk"], ok: [0], hint: "The task says discuss: which domain?" },
      ],
    }),
    choose({
      title: "Math corner",
      say: "This math objective ignores a multiple-meaning word that will trip up MLLs. Which revision fixes it?",
      learn: `<p>Math is full of <b>multiple-meaning words</b> (<i>mean, table, volume, product, base</i>) and <b>word-order traps</b> (<i>5 less than x</i>). A strong math objective <b>names</b> the language students need and plans for the trap:</p>
<ul><li>Use the math term in a <b>frame</b> students say and write</li><li>Contrast the <b>everyday</b> and <b>math</b> meanings (with a picture on the word wall)</li><li>Have students <b>explain</b> or <b>justify</b>, not just compute</li></ul>
<div class="kb-ex"><b>Example:</b> “Students will justify whether two ratios are equivalent using ‘For every ___, there are ___’ and <i>because</i>, to a partner and in writing.”</div>`,
      prompt: `<span class="kb-task"><b>Original:</b> “Students will find the mean of a data set.”</span>`,
      options: [
        "Students will find the mean quickly.",
        "Students will explain how they found the mean (the average, not “unkind”) using “The mean is ___ because ___” in writing.",
        "Students will learn what mean means.",
      ],
      answer: 1,
      right: "<b>Yes!</b> It plans for the trap (<i>mean</i> ≠ unkind), names the frame, and has students <b>explain</b> in writing.",
    }),
    write({
      title: "Swap shop",
      say: "Trade with a colleague! Adapt this science objective to YOUR subject.",
      learn: `<p><b>The formula works in every subject:</b> keep DO + USE + HOW, and swap in your discipline's function and language.</p>
<p><b>Grade-level team move:</b> agree on <b>one shared language function</b> per month (e.g., “October = cause and effect”) so students practice it in <b>every</b> class. Word Generation found that discussing the same academic words across subjects drove word learning.</p>
<div class="kb-ex"><b>Science original:</b> Students will <b>predict</b> what happens to a food web using <i>if…then</i> and <i>as a result</i> in a partner discussion.</div>`,
      prompt: "Adapt the science objective (predict, <i>if…then</i>, <i>as a result</i>, partner discussion) to your own subject.",
      placeholder: "Students will predict…",
      model: "<b>Math:</b> Students will <b>predict</b> how the total cost changes if the number of tickets doubles using <i>if…then</i> and <i>as a result</i> with a partner.<br><b>ELA:</b> Students will <b>predict</b> what the character will do next using <i>if…then</i> and text evidence in a partner discussion.<br><b>History:</b> Students will <b>predict</b> how the colonists would react to a new tax using <i>if…then</i> and <i>as a result</i> in a small group.",
    }),
    badge({
      title: "You're a Content Connector!",
      say: "Fantastic! Every subject has its own language, and every teacher is a language teacher.",
      icon: "🔗",
      name: "Content Connector",
      sub: "Room 12 · Objectives Across the Content Areas",
      html: `<ul class="lo-takeaways">
<li><b>Every subject has its own language</b>: functions, demands and traps.</li>
<li>Use the <b>formula</b> with your subject's functions and demands.</li>
<li><b>Anticipate traps:</b> multiple meanings, word order, passive voice, sourcing.</li>
<li><b>Collaborate across subjects</b> on shared academic language.</li></ul>
<p class="lo-tip"><b>Try it:</b> write two objectives for your subject, and name one language trap you'll address.</p>`,
    }),
  ]
);
