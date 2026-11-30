/**
 * The Counselors' Office (the ground-floor office door inside campus, under the music room). There are no characters to
 * walk up to: pressing E at the door opens the office, where the three counselors can be talked to in dialogue windows:
 * Ms. Chavez (lead counselor), Ms. Sosa and Ms. Mendez.
 *
 * Content: assets/Counselors-Supporting-MLLs-Room-Blueprint.md, kept general to middle school MLLs in California (no
 * school-specific numbers or duties). Ms. Chavez: the kinds of English learners and social-emotional support; Ms. Sosa:
 * newcomers and long-term English learners; Ms. Mendez: how families support our students.
 */
import type { DialogTree, DialogSpeaker } from "./dialog";
import chavezPortrait from "./assets/chavez_portrait.png";
import sosaPortrait from "./assets/sosa_portrait.png";
import mendezPortrait from "./assets/mendez_portrait.png";

export const COUNSELORS_DOOR = { x: -26, z: -10.5 };

type Talk = { speaker: DialogSpeaker; tree: DialogTree };

export const COUNSELORS_OFFICE: Talk = {
  speaker: { name: "Counselors' Office", title: "Valor Academy · Counseling" },
  tree: {
    start: "root",
    nodes: {
      root: {
        paragraphs: [
          "You open the door to the Counselors' Office. It's calm and cozy in here, with a bowl of fidgets on the table and posters about kindness and goals on the walls.",
          "Ms. Chavez, Ms. Sosa and Ms. Mendez wave hello. Who would you like to talk to?",
        ],
        options: [
          { label: "Talk to Ms. Chavez (Lead Counselor)", action: "counsel:chavez" },
          { label: "Talk to Ms. Sosa", action: "counsel:sosa" },
          { label: "Talk to Ms. Mendez", action: "counsel:mendez" },
          { label: "Leave the office" },
        ],
      },
    },
  },
};

/** The options every counselor offers at the end of a conversation: talk to another counselor, or leave */
const others = (me: "chavez" | "sosa" | "mendez") =>
  [
    me !== "chavez" ? { label: "Can I talk to Ms. Chavez?", action: "counsel:chavez" } : null,
    me !== "sosa" ? { label: "Can I talk to Ms. Sosa?", action: "counsel:sosa" } : null,
    me !== "mendez" ? { label: "Can I talk to Ms. Mendez?", action: "counsel:mendez" } : null,
  ].filter((x): x is { label: string; action: string } => !!x);

/** The usual "ask something else / thanks" pair after an answer */
const more = (name: string) => [
  { label: "I have another question", next: "root" },
  { label: `Thanks, ${name}!`, next: "bye" },
];

export const CHAVEZ: Talk = {
  speaker: { name: "Ms. Chavez", title: "Lead Counselor", portrait: chavezPortrait },
  tree: {
    start: "root",
    nodes: {
      root: {
        paragraphs: [
          "Hi, welcome in! I'm Ms. Chavez, the lead counselor. With our multilingual learners, we cover three areas: their academics, their college and career path, and their social-emotional well-being.",
        ],
        options: [
          { label: "Aren't English learners all pretty similar?", next: "types" },
          { label: "How do you support students emotionally?", next: "sel" },
          ...others("chavez"),
          { label: "Thanks, Ms. Chavez!", next: "bye" },
        ],
      },
      types: {
        paragraphs: [
          "Not at all! Newcomers with strong schooling need acceleration, not waiting. Students with interrupted schooling need intensive literacy and math support. Long-term English learners, often born here and socially fluent, need goal-setting and academic language. Some also have an IEP, and reclassified students are monitored for four years.",
          "Their lives matter too: culture shock, trauma, family separation, working or interpreting for their parents. About 1 in 8 California children has an undocumented parent.",
        ],
        options: more("Ms. Chavez"),
      },
      sel: {
        paragraphs: [
          "In tiers. For everyone: a welcoming, culturally affirming school with peer buddies. For some: newcomer and long-term EL groups and regular check-ins with a trusted adult. For a few: individual counseling and referrals to bilingual mental health services.",
          "And trauma-informed habits in every classroom: predictable routines, a heads-up before fire drills, relationships first, and never forcing a student to share their immigration story. What looks like misbehavior can be a stress response.",
        ],
        options: more("Ms. Chavez"),
      },
      bye: {
        paragraphs: ["Our door is always open. Have a great day!"],
        options: [{ label: "Bye, Ms. Chavez!" }, ...others("chavez")],
      },
    },
  },
};

export const SOSA: Talk = {
  speaker: { name: "Ms. Sosa", title: "Counselor", portrait: sosaPortrait },
  tree: {
    start: "root",
    nodes: {
      root: {
        paragraphs: ["Hey, hi! I'm Ms. Sosa, one of the counselors. I spend a lot of time with two groups of English learners: our newcomers and our long-term English learners."],
        options: [
          { label: "Who are newcomers, and what helps them?", next: "newcomers" },
          { label: "What's a long-term English learner?", next: "ltel" },
          { label: "How can teachers help both groups?", next: "teachers" },
          ...others("sosa"),
          { label: "Thanks, Ms. Sosa!", next: "bye" },
        ],
      },
      newcomers: {
        paragraphs: [
          "Newcomers are students who recently arrived in the U.S. Some come with strong schooling in their home language; others had their schooling interrupted. Many middle schoolers are also dealing with a new country, a new language and new friendships all at once.",
          "What helps: a warm welcome, a buddy, predictable routines, visuals and home-language support. And accelerate, don't remediate: they can do grade-level thinking while their English grows, and what they already know in their first language transfers.",
        ],
        options: more("Ms. Sosa"),
      },
      ltel: {
        paragraphs: [
          "In California, a long-term English learner is in grades 6 to 12, has been in U.S. schools six or more years, and has stalled or slipped on the ELPAC for two years in a row. In grades 6 to 9, they also scored below standard on the state ELA test. Many were born here, sound fluent in conversation, and get overlooked, but they're still building the academic reading and writing that school demands.",
          "What helps: goal-setting conferences where students look at their own ELPAC results by domain, lots of academic writing and discussion, and language that sees them as on the path to biliteracy, not as a label.",
        ],
        options: more("Ms. Sosa"),
      },
      teachers: {
        paragraphs: [
          "Know who your newcomers and long-term English learners are, and plan language objectives with them in mind. Check in often: a quick \"How's it going?\" from a trusted adult goes a long way in middle school.",
          "And if something seems off, like a student shutting down, falling behind or seeming stressed, let us know. We'd much rather hear early.",
        ],
        options: more("Ms. Sosa"),
      },
      bye: {
        paragraphs: ["Take care! Come back anytime."],
        options: [{ label: "Bye, Ms. Sosa!" }, ...others("sosa")],
      },
    },
  },
};

export const MENDEZ: Talk = {
  speaker: { name: "Ms. Mendez", title: "Counselor", portrait: mendezPortrait },
  tree: {
    start: "root",
    nodes: {
      root: {
        paragraphs: ["Hi there! I'm Ms. Mendez, one of the counselors. I love working with our families: they're some of our biggest supporters."],
        options: [
          { label: "How do families support our MLLs?", next: "support" },
          { label: "How do we partner with families?", next: "partner" },
          { label: "How can teachers connect with families?", next: "teachers" },
          ...others("mendez"),
          { label: "Thanks, Ms. Mendez!", next: "bye" },
        ],
      },
      support: {
        paragraphs: [
          "In so many ways! Families are the experts on their child. They keep the home language strong, and talking, reading and telling stories at home in any language builds the skills students bring to English.",
          "They share their cultures, their jobs and their stories with our classes, cheer at events, volunteer, and push their kids to keep going. Many of our students are working toward biliteracy because their families never let the home language go.",
        ],
        options: more("Ms. Mendez"),
      },
      partner: {
        paragraphs: [
          "We meet families where they are: qualified interpreters (never a student or a sibling), notices in home languages, and meetings in the evening or by phone when that works better.",
          "We hold family nights to explain grades, the ELPAC and reclassification, and invite families to join our English Learner Advisory Committee (ELAC), where their voices help shape how we support their kids.",
        ],
        options: more("Ms. Mendez"),
      },
      teachers: {
        paragraphs: [
          "Make the first call home a positive one! Ask families about their child's strengths and interests; you'll learn things that help you teach.",
          "Use an interpreter when you need one, keep messages short and clear, and remember that a family that can't come to school still cares a lot. A little trust goes a long way.",
        ],
        options: more("Ms. Mendez"),
      },
      bye: {
        paragraphs: ["Have a wonderful day! Remember to take care of yourself too."],
        options: [{ label: "Bye, Ms. Mendez!" }, ...others("mendez")],
      },
    },
  },
};
