/**
 * Learning Objectives campus, 🧱 5th Grade Wing: FOUNDATIONS (⭐), Rooms 1–4.
 * Built from assets/Learning-Objectives-16-Room-Game-Blueprint.md and assets/Learning-Objectives-Rooms/Room-01…04.
 */
import blessingPortrait from "./assets/blessing_portrait.png";
import getisPortrait from "./assets/getis_portrait.png";
import traePortrait from "./assets/trae_portrait.png";
import { SUB_PORTRAIT } from "./substitute";
import { badge, build, choose, multi, order, room, sort } from "./loKit";

const WING = "🧱 5th Grade Wing · Foundations ⭐";

// ---------------------------------------------------------------------------------------------------------------
// Room 1: Why Objectives? The Dual Purpose (Ms. Blessing, 5th CSUN)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_01 = room(
  { roomId: "5th-csun-humanities", title: "Why Objectives? The Dual Purpose", kicker: `${WING} · Room 1 of 16 · with Ms. Blessing`, teacher: "Ms. Blessing", portrait: blessingPortrait },
  [
    build({
      title: "What is a language objective?",
      say: "Welcome to Room 1! Every lesson has language in it. Let's start with the definition from our director's deck. Build it by picking the right word for each blank.",
      learnSay: "Welcome! I teach 5th grade humanities, and this room is all about WHY we write language objectives. First, the definition.",
      learn: `<p>From our director's deck:</p>
<div class="kb-ex">“A language objective describes the <b>specific language</b> students will use to <b>access</b> and <b>demonstrate</b> their <b>learning</b> during a lesson.”</div>
<table><tr><th>Phrase</th><th>What it means</th></tr>
<tr><td><b>specific language</b></td><td>Not “academic language” in general, but <i>these</i> words, <i>these</i> sentence structures</td></tr>
<tr><td><b>access</b></td><td>Language for <b>taking in</b> content: listening to a lecture, reading a text, following directions</td></tr>
<tr><td><b>demonstrate</b></td><td>Language for <b>showing</b> learning: explaining, writing, presenting, arguing</td></tr>
<tr><td><b>during a lesson</b></td><td>Lesson-sized and achievable <b>today</b>, not a whole-year goal</td></tr></table>`,
      prompt: "Pick one word for each blank.",
      lead: "A language objective describes the",
      slots: [
        { name: "Which language?", options: ["general", "specific", "perfect"], ok: [1], hint: "Not language in general: these words, these structures." },
        { name: "To…", options: ["access and demonstrate", "memorize and repeat", "avoid and replace"], ok: [0], hint: "Taking in content, and showing learning." },
        { name: "When?", options: ["over the whole year", "during a lesson", "on the ELPAC"], ok: [1], hint: "It's lesson-sized: achievable today." },
      ],
      end: "… their learning.",
      after: "That's it! Specific language, to <b>access</b> (take in) and <b>demonstrate</b> (show) learning, <b>during a lesson</b>.",
    }),
    sort({
      title: "The two purposes",
      say: "A language objective has a DUAL purpose. Sort each moment: is it about accessing today's content, developing English over time, or both?",
      learn: `<p>Language objectives do <b>two jobs at once</b> (deck, slide 1):</p>
<table><tr><th>1. Access the content</th><th>2. Develop English</th></tr>
<tr><td>An MLL can understand and take part in the lesson <b>today</b>, and meet the content objective</td><td>Across many lessons, the student keeps <b>growing</b> their English knowledge and skills, toward proficiency and reclassification</td></tr>
<tr><td><i>Example:</i> a word bank and a frame let a newcomer join today's discussion about food webs</td><td><i>Example:</i> over the semester, a student moves from <i>because</i> to <i>as a result</i> to <i>consequently</i></td></tr></table>
<div class="lo-key">Many moments do <b>both</b>: using the target language today is also practice that grows English over time.</div>`,
      options: ["Access content", "Develop English", "Both"],
      cards: [
        { t: "An MLL can follow today's lab directions.", a: 0 },
        { t: "An MLL uses <i>therefore</i> more accurately over the semester.", a: 1 },
        { t: "A newcomer uses the word bank to join today's discussion.", a: 0 },
        { t: "An LTEL's writing grows across the school year.", a: 1 },
        { t: "A student explains today's food web using <i>as a result</i>, the language goal for the week.", a: 2, why: "content AND language practice" },
      ],
      cols: 2,
      after: "<b>Access + development.</b> That's why language objectives make language learning <b>intentional</b> instead of left to chance.",
    }),
    multi({
      title: "Benefit bingo",
      say: "Language objectives help students AND teachers. Tap every moment that shows a real benefit of a language objective.",
      learn: `<p><b>For students</b> (deck, slide 6), language objectives help them:</p>
<ul><li>know the academic language they need and <b>access content</b></li><li>get <b>intentional, explicit</b> language instruction in content classes</li><li><b>use academic language</b> in speaking and writing, and build <b>confidence</b></li></ul>
<p><b>For teachers:</b> sharper planning, the right scaffolds ready, clearer assessment, a shared focus with co-teachers.</p>
<p><b>Research:</b> content and language objectives are a core feature of the <b>SIOP Model</b>. Teacher clarity and success criteria are among the higher-impact practices in Hattie's <i>Visible Learning</i> (effect sizes around 0.75–0.88: a conversation starter, not a guarantee).</p>`,
      prompt: "Which of these show a benefit?",
      items: [
        { t: "Students know exactly which words to use in today's discussion", ok: true },
        { t: "The teacher prepares the right sentence frames before class", ok: true },
        { t: "The lesson gets shorter", ok: false, why: "Not the goal: the content stays grade-level." },
        { t: "A quiet MLL raises her hand with the frame on the board", ok: true, why: "Confidence!" },
        { t: "The teacher knows what language to listen for", ok: true, why: "Clearer assessment" },
        { t: "MLLs get easier content than everyone else", ok: false, why: "Never: same content, more support." },
      ],
      after: "Clarity helps <b>every</b> learner, and especially MLLs, who otherwise have to decode the content <b>and</b> the expectations.",
    }),
    sort({
      title: "Myth or fact?",
      say: "Let's bust some myths you might hear in the staff lounge. Myth or fact?",
      learn: `<table><tr><th>You might hear…</th><th>The reality</th></tr>
<tr><td>“Language objectives are only for ELD teachers.”</td><td><b>Every</b> content teacher uses them: that's California's <b>integrated ELD</b> (ELD standards used <i>in tandem with</i> content standards).</td></tr>
<tr><td>“They're only for MLLs.”</td><td>They help <b>all</b> students with academic language, native English speakers too.</td></tr>
<tr><td>“They water down the content.”</td><td>They <b>support access</b> to <b>grade-level</b> content.</td></tr>
<tr><td>“My students speak English fine.”</td><td>Social English isn't academic English. Many LTELs sound fluent but need explicit academic language.</td></tr></table>
<div class="lo-key">It's a mindset shift: <b>every teacher is a language teacher.</b></div>`,
      options: ["Myth", "Fact"],
      cards: [
        { t: "Language objectives are only needed in ELD class.", a: 0 },
        { t: "They help native English speakers with academic language too.", a: 1 },
        { t: "Language objectives water down the content.", a: 0 },
        { t: "Social English is not the same as academic English.", a: 1 },
        { t: "It's just one more thing to write on the board.", a: 0, why: "It's planning the language students will practice" },
        { t: "Every teacher is a language teacher.", a: 1 },
      ],
      after: "Want to hear more? Our director's deck features <a href='https://www.youtube.com/watch?v=Ef6ZQE2QM6c' target='_blank' rel='noopener'>Dr. José Medina on language objectives</a> (opens YouTube).",
    }),
    badge({
      title: "You're a Purpose Finder!",
      say: "Wonderful! Now you know WHY. Visit the other 5th grade rooms to learn WHAT goes into a language objective, and HOW to write one.",
      icon: "🎯",
      name: "Purpose Finder",
      sub: "Room 1 · Why Objectives? The Dual Purpose",
      html: `<ul class="lo-takeaways">
<li>A language objective names the <b>specific language</b> students use to <b>access</b> and <b>demonstrate</b> learning.</li>
<li>It has a <b>dual purpose</b>: access today's content, and develop English over time.</li>
<li>It makes language development <b>intentional</b>, and clarity helps every learner.</li>
<li><b>Every teacher is a language teacher.</b></li></ul>
<p class="lo-tip"><b>Try it this week:</b> think of one MLL in your class. What language did they need last week that you didn't explicitly teach?</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 2: Content vs. Language Objectives (substitute for Ms. Bautista, 5th LMU, on the Chromebooks)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_02 = room(
  {
    roomId: "5th-lmu-math",
    title: "Content vs. Language Objectives",
    kicker: `${WING} · Room 2 of 16 · Ms. Bautista's class (substitute today)`,
    teacher: "Substitute Teacher",
    portrait: SUB_PORTRAIT,
    device: "chromebook",
  },
  [
    sort({
      title: "The two desks",
      say: "One desk is for CONTENT objectives, the other for LANGUAGE objectives. Put each objective on the right desk.",
      learnSay: "Hi, I'm the substitute today! Ms. Bautista is out, but she left this room's lesson on the Chromebooks: content vs. language objectives.",
      learn: `<table><tr><th></th><th>Content objective</th><th>Language objective</th></tr>
<tr><td><b>Answers</b></td><td><b>WHAT</b> will students learn?</td><td><b>HOW</b> will students use language to learn it or show it?</td></tr>
<tr><td><b>Comes from</b></td><td>Content standards</td><td>The CA ELD Standards + the language of the task</td></tr>
<tr><td><b>Verbs</b></td><td>identify, solve, investigate, distinguish, hypothesize, create</td><td>listen for, retell, define, compare, summarize, persuade, write</td></tr></table>
<div class="kb-ex"><b>Content:</b> “Today you will learn about the causes of the American Revolution.”<br><b>Language:</b> “You will be able to <b>explain orally</b> the connection between the French and Indian War and the American Revolution <b>by speaking with a partner</b>.” (deck, slide 7)</div>`,
      options: ["Content", "Language"],
      cards: [
        { t: "Students will solve two-step equations.", a: 0 },
        { t: "Students will retell the story's events to a partner using <i>first, next, finally</i>.", a: 1 },
        { t: "Students will identify the parts of a cell.", a: 0 },
        { t: "Students will summarize the article in writing using “The text is mostly about ___.”", a: 1 },
        { t: "Students will investigate how temperature affects dissolving.", a: 0 },
        { t: "Students will persuade a partner using “I believe ___ because ___.”", a: 1 },
      ],
      after: "They're <b>partners</b>: the language objective serves the content objective. Usually 1 content + 1 language objective per lesson.",
    }),
    sort({
      title: "Objective or activity?",
      say: "Careful: an objective names the LEARNING, not the activity. Flip each card: objective or activity?",
      learn: `<table><tr><th>❌ Activity (what students do)</th><th>✅ Objective (what students learn)</th></tr>
<tr><td>Students will do a gallery walk.</td><td>Students will <b>compare</b> two ecosystems using <i>both</i> and <i>however</i> in writing.</td></tr>
<tr><td>Students will watch a video.</td><td>Students will <b>summarize</b> the video's main idea using a “Somebody-Wanted-But-So” frame in writing.</td></tr>
<tr><td>Students will work in groups.</td><td>Students will <b>justify</b> a group answer using <i>because</i> and evidence in a discussion.</td></tr></table>
<div class="lo-key"><b>The test:</b> if students could do it and learn nothing, it's an activity, not an objective.</div>`,
      options: ["Objective", "Activity"],
      cards: [
        { t: "Students will complete page 45.", a: 1 },
        { t: "Students will explain a step of their solution using <i>so that</i>, orally.", a: 0 },
        { t: "Students will do a jigsaw.", a: 1 },
        { t: "Students will compare two characters using <i>whereas</i> in writing.", a: 0 },
        { t: "Students will fill out a Venn diagram.", a: 1 },
        { t: "Students will describe a pattern using <i>increases by</i> to a partner.", a: 0 },
      ],
      after: "Objectives, activities and assessments should all <b>line up</b>, but the objective names the learning.",
    }),
    choose({
      title: "Make the match",
      say: "Here's a 6th grade math content objective. Which language objective makes the best partner for it?",
      learn: `<p>A strong language partner names <b>what students do</b> with language, the <b>specific words or frame</b>, and <b>how</b> they'll use it (speaking, writing…).</p>
<table><tr><th>Content objective</th><th>Matching language objective</th></tr>
<tr><td>5th ELA: Students will determine a theme of a story.</td><td>Students will <b>explain</b> the theme using “The author's message is ___ because ___” <b>in writing</b>.</td></tr>
<tr><td>7th Science: Students will model how energy flows in an ecosystem.</td><td>Students will <b>explain</b> energy flow using <i>because</i> and <i>as a result</i> <b>in a labeled diagram and two sentences</b>.</td></tr>
<tr><td>PE: Students will demonstrate an overhand throw.</td><td>Students will <b>give step-by-step instructions</b> using <i>first, next, then, finally</i> <b>to a partner</b>.</td></tr></table>`,
      prompt: `<span class="kb-task"><b>Content objective:</b> Students will find equivalent ratios.</span>`,
      options: [
        "Students will complete the ratio worksheet.",
        "Students will learn the words ratio and equivalent.",
        "Students will describe equivalent ratios using “for every” and “per” to a partner.",
      ],
      answer: 2,
      right: "<b>Yes!</b> It says what students DO (describe), the language they USE (<i>for every, per</i>), and HOW (to a partner). The others are an activity, and a vocabulary list.",
    }),
    sort({
      title: "The curriculum shelf",
      say: "Our district Unit Map already has a “Language” section. Which part of it does each piece come from?",
      learn: `<p>Our curriculum already helps (deck, slide 2): <b>Illustrative Math</b> learning goals and “Access for English Learners” notes, <b>Into Literature</b> and <b>Benchmark Advance</b> language supports.</p>
<p>The district <b>Unit Map “Language” section</b> has three parts:</p>
<table><tr><th>Part</th><th>What it lists</th><th>Example</th></tr>
<tr><td><b>Language Focus</b></td><td>What students learn to DO with language</td><td>“Share opinions and support them with evidence”</td></tr>
<tr><td><b>Functions &amp; Structures</b></td><td>Sentence frames for each function</td><td>Comparing: “___ is ___er than ___.”</td></tr>
<tr><td><b>Vocabulary</b></td><td>Academic words and key words</td><td><i>predict, evidence</i> · <i>habitat, species</i></td></tr></table>
<div class="lo-key">The Unit Map gives you the <b>function</b> and the <b>demand</b>. Add the <b>domain</b> and you have a full language objective!</div>`,
      options: ["Language Focus", "Functions & Structures", "Vocabulary"],
      cards: [
        { t: "“Use adjectives to describe people and abilities”", a: 0 },
        { t: "“I think ___ is smart because ___.”", a: 1 },
        { t: "<i>analyze, complex, predict</i>", a: 2 },
        { t: "“A smart person is someone who ___.”", a: 1 },
        { t: "<i>ability, trait, ambition</i>", a: 2 },
      ],
      cols: 2,
      after: "Before writing from scratch, <b>check your curriculum and Unit Map first</b>.",
    }),
    badge({
      title: "You're an Objective Sorter!",
      say: "Great work! I'll let Ms. Bautista know you stopped by. Content is WHAT, language is HOW, and they work together.",
      icon: "🗂️",
      name: "Objective Sorter",
      sub: "Room 2 · Content vs. Language Objectives",
      html: `<ul class="lo-takeaways">
<li><b>Content objective = WHAT</b> students learn. <b>Language objective = HOW</b> they use language to learn or show it.</li>
<li>Objectives describe <b>learning</b>, not activities.</li>
<li>Usually <b>1 content + 1 language</b> objective per lesson.</li>
<li><b>Check your curriculum and Unit Map first:</b> the language pieces are often already there.</li></ul>
<p class="lo-tip"><b>Try it:</b> write a content objective and a matching language objective for a lesson you teach this month.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 3: The Four Domains (+1) (Ms. Getis, 5th UCLA)
// ---------------------------------------------------------------------------------------------------------------
export const ROOM_03 = room(
  { roomId: "5th-ucla-english", title: "The Four Domains (+1)", kicker: `${WING} · Room 3 of 16 · with Ms. Getis`, teacher: "Ms. Getis", portrait: getisPortrait },
  [
    sort({
      title: "The domain wall",
      say: "The domain is the HOW of a language objective. Which domain does each task use most?",
      learnSay: "Hi, welcome to Room 3! I teach 5th grade English. The domain is HOW students use language. Here are the four, plus one.",
      learn: `<table><tr><th>Domain</th><th>Type</th><th>In class</th><th>MLL tip</th></tr>
<tr><td>👂 <b>Listening</b></td><td>Receptive</td><td>Mini-lectures, videos, directions</td><td>Visuals, “listen for” tasks</td></tr>
<tr><td>🗣️ <b>Speaking</b></td><td>Productive</td><td>Partner talk, debates, presentations</td><td>Frames, wait time, rehearsal</td></tr>
<tr><td>📖 <b>Reading</b></td><td>Receptive</td><td>Articles, word problems, sources</td><td>Background first, chunking</td></tr>
<tr><td>✍️ <b>Writing</b></td><td>Productive</td><td>Summaries, lab reports, arguments</td><td>Organizers, talk before writing</td></tr></table>
<p><b>The “+1”:</b> many classrooms add a fifth icon for <b>translanguaging</b>: making connections across languages (e.g., comparing <i>because</i> and <i>porque</i>).</p>
<div class="lo-key">MLLs often understand (receptive) more than they can yet produce.</div>`,
      options: ["Listening", "Speaking", "Reading", "Writing"],
      cards: [
        { t: "Listen for three causes of the drought in a short video", a: 0 },
        { t: "Explain your solution path to a partner", a: 1 },
        { t: "Annotate the author's claim in an article", a: 2 },
        { t: "Write a two-sentence summary", a: 3 },
        { t: "Follow the teacher's multi-step spoken directions", a: 0 },
        { t: "Present your poster to the class", a: 1 },
      ],
      after: "Pick the domain(s) that fit the <b>task</b>. You don't need all four in every objective, just across the week.",
    }),
    sort({
      title: "Mode mixer",
      say: "California's ELD Standards also group language into three MODES. Mix each task into the right mode.",
      learn: `<p>The CA ELD Standards (Part I) organize language into three <b>communicative modes</b>:</p>
<table><tr><th>Mode</th><th>What it means</th><th>Domains</th></tr>
<tr><td><b>Collaborative</b></td><td>Engaging in dialogue <b>with others</b></td><td>Speaking + listening (and writing together)</td></tr>
<tr><td><b>Interpretive</b></td><td><b>Understanding</b> texts and speech</td><td>Listening + reading</td></tr>
<tr><td><b>Productive</b></td><td><b>Creating</b> presentations and written texts</td><td>Speaking + writing</td></tr></table>
<div class="kb-ex">A <b>debate</b> = speaking + listening, <b>collaborative</b>. A <b>lab report</b> = writing, <b>productive</b>. <b>Reading a primary source closely</b> = <b>interpretive</b>.</div>`,
      options: ["Collaborative", "Interpretive", "Productive"],
      cards: [
        { t: "A partner debate about later school start times", a: 0 },
        { t: "Reading an article closely to find evidence", a: 1 },
        { t: "Giving a 2-minute presentation", a: 2 },
        { t: "Listening to a mini-lecture and taking notes", a: 1 },
        { t: "A small-group discussion building on each other's ideas", a: 0 },
        { t: "Writing an argument paragraph", a: 2 },
      ],
      cols: 2,
    }),
    order({
      title: "Scaffold staircase",
      say: "Knowing the domain changes how you scaffold UP to the final task. Put this lesson's steps in the best order.",
      learn: `<p>Deck prompt (slide 9): <i>“How does knowing the language domain impact your planning? How might it change how you scaffold up to the final task?”</i></p>
<p>A common progression builds from <b>receptive to productive</b>:</p>
<table><tr><th>Step</th><th>Example: “Should our school have a garden?”</th></tr>
<tr><td>👂 <b>Listen</b></td><td>The teacher reads a short article aloud; students listen for reasons</td></tr>
<tr><td>🗣️ <b>Speak</b></td><td>Partners share reasons with “One reason is ___ because ___”</td></tr>
<tr><td>📖 <b>Read</b></td><td>Students reread and highlight evidence</td></tr>
<tr><td>✍️ <b>Write</b></td><td>Students write their paragraph</td></tr></table>
<div class="lo-key"><b>Talk before writing:</b> oral rehearsal makes writing easier for MLLs.</div>`,
      prompt: `Final task: <b>a claim-evidence-reasoning paragraph</b> on “Should schools start later?” Tap the steps in order.`,
      items: [
        { t: "👂 Listen", s: "teacher reads the article aloud" },
        { t: "🗣️ Speak", s: "partners share reasons with a frame" },
        { t: "📖 Read", s: "reread and highlight evidence" },
        { t: "✍️ Write", s: "the CER paragraph" },
      ],
      show: [2, 0, 3, 1],
      cols: 4,
      after: "Listen → speak → read → write. By the time students write, they've already <b>heard, said and read</b> the language.",
    }),
    choose({
      title: "The ELPAC window",
      say: "The ELPAC tests these same four domains. Here's a student like many of ours. What should your objectives focus on?",
      learn: `<p>The <b>ELPAC</b> tests all four domains, combined into two scores:</p>
<table><tr><th>Composite</th><th>Domains</th></tr>
<tr><td><b>Oral language</b></td><td>👂 Listening + 🗣️ Speaking</td></tr>
<tr><td><b>Written language</b></td><td>📖 Reading + ✍️ Writing</td></tr></table>
<p>In grades 1–12, the overall score is <b>50% oral, 50% written</b>. Under the new law (AB 2555), <b>Overall Level 4</b> means a student reclassifies.</p>
<div class="lo-key">Many middle school long-term English learners are strong speakers, but <b>reading and writing</b> hold them back. Objectives that regularly target reading and writing help them get there.</div>`,
      prompt: `<span class="kb-task">Your 6th grader is a long-term English learner: ELPAC <b>Oral Level 4</b>, <b>Written Level 2</b>.</span>`,
      options: [
        "More partner talk: speaking is the key",
        "Regular reading and writing objectives, with talk as the bridge to writing",
        "Long vocabulary lists to memorize",
      ],
      answer: 1,
      right: "<b>Exactly.</b> His speaking is already strong. Objectives that build <b>reading and writing</b> (with talk first) grow his Written score, the path to Overall Level 4.",
    }),
    badge({
      title: "You're a Domain Navigator!",
      say: "Wonderful work! Choosing the domain shapes the whole lesson: the scaffolds, the talk, and the final product.",
      icon: "🧭",
      name: "Domain Navigator",
      sub: "Room 3 · The Four Domains (+1)",
      html: `<ul class="lo-takeaways">
<li>Domains are the <b>HOW</b>: listening, speaking, reading, writing, plus translanguaging.</li>
<li>They connect to California's <b>modes</b>: collaborative, interpretive, productive.</li>
<li><b>Scaffold up:</b> listen → speak → read → write. Talk before writing!</li>
<li>The ELPAC tests the same domains; many LTELs need <b>written</b> language growth.</li></ul>
<p class="lo-tip"><b>Try it:</b> for an upcoming lesson, name the final task, its domain and mode, and one earlier step that scaffolds toward it.</p>`,
    }),
  ]
);

// ---------------------------------------------------------------------------------------------------------------
// Room 4: Language Functions: What Students DO (Mrs. Trae, 5th USC: she's out on campus, so it's on her whiteboard)
// ---------------------------------------------------------------------------------------------------------------
const FUNCS = ["Explain", "Compare", "Predict", "Sequence", "Summarize", "Argue", "Interpret"];
export const ROOM_04 = room(
  { roomId: "5th-usc-science", title: "Language Functions: What Students DO", kicker: `${WING} · Room 4 of 16 · Mrs. Trae's class`, teacher: "Mrs. Trae", portrait: traePortrait },
  [
    sort({
      title: "Function or demand?",
      say: "A function is what students DO with language. A demand is the language they USE to do it. Sort the cards!",
      learnSay: "Hi! I'm out on campus today, so I left you this lesson on my whiteboard. It's all about language FUNCTIONS: what students DO with language.",
      learn: `<table><tr><th></th><th>Language FUNCTION</th><th>Language DEMAND</th></tr>
<tr><td><b>Question</b></td><td>What will students <b>DO</b> with language?</td><td>What language do they need to <b>USE</b>?</td></tr>
<tr><td><b>Focus</b></td><td>The purpose or action</td><td>Specific words, sentence structures, grammar</td></tr>
<tr><td><b>Examples</b></td><td>explain, compare, describe, justify, argue</td><td><i>because, therefore</i>; character-trait words; complete sentences</td></tr></table>
<div class="kb-ex"><b>Function:</b> <i>explain</i> how a character changes · <b>Demand:</b> use <i>at first… but later…</i>, <i>because</i>, and trait words</div>
<div class="lo-key">In the formula <b>DO + USE + HOW</b>, the function is the <b>DO</b>.</div>`,
      options: ["Function (DO)", "Demand (USE)"],
      cards: [
        { t: "compare", a: 0 },
        { t: "use <i>whereas</i> and <i>both</i>", a: 1 },
        { t: "justify", a: 0 },
        { t: "the terms <i>producer</i> and <i>consumer</i>", a: 1 },
        { t: "predict", a: 0 },
        { t: "the frame “If ___, then ___.”", a: 1 },
      ],
    }),
    sort({
      title: "Read the task, find the function",
      say: "The task tells you the function. Read each task closely: which function does it ask for?",
      learn: `<table><tr><th>If the task says…</th><th>The function is…</th></tr>
<tr><td>“Why did…?” / “How does…?”</td><td><b>Explain</b></td></tr>
<tr><td>“How are ___ and ___ alike and different?”</td><td><b>Compare</b></td></tr>
<tr><td>“What will happen if…?”</td><td><b>Predict</b></td></tr>
<tr><td>“Put these in order” / “Describe the steps”</td><td><b>Sequence</b></td></tr>
<tr><td>“What is this mostly about?”</td><td><b>Summarize</b></td></tr>
<tr><td>“Do you agree?” / “Which is better?”</td><td><b>Argue</b> (or evaluate)</td></tr>
<tr><td>“What does this graph show?”</td><td><b>Interpret</b></td></tr></table>`,
      options: FUNCS,
      select: true,
      cards: [
        { t: "What will happen to the deer if the wolves disappear?", a: 2 },
        { t: "Why did the colonists protest the Stamp Act?", a: 0 },
        { t: "How are plant and animal cells alike and different?", a: 1 },
        { t: "Describe the steps of the water cycle.", a: 3 },
        { t: "What does this temperature graph show?", a: 6 },
        { t: "Should schools start later? Do you agree?", a: 5 },
        { t: "What is this article mostly about?", a: 4 },
      ],
      need: "Find all seven functions",
    }),
    sort({
      title: "Function → organizer",
      say: "Each function has its own organizer and frame. Pick the organizer that fits each function.",
      learn: `<table><tr><th>Function</th><th>Signal words</th><th>Frame</th><th>Organizer</th></tr>
<tr><td><b>Compare</b></td><td><i>both, however, whereas</i></td><td>“Both ___, but ___.”</td><td>Venn / double bubble</td></tr>
<tr><td><b>Sequence</b></td><td><i>first, next, finally</i></td><td>“First ___. Next ___.”</td><td>Flow chart / timeline</td></tr>
<tr><td><b>Argue</b></td><td><i>I claim, according to</i></td><td>“I claim ___. According to ___.”</td><td>Claim-Evidence-Reasoning</td></tr>
<tr><td><b>Explain</b> (cause)</td><td><i>because, as a result</i></td><td>“___ happens because ___.”</td><td>Cause &amp; effect chart</td></tr>
<tr><td><b>Classify</b></td><td><i>is a type of, belongs to</i></td><td>“___ is a type of ___.”</td><td>Tree map</td></tr></table>`,
      options: ["Venn diagram", "Flow chart", "Claim-Evidence-Reasoning", "Cause & effect chart", "Tree map"],
      select: true,
      cards: [
        { t: "<b>Compare</b> two habitats", a: 0 },
        { t: "<b>Sequence</b> the stages of a butterfly's life", a: 1 },
        { t: "<b>Argue</b> whether recess should be longer", a: 2 },
        { t: "<b>Explain</b> why the ice melted", a: 3 },
        { t: "<b>Classify</b> animals as mammals, reptiles or birds", a: 4 },
      ],
      cols: 1,
    }),
    multi({
      title: "Is it observable?",
      say: "A function has to be something you can SEE or HEAR. Tap every verb you could actually observe and assess.",
      learn: `<ul><li><b>“Understand”</b> and <b>“know”</b> aren't functions: you can't see or hear them. Choose <b>explain, describe, summarize</b> instead.</li>
<li><b>“Learn vocabulary”</b> isn't a function: vocabulary is a <b>demand</b>. The function is what students <i>do</i> with the words.</li>
<li>Focus on <b>one main function</b> per objective.</li></ul>
<p><b>Functions grow more complex</b> across the grades:</p>
<div class="kb-ex">describe → sequence → compare → explain → summarize → analyze → justify → argue → evaluate</div>
<p>5th grade often works on <i>describe, sequence, compare, explain</i>; 8th grade on <i>analyze, argue, evaluate</i>.</p>`,
      prompt: "Which of these can you observe?",
      items: [
        { t: "explain", ok: true },
        { t: "understand", ok: false, why: "You can't see it. Try explain or describe." },
        { t: "compare", ok: true },
        { t: "know", ok: false, why: "Not observable. What would students DO?" },
        { t: "justify", ok: true },
        { t: "learn about", ok: false, why: "That's the topic, not a function." },
        { t: "summarize", ok: true },
        { t: "appreciate", ok: false, why: "Not observable or measurable." },
      ],
      cols: 2,
    }),
    badge({
      title: "You're a Function Finder!",
      say: "Great job! I'll check in when I'm back. Keep your Function Card Deck handy whenever you plan a lesson!",
      icon: "📇",
      name: "Function Finder",
      sub: "Room 4 · Language Functions: What Students DO",
      html: `<div class="kb-deck">
<div><b>Describe</b> has, looks like</div><div><b>Explain</b> because, so</div><div><b>Compare</b> both, whereas</div><div><b>Analyze</b> is related to</div>
<div><b>Argue</b> I claim, according to</div><div><b>Justify</b> the evidence shows</div><div><b>Predict</b> if…then, will</div><div><b>Summarize</b> mostly about</div>
<div><b>Sequence</b> first, next, finally</div><div><b>Classify</b> is a type of</div><div><b>Interpret</b> this means</div><div><b>Evaluate</b> more effective because</div>
<div><b>Discuss</b> I agree, building on</div><div><b>Ask/answer</b> why, how, what if</div></div>
<p class="lo-tip">📇 Your <b>Function Card Deck</b>: the 14 common functions and their signal words. <b>The task tells you the function</b>, so read it closely.</p>`,
    }),
  ]
);
