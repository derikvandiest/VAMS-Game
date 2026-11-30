/**
 * Learning Objectives campus, 🏆 8th Grade Wing: MASTERY (⭐⭐⭐⭐), Rooms 13–16 (with the Capstone).
 * Built from assets/Learning-Objectives-16-Room-Game-Blueprint.md and assets/Learning-Objectives-Rooms/Room-13…16.
 */
import kurisuPortrait from "./assets/kurisu_portrait.png";
import ramirezPortrait from "./assets/ramirez_portrait.png";
import { assignmentKicker } from "./lessonEngine";
import { SUB_PORTRAIT } from "./substitute";
import { badge, build, choose, connect, game, order, room } from "./loKit";


// ---------------------------------------------------------------------------------------------------------------
// Room 13: Translanguaging & Biliteracy (substitute for Ms. Rae, 8th CSUN, on the Chromebooks)
// Built from assets/Translanguaging-and-Biliteracy-Room-Blueprint.md (García / CUNY-NYSIEB; Steele et al., RAND 2017;
// Umansky & Reardon 2014; Cummins; CDE biliteracy guidance).
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_13 = room(
  {
    roomId: "8th-csun-english",
    title: "Translanguaging & Biliteracy",
    kicker: assignmentKicker(8),
    teacher: "Substitute Teacher",
    portrait: SUB_PORTRAIT,
    device: "chromebook",
  },
  [
    choose({
      title: "Flip the sign",
      say: "Let's start with an old sign some classrooms used to have. What should it say instead?",
      learnSay: "Hi, I'm the substitute today! Ms. Rae is out, but she left this room's lesson on the Chromebooks: translanguaging and biliteracy.",
      learn: `<table><tr><th>Term</th><th>Meaning</th></tr>
<tr><td><b>Translanguaging</b></td><td>Bilingual people use their <b>whole language repertoire</b> to think and learn; teachers use it on purpose as a resource</td></tr>
<tr><td><b>Additive bilingualism</b></td><td>English is added while the home language is kept</td></tr>
<tr><td><b>Subtractive bilingualism</b></td><td>English replaces the home language, and many students lose it by their teens</td></tr>
<tr><td><b>Transfer</b></td><td>Skills learned in one language carry over to the other</td></tr></table>
<div class="lo-key">The core shift: from “leave your language at the door” to an <b>assets-oriented</b> classroom (CA English Learner Roadmap, Principle 1).</div>`,
      prompt: `<div class="tl-sign">🚫 ENGLISH ONLY</div>`,
      options: [
        "“English only, please. Leave your other languages at the door.”",
        "“Bring all of your languages. They help you learn.”",
        "“Use your home language only when you're in trouble.”",
      ],
      answer: 1,
      wrong: "That still treats students' languages as a problem.",
      right: "<b>Translanguaging</b> means bilingual people use their <b>whole language repertoire</b> to think and learn, and teachers use it <b>on purpose</b> as a resource. Skills learned in one language <b>transfer</b> to the other, so students never start from zero.",
      need: "Pick the new sign",
    }),
    game({
      title: "Weigh the research",
      say: "Let's be honest about the evidence. Is each claim backed by strong evidence, or is the research still developing?",
      learn: `<p><b>Strong evidence: bilingual programs and home-language development</b></p>
<ul><li>A randomized (lottery) study of dual-language immersion in Portland (RAND): students were about <b>9 months ahead in English reading</b> by middle school.</li>
<li>Umansky &amp; Reardon (2014): ELs in bilingual programs reclassified more slowly at first, but ended with <b>higher English proficiency and reclassification</b>.</li></ul>
<p><b>Still developing: specific classroom translanguaging strategies</b></p>
<ul><li>Studies are mostly small and qualitative. They show better participation and sense of belonging, but effects on overall English proficiency aren't proven yet.</li></ul>
<div class="lo-key">Developing the home language <b>does not slow down English</b> in the long run; it supports it.</div>`,
      options: ["Strong evidence", "Still developing"],
      rounds: [
        { t: "Dual-language immersion in Portland: students were about 9 months ahead in English reading by middle school.", a: 0, why: "A randomized (lottery) study by RAND." },
        { t: "Latino ELs in bilingual programs ended with higher English proficiency and reclassification.", a: 0, why: "Umansky & Reardon, 2014." },
        { t: "Classroom translanguaging strategies raise overall English proficiency.", a: 1, why: "Promising, but studies are mostly small and qualitative." },
        { t: "Translanguaging helps students participate and feel their identities are valued.", a: 1, why: "Many classroom studies, few rigorous trials." },
      ],
    }),
    game({
      title: "The balance beam",
      say: "Translanguaging doesn't mean less English. For each moment, does the home language help, or is it time to push for English output?",
      learn: `<p>Use the home language with a <b>purpose</b>, and move toward English output:</p>
<table><tr><th>The home language helps to…</th><th>Make sure students also…</th></tr>
<tr><td>activate what they know, brainstorm, plan</td><td>speak and write in English every day</td></tr>
<tr><td>understand a hard concept, clarify confusion</td><td>practice English forms in designated ELD</td></tr>
<tr><td>build identity and belonging</td><td>present and publish in English, and get ready for English tests</td></tr></table>
<div class="lo-key">Pitfalls: making bilingual students the class translators, having students interpret for their parents, translating everything for them. Ask about students' languages, including Indigenous languages like Mixteco or K'iche'.</div>`,
      options: ["Home language helps", "Push for English"],
      rounds: [
        { t: "Brainstorming ideas before writing an essay", a: 0, why: "Thinking and planning in any language." },
        { t: "Speaking practice in designated ELD", a: 1, why: "Designated ELD is time for English forms." },
        { t: "A student is stuck understanding a hard concept", a: 0, why: "Clarify in the home language, then bring it back to English." },
        { t: "The final presentation to the class", a: 1, why: "Present and publish in English." },
      ],
    }),
    order({
      title: "The biliteracy pathway",
      say: "Biliteracy is a goal, not a problem! Map the path for a 6th grader who speaks Spanish at home. Tap the steps in order.",
      learn: `<p><b>Biliteracy</b> means reading and writing in two (or more) languages. California recognizes it at several points:</p>
<ul><li><b>Spanish for Native Speakers:</b> a heritage-language course that builds reading and writing in Spanish (not beginning Spanish 1).</li>
<li><b>Middle School Biliteracy Recognition:</b> an optional local award at the end of 8th grade. English learners can qualify by reaching ELPAC proficiency or growing one level.</li>
<li><b>High school language courses</b>, up to AP.</li>
<li><b>State Seal of Biliteracy:</b> on the high school diploma. California was the first state to offer it (2011).</li></ul>`,
      prompt: "Tap the steps in order, starting in middle school.",
      items: [
        { t: "Spanish for Native Speakers in middle school", s: "Not beginning Spanish 1!" },
        { t: "Middle School Biliteracy Recognition (end of 8th)", s: "ELs can qualify by reaching ELPAC proficiency or growing one level" },
        { t: "High school Spanish courses (toward AP)", s: "Keep building literacy in both languages" },
        { t: "State Seal of Biliteracy on the diploma", s: "California was the first state to offer it (2011)" },
      ],
      show: [2, 0, 3, 1],
      cols: 4,
      after: "An English learner can be recognized as <b>on the path to biliteracy</b>. For many middle schoolers, that's a powerful motivator.",
    }),
    badge({
      title: "You're a Bridge Builder!",
      say: "Great work! I'll let Ms. Rae know you stopped by. Remember: any teacher can do this, even if you only speak English.",
      icon: "🌉",
      name: "Bridge Builder",
      sub: "Translanguaging & Biliteracy",
      html: `<ul class="lo-takeaways">
<li><b>Before:</b> brainstorm in any language; preview the topic or a short text in the home language.</li>
<li><b>During:</b> home-language partners, then share in English; multilingual word walls with cognates; bilingual glossaries.</li>
<li><b>After:</b> plan in any language, write in English; bilingual posters, identity texts, family interviews.</li>
<li>Home-language use has a <b>purpose</b>, and always moves toward <b>English output</b>.</li></ul>
<p class="lo-tip"><b>Stance, design, shifts:</b> believe students' languages belong, plan for them on purpose, and make quick moves in the moment (“Say it in Spanish first, then let's find the English together”).</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 14: Teach to the Objective (Mr. Kurisu, 8th UCLA)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_14 = room(
  { roomId: "8th-ucla-math", title: "Teach to the Objective", kicker: assignmentKicker(8), teacher: "Mr. Kurisu", portrait: kurisuPortrait },
  [
    order({
      title: "The language cycle",
      say: "An objective is only as good as the practice behind it. Put the gradual-release steps in order.",
      learnSay: "If students never USE the language, they won't learn it. Let's plan the practice.",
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
    connect({
      title: "Routine match",
      say: "Connect! Tap each talk routine, then how it works.",
      learn: `<p><b>MLR = Mathematical Language Routine.</b> Stanford's Understanding Language team designed 8 numbered talk routines (MLR 1–8) that get students using math language, and many math curricula use them. Here are four favorites, plus one for any subject:</p>
<table><tr><th>Routine</th><th>How it works</th><th>Best for</th></tr>
<tr><td><b>Stronger &amp; Clearer</b> <small>(MLR 1)</small></td><td>Write → share with 2–3 partners → revise</td><td>explain, justify</td></tr>
<tr><td><b>Information Gap</b> <small>(MLR 4)</small></td><td>Partners hold different information and <b>must</b> ask and explain</td><td>ask/answer, describe</td></tr>
<tr><td><b>Three Reads</b> <small>(MLR 6)</small></td><td>Read a problem 3 times, each with a different focus</td><td>interpret a word problem</td></tr>
<tr><td><b>Compare &amp; Connect</b> <small>(MLR 7)</small></td><td>Compare strategies or representations</td><td>compare, analyze</td></tr>
<tr><td><b>Structured debate</b> <small>(any subject)</small></td><td>Pro/con roles with argument frames</td><td>argue, justify</td></tr></table>
<p>Also great: Think-Pair-Share, Stand Up-Hand Up-Pair Up, Inside-Outside Circle.</p>`,
      pairs: [
        ["Stronger & Clearer", "Write, share with partners, revise"],
        ["Information Gap", "Partners must ask for the missing info"],
        ["Three Reads", "Read a problem three times"],
        ["Compare & Connect", "Compare two strategies"],
        ["Structured debate", "Argue with pro/con roles"],
      ],
      after: "Pick routines where students can't finish without the target language.",
    }),
    game({
      title: "Teacher moves",
      say: "Your words build students' language too. A student says something, and the teacher responds. Name each teacher move.",
      learn: `<table><tr><th>Move</th><th>Example</th></tr>
<tr><td><b>Recast</b></td><td>Restate it correctly: Student: “The fox no eat.” → “Right, the fox <b>wouldn't eat</b>.”</td></tr>
<tr><td><b>Prompt</b></td><td>Signal so the student fixes it: “Try that again in the past tense.”</td></tr>
<tr><td><b>Revoice</b></td><td>Restate the idea in academic language and build on it: “So you're saying ___. What happens next?”</td></tr>
<tr><td><b>Press for details</b></td><td>“Can you say more? Why do you think that?”</td></tr></table>
<p>Also: <b>model</b> with a think-aloud, give <b>wait time</b> (5–10 seconds; MLLs may be translating), and <b>collect and display</b> student language on a chart.</p>`,
      options: ["Recast", "Prompt", "Revoice", "Press for details"],
      rounds: [
        { t: "Student: “The plants more less.” → “Yes, the plants <b>decreased</b>.”", a: 0 },
        { t: "“Try that again using <i>as a result</i>.”", a: 1 },
        { t: "“So you're saying the fox wouldn't have food. As a result, what would happen?”", a: 2 },
        { t: "“Can you say more? Why do you think that?”", a: 3 },
      ],
    }),
    badge({
      title: "You're a Practice Designer!",
      say: "Awesome! Practice makes the objective real. Model it, guide it, and give students a reason to use the language.",
      icon: "🏋️",
      name: "Practice Designer",
      sub: "Teach to the Objective",
      html: `<ul class="lo-takeaways">
<li><b>Model → guide → partners → independent</b>, with talk before writing.</li>
<li>Choose routines (Math Language Routines, debates, Think-Pair-Share) where the language is <b>essential</b>.</li>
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
  { roomId: "8th-lmu-humanities", title: "Assess the Objective", kicker: assignmentKicker(8), teacher: "Mr. Ramirez", portrait: ramirezPortrait },
  [
    connect({
      title: "Evidence match",
      say: "Connect! Tap each objective, then the best evidence to collect.",
      learn: `<p>Match the evidence to the <b>domain</b> and the <b>timing</b>:</p>
<table><tr><th>Check</th><th>Good for</th></tr>
<tr><td><b>Listening checklist</b> (teacher or co-teacher)</td><td>Speaking, during partner talk</td></tr>
<tr><td><b>Exit ticket</b> / quick write / mini whiteboards</td><td>Writing, at the end or during</td></tr>
<tr><td><b>Recording or observation notes</b> of a group</td><td>Discussions</td></tr>
<tr><td><b>Gist statements + summary</b></td><td>Reading and summarizing</td></tr>
<tr><td><b>Partner “say it back”</b>, thumbs or 1–4 self-rating</td><td>Quick checks for everyone</td></tr></table>`,
      pairs: [
        ["Explain using <i>as a result</i>, in writing", "2-sentence exit ticket"],
        ["Justify orally: “I know ___ because ___”", "Listening checklist during partner talk"],
        ["Compare in a group discussion", "Recording or observation notes"],
        ["Summarize while reading", "Gist statements + summary"],
      ],
      after: "Plan the evidence before the lesson, matched to the domain.",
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
    game({
      title: "Close the loop",
      say: "Use the evidence to plan tomorrow. What's the next step for each result?",
      learn: `<table><tr><th>If the evidence shows…</th><th>Then…</th></tr>
<tr><td>Most students used the target language accurately</td><td><b>Raise the demand</b> (a new connector, a longer response) and fade the frames</td></tr>
<tr><td>Some students need more support</td><td><b>Small-group reteach</b> with tiered frames</td></tr>
<tr><td>Content understood, language still developing</td><td>Keep the content moving; add language practice in <b>designated ELD</b> or warm-ups</td></tr>
<tr><td>Content not understood</td><td><b>Reteach the content</b> with visuals and manipulatives</td></tr></table>
<div class="lo-key">Daily language evidence connects to the <b>ELPAC</b> domains, and to students' goal of reclassifying.</div>`,
      options: ["Raise the demand, fade frames", "Small-group reteach", "Keep moving; add language practice", "Reteach the content"],
      rounds: [
        { t: "Almost everyone used <i>as a result</i> accurately.", a: 0 },
        { t: "Five students couldn't use it yet, even with the frame.", a: 1 },
        { t: "Students understood the history, but their English is still developing.", a: 2 },
        { t: "Most students misunderstood why the colonists protested.", a: 3 },
      ],
    }),
    badge({
      title: "You're an Evidence Expert!",
      say: "Excellent! Plan the evidence first, grade the content, coach the language, and use what you learn to plan tomorrow.",
      icon: "📝",
      name: "Evidence Expert",
      sub: "Assess the Objective",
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
    kicker: assignmentKicker(8),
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
    game({
      title: "Reclassification quick-fire",
      say: "Quick-fire round! True or false: how daily objectives connect to reclassification.",
      learn: `<p>Under <b>AB 2555</b> (signed September 27, 2026), the Summative ELPAC <b>Overall Level 4</b> is the only reclassification criterion. Daily, intentional language instruction is how students get there.</p>
<ul><li>Middle school LTELs often reach <b>oral</b> Level 4, but need <b>written</b> growth: plan writing-focused objectives regularly.</li>
<li>This year our ELPAC testing runs from <b>February through the end of March</b>, first thing in the morning (with snacks!).</li></ul>
<p><b>Long-term focus by group:</b> newcomers grow fast with visuals, L1 and frames · LTELs need academic writing and goal-setting · dually identified students' objectives align with their IEP language goals · RFEP students get light support and 4 years of monitoring.</p>`,
      options: ["True", "False"],
      rounds: [
        { t: "Overall Level 4 on the Summative ELPAC is the only reclassification criterion.", a: 0, why: "That's AB 2555." },
        { t: "Grades still decide whether a student reclassifies.", a: 1, why: "Grades were removed as a criterion under AB 2555." },
        { t: "Once reclassified, a student can be moved back to EL status.", a: 1, why: "Once RFEP, always RFEP." },
        { t: "Reclassified students are monitored for 4 years.", a: 0, why: "And the supports keep coming." },
        { t: "This year our ELPAC testing runs February through the end of March.", a: 0, why: "First thing in the morning, with snacks!" },
      ],
    }),
    badge({
      title: "You're a Capstone Champion!",
      say: "Congratulations! I'll let Mr. Drori know. You've reached the top of the Learning Objectives campus. Plan with language development in mind!",
      icon: "🏆",
      name: "Capstone Champion",
      sub: "Objectives Over Time & the Capstone",
      html: `<ul class="lo-takeaways">
<li><b>Build language across units</b>: describe → explain → argue, oral → written.</li>
<li><b>Integrated + designated ELD</b> reinforce each other.</li>
<li>Daily objectives → <b>ELPAC growth</b> → <b>reclassification</b> (Overall Level 4).</li>
<li><b>Collaborate:</b> content, ELD and SPED teachers co-plan objectives.</li></ul>
<p class="lo-tip">🏆 <b>Capstone:</b> for one real lesson, plan the content objective, an exemplar, DO + USE + HOW anchored to an ELD standard, E/X/B supports, an “I can” with success criteria, talk → write, and a two-row rubric.</p>`,
    }),
  ]
);
