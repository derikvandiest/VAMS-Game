/**
 * Learning Objectives campus, 🏆 8th Grade Wing: MASTERY (⭐⭐⭐⭐), Rooms 13–16 (with the Capstone).
 * Built from assets/Learning-Objectives-16-Room-Game-Blueprint.md and assets/Learning-Objectives-Rooms/Room-13…16.
 */
import kurisuPortrait from "./assets/kurisu_portrait.png";
import ramirezPortrait from "./assets/ramirez_portrait.png";
import { assignmentKicker } from "./lessonEngine";
import { SUB_PORTRAIT } from "./substitute";
import { badge, build, choose, connect, game, order, room, write } from "./loKit";


// ---------------------------------------------------------------------------------------------------------------
// Room 13: Translanguaging & Biliteracy (substitute for Ms. Rae, 8th CSUN, on the Chromebooks)
// Built from assets/Translanguaging-and-Biliteracy-Room-Blueprint.md, with California middle school evidence:
// Aki & Theiss (2025), five 8th grade science classes at a Southern California Title I middle school (figures checked
// against the paper); Martínez (2010), East Los Angeles 6th grade ELA; CDE Improving Education for Multilingual and
// English Learner Students, Ch. 6 (2020). The room is built for teachers' own practice: every station ends in a
// decision they'd make in their own class, and the last one is their plan.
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
      title: "Start with your stance",
      say: "Translanguaging starts with what you believe about students' languages. An old sign some classrooms used to have: what should yours say instead?",
      learnSay: "Hi, I'm the substitute today! Ms. Rae is out, but she left this room's lesson on the Chromebooks: translanguaging and biliteracy, and how to plan for it in your own class.",
      learn: `<p><b>Translanguaging:</b> students use <b>all of their languages</b> to learn: discussing a topic in the home language before writing in English, taking notes in any language, comparing how two languages say the same idea <small>(CDE, <i>Improving Education for Multilingual and English Learner Students</i>, Ch. 6)</small>.</p>
<table><tr><th>Strand</th><th>What it means for you</th></tr>
<tr><td><b>Stance</b></td><td>You believe students' languages are resources, and you say so</td></tr>
<tr><td><b>Design</b></td><td>You plan home-language uses <b>on purpose</b>, in lessons and assessments</td></tr>
<tr><td><b>Shifts</b></td><td>Quick moves in the moment: “Say it in your language first, then let's build the English together.”</td></tr></table>
<div class="lo-key">You <b>don't need to speak</b> your students' languages. You need the stance, and a purpose for every use. California's EL Roadmap (Principle 1) makes it the expectation: students' languages are <b>assets</b>, and <b>biliteracy</b> is a goal.</div>`,
      prompt: `<div class="tl-sign">🚫 ENGLISH ONLY</div>`,
      options: [
        "“English only, please. Leave your other languages at the door.”",
        "“All of your languages are welcome here. Use them to think, then show what you learned in English.”",
        "“Use your home language only when you're in trouble.”",
      ],
      answer: 1,
      wrong: "That still treats students' languages as a problem instead of a resource.",
      right: "That's the stance: <b>languages welcome, with a purpose</b>, and English output is still the goal. Post it, and say it on day one.",
      need: "Pick your new sign",
    }),
    game({
      title: "A California 8th grade classroom",
      say: "A teacher at a Southern California Title I middle school tried small, optional translanguaging moves in five 8th grade science classes. Guess what the student surveys showed.",
      learn: `<p><b>The school:</b> a Southern California Title I middle school, about 1,295 students, 59% socioeconomically disadvantaged. Only <b>1.7%</b> were classified English learners, yet <b>49%</b> of the surveyed 8th graders had another language at home: Spanish, Korean, Tagalog, Japanese, Bengali, Yoruba and more (N = 50, fall 2023).</p>
<p><b>What the teacher did</b> (in English, the main language of instruction, and always optional):</p>
<ul><li>Key vocabulary on slides, with translations in students' languages</li>
<li>Timed pair-share and team labs</li>
<li>A family interview: “What does the word <i>work</i> mean to you?”</li>
<li>Used students' own words for concepts like <i>collision</i></li>
<li>Sketch notes in any language</li></ul>
<p><small>Aki &amp; Theiss (2025), <i>The Effect of Translanguaging in a Middle School Science Classroom</i>, IJEMST 13(6). Teacher action research with pre/post surveys.</small></p>`,
      rounds: [
        { t: "BEFORE: how many students said they had ever experienced translanguaging in a class?", options: ["None (0%)", "About half", "Most of them"], a: 0, why: "88% said no, and the other 12% didn't know what it was." },
        { t: "AFTER the semester: how many said they had experienced it?", options: ["18%", "50%", "82%"], a: 2, why: "82% (p < .001), from a handful of small, planned moves." },
        { t: "Students who saw classmates use their home language to explain science went from 10% to…", options: ["15%", "60%", "100%"], a: 1, why: "10% → 60%. Students started teaching each other, not just listening to the teacher." },
        { t: "Students rating the impact on their engagement, joy and identity as moderate went from 26% to…", options: ["30%", "66%", "95%"], a: 1, why: "26% → 66% (plus 10% who rated it high)." },
        { t: "A few students raised a concern afterward. What was it?", options: ["It replaced English", "Some classmates might feel left out", "It made the tests harder"], a: 1, why: "3 students worried some classmates (likely English-only speakers) might feel left out. The fix: keep it optional, keep English as the main language, and plan groups on purpose." },
      ],
      after: "None of these moves required the teacher to speak Korean, Tagalog or Yoruba. They were <b>planned, small and optional</b>.",
    }),
    connect({
      title: "Every move needs a purpose",
      say: "A translanguaging move works when you know WHY you're using it. Connect! Tap each move, then its purpose.",
      learn: `<table><tr><th>Move</th><th>Purpose</th><th>From</th></tr>
<tr><td><b>Home-language think time</b> (2 min), then share in English</td><td>Plan ideas before producing English</td><td>CDE Ch. 6</td></tr>
<tr><td><b>Translated key terms</b> next to the English</td><td>Access to new academic vocabulary</td><td>Aki &amp; Theiss, 8th science</td></tr>
<tr><td><b>Family interview</b> about a concept</td><td>Connect the concept to home knowledge and identity</td><td>Aki &amp; Theiss, 8th science</td></tr>
<tr><td><b>Cognate word wall</b> (<i>energy / energía</i>)</td><td>Transfer what students know in one language to the other</td><td>CDE vignette, 6th math</td></tr>
<tr><td><b>Name the skill</b> when students code-switch</td><td>Show students their bilingual talk is an academic literacy skill</td><td>Martínez, East LA 6th ELA</td></tr></table>
<p>In East Los Angeles, 6th graders' Spanish-English code-switching showed the same skills as the 6th grade ELA standards: <b>shifting voice for an audience</b> and <b>shades of meaning</b> <small>(Martínez, 2010)</small>.</p>`,
      pairs: [
        ["Home-language think time, then share in English", "Plan ideas before producing English"],
        ["Translated key terms on slides", "Access to new academic vocabulary"],
        ["Family interview about a concept", "Connect it to home knowledge and identity"],
        ["Cognate word wall", "Transfer from one language to the other"],
        ["Naming the skill when students code-switch", "Show it's an academic literacy skill"],
      ],
      after: "If you can't name the purpose, skip the move. A purposeful home-language use always leads somewhere: usually to <b>English output</b>.",
    }),
    game({
      title: "The balance beam",
      say: "Translanguaging doesn't mean less English. For each moment in YOUR class, does the home language help, or is it time to push for English?",
      learn: `<table><tr><th>The home language helps to…</th><th>Make sure students also…</th></tr>
<tr><td>activate what they know, brainstorm, plan</td><td>speak and write in English every day</td></tr>
<tr><td>understand a hard concept, clarify confusion</td><td>practice English forms tied to the language objective</td></tr>
<tr><td>build identity and belonging</td><td>present and publish in English, and prepare for ELPAC and CAASPP</td></tr></table>
<div class="lo-key"><b>The CDE caution:</b> with newcomers in designated ELD, making students comfortable can turn into <b>mostly home-language talk, which can slow English</b>. Be purposeful: sometimes ask students to <b>challenge themselves to use English for a long stretch</b>.</div>
<p><b>Pitfalls:</b> making bilingual students the class translators · having students interpret at parent conferences · translating everything · forcing a student to use a language publicly · assuming everyone from Mexico or Guatemala speaks Spanish (ask: Mixteco, Zapoteco, K'iche', Mam…).</p>`,
      options: ["Home language helps", "Push for English", "Pitfall: avoid it"],
      rounds: [
        { t: "Students brainstorm ideas for an argument essay before drafting.", a: 0, why: "Planning in any language, then writing in English." },
        { t: "A newcomer group in designated ELD has spoken only Spanish for the whole period.", a: 1, why: "The CDE caution: plan a stretch where they challenge themselves in English." },
        { t: "A student is stuck explaining why the colonists protested.", a: 0, why: "“Say it in your language first, then let's build the English together.”" },
        { t: "Asking your bilingual student to translate every direction for the newcomer next to her.", a: 2, why: "It costs her learning time. Use a glossary, visuals or a planned buddy routine instead." },
        { t: "The final presentation to the class.", a: 1, why: "Present and publish in English, with the frames students practiced." },
        { t: "Calling on a student to speak Tagalog in front of the class when she'd rather not.", a: 2, why: "Keep it optional, always (the 8th grade science teacher did)." },
      ],
    }),
    write({
      title: "Plan it for your class",
      say: "Now make it yours. Pick one lesson you'll teach soon, and plan one purposeful home-language use, and the English it leads to.",
      learn: `<p>A strong plan has three parts:</p>
<ol><li><b>The move:</b> what students will do in any language (think time, notes, a family interview, a cognate hunt)</li>
<li><b>The purpose:</b> why (access, planning, transfer, identity)</li>
<li><b>The English output:</b> what they'll say or write in English afterward, tied to your language objective</li></ol>
<div class="kb-ex"><b>Language objective with the “+1”:</b> Students will <b>compare</b> how cause and effect is signaled in English (<i>because, as a result</i>) and in their home language using a bilingual chart, then <b>explain</b> a cause-effect relationship in English in writing.</div>`,
      prompt: "<b>In my lesson on ___, students will ___ in any language, so that ___. Then they will ___ in English.</b>",
      placeholder: "In my lesson on…",
      model: "In my 8th grade lesson on the causes of the Civil War, students will <b>talk with a partner in any language for 2 minutes</b> about the most important cause, <b>so that</b> they can organize their reasoning before writing. Then they will <b>write a claim with two pieces of evidence in English</b>, using <i>because</i> and <i>as a result</i>.",
      check: [
        "Is the home-language use <b>optional</b> and planned, not forced?",
        "Can you name its <b>purpose</b> in one word: access, planning, transfer or identity?",
        "Does it lead to <b>English output</b> tied to your language objective?",
        "Would it work even if you don't speak the language? (Partners, glossaries, families and tools help.)",
      ],
      need: "Write your plan, then compare",
    }),
    badge({
      title: "You're a Bridge Builder!",
      say: "Great work! I'll let Ms. Rae know you stopped by. Try one move this week, and ask your students how it went.",
      icon: "🌉",
      name: "Bridge Builder",
      sub: "Translanguaging & Biliteracy",
      html: `<ul class="lo-takeaways">
<li><b>Stance first:</b> all languages are welcome, and you say it out loud.</li>
<li><b>Design with a purpose:</b> access, planning, transfer or identity, and always toward <b>English output</b>.</li>
<li><b>Small moves work:</b> in a California 8th grade class, students who saw peers explain science in their home language went from <b>10% to 60%</b>.</li>
<li><b>Optional, never forced:</b> no student translators, and plan groups so no one feels left out.</li>
<li><b>Biliteracy is a goal:</b> California's EL Roadmap treats students' languages as <b>assets</b>.</li></ul>
<p class="lo-tip"><b>Your 4-week starter plan:</b> Week 1: a language survey and a welcome sign · Week 2: translated key terms and think time · Week 3: home-language notes, and plan in any language → write in English · Week 4: ask students “Did using your languages help you learn?” and adjust.</p>`,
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
        { t: "Student: “The plants decrease yesterday.” → “Right, the plants <b>decreased</b> yesterday.”", a: 0 },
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
<li>Use <b>recasts, prompts, revoicing</b> and <b>pressing for details</b>, plus wait time.</li></ul>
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
        { name: "Content row", options: ["2 · Partly accurate", "3 · Accurate, mostly complete", "4 · Accurate, complete"], ok: [1, 2], hint: "Look only at the history. Is the reason correct?" },
        { name: "Language row", options: ["Lower the history grade for spelling", "Developing: give language feedback (made, because)"], ok: [1], hint: "Language growth gets feedback, not a penalty." },
      ],
      after: "Correct history, developing English: a 3 or 4 on content (spelling doesn't count there), plus specific language feedback.",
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
<li>Look for content in <b>any</b> form: a drawing, L1 notes, a gesture.</li>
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
      learnSay: "Hi, I'm the substitute today! Mr. Drori is out, but he left the final room's lesson on the Chromebooks: objectives over time. You'll build a unit staircase, connect integrated and designated ELD, and finish with a reclassification quick-fire and the Capstone.",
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
<li><b>Once RFEP, always RFEP</b>, with 4 years of monitoring.</li></ul>
<p class="lo-tip">🏆 <b>Capstone:</b> for one real lesson, plan the content objective, an exemplar, DO + USE + HOW anchored to an ELD standard, E/X/B supports, an “I can” statement, talk → write, and a two-row rubric.</p>`,
    }),
  ]
);
