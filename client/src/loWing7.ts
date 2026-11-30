/**
 * Learning Objectives campus, 🎯 7th Grade Wing: APPLYING (⭐⭐⭐), Rooms 9–12.
 * Built from assets/Learning-Objectives-16-Room-Game-Blueprint.md and assets/Learning-Objectives-Rooms/Room-09…12.
 */
import martinezPortrait from "./assets/martinez_portrait.png";
import somozaPortrait from "./assets/somoza_portrait.png";
import bakooPortrait from "./assets/bakoo_portrait.png";
import weberPortrait from "./assets/weber_portrait.png";
import { assignmentKicker } from "./lessonEngine";
import { badge, build, choose, connect, game, multi, order, room, sort, write } from "./loKit";


// ---------------------------------------------------------------------------------------------------------------
// Room 9: Plan Backward: The Exemplar Response (Ms. Martinez, 7th CSUN)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_09 = room(
  { roomId: "7th-csun-math", title: "Plan Backward: The Exemplar Response", kicker: assignmentKicker(7), teacher: "Ms. Martinez", portrait: martinezPortrait },
  [
    order({
      title: "Let's try it",
      say: "Start at the end! Put the four planning steps in order.",
      learnSay: "If you know what a great answer sounds like, you know the language students need. Let's plan backward.",
      learn: `<p>The <b>“Let's Try It”</b> process:</p>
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
    game({
      title: "Exemplar highlighter",
      say: "Here's the exemplar I wrote for my task. Highlight the demands: is each part a word, a sentence structure, or the organization?",
      learn: `<p><b>The exemplar reveals the demand.</b> Write a strong grade-level answer, then highlight what it uses:</p>
<div class="kb-ex"><b>Task (7th science):</b> “What would happen if the rabbits disappeared?”<br><i>“<b>If</b> the rabbits disappeared, the foxes <b>would</b> have less food, <b>so</b> their <b>population</b> would probably <b>decrease</b>. <b>As a result</b>, …”</i></div>
<table><tr><th>Level</th><th>In the exemplar</th></tr>
<tr><td><b>Words</b></td><td><i>population, decrease</i>; <i>probably</i></td></tr>
<tr><td><b>Sentences</b></td><td><i>if…would</i>; connectors <i>so, as a result</i></td></tr>
<tr><td><b>Organization</b></td><td>change → effect → ripple effect</td></tr></table>`,
      prompt: `<span class="kb-task"><b>Task:</b> “Explain whether 3/4 or 5/8 is greater.” <b>Exemplar:</b> <i>“3/4 is greater than 5/8. First, I changed 3/4 to 6/8 so that both fractions have the same denominator. Since 6/8 is more than 5/8, 3/4 is greater.”</i></span>`,
      options: ["Word", "Sentence structure", "Organization"],
      rounds: [
        { t: "<i>denominator</i>", a: 0 },
        { t: "“…<i>so that</i> both fractions have…” (a purpose clause)", a: 1 },
        { t: "“<i>Since</i> 6/8 is more than 5/8, …” (a reason clause)", a: 1 },
        { t: "Answer first → the steps → why it's correct", a: 2 },
        { t: "<i>greater than</i>", a: 0 },
      ],
    }),
    build({
      title: "From exemplar to objective",
      say: "Now turn what you highlighted into the language objective.",
      learn: `<p>From the rabbit exemplar, the objective writes itself:</p>
<div class="kb-ex">Students will <b>explain and predict</b> the effects of a change in a food web <b>using <i>if…would</i>, <i>so</i> and <i>as a result</i></b> <b>in a partner discussion and a written paragraph</b>.</div>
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
      icon: "⏪",
      name: "Backward Planner",
      sub: "Plan Backward: The Exemplar Response",
      html: `<ul class="lo-takeaways">
<li><b>Write the exemplar first</b>: it shows you the language students need.</li>
<li>Plan for your <b>MLL Heart Student</b>, a real student, not an average.</li>
<li>Exemplars at <b>three levels</b> (E/X/B) set up your differentiation.</li>
<li>Use <b>curriculum supports</b>: Illustrative Mathematics' supports for multilingual learners and the Unit Map.</li></ul>
<p class="lo-tip"><b>Try it:</b> for an upcoming task, write the exemplar, highlight it, and write the language objective it reveals.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 10: Anchoring Objectives in the CA ELD Standards (Mr. Somoza, 7th LMU), played as three quick-fire games
// ---------------------------------------------------------------------------------------------------------------
const MODES = `<div class="ls-modes">
<div class="ls-c"><b>🤝 A. Collaborative</b>talking and writing <i>with</i> others<ol><li>Exchanging ideas</li><li>Writing together</li><li>Supporting opinions &amp; persuading</li><li>Adapting language</li></ol></div>
<div class="ls-i"><b>👀 B. Interpretive</b>understanding what we hear and read<ol start="5"><li>Listening actively</li><li>Reading closely</li><li>Evaluating language choices</li><li>Analyzing language choices</li></ol></div>
<div class="ls-p"><b>🎤 C. Productive</b>creating our own speech and writing<ol start="9"><li>Presenting</li><li>Writing</li><li>Justifying &amp; arguing</li><li>Selecting language resources</li></ol></div></div>`;

export const ROOM_10 = room(
  { roomId: "7th-lmu-humanities", title: "Anchoring Objectives in the CA ELD Standards", kicker: assignmentKicker(7), teacher: "Mr. Somoza", portrait: somozaPortrait },
  [
    game({
      title: "Game 1: Mode Match",
      say: "Here we go! Game 1: every task lives in one of three MODES. Read each card and tap its mode. First-try answers build your streak!",
      learnSay: "Today the ELD Standards are a GAME! Language objectives are anchored in these standards. First, the map.",
      learn: `<p>The CA ELD Standards have <b>three parts</b>. <b>Part I: Interacting in Meaningful Ways</b> is what students <b>do</b> with language, in three modes with 4 standards each:</p>
${MODES}
<p><b>Part II: How English Works</b> = building texts, expanding ideas, connecting ideas · <b>Part III</b> = foundational reading skills.</p>`,
      options: ["🤝 Collaborative", "👀 Interpretive", "🎤 Productive"],
      rounds: [
        { t: "Partners debate which character made the better choice", a: 0, why: "Dialogue with others = collaborative." },
        { t: "Students read a short story closely to find clues", a: 1, why: "Understanding a text = interpretive." },
        { t: "A student gives a 2-minute presentation", a: 2, why: "Creating speech = productive." },
        { t: "Students listen to a read-aloud and answer questions", a: 1, why: "Listening to understand = interpretive." },
        { t: "A small group builds on each other's ideas", a: 0, why: "Exchanging ideas = collaborative." },
        { t: "Students write a summary of the story", a: 2, why: "Creating writing = productive." },
      ],
      after: "Collaborative = <b>with</b> others · Interpretive = <b>understanding</b> · Productive = <b>creating</b>.",
    }),
    game({
      title: "Game 2: Standard Detective",
      say: "Game 2! Each card describes what students are doing. Find the standard behind it.",
      learn: `<p><b>Part I</b> (the 12 standards in the three modes):</p>
${MODES}
<p><b>Part II: Learning About How English Works</b></p>
<div class="ls-modes">
<div class="ls-c"><b>A. Structuring texts</b>1. Text structure · 2. Cohesion: linking ideas (<i>as a result, for example</i>)</div>
<div class="ls-i"><b>B. Expanding ideas</b>3. Verbs · 4. Noun phrases (<i>the scruffy dog with a red collar</i>) · 5. Adding details</div>
<div class="ls-p"><b>C. Connecting ideas</b>6. Combining clauses (<i>although, because</i>) · 7. Condensing ideas</div></div>`,
      rounds: [
        { t: "Students justify their opinion with evidence from the story", options: ["I.11 Justifying & arguing", "I.5 Listening actively", "I.4 Adapting language"], a: 0, why: "Backing up an opinion with evidence is Part I.11." },
        { t: "A student picks <i>furious</i> instead of <i>mad</i>", options: ["I.9 Presenting", "I.12 Selecting language resources", "I.1 Exchanging ideas"], a: 1, why: "Choosing precise words is Part I.12." },
        { t: "Students talk differently to the principal than to a friend", options: ["I.4 Adapting language choices", "I.6 Reading closely", "II.3 Verbs"], a: 0, why: "Adjusting to the audience is Part I.4." },
        { t: "Students link two ideas with <i>as a result</i>", options: ["II.4 Noun phrases", "I.5 Listening actively", "II.2 Cohesion: linking ideas"], a: 2, why: "Connecting words that link ideas across a text are Part II.2." },
        { t: "“the dog” becomes “the scruffy dog with a red collar”", options: ["II.4 Noun phrases", "II.6 Combining clauses", "I.10 Writing"], a: 0, why: "Expanding a noun phrase is Part II.4." },
        { t: "Two ideas are joined with <i>although</i> to show contrast", options: ["II.7 Condensing ideas", "II.6 Combining clauses", "I.8 Analyzing language"], a: 1, why: "Combining clauses to connect ideas is Part II.6." },
      ],
      after: "When you write an objective, find its <b>Part I</b> standard (what students do) and its <b>Part II</b> standard (the language they use).",
    }),
    game({
      title: "Game 3: Level Up!",
      say: "Game 3! Every standard has three levels. Listen to each student and tap their level: Emerging, Expanding or Bridging?",
      learn: `<p>Every standard is written at <b>three levels</b>. The <b>thinking stays rigorous</b> at every level; what grows is the <b>language</b>, while the <b>support</b> shrinks.</p>
<div class="ls-ladder">
<div></div><div class="h e">Emerging<br><small>substantial support</small></div><div class="h x">Expanding<br><small>moderate support</small></div><div class="h b">Bridging<br><small>light support</small></div>
<div><b>Linking words</b></div><div class="e"><i>next, at the end</i></div><div class="x"><i>as a result, for example</i></div><div class="b"><i>consequently, in addition</i></div>
<div><b>Inference verbs</b></div><div class="e"><i>shows that, based on</i></div><div class="x"><i>suggests that, leads to</i></div><div class="b"><i>indicates that, influences</i></div>
<div><b>Modals</b></div><div class="e"><i>can, may</i></div><div class="x"><i>possibly, likely, could</i></div><div class="b"><i>certainly, should, might</i></div>
<div><b>Evidence</b></div><div class="e">some evidence</div><div class="x">relevant evidence</div><div class="b">detailed, relevant evidence</div></div>`,
      options: ["Emerging", "Expanding", "Bridging"],
      rounds: [
        { t: "“<b>Next</b>, the water goes up.”", a: 0, why: "An everyday linking word: Emerging." },
        { t: "“The text <b>suggests that</b> she was nervous.”", a: 1, why: "A more varied inference verb: Expanding." },
        { t: "“<b>Consequently</b>, the population declined.”", a: 2, why: "An academic transition: Bridging." },
        { t: "“It <b>can</b> be true.”", a: 0, why: "A familiar modal: Emerging." },
        { t: "“<b>As a result</b>, the plants died.”", a: 1, why: "A varied connector: Expanding." },
        { t: "“The evidence <b>indicates that</b> the drought <b>influenced</b> the harvest.”", a: 2, why: "Precise academic verbs: Bridging." },
      ],
      after: "Same rigorous thinking at every level. Plan the <b>support</b> (frames, word banks, partners) to match each level.",
    }),
    badge({
      title: "You're a Standards Champion!",
      say: "WOW! Three games, and you crushed them! Same rigor, different support: that's what the ELD Standards are all about. Go use them!",
      icon: "🏅",
      name: "Standards Champion",
      sub: "Anchoring Objectives in the CA ELD Standards",
      html: `<ul class="lo-takeaways">
<li><b>Part I</b> = what students do with language, in 3 modes: <b>collaborative, interpretive, productive</b> (12 standards).</li>
<li><b>Part II</b> = how English works: structuring texts, expanding ideas, connecting ideas.</li>
<li>Every standard has <b>Emerging, Expanding, Bridging</b> levels: same rigor, different support.</li></ul>
<p class="lo-tip"><b>Try it:</b> name the Part I and Part II standards behind one of your objectives. Want a quick reference? Ask Mr. Guerrero for his CA ELD Standards handout!</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 11: One Objective, Every Learner (Ms. Bakoo, 7th UCLA)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_11 = room(
  { roomId: "7th-ucla-science", title: "One Objective, Every Learner", kicker: assignmentKicker(7), teacher: "Ms. Bakoo", portrait: bakooPortrait },
  [
    sort({
      title: "The proficiency ladder",
      say: "Here are three versions of one objective. Which proficiency level is each written for?",
      learnSay: "Same destination, different roads: one rigorous goal, with the support that each learner needs.",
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
    game({
      title: "Rigor check",
      say: "Amplify, don't simplify! These are versions for Emerging students. Did each keep the rigor, or water it down?",
      learn: `<table><tr><th>Stays the same ✅</th><th>Can change 🔄</th></tr>
<tr><td>The grade-level <b>content goal</b></td><td>The amount of <b>scaffolding</b></td></tr>
<tr><td>The <b>thinking</b> (explain, argue, analyze)</td><td>How complex the language is (phrases → sentences → paragraphs)</td></tr>
<tr><td>Access to the <b>same text or task</b></td><td>Frames, word banks, visuals, organizers, <b>L1</b> for planning</td></tr>
<tr><td>High <b>expectations</b></td><td>Talk first; product length or format</td></tr></table>
<div class="lo-key"><b>Fail</b> = the task got easier or changed. <b>Pass</b> = the same concept, with more support.</div>`,
      options: ["✅ Keeps rigor", "❌ Watered down"],
      rounds: [
        { t: "Students will copy the definition of photosynthesis.", a: 1 },
        { t: "Students will explain photosynthesis using a labeled diagram, a word bank and “Plants use ___ to make ___.”", a: 0 },
        { t: "Students will color the parts of a plant.", a: 1 },
        { t: "Students will explain the steps of photosynthesis using picture cards and <i>first, then, as a result</i>, orally with a partner.", a: 0 },
      ],
    }),
    connect({
      title: "Learner & support match",
      say: "Connect! Tap each learner, then the support that helps most.",
      learn: `<table><tr><th>Profile</th><th>What helps</th></tr>
<tr><td><b>Newcomer, literate in L1</b></td><td>L1 texts and glossaries, cognates, a same-language partner; content stays grade-level</td></tr>
<tr><td><b>Interrupted schooling (SIFE)</b></td><td>Visuals, realia, manipulatives, oral first; foundational literacy <b>alongside</b> grade-level content</td></tr>
<tr><td><b>Long-term EL (LTEL)</b></td><td>Push <b>academic writing</b> and complex sentences; don't over-scaffold speaking</td></tr>
<tr><td><b>Dually identified</b> (EL + IEP)</td><td>ELD supports <b>plus</b> IEP accommodations; goals aligned with LAGOS</td></tr>
<tr><td><b>Reclassified (RFEP)</b></td><td>Light support for discipline-specific language; monitored for 4 years</td></tr></table>`,
      pairs: [
        ["Newcomer who reads in Spanish", "L1 texts + cognates"],
        ["Interrupted schooling (SIFE)", "Visuals, manipulatives, oral first"],
        ["Long-term EL", "Push academic writing"],
        ["EL with an IEP", "ELD supports + IEP accommodations"],
        ["Recently reclassified", "Light support, 4-year monitoring"],
      ],
      after: "MLLs aren't one group: match the support to the learner.",
    }),
    badge({
      title: "You're a Ladder Builder!",
      say: "Wonderful! One rigorous goal, many supports. And remember to fade the supports as students grow.",
      icon: "📏",
      name: "Ladder Builder",
      sub: "One Objective, Every Learner",
      html: `<ul class="lo-takeaways">
<li><b>One rigorous goal, many supports.</b> Amplify, don't simplify.</li>
<li>Differentiate with <b>tiered objectives</b> or <b>one objective + tiered supports</b>.</li>
<li><b>Rigor check:</b> keep the content goal, the thinking and the task; change the support.</li>
<li>Different profiles need <b>different</b> supports; LTELs need academic writing.</li></ul>
<p class="lo-tip">📏 <b>Proficiency Ladder</b> earned. Try it: differentiate one objective for E, X and B without lowering the content.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 12: Objectives Across the Content Areas (Mrs. Weber, 7th USC)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_12 = room(
  { roomId: "7th-usc-english", title: "Objectives Across the Content Areas", kicker: assignmentKicker(7), teacher: "Mrs. Weber", portrait: weberPortrait },
  [
    game({
      title: "Trap finder",
      say: "Quick-fire round! Every subject has its own language, and its own traps for MLLs. Which subject does each trap belong to?",
      learnSay: "Mathematicians, scientists and historians all use language differently. Here's what to watch for in each subject.",
      learn: `<table><tr><th>Subject</th><th>Common functions</th><th>Typical demands and traps</th></tr>
<tr><td>🔢 <b>Math</b></td><td>explain, justify, interpret</td><td>multiple meanings (<i>table, mean</i>); word order: “5 <b>less than</b> x” = x − 5</td></tr>
<tr><td>🔬 <b>Science</b></td><td>explain, predict, argue from evidence</td><td><b>passive voice</b> (<i>the water is heated</i>); cause-effect connectors; data language</td></tr>
<tr><td>🏛️ <b>Social studies</b></td><td>sequence, analyze sources, argue</td><td>past tense; <b>sourcing</b> language; <i>state, party, bill</i></td></tr>
<tr><td>📚 <b>ELA</b></td><td>summarize, analyze, interpret</td><td><b>idioms and figurative language</b>; shades of meaning</td></tr></table>
<div class="lo-key"><b>Every subject has its own language</b>, so every teacher is a language teacher.</div>`,
      options: ["🔢 Math", "🔬 Science", "🏛️ Social studies", "📚 ELA"],
      rounds: [
        { t: "“5 <b>less than</b> x” means x − 5", a: 0, why: "Word order flips in math." },
        { t: "Passive voice: “The solution <b>was heated</b>.”", a: 1, why: "Lab reports love the passive voice." },
        { t: "<i>state, party, bill</i> mean something new here", a: 2, why: "Everyday words, civic meanings." },
        { t: "Idioms: “It's raining cats and dogs.”", a: 3, why: "Figurative language doesn't mean what the words literally say." },
        { t: "<i>mean, table, product</i> are not what they seem", a: 0, why: "Multiple-meaning words." },
      ],
    }),
    build({
      title: "Subject doors: history",
      say: "Step through the history door. Build an objective that fits how historians use language.",
      learn: `<p><b>Disciplinary literacy:</b> experts in each subject read and write differently (Shanahan &amp; Shanahan; Reading Like a Historian). The formula <b>DO + USE + HOW</b> works everywhere: swap in your subject's function and language.</p>
<table><tr><th>Subject</th><th>Sample objective</th></tr>
<tr><td>Math</td><td>Students will <b>interpret</b> slope in context using “The ___ represents ___ per ___” in writing.</td></tr>
<tr><td>Science</td><td>Students will <b>predict</b> what happens to a food web using <i>if…then</i> and <i>as a result</i> in a partner discussion.</td></tr>
<tr><td>ELA</td><td>Students will <b>summarize</b> a chapter using “Somebody-Wanted-But-So-Then” in writing.</td></tr></table>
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
<div class="lo-key"><b>Team move:</b> agree on one shared language function a month (e.g., “October = cause and effect”) so students practice it in <b>every</b> class.</div>`,
      prompt: `<span class="kb-task"><b>Original:</b> “Students will find the mean of a data set.”</span>`,
      options: [
        "Students will find the mean quickly.",
        "Students will explain how they found the mean (the average, not “unkind”) using “The mean is ___ because ___” in writing.",
        "Students will learn what mean means.",
      ],
      answer: 1,
      right: "<b>Yes!</b> It plans for the trap (<i>mean</i> ≠ unkind), names the frame, and has students <b>explain</b> in writing.",
    }),
    badge({
      title: "You're a Content Connector!",
      say: "Fantastic! Every subject has its own language, and every teacher is a language teacher.",
      icon: "🔗",
      name: "Content Connector",
      sub: "Objectives Across the Content Areas",
      html: `<ul class="lo-takeaways">
<li><b>Every subject has its own language</b>: functions, demands and traps.</li>
<li>Use the <b>formula</b> (DO + USE + HOW) with your subject's functions and demands.</li>
<li><b>Anticipate traps:</b> multiple meanings, word order, passive voice, sourcing.</li>
<li><b>Math:</b> plan for multiple-meaning words, and have students explain, not just compute.</li></ul>
<p class="lo-tip"><b>Try it:</b> write two objectives for your subject, and name one language trap you'll address.</p>`,
    }),
  ]
);
