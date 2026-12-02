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
// Research from a Los Angeles middle school (both checked against the sources):
//  - Martínez, R. A. (2010). "Spanglish as Literacy Tool." Research in the Teaching of English 45(2), 124–149:
//    bilingual Latina/o sixth graders at a middle school in East Los Angeles; their Spanish-English code-switching
//    showed "shifting voices for different audiences" and "communicating shades of meaning", skills that paralleled
//    California's 6th grade ELA standards.
//  - Martínez, Orellana, Pacheco & Carbone (2008). "Found in Translation: Connecting Translating Experiences to Academic
//    Writing." Language Arts 85(6), 421–431: a sixth-grade language arts class at a middle school in East Los Angeles;
//    a unit built on students' translating experiences (talk about translating, notice voice, an audience game, a
//    persuasive essay for two audiences, peer feedback on audience).
// Same length as the other rooms: three activities and the badge. Research is shared on the Learn screens, not quizzed.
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
    game({
      title: "Name the skill",
      say: "Bilingual students already use real literacy skills when they move between languages. For each moment, name the skill so you can build on it.",
      learnSay: "Hi, I'm the substitute today! Ms. Rae is out, but she left this room's lesson on the Chromebooks: translanguaging and biliteracy, with research from right here in Los Angeles.",
      learn: `<p><b>Translanguaging:</b> students use <b>all of their languages</b> to think and learn. You don't need to speak their languages: you need a stance that welcomes them and a <b>purpose</b> for each use.</p>
<p><b>Research from East Los Angeles.</b> Ramón Martínez (UCLA) spent time in a sixth-grade English Language Arts class at a middle school in East LA. Students' everyday Spanish-English code-switching (“Spanglish”) showed two skills from the 6th grade ELA standards:</p>
<ul><li><b>Shifting voice for different audiences</b>: changing how you say something depending on who's listening</li>
<li><b>Communicating shades of meaning</b>: choosing the exact word or phrase, in either language, that says what you mean</li></ul>
<p>A third move you'll hear in every class: <b>connecting the languages</b>, like noticing cognates (<i>evidence / evidencia</i>) or comparing how each language says something.</p>
<div class="lo-key">When you hear these moves, <b>name the skill out loud</b> and connect it to academic writing: “You just changed your voice for your little brother. Writers do that for their readers.”</div>
<p><small>Martínez (2010), <i>Spanglish as Literacy Tool</i>, Research in the Teaching of English 45(2).</small></p>`,
      options: ["Shifting voice for an audience", "Shades of meaning", "Connecting the languages"],
      rounds: [
        { t: "Telling a story in English, a student switches to Spanish to quote exactly what her grandmother said.", a: 0, why: "She changes voice to bring a different speaker to life, just like dialogue in writing." },
        { t: "“It's not just <i>bien</i>, it's <i>bien bien</i>.” A student explains the project went really well, not just okay.", a: 1, why: "The repeated Spanish word adds a precise shade of meaning." },
        { t: "A student explains the homework to his younger sister in Spanish, then to the teacher in formal English.", a: 0, why: "Same message, two audiences, two voices." },
        { t: "A student points out that <i>photosynthesis</i> and <i>fotosíntesis</i> look almost the same.", a: 2, why: "Cognates let students carry what they know from one language into the other." },
      ],
      after: "These are the skills writers use. Your job is to help students <b>see</b> them and carry them into academic English.",
    }),
    order({
      title: "The translators' writing unit",
      say: "At the same East LA middle school, a sixth-grade teacher built a writing unit on her students' experience translating for family. Put her unit in order.",
      learn: `<p><b>Research from East Los Angeles.</b> A first-year teacher and a UCLA research team designed a unit for a sixth-grade language arts class. Almost all of her students had translated for family members, at the doctor, the store, or parent conferences.</p>
<p>Translating means choosing words, tone and language for a listener, which is <b>audience awareness</b>, a core writing skill. The unit helped students <b>see the skill they already had</b> and use it in academic writing:</p>
<ol><li><b>Talk about translating:</b> in small groups, share times you translated for someone</li>
<li><b>Notice voice:</b> how did your words and tone change for each person?</li>
<li><b>The audience game:</b> say the same message to the audience on an index card (the principal, a friend, a grandparent)</li>
<li><b>Write for two audiences:</b> a persuasive essay on an issue you care about, written twice for two different readers</li>
<li><b>Peer feedback:</b> “How convincing will this be to <i>this</i> audience?”</li></ol>
<p><small>Martínez, Orellana, Pacheco &amp; Carbone (2008), <i>Found in Translation: Connecting Translating Experiences to Academic Writing</i>, Language Arts 85(6).</small></p>`,
      prompt: "Tap the steps in the order the class did them.",
      items: [
        { t: "Talk about times you translated", s: "small groups" },
        { t: "Notice how your voice changed", s: "words, tone, language" },
        { t: "Play the audience game", s: "same message, new listener" },
        { t: "Write for two audiences", s: "one persuasive essay, two readers" },
        { t: "Give audience-focused feedback", s: "“Will this convince them?”" },
      ],
      show: [3, 0, 4, 2, 1],
      cols: 5,
      after: "Works in any subject: a lab report for a scientist and for a 5th grader, or a history argument for the city council and for a classmate.",
    }),
    write({
      title: "Plan it for your class",
      say: "Now make it yours. Plan one purposeful use of students' languages in a lesson you'll teach soon, and the English it leads to.",
      learn: `<p>A strong plan has three parts:</p>
<ol><li><b>The move:</b> what students do in any language (think time, notes, translating for an audience, a cognate hunt)</li>
<li><b>The purpose:</b> why (to plan ideas, understand a hard concept, connect the languages, or build identity)</li>
<li><b>The English output:</b> what they'll say or write in English afterward, tied to your language objective</li></ol>
<table><tr><th>The home language helps to…</th><th>Make sure students also…</th></tr>
<tr><td>brainstorm, plan and talk through ideas</td><td>speak and write in English every day</td></tr>
<tr><td>understand a hard concept or clear up confusion</td><td>practice English forms in designated ELD</td></tr>
<tr><td>build identity and belonging</td><td>present and publish in English</td></tr></table>
<div class="lo-key"><b>Avoid:</b> making bilingual students the class translators, having students interpret at parent conferences, translating everything, or calling on a student to use a language they'd rather not use in front of the class. With newcomers in designated ELD, also plan stretches where students challenge themselves to stay in English.</div>`,
      prompt: "<b>In my lesson on ___, students will ___ in any language, so that ___. Then they will ___ in English.</b>",
      placeholder: "In my lesson on…",
      model: "In my 8th grade lesson on the causes of the Civil War, students will <b>explain the most important cause to a partner in any language, as if to a younger sibling</b>, <b>so that</b> they organize their reasoning before writing. Then they will <b>write a claim with two pieces of evidence in English</b> for a history teacher, using <i>because</i> and <i>as a result</i>.",
      check: [
        "Is the home-language use <b>optional</b> and planned, not forced?",
        "Can you name its <b>purpose</b> in a few words?",
        "Does it lead to <b>English output</b> tied to your language objective?",
        "Would it work even if you don't speak the language?",
      ],
      need: "Write your plan, then compare",
    }),
    badge({
      title: "You're a Bridge Builder!",
      say: "Great work! I'll let Ms. Rae know you stopped by. Try one move this week, and notice the skills your bilingual students already bring.",
      icon: "🌉",
      name: "Bridge Builder",
      sub: "Translanguaging & Biliteracy",
      html: `<ul class="lo-takeaways">
<li><b>Students' languages are skills:</b> in East LA sixth-grade classrooms, everyday code-switching showed shifting voice and shades of meaning, the same skills the ELA standards ask for.</li>
<li><b>Name the skill</b> when you hear it, and connect it to academic writing.</li>
<li><b>Translators know audience:</b> build on it by having students write the same message for two different readers.</li>
<li><b>Plan with a purpose</b>, keep it optional, and always lead to <b>English output</b>.</li>
<li><b>Biliteracy is a long-term goal:</b> heritage-language courses in high school, and the <b>State Seal of Biliteracy</b> on the diploma.</li></ul>
<p class="lo-tip"><b>Try it this week:</b> ask students when they've translated for someone, then have them explain one idea from your lesson to two different audiences.</p>`,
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
