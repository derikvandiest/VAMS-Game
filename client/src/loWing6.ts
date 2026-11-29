/**
 * Learning Objectives campus, 🔧 6th Grade Wing: BUILDING BLOCKS (⭐⭐), Rooms 5–8.
 * Built from assets/Learning-Objectives-16-Room-Game-Blueprint.md and assets/Learning-Objectives-Rooms/Room-05…08.
 */
import aparicioPortrait from "./assets/aparicio_portrait.png";
import staufferPortrait from "./assets/stauffer_portrait.png";
import noroPortrait from "./assets/norori_portrait.png";
import gillettPortrait from "./assets/gillett_portrait.png";
import { badge, build, choose, multi, order, room, sort, write } from "./loKit";

const WING = "🔧 6th Grade Wing · Building Blocks ⭐⭐";
const REVIEW = `<p class="kb-rev"><b>Quick review:</b> a language objective = <span class="kb-f do">DO</span> (function) + <span class="kb-f use">USE</span> (demand) + <span class="kb-f how">HOW</span> (domain).</p>`;

// ---------------------------------------------------------------------------------------------------------------
// Room 5: Language Demands I: Words (Ms. Aparicio, 6th CSUN)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_05 = room(
  { roomId: "6th-csun-math", title: "Language Demands I: Words", kicker: `${WING} · Room 5 of 16 · with Ms. Aparicio`, teacher: "Ms. Aparicio", portrait: aparicioPortrait },
  [
    sort({
      title: "Word sort",
      say: "Not all words are equal! Sort each word into its type.",
      learnSay: "Welcome! I teach 6th grade math. The language demand is the specific language students need to USE. This room starts with WORDS.",
      learn: `<table><tr><th>Type</th><th>What it is</th><th>Examples</th></tr>
<tr><td><b>General academic</b></td><td>Used across subjects; rarely taught; high payoff</td><td><i>analyze, evidence, significant, process</i></td></tr>
<tr><td><b>Content-specific</b></td><td>Tied to one subject</td><td><i>photosynthesis, coefficient, amendment</i></td></tr>
<tr><td><b>Multiple-meaning</b></td><td>Everyday meaning ≠ academic meaning</td><td><i>table, mean, volume, cell, state</i></td></tr>
<tr><td><b>Signal words</b></td><td>Show how ideas connect: the logic of a text</td><td><i>because, however, as a result</i></td></tr></table>
<div class="lo-key">General academic words appear in <b>every</b> subject, so they're often the most valuable to teach.</div>`,
      options: ["General academic", "Content-specific", "Multiple-meaning", "Signal word"],
      select: true,
      cards: [
        { t: "<b>analyze</b>", a: 0 },
        { t: "<b>photosynthesis</b>", a: 1 },
        { t: "<b>table</b>", a: 2 },
        { t: "<b>however</b>", a: 3 },
        { t: "<b>evidence</b>", a: 0 },
        { t: "<b>coefficient</b>", a: 1 },
        { t: "<b>mean</b>", a: 2 },
        { t: "<b>as a result</b>", a: 3 },
      ],
    }),
    multi({
      title: "The essential few",
      say: "Less is more: teach 3–5 essential words in depth, not a list of 20. Tap the words that are truly essential for THIS task.",
      learn: `<p>To choose the essential 3–5 words, ask:</p>
<ol style="margin:6px 0;padding-left:20px"><li>Is it <b>essential</b> to understanding the concept or doing the task?</li><li>Is it a <b>general academic</b> word students will see again and again?</li><li>Will students need to <b>use</b> it (say or write it), not just recognize it?</li><li>Could it be taught <b>in context</b> instead? (Teach the rest during the lesson.)</li></ol>
<div class="kb-ex"><b>Example task (6th math):</b> “Explain whether the two ratios are equivalent.” → Essential: <i>ratio, equivalent, for every, because</i>. Not essential today: <i>proportional, unit rate</i> (they come later).</div>
<div class="lo-key">Find the words in the <b>exemplar answer</b>, the <b>text</b>, and your <b>Unit Map's Vocabulary</b> section.</div>`,
      prompt: `<span class="kb-task"><b>Task (7th science):</b> “Explain how a decrease in producers affects consumers in a food web.”</span>`,
      items: [
        { t: "producer", ok: true },
        { t: "chlorophyll", ok: false, why: "Interesting, but not needed for this task." },
        { t: "consumer", ok: true },
        { t: "latitude", ok: false, why: "Not part of this task." },
        { t: "decrease", ok: true, why: "A general academic word they'll use everywhere" },
        { t: "mitochondria", ok: false, why: "A different lesson!" },
        { t: "as a result", ok: true, why: "The signal word that carries the explanation" },
        { t: "biome", ok: false, why: "Not needed to explain this." },
      ],
      after: "Four essential words, taught in depth. The rest can wait or be taught in context.",
    }),
    sort({
      title: "Cognate café",
      say: "Many academic words have Spanish cousins! Which are true cognates, which are false friends, and which aren't cognates at all?",
      learn: `<ul><li><b>Cognates:</b> same origin, similar spelling and meaning: <i>analyze / analizar, conclusion / conclusión, equation / ecuación, democracy / democracia</i>.</li>
<li><b>False cognates</b> look alike but mean something else: <i>embarrassed ≠ embarazada</i> (pregnant), <i>actual</i> ≠ <i>actual</i> (current), <i>éxito</i> = success, not exit.</li>
<li><b>Not cognates</b>, so teach them directly: <i>slope = pendiente</i>, <i>amendment = enmienda</i>.</li></ul>
<p><b>Word parts</b> unlock thousands of words: prefixes (<i>un-, re-, bio-, geo-</i>), roots (<i>port, struct, graph</i>), suffixes (<i>-tion, -ology, -ment</i>).</p>`,
      options: ["True cognate", "False cognate", "Not a cognate"],
      cards: [
        { t: "evidence / evidencia", a: 0 },
        { t: "embarrassed / embarazada", a: 1, why: "embarazada means pregnant!" },
        { t: "slope / pendiente", a: 2 },
        { t: "energy / energía", a: 0 },
        { t: "actual / actual", a: 1, why: "in Spanish it means current" },
        { t: "variable / variable", a: 0 },
      ],
    }),
    sort({
      title: "Multiple-meaning mirror",
      say: "MLLs may know the everyday meaning of a word and miss the math one. In each sentence, which meaning is it?",
      learn: `<p><b>Multiple-meaning words</b> are hidden traps: a student may “know” the word, but the <b>wrong</b> meaning.</p>
<table><tr><th>Subject</th><th>Words to watch</th></tr>
<tr><td>Math</td><td><i>table, mean, volume, base, product, rate, plane, degree</i></td></tr>
<tr><td>Science</td><td><i>cell, matter, current, force, solution</i></td></tr>
<tr><td>Social studies</td><td><i>state, party, bill, court, depression</i></td></tr></table>
<p><b>Teach words in depth</b> (What Works Clearinghouse: <b>strong evidence</b>): say it → see it → connect it (cognate? word parts?) → a student-friendly definition → example and non-example → <b>use it</b> in talk and writing, then revisit all week.</p>`,
      options: ["Everyday meaning", "Math meaning"],
      cards: [
        { t: "“The <b>mean</b> of 4, 6 and 8 is 6.”", a: 1 },
        { t: "“Don't be <b>mean</b> to your sister.”", a: 0 },
        { t: "“Find the <b>volume</b> of the box.”", a: 1 },
        { t: "“Please turn down the <b>volume</b>.”", a: 0 },
        { t: "“Record the data in a <b>table</b>.”", a: 1 },
        { t: "“Put your books on the <b>table</b>.”", a: 0 },
      ],
      after: "Experience first, then label: let students use the concept, then attach the math word (Moschkovich).",
    }),
    badge({
      title: "You're a Word Wizard!",
      say: "Fantastic! Words are one level of the language demand. Visit Room 6 next door for sentences and discourse.",
      icon: "🧰",
      name: "Word Wizard",
      sub: "Room 5 · Language Demands I: Words",
      html: `<ul class="lo-takeaways">
<li>The <b>language demand</b> is the language students need to <b>USE</b>; words are one level of it.</li>
<li>Prioritize <b>general academic</b> and truly <b>essential</b> words: 3–5, not 20.</li>
<li>Teach them <b>in depth</b> with cognates, word parts and real use.</li>
<li>Watch for <b>multiple-meaning words</b> and false cognates.</li></ul>
<p class="lo-tip">🧰 <b>Language Demand Toolkit, part 1: Words.</b> Try it: list the essential 3–5 words for one of your lessons.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 6: Language Demands II: Sentences and Discourse (Mr. Stauffer, 6th LMU)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_06 = room(
  { roomId: "6th-lmu-science", title: "Language Demands II: Sentences & Discourse", kicker: `${WING} · Room 6 of 16 · with Mr. Stauffer`, teacher: "Mr. Stauffer", portrait: staufferPortrait },
  [
    sort({
      title: "The road map",
      say: "“If the content is the destination, the language demand is the road to get there!” Sort each demand onto its level of the road.",
      learnSay: "Welcome to the lab! I teach 6th grade science. Words aren't enough: students need sentences, and organized responses.",
      learn: `<p>Language demands come at <b>three levels</b>:</p>
<table><tr><th>Level</th><th>Examples</th></tr>
<tr><td><b>Words</b></td><td>academic vocabulary, precise adjectives (<i>gradual, devastating</i>), citation verbs (<i>argues, states</i>)</td></tr>
<tr><td><b>Sentences</b></td><td>complex sentences (<i>Although…</i>), connectors, noun phrases, past-tense verbs, prepositional phrases, subject-verb agreement</td></tr>
<tr><td><b>Discourse</b></td><td>how a whole response is organized: claim → evidence → reasoning; first → next → finally</td></tr></table>
<p>This is <b>Part II</b> of the CA ELD Standards, “Learning About How English Works”: <b>structuring cohesive texts</b>, <b>expanding and enriching ideas</b>, and <b>connecting and condensing ideas</b>.</p>`,
      options: ["Words", "Sentences", "Discourse"],
      cards: [
        { t: "the term <i>photosynthesis</i>", a: 0 },
        { t: "a complex sentence with <i>although</i>", a: 1 },
        { t: "claim → evidence → reasoning", a: 2 },
        { t: "past-tense verbs (<i>the colonists protested</i>)", a: 1 },
        { t: "steps in order: goal → materials → procedure", a: 2 },
        { t: "precise adjectives (<i>gradual</i>, <i>significant</i>)", a: 0 },
      ],
    }),
    build({
      title: "Sentence surgery",
      say: "Don't avoid complex sentences: unpack them! Operate on this juicy sentence from the CA ELA/ELD Framework.",
      learn: `<p>Lily Wong Fillmore found that ELs' language progress <b>stalls</b> without complex text. So <b>unpack</b> one juicy sentence per text instead of simplifying it:</p>
<ol style="margin:6px 0;padding-left:20px"><li>What is it mostly about?</li><li>Find the <b>main clause</b> and the <b>connector</b> (what does it signal?).</li><li>Spot <b>dense noun phrases</b> that pack in a lot of meaning.</li><li><b>Paraphrase</b> it: same meaning, everyday words.</li><li>Reuse the structure in a new sentence.</li></ol>
<div class="kb-ex"><b>Practice example:</b> “<b>When</b> the drought reduced the plants, <b>the deer population</b> declined.” → connector <i>when</i> = time/cause · noun phrase <i>the deer population</i> · paraphrase: “Fewer plants meant fewer deer.”</div>`,
      prompt: `<span class="kb-task">“Although many countries are addressing pollution, environmental degradation continues to create devastating human health problems each year.”</span>`,
      lead: "Unpacked:",
      slots: [
        { name: "Although = ", options: ["contrast (even though)", "time order", "a list"], ok: [0], hint: "It means one thing is true, but something else is too." },
        { name: "Dense noun phrase", options: ["environmental degradation", "many countries", "each year"], ok: [0], hint: "Which two words pack in a whole idea (the environment being damaged)?" },
        { name: "Paraphrase", options: ["Even though countries are trying to fix pollution, it still makes many people sick every year.", "Countries have fixed pollution, so people are healthy.", "Pollution is caused by health problems."], ok: [0], hint: "Keep the contrast: they're trying, but…" },
      ],
      end: "",
      after: "Then reuse the structure: “<b>Although</b> ___, ___.” Amplify, don't simplify.",
    }),
    order({
      title: "Connector ladder",
      say: "Connectors grow in complexity across proficiency levels. Climb the ladder: tap from Emerging, to Expanding, to Bridging.",
      learn: `<p>The CA ELD Standards (grade 7, Part II.2b, linking ideas) show connectors growing across levels:</p>
<table><tr><th>Emerging</th><th>Expanding</th><th>Bridging</th></tr>
<tr><td>everyday words: <i>at the end, next</i></td><td><i>for example, as a result, on the other hand</i></td><td><i>for instance, in addition, consequently</i></td></tr></table>
<p><b>Sentence frames</b> make demands concrete:</p>
<table><tr><th>Do</th><th>Don't</th></tr>
<tr><td>Match the frame to the function and demand</td><td>Hand out random frames</td></tr>
<tr><td>Offer frames at <b>different levels</b></td><td>Give everyone one rigid frame</td></tr>
<tr><td>Treat them as <b>starters</b>; <b>fade</b> them over time</td><td>Require exact frame use forever</td></tr></table>`,
      prompt: "Tap the connectors from Emerging → Expanding → Bridging.",
      items: [
        { t: "next", s: "Emerging" },
        { t: "as a result", s: "Expanding" },
        { t: "consequently", s: "Bridging" },
      ],
      show: [1, 2, 0],
      cols: 3,
      after: "Same thinking (cause and effect) at every level; the <b>language</b> grows more academic.",
    }),
    order({
      title: "Discourse puzzle",
      say: "Discourse is how a whole response is organized. Put the parts of an argument in order.",
      learn: `<table><tr><th>Genre / task</th><th>Discourse structure</th></tr>
<tr><td><b>Argument</b></td><td>Claim → evidence → reasoning → (counterclaim → rebuttal) → conclusion</td></tr>
<tr><td><b>Explanation</b></td><td>Phenomenon → cause(s) → effect(s) → summary</td></tr>
<tr><td><b>Procedure</b></td><td>Goal → materials → ordered steps</td></tr>
<tr><td><b>Summary</b></td><td>Main idea → key details → concluding statement</td></tr>
<tr><td><b>Math explanation</b></td><td>Answer → steps → justification (“I know this is correct because…”)</td></tr></table>
<div class="lo-key">Discourse isn't just paragraph format: it's the <b>logic</b> of the genre.</div>`,
      prompt: "“Was the Bill of Rights necessary?” Tap the parts of a strong argument in order.",
      items: [{ t: "Claim" }, { t: "Evidence" }, { t: "Reasoning" }, { t: "Counterclaim" }, { t: "Conclusion" }],
      show: [2, 4, 0, 3, 1],
      cols: 5,
      after: "Name the discourse demand in your objective when the task is a whole response, e.g. “…using a claim, two pieces of evidence and reasoning.”",
    }),
    badge({
      title: "You're a Sentence Surgeon!",
      say: "Great work, scientist! Words + sentences + discourse: now your Language Demand Toolkit is complete.",
      icon: "🩺",
      name: "Sentence Surgeon",
      sub: "Room 6 · Language Demands II: Sentences & Discourse",
      html: `<ul class="lo-takeaways">
<li>Demands come at three levels: <b>words, sentences, discourse</b>.</li>
<li><b>Part II</b> of the CA ELD Standards describes how English works: cohesion, expanding ideas, connecting and condensing.</li>
<li><b>Unpack</b> complex sentences instead of avoiding them.</li>
<li>Frames are <b>flexible starters</b> at different levels, and they fade over time.</li></ul>
<p class="lo-tip">🧰 <b>Language Demand Toolkit, part 2: Sentences &amp; Discourse.</b> Try it: for one task, name 2 sentence-level demands and 1 discourse demand.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 7: The Formula: DO + USE + HOW (Mr. Norori, 6th UCLA)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_07 = room(
  { roomId: "6th-ucla-humanities", title: "The Formula: DO + USE + HOW", kicker: `${WING} · Room 7 of 16 · with Mr. Norori`, teacher: "Mr. Norori", portrait: noroPortrait },
  [
    sort({
      title: "Name that piece",
      say: "Every language objective has three pieces. Is each piece the DO, the USE, or the HOW?",
      learnSay: "Hey, welcome in! I teach 6th grade humanities. This room puts it all together into one formula.",
      learn: `<p>Three steps (deck, slides 10 and 15):</p>
<table><tr><th>Step</th><th>Ask</th><th>It's the…</th></tr>
<tr><td>1</td><td>What will students <b>DO</b> with language?</td><td><span class="kb-f do">function</span> (explain, compare…)</td></tr>
<tr><td>2</td><td>What language do they need to <b>USE</b>?</td><td><span class="kb-f use">demand</span> (words, structures, frames)</td></tr>
<tr><td>3</td><td><b>HOW</b> will they use it?</td><td><span class="kb-f how">domain</span> (speaking, writing…)</td></tr></table>
<div class="kb-ex">Students will <span class="kb-f do">compare</span> two characters <span class="kb-f use">using academic vocabulary and a sentence frame</span> <span class="kb-f how">in speaking and writing</span>. (deck example)</div>
<div class="lo-key">HOW is the <b>domain</b>, not the activity: “in a gallery walk” is an activity.</div>`,
      options: ["DO (function)", "USE (demand)", "HOW (domain)"],
      cards: [
        { t: "explain", a: 0 },
        { t: "using <i>if…then</i> and <i>probably</i>", a: 1 },
        { t: "in a lab notebook entry", a: 2 },
        { t: "summarize", a: 0 },
        { t: "using “Somebody-Wanted-But-So-Then”", a: 1 },
        { t: "to a partner, then in writing", a: 2 },
      ],
    }),
    build({
      title: "The formula machine",
      say: "Your turn to build one! Pick a DO, a USE and a HOW that fit this 6th grade social studies task.",
      learn: `<p>Build an objective step by step. <b>The pieces have to fit each other</b> and the task:</p>
<table><tr><th>Grade / subject</th><th>DO + USE + HOW</th></tr>
<tr><td>6th Math</td><td>Students will <b>describe</b> equivalent ratios <b>using <i>for every</i> and <i>per</i></b> <b>to a partner and on a double number line</b>.</td></tr>
<tr><td>7th Science</td><td>Students will <b>explain</b> how energy flows <b>using <i>because</i> and <i>as a result</i></b> <b>in a labeled diagram and two sentences</b>.</td></tr>
<tr><td>8th Science</td><td>Students will <b>predict</b> the outcome <b>using <i>if…then</i> and <i>probably</i></b> <b>in a lab notebook entry</b>.</td></tr></table>
<div class="lo-key">Mismatches are a red flag: <i>sequence</i> + <i>whereas</i> doesn't fit (whereas is for comparing).</div>`,
      prompt: `<span class="kb-task"><b>Task:</b> “How were Mesopotamia and Egypt alike and different?”</span>`,
      lead: "Students will",
      slots: [
        { name: "DO", options: ["compare Mesopotamia and Egypt", "understand Mesopotamia and Egypt", "sequence Mesopotamia and Egypt"], ok: [0], hint: "“Alike and different” asks for which function? (And “understand” isn't observable.)" },
        { name: "USE", options: ["using first, next, finally", "using both, whereas and unlike", "using academic language"], ok: [1], hint: "Pick the language that fits comparing, and is specific." },
        { name: "HOW", options: ["in a gallery walk", "in a Venn diagram and two written sentences", "by learning about Egypt"], ok: [1], hint: "HOW is a domain (writing, speaking…), not an activity." },
      ],
      after: "That's a complete objective: a function that fits the task, specific language for it, and a real domain.",
    }),
    sort({
      title: "Fix the formula",
      say: "These objectives are each missing one piece. Which one is missing?",
      learn: `<p>When an objective feels incomplete, check each piece:</p>
<ul><li><b>No DO?</b> It names words or a domain, but not what students do with the language.</li>
<li><b>No USE?</b> It doesn't name the specific words, structure or frame.</li>
<li><b>No HOW?</b> It doesn't say whether students speak, write, read or listen.</li></ul>
<div class="kb-ex"><b>Fixing one:</b> “Students will compare cells.” → add USE and HOW: “Students will compare plant and animal cells <b>using <i>both</i> and <i>whereas</i></b> <b>in a written paragraph</b>.”</div>
<p>You'll also see variations like <b>SWBAT</b> (“Students Will Be Able To”) or student-friendly <b>“I can”</b> statements. They all work if they include the three pieces.</p>`,
      options: ["Missing DO", "Missing USE", "Missing HOW"],
      cards: [
        { t: "Students will compare plant and animal cells in writing.", a: 1 },
        { t: "Students will explain how energy flows using <i>because</i> and <i>as a result</i>.", a: 2 },
        { t: "Students will use the words <i>numerator</i> and <i>denominator</i> with a partner.", a: 0 },
        { t: "Students will describe the properties of matter to a partner.", a: 1 },
        { t: "Students will argue whether teens need more sleep using “I claim… According to…”.", a: 2 },
      ],
      cols: 1,
    }),
    write({
      title: "Build your own",
      say: "Now write one! Use the formula for this content objective.",
      learn: `<p>Turning a content objective into a language objective:</p>
<table><tr><th>Content objective</th><th>DO</th><th>USE</th><th>HOW</th></tr>
<tr><td>Identify the main idea of an informational text.</td><td>summarize</td><td>“The text is mostly about ___. One key detail is ___.”</td><td>writing</td></tr>
<tr><td>Understand the water cycle.</td><td>sequence / explain</td><td><i>evaporation, condensation</i>; <i>first, then, after that</i></td><td>labeled diagram + oral</td></tr></table>
<div class="lo-key">Name the <b>most important</b> language: the key structure, 2–4 key words, and the frame if you give one. One clear objective beats three vague ones.</div>`,
      prompt: `<span class="kb-task"><b>Content objective:</b> Students will compare two fractions.</span> Write the language objective: Students will [DO] [USE] [HOW].`,
      placeholder: "Students will…",
      model: "Students will <b>compare</b> two fractions <b>using <i>greater than / less than</i>, <i>because</i>, and the terms <i>numerator</i> and <i>denominator</i></b> <b>with a partner and in two written sentences</b>.",
      check: ["Did yours name a function students DO?", "Did it name specific words or a frame to USE?", "Did it say HOW (speaking, writing…)?"],
    }),
    badge({
      title: "You're a Formula Builder!",
      say: "Awesome! DO + USE + HOW is a planning tool, not a chore: it makes you plan the language.",
      icon: "🧮",
      name: "Formula Builder",
      sub: "Room 7 · The Formula: DO + USE + HOW",
      html: `<div class="kb-ex" style="font-size:16px;text-align:center">Students will <span class="kb-f do">[DO]</span> + <span class="kb-f use">[USE]</span> + <span class="kb-f how">[HOW]</span></div>
<ul class="lo-takeaways"><li><b>DO</b> = function · <b>USE</b> = demand · <b>HOW</b> = domain.</li>
<li>The pieces must <b>fit the task and each other</b>.</li>
<li>Name the <b>most important</b> language, not every word.</li>
<li>Start from your <b>curriculum and Unit Map</b>, then add what's missing.</li></ul>
<p class="lo-tip">🧮 <b>Formula Card</b> earned. Try it: write a DO + USE + HOW objective for a lesson you'll teach soon.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 8: The Quality Check (Ms. Gillett, 6th USC)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_08 = room(
  { roomId: "6th-usc-english", title: "The Quality Check", kicker: `${WING} · Room 8 of 16 · with Ms. Gillett`, teacher: "Ms. Gillett", portrait: gillettPortrait },
  [
    sort({
      title: "The inspector's desk",
      say: "You're the inspector! Diagnose each objective: is it strong, or what's wrong with it?",
      learnSay: "Welcome! I teach 6th grade English. Writing an objective is step one. Now let's check its quality.",
      learn: `${REVIEW}<p>An effectively written language objective (deck, slides 14 and 18):</p>
<table><tr><th>Criterion</th><th>Ask</th></tr>
<tr><td><b>1. Connects to the lesson task</b> (function)</td><td>Does it name what students DO with language in <b>this</b> task?</td></tr>
<tr><td><b>2. Names the language</b> (demand)</td><td>Does it name <b>specific</b> words, structures or frames?</td></tr>
<tr><td><b>3. Gives opportunities to use it</b> (domain)</td><td>Will students <b>actually practice</b> it, in a meaningful way?</td></tr></table>
<p><b>Common mistakes:</b> it's an <b>activity</b> (“do a jigsaw”), it's <b>content only</b> (“learn about volcanoes”), or the demand is <b>vague</b> (“use academic language”).</p>`,
      options: ["✅ Strong", "Vague demand", "It's an activity", "Content only"],
      cards: [
        { t: "Students will use academic language to discuss the story.", a: 1 },
        { t: "Students will do a jigsaw on volcanoes.", a: 2 },
        { t: "Students will learn about the Constitution.", a: 3 },
        { t: "Students will discuss the theme using “The author's message is ___ because ___” in a small group.", a: 0 },
        { t: "Students will complete a Venn diagram.", a: 2 },
      ],
      cols: 1,
    }),
    sort({
      title: "More mistakes to catch",
      say: "Four more common mistakes. Match each objective to what's wrong with it.",
      learn: `<table><tr><th>Mistake</th><th>Weak</th><th>Fix</th></tr>
<tr><td><b>Not measurable</b></td><td>“Students will understand…”</td><td>Observable verbs: explain, write, compare</td></tr>
<tr><td><b>Vocabulary only</b></td><td>“Students will learn 10 words.”</td><td>Use the words <b>for a function</b> in a domain</td></tr>
<tr><td><b>Too many</b></td><td>4 language objectives in one lesson</td><td>Focus on <b>one</b> (maybe two)</td></tr>
<tr><td><b>Misaligned</b></td><td>The objective says “write,” the lesson is all discussion</td><td>Line up objective, activity and assessment</td></tr></table>
<div class="lo-key">Specific and measurable: if you can't <b>see or hear</b> it, you can't assess it.</div>`,
      options: ["Not measurable", "Vocabulary only", "Too many", "Misaligned"],
      cards: [
        { t: "Students will understand fractions.", a: 0 },
        { t: "Students will learn 10 vocabulary words.", a: 1 },
        { t: "Four language objectives are posted for one 50-minute lesson.", a: 2 },
        { t: "The objective says “write an argument,” but the lesson has no writing time.", a: 3 },
      ],
      cols: 1,
    }),
    build({
      title: "Curriculum check",
      say: "Curriculum objectives need checking too! This math learning goal has a function, but it's missing two criteria. Add them.",
      learn: `<p>Deck, slide 16: <i>“Some of our curriculum has the language objective built into the content objective. Check the criteria and adjust accordingly.”</i></p>
<div class="kb-ex"><b>Example:</b> “Describe how a character changes.” ✅ function (<i>describe</i>) · ❌ no demand · ❌ no domain → add “<b>using <i>at first… but later…</i> and trait words</b> <b>in a partner discussion</b>.”</div>
<p><b>The “Would a visitor know?” test:</b> could a visitor tell what students are <b>doing</b> with language, which <b>words and structures</b> they use, <b>how</b> they use it, and what <b>evidence</b> you'll collect?</p>`,
      prompt: `<span class="kb-task"><b>Curriculum learning goal:</b> “Explain how to use a ratio table to solve a problem.” ✅ Function: <i>explain</i></span>`,
      lead: "Explain how to use a ratio table to solve a problem",
      slots: [
        { name: "Add the demand", options: ["using academic language", "using “For every ___, there are ___” and “I multiplied by ___ because ___”", "using a worksheet"], ok: [1], hint: "Be specific: name the frames." },
        { name: "Add the domain", options: ["to a partner, then in writing", "in a jigsaw", "quietly"], ok: [0], hint: "Which domains will students actually use?" },
      ],
      after: "Now it meets all 3 criteria: function ✅ demand ✅ domain ✅.",
    }),
    choose({
      title: "Let's share",
      say: "Peer review makes objectives stronger. Your partner reads you their objective. What's the most helpful thing to ask?",
      learn: `<p><b>“Let's Share” protocol</b> (deck, slide 18):</p>
<ol style="margin:6px 0;padding-left:20px"><li>Partner A <b>reads</b> their objective aloud.</li><li>Partner B <b>checks each criterion</b>: “I see the function ___. I see the demand ___. I see the domain ___.”</li><li>Partner B asks <b>one question</b>, like “What evidence will you collect?” or “Which frame will you give?”</li><li>Partner A <b>revises</b>. Then switch.</li></ol>
<table><tr><th>Score</th><th>Quality rubric</th></tr>
<tr><td><b>3 Strong</b></td><td>Clear function, specific demand, meaningful domain; aligned to the activity and assessment</td></tr>
<tr><td><b>2 Developing</b></td><td>2 of 3 criteria, or a vague demand</td></tr>
<tr><td><b>1 Beginning</b></td><td>An activity or content only</td></tr></table>`,
      prompt: `<span class="kb-task">“Students will explain how volcanoes form using <i>when, because</i> and <i>as a result</i> in a discussion and a written summary.”</span>`,
      options: ["“Looks great to me!”", "“What evidence will you collect, and which frame will you give?”", "“Could you add three more language objectives?”"],
      answer: 1,
      right: "<b>Yes!</b> It meets the 3 criteria, so the best question pushes on <b>alignment</b>: the evidence and the support. One focused objective beats four.",
    }),
    badge({
      title: "You're a Quality Inspector!",
      say: "Wonderful! Specific, observable, aligned: that's a strong objective. Check your curriculum's objectives too!",
      icon: "✅",
      name: "Quality Inspector",
      sub: "Room 8 · The Quality Check",
      html: `<ul class="lo-takeaways">
<li><b>3 criteria:</b> connects to the task (function) · names the language (demand) · real chances to use it (domain).</li>
<li>Watch for activities, content only, vague demands, unmeasurable verbs, too many objectives and misalignment.</li>
<li><b>Check curriculum objectives</b> and add what's missing.</li>
<li><b>Peer review</b> makes objectives stronger.</li></ul>
<p class="lo-tip">✅ <b>3-Criteria Checklist</b> earned. Try it: revise one of your own objectives so it meets all 3.</p>`,
    }),
  ]
);
