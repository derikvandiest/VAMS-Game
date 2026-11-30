import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Solid, ChairSlot } from "./mpr";
import classroomsData from "../../content/classrooms.json";
import layoutData from "../../content/layout.json";

export interface ClassroomData {
  id: string;
  label: string;
  shortLabel: string;
  type: string;
  grade?: number;
  homeroom?: "CSUN" | "LMU" | "UCLA" | "USC";
  subject?: string;
  roomNumber?: string;
  npcId?: string;
  topicTitle?: string;
}

export interface ClassroomInstance {
  id: string;
  data: ClassroomData;
  group: THREE.Group;
  solids: Solid[];
  chairs: ChairSlot[];
  worldX: number;
  worldZ: number;
  size: number;
  height: number;
  spawnX: number;
  spawnZ: number;
  exitDoorX: number;
  exitDoorZ: number;
  /** The front whiteboard (where the assignment is read): centre x, wall z and width */
  whiteboard: { x: number; z: number; w: number };
  /** The black laptop cart (Chromebooks to borrow while in this room): where to stand to use it */
  laptopCart: { x: number; z: number };
  campusDoor: {
    id: string;
    x: number;
    z: number;
    floor: number;
    axis: "x" | "z";
  };
}

export const CLASSROOM_SIZE = 12.0; // 12m x 12m square classroom
export const CLASSROOM_HEIGHT = 4.0; // 4.0m ceiling height
const BASE_X = 600.0;
const BASE_Z = 600.0;
const SPACING = 40.0;

// Cached instances
const instances = new Map<string, ClassroomInstance>();

// Color themes
export const COLLEGE_COLORS = {
  CSUN: {
    primary: 0xd97706, // Sunflower gold
    secondary: 0xfef08a,
    bannerBg: "#ca8a04",
    bannerText: "#ffffff",
    motto: "CSUN MATADORS",
  },
  LMU: {
    primary: 0x15803d, // Emerald green
    secondary: 0xbbf7d0,
    bannerBg: "#166534",
    bannerText: "#ffffff",
    motto: "LMU LIONS",
  },
  UCLA: {
    primary: 0x1d4ed8, // Bruin blue
    secondary: 0xfde047,
    bannerBg: "#1e40af",
    bannerText: "#facc15",
    motto: "UCLA BRUINS",
  },
  USC: {
    primary: 0x991b1b, // Cardinal red
    secondary: 0xfef08a,
    bannerBg: "#7f1d1d",
    bannerText: "#fbbf24",
    motto: "USC TROJANS",
  },
};

const SPECIAL_THEMES: Record<string, { primary: number; secondary: number; bannerBg: string; bannerText: string; motto: string }> = {
  eld: {
    primary: 0xc2410c, // Warm terracotta
    secondary: 0xfed7aa,
    bannerBg: "#9a3412",
    bannerText: "#fef3c7",
    motto: "WELCOME TO ELD - MR. VAN DIEST",
  },
  music: {
    primary: 0x4338ca, // Deep indigo
    secondary: 0xc7d2fe,
    bannerBg: "#3730a3",
    bannerText: "#e0e7ff",
    motto: "VALOR MUSIC ACADEMY",
  },
  "learning-center": {
    primary: 0x0f766e, // Calming teal
    secondary: 0x99f6e4,
    bannerBg: "#115e59",
    bannerText: "#f0fdfa",
    motto: "STUDENT LEARNING CENTER",
  },
  theater: {
    primary: 0x881337, // Dramatic velvet crimson
    secondary: 0xfecdd3,
    bannerBg: "#4c0519",
    bannerText: "#fef08a",
    motto: "VALOR DRAMA & THEATRE",
  },
};

/**
 * Returns the door definition from layout.json for the given single classroom.
 */
function getCampusDoor(roomId: string) {
  const doors = (layoutData as any).doors as Array<{
    id: string;
    x: number;
    z: number;
    floor: number;
    axis: "x" | "z";
  }>;
  return doors.find((d) => d.id === roomId) || null;
}

/**
 * Each homeroom's whiteboard shows that room's PD assignment: a content and a language objective (written the way the
 * game teaches them: function + language demand + domain), the room's stations as the agenda, and a "try it" step.
 * The objectives complete "SWBAT…" for the teachers playing.
 */
interface PdBoard {
  content: string;
  language: string;
  agenda: string[];
  tryIt: string;
}
const PD_BOARDS: Record<string, PdBoard> = {
  "5th-csun-humanities": {
    content: "Choose a graphic organizer that fits a task's language function.",
    language: "Explain the choice using “This task asks students to ___, so a ___ fits” to a partner.",
    agenda: ["The messy desk: paragraph vs. organizer", "Function first: match the organizer", "Signal words by text structure", "Badge: Master Mapmaker"],
    tryIt: "Put signal words and a frame on one organizer you use.",
  },
  "5th-lmu-math": {
    content: "Tell content objectives from language objectives, and objectives from activities.",
    language: "Explain the difference using “A content objective names ___, but a language objective names ___” to a partner.",
    agenda: ["The two desks: content or language?", "Objective or activity?", "Make the match", "Badge: Objective Sorter"],
    tryIt: "Write a content + language objective pair for a lesson this month.",
  },
  "5th-ucla-english": {
    content: "Identify the language domain and mode that a task uses.",
    language: "Justify a domain choice using “This task is ___ because students ___” in writing.",
    agenda: ["The domain wall", "Domain & mode match", "Scaffold staircase: listen → write", "Badge: Domain Navigator"],
    tryIt: "Name an upcoming task's domain and mode, and one step that scaffolds to it.",
  },
  "5th-usc-science": {
    content: "Identify the language function that a task asks for.",
    language: "Distinguish functions from demands using “The function is ___; the demand is ___” with a partner.",
    agenda: ["Function or demand?", "Task & function match", "Is it observable?", "Badge: Function Finder"],
    tryIt: "Underline the function in your next task before you plan.",
  },
  "6th-csun-math": {
    content: "Identify language demands at the word, sentence and discourse levels.",
    language: "Paraphrase a complex sentence using “Although ___, ___” in writing.",
    agenda: ["Word sort: four types of words", "Sentence surgery", "Discourse puzzle: an argument", "Badge: Language Demand Expert"],
    tryIt: "For one task, list the key words, 2 sentence demands and 1 discourse demand.",
  },
  "6th-lmu-science": {
    content: "Use models to move from concrete to drawing to symbols (CRA).",
    language: "Describe a model using “The ___ is like a ___ because it ___” orally with a partner.",
    agenda: ["Show before tell: rock samples", "Build a molecule (CRA)", "The cell model: analogy frames", "Badge: Master Builder"],
    tryIt: "Pair one model you use with an analogy frame.",
  },
  "6th-ucla-humanities": {
    content: "Build a language objective from a function, a demand and a domain.",
    language: "Explain each piece using “The DO is ___, the USE is ___, the HOW is ___” to a partner.",
    agenda: ["Name that piece", "The formula machine", "Fix the formula", "Badge: Formula Builder"],
    tryIt: "Write a DO + USE + HOW objective for a lesson you'll teach soon.",
  },
  "6th-usc-english": {
    content: "Evaluate language objectives against three quality criteria.",
    language: "Justify a revision using “It was missing ___, so I added ___” in writing.",
    agenda: ["The inspector's desk", "Mistake match", "Curriculum check", "Badge: Quality Inspector"],
    tryIt: "Revise one of your own objectives so it meets all 3 criteria.",
  },
  "7th-csun-math": {
    content: "Plan a language objective backward from an exemplar response.",
    language: "Analyze an exemplar using “It uses ___, so students need ___” with a partner.",
    agenda: ["Let's try it: the 4 planning steps", "Exemplar highlighter", "From exemplar to objective", "Badge: Backward Planner"],
    tryIt: "Write the exemplar for an upcoming task, then highlight its language.",
  },
  "7th-lmu-humanities": {
    content: "Anchor objectives in the CA ELD Standards: Parts I and II, at three levels.",
    language: "Classify tasks using “This is ___ because students ___” orally with a partner.",
    agenda: ["Game 1: Mode Match", "Game 2: Standard Detective", "Game 3: Level Up!", "Badge: Standards Champion"],
    tryIt: "Name the Part I and Part II standards behind one of your objectives.",
  },
  "7th-ucla-science": {
    content: "Differentiate one objective for E, X and B levels without lowering rigor.",
    language: "Compare versions using “Both ___, but the Emerging version ___” in writing.",
    agenda: ["The proficiency ladder", "Rigor check", "Learner & support match", "Badge: Ladder Builder"],
    tryIt: "Differentiate one objective for E, X and B without lowering the content.",
  },
  "7th-usc-english": {
    content: "Write language objectives that fit each content area's language.",
    language: "Explain a language trap using “In ___, students may ___ because ___” to a partner.",
    agenda: ["Trap finder", "Subject doors: history", "Math corner", "Badge: Content Connector"],
    tryIt: "Name one language trap in your subject, and plan for it.",
  },
  "8th-csun-english": {
    content: "Plan a purposeful home-language use that leads to English output.",
    language: "Explain a plan using “Students will ___ in any language, so that ___” in writing.",
    agenda: ["Start with your stance", "A California 8th grade classroom", "Every move needs a purpose", "The balance beam", "Plan it for your class"],
    tryIt: "Try one translanguaging move this week, and ask students how it went.",
  },
  "8th-ucla-math": {
    content: "Plan practice that makes students use the target language.",
    language: "Describe a teacher move using “When a student says ___, I can ___” to a partner.",
    agenda: ["The language cycle: I do → you do", "Routine match", "Teacher moves", "Badge: Practice Designer"],
    tryIt: "Plan one structured talk task, then a talk → write step.",
  },
  "8th-lmu-humanities": {
    content: "Assess content and language separately with a two-row rubric.",
    language: "Justify a score using “The content shows ___; the language shows ___” in writing.",
    agenda: ["Evidence match", "Two-row rubric lab", "Close the loop", "Badge: Evidence Expert"],
    tryIt: "Make a two-row rubric and an exit ticket for one objective.",
  },
  "8th-usc-science": {
    content: "Sequence language objectives across a unit, from describe to argue.",
    language: "Explain how language builds using “First ___, then ___, finally ___” in writing.",
    agenda: ["Unit staircase", "The iELD / dELD bridge", "Reclassification quick-fire", "Badge: Capstone Champion"],
    tryIt: "Plan the Capstone for one real lesson you'll teach.",
  },
};

/** Splits text into lines that fit `maxWidth` in the context's current font */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws one line of text, shrinking the font until it fits `maxWidth` */
function fitText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, size: number, weight = ""): void {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px system-ui, -apple-system, sans-serif`.trim();
    s -= 1;
  } while (ctx.measureText(text).width > maxWidth && s > 18);
  ctx.fillText(text, x, y);
}

/** The left and right halves of a homeroom's PD whiteboard (below the banner) */
function drawPdBoard(ctx: CanvasRenderingContext2D, board: PdBoard): void {
  const LEFT_W = 890;
  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 44px system-ui, -apple-system, sans-serif";
  ctx.fillText("TODAY'S OBJECTIVES (SWBAT):", 60, 230);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(60, 255);
  ctx.lineTo(950, 255);
  ctx.stroke();

  let y = 305;
  const section = (label: string, color: string, text: string) => {
    ctx.fillStyle = color;
    ctx.font = "bold 34px system-ui, -apple-system, sans-serif";
    ctx.fillText(label, 60, y);
    y += 48;
    ctx.fillStyle = "#1e293b";
    ctx.font = "36px system-ui, -apple-system, sans-serif";
    for (const l of wrapLines(ctx, text, LEFT_W)) {
      ctx.fillText(l, 60, y);
      y += 46;
    }
    y += 22;
  };
  section("CONTENT OBJECTIVE", "#1d4ed8", board.content);
  section("LANGUAGE OBJECTIVE", "#047857", board.language);

  // the formula, as a reminder (bottom left)
  ctx.fillStyle = "#f0fdf4";
  ctx.fillRect(60, 770, 890, 130);
  ctx.strokeStyle = "#16a34a";
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 770, 890, 130);
  ctx.fillStyle = "#166534";
  fitText(ctx, "A LANGUAGE OBJECTIVE =", 90, 815, 830, 32, "bold");
  ctx.fillStyle = "#1e293b";
  fitText(ctx, "DO (function) + USE (demand) + HOW (domain)", 90, 865, 830, 34, "bold");

  // Right: the room's stations as the agenda, then a "try it" box and the homeroom motto (drawn by the caller)
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 44px system-ui, -apple-system, sans-serif";
  ctx.fillText("AGENDA: TODAY'S STATIONS", 1040, 230);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1040, 255);
  ctx.lineTo(1980, 255);
  ctx.stroke();
  ctx.fillStyle = "#1e293b";
  board.agenda.slice(0, 5).forEach((item, i) => fitText(ctx, `${i + 1}. ${item}`, 1040, 310 + i * 50, 940, 34));

  ctx.fillStyle = "#fef3c7";
  ctx.fillRect(1040, 560, 940, 160);
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.strokeRect(1040, 560, 940, 160);
  ctx.fillStyle = "#b45309";
  ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
  ctx.fillText("TRY IT IN YOUR CLASS:", 1070, 605);
  ctx.fillStyle = "#1e293b";
  ctx.font = "30px system-ui, -apple-system, sans-serif";
  wrapLines(ctx, board.tryIt, 880)
    .slice(0, 2)
    .forEach((l, i) => ctx.fillText(l, 1070, 655 + i * 40));
}

/** The left and right halves of a non-homeroom whiteboard (the ELD room, music, theater, Learning Center…) */
function drawSubjectBoard(ctx: CanvasRenderingContext2D, room: ClassroomData): void {
  // Left Section: Objectives & Standard (x: 60..1000)
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 44px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("TODAY'S OBJECTIVE (SWBAT):", 60, 230);

  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(60, 255);
  ctx.lineTo(950, 255);
  ctx.stroke();

  ctx.font = "36px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#1e293b";

  if (room.subject === "Math") {
    ctx.fillText("• Graph linear equations in slope-intercept form (y = mx + b)", 60, 310);
    ctx.fillText("• Identify slope (m = rise/run) and y-intercept (0, b)", 60, 370);
    ctx.fillText("• Practice Problem Set #4 with your collaborative partner", 60, 430);

    // Coordinate grid diagram
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 3;
    const cx = 550;
    const cy = 720;
    ctx.strokeRect(cx - 200, cy - 180, 400, 360);
    // Axes
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 200, cy); ctx.lineTo(cx + 200, cy); // x-axis
    ctx.moveTo(cx, cy - 180); ctx.lineTo(cx, cy + 180); // y-axis
    ctx.stroke();
    // Line y = 0.5x + 20
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 160, cy + 80);
    ctx.lineTo(cx + 160, cy - 80);
    ctx.stroke();
    ctx.font = "bold 32px system-ui";
    ctx.fillStyle = "#ef4444";
    ctx.fillText("y = ½x + 2", cx + 50, cy - 90);
  } else if (room.subject === "Science") {
    ctx.fillText("• Model the phases of cellular respiration and photosynthesis", 60, 310);
    ctx.fillText("• Safely conduct chemical reaction observations at lab sinks", 60, 370);
    ctx.fillText("• Record temperature & mass change in lab journals", 60, 430);

    // Chemical equation box
    ctx.fillStyle = "#eff6ff";
    ctx.fillRect(60, 500, 880, 150);
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 3;
    ctx.strokeRect(60, 500, 880, 150);
    ctx.font = "bold 40px 'Courier New', monospace";
    ctx.fillStyle = "#1d4ed8";
    ctx.fillText("6CO₂ + 6H₂O + light ➔ C₆H₁₂O₆ + 6O₂", 90, 585);

    ctx.font = "32px system-ui";
    ctx.fillStyle = "#059669";
    ctx.fillText("Photosynthesis (Sunlight energy stored as glucose)", 90, 625);
  } else if (room.subject === "English") {
    ctx.fillText("• Analyze how authors develop character perspective over time", 60, 310);
    ctx.fillText("• Cite strong textual evidence using MLA in-text citations", 60, 370);
    ctx.fillText("• Socratic Seminar: Chapter 7 discussion & claim formulation", 60, 430);

    // Plot diagram
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(80, 850);
    ctx.lineTo(280, 800); // Exposition
    ctx.lineTo(520, 620); // Climax
    ctx.lineTo(760, 820); // Falling action
    ctx.lineTo(920, 850); // Resolution
    ctx.stroke();
    ctx.font = "bold 30px system-ui";
    ctx.fillStyle = "#6d28d9";
    ctx.fillText("Climax", 480, 590);
    ctx.fillText("Exposition", 80, 880);
    ctx.fillText("Resolution", 780, 880);
  } else if (room.subject === "History" || room.subject === "Humanities") {
    ctx.fillText("• Investigate the causes of the American Constitutional Convention", 60, 310);
    ctx.fillText("• Compare the Virginia Plan vs. New Jersey Plan compromises", 60, 370);
    ctx.fillText("• Primary Source Analysis: Federalist No. 10 & 51 excerpts", 60, 430);

    // Timeline graphic
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(80, 720); ctx.lineTo(920, 720);
    ctx.stroke();
    const dates = [
      { year: "1776", text: "Dec. of Indep." },
      { year: "1781", text: "Articles of Conf." },
      { year: "1787", text: "Constitution" },
      { year: "1791", text: "Bill of Rights" },
    ];
    dates.forEach((d, i) => {
      const dx = 120 + i * 250;
      ctx.fillStyle = "#b45309";
      ctx.beginPath(); ctx.arc(dx, 720, 12, 0, Math.PI * 2); ctx.fill();
      ctx.font = "bold 32px system-ui";
      ctx.fillText(d.year, dx - 35, 690);
      ctx.font = "24px system-ui";
      ctx.fillText(d.text, dx - 55, 765);
    });
  } else if (room.id === "eld") {
    ctx.fillText("• Welcome! Practice academic discussion protocols", 60, 310);
    ctx.fillText("• Sentence Frames: 'Based on my analysis, I argue that...'", 60, 370);
    ctx.fillText("• PD Goal: Complete all 16 classroom assignments!", 60, 430);

    // Multi-lingual welcome banner
    ctx.fillStyle = "#fff7ed";
    ctx.fillRect(60, 520, 880, 380);
    ctx.strokeStyle = "#ea580c";
    ctx.lineWidth = 4;
    ctx.strokeRect(60, 520, 880, 380);
    ctx.font = "bold 38px system-ui";
    ctx.fillStyle = "#c2410c";
    ctx.fillText("ACADEMIC LANGUAGE SCAFFOLDS", 100, 575);
    ctx.font = "32px system-ui";
    ctx.fillStyle = "#1e293b";
    ctx.fillText("1. Agreement: 'I agree with [Name] because...'", 100, 640);
    ctx.fillText("2. Clarification: 'Could you elaborate on why...?'", 100, 700);
    ctx.fillText("3. Evidence: 'The data indicates that...'", 100, 760);
    ctx.fillText("4. Synthesis: 'In conclusion, both sources show...'", 100, 820);
  } else if (room.id === "music") {
    ctx.fillText("• Warm up: Vocal & breath control exercises at tempo 84 BPM", 60, 310);
    ctx.fillText("• Rehearse Spring Concert Suite - Measures 24 through 68", 60, 370);
    ctx.fillText("• Sight-reading rhythm syncopation in 4/4 and 6/8 meter", 60, 430);

    // Musical stave
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 3;
    for (let l = 0; l < 5; l++) {
      ctx.beginPath();
      ctx.moveTo(80, 620 + l * 28);
      ctx.lineTo(920, 620 + l * 28);
      ctx.stroke();
    }
    ctx.font = "bold 96px serif";
    ctx.fillStyle = "#1e293b";
    ctx.fillText("𝄞", 90, 715); // Treble clef
    ctx.font = "bold 48px system-ui";
    ctx.fillText("𝄢  𝅘𝅥  𝅘𝅥  𝅘𝅥  𝅘𝅥   |   𝅘𝅥𝅯  𝅘𝅥𝅯  𝅘𝅥", 250, 700);
  } else if (room.id === "theater") {
    ctx.fillText("• Physical theatre warmup & diaphragmatic voice projection", 60, 310);
    ctx.fillText("• Act II, Scene 1 Blocking: Stage Left to Center Stage focus", 60, 370);
    ctx.fillText("• Character motivation & subtext monologue rehearsals", 60, 430);

    ctx.fillStyle = "#fdf2f8";
    ctx.fillRect(60, 520, 880, 380);
    ctx.strokeStyle = "#be185d";
    ctx.lineWidth = 4;
    ctx.strokeRect(60, 520, 880, 380);
    ctx.font = "bold 38px system-ui";
    ctx.fillStyle = "#9d174d";
    ctx.fillText("STAGE BLOCKING MAP", 100, 575);
    ctx.font = "bold 32px system-ui";
    ctx.fillStyle = "#374151";
    ctx.fillText("UPSTAGE RIGHT       UPSTAGE CENTER       UPSTAGE LEFT", 100, 650);
    ctx.fillText("STAGE RIGHT               CENTER STAGE           STAGE LEFT", 100, 720);
    ctx.fillText("DOWNSTAGE RIGHT   DOWNSTAGE CENTER   DOWNSTAGE LEFT", 100, 790);
    ctx.fillStyle = "#be185d";
    ctx.fillText("                     ▼ AUDIENCE / HOUSE ▼", 100, 860);
  } else {
    // Learning Center
    ctx.fillText("• Executive Functioning: Weekly assignment planner check-in", 60, 310);
    ctx.fillText("• Focused study blocks: 25-minute Pomodoro intervals", 60, 370);
    ctx.fillText("• Small-group tutoring: Math review & reading comprehension", 60, 430);

    ctx.fillStyle = "#f0fdfa";
    ctx.fillRect(60, 520, 880, 380);
    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 4;
    ctx.strokeRect(60, 520, 880, 380);
    ctx.font = "bold 38px system-ui";
    ctx.fillStyle = "#0f766e";
    ctx.fillText("WEEKLY SUCCESS TRACKER", 100, 580);
    ctx.font = "30px system-ui";
    ctx.fillStyle = "#1e293b";
    ctx.fillText("☑ Math homework check & corrections complete", 100, 650);
    ctx.fillText("☑ Science lab review packet turned in", 100, 715);
    ctx.fillText("☑ English reading log: 45 min reading logged", 100, 780);
    ctx.fillText("☑ Binder organization: All subjects sorted", 100, 845);
  }

  // Right Section: Agenda, Homework, Homeroom Pride (x: 1040..2000)
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 44px system-ui, -apple-system, sans-serif";
  ctx.fillText("AGENDA & ASSIGNMENTS:", 1040, 230);

  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1040, 255);
  ctx.lineTo(1980, 255);
  ctx.stroke();

  ctx.font = "34px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#1e293b";
  ctx.fillText("1. Do Now / Warm-up Reflection (5 min)", 1040, 310);
  ctx.fillText("2. Direct Instruction & Concept Modeling (15 min)", 1040, 370);
  ctx.fillText("3. Collaborative Small-Group Application (20 min)", 1040, 430);
  ctx.fillText("4. Individual Exit Ticket & Check-In (10 min)", 1040, 490);

  // Homework box
  ctx.fillStyle = "#fef3c7";
  ctx.fillRect(1040, 560, 940, 160);
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.strokeRect(1040, 560, 940, 160);

  ctx.font = "bold 36px system-ui";
  ctx.fillStyle = "#b45309";
  ctx.fillText("TONIGHT'S HOMEWORK:", 1070, 615);
  ctx.font = "30px system-ui";
  ctx.fillStyle = "#1e293b";
  ctx.fillText("• Complete Study Guide Section B (Due Tomorrow)", 1070, 665);
}

/**
 * Creates high-resolution whiteboard texture unique to each classroom.
 */
function makeWhiteboardTexture(room: ClassroomData): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Smooth whiteboard enamel background with light gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#f8fafc");
  grad.addColorStop(1, "#f1f5f9");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 2048, 1024);

  // Outer frame edge
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 2034, 1010);

  // Top header banner
  let headerColor = "#1e293b";
  let bannerText = room.label.toUpperCase();
  if (room.homeroom && COLLEGE_COLORS[room.homeroom]) {
    headerColor = COLLEGE_COLORS[room.homeroom].bannerBg;
  } else if (SPECIAL_THEMES[room.id]) {
    headerColor = SPECIAL_THEMES[room.id].bannerBg;
  }

  ctx.fillStyle = headerColor;
  ctx.fillRect(20, 20, 2008, 140);

  ctx.font = "bold 64px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(bannerText, 60, 90);

  // Date and Period on right side of banner
  ctx.font = "bold 38px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "right";
  ctx.fillStyle = "#facc15";
  ctx.fillText("DECEMBER 9, 2026 · ELD PD DAY", 1980, 90);

  const pd = PD_BOARDS[room.id];
  if (pd) drawPdBoard(ctx, pd);
  else drawSubjectBoard(ctx, room);

  // College / Motto Pride Footer
  let mottoText = "VALOR ACADEMY MIDDLE SCHOOL";
  if (room.homeroom && COLLEGE_COLORS[room.homeroom]) {
    mottoText = COLLEGE_COLORS[room.homeroom].motto;
  } else if (SPECIAL_THEMES[room.id]) {
    mottoText = SPECIAL_THEMES[room.id].motto;
  }
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(1040, 770, 940, 130);
  ctx.font = "bold 42px system-ui";
  ctx.fillStyle = "#facc15";
  ctx.textAlign = "center";
  ctx.fillText(mottoText, 1510, 845);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Creates custom white and light yellow checkered floor texture for all classrooms.
 */
function makeClassroomFloorTexture(_room: ClassroomData): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // 8x8 tiles per canvas repeat unit
  const numTiles = 8;
  const ts = 1024 / numTiles; // 128px per tile

  const whiteColor = "#ffffff";
  const lightYellowColor = "#fef9c3"; // Warm light yellow / pastel lemon cream
  const groutColor = "#e2e8f0";

  for (let row = 0; row < numTiles; row++) {
    for (let col = 0; col < numTiles; col++) {
      const isYellow = (row + col) % 2 === 1;
      const x = col * ts;
      const y = row * ts;

      // Base tile color
      ctx.fillStyle = isYellow ? lightYellowColor : whiteColor;
      ctx.fillRect(x, y, ts, ts);

      // Subtle tile surface sheen / border shading
      const grad = ctx.createLinearGradient(x, y, x + ts, y + ts);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.45)");
      grad.addColorStop(0.5, "rgba(255, 255, 255, 0)");
      grad.addColorStop(1, isYellow ? "rgba(234, 179, 8, 0.12)" : "rgba(148, 163, 184, 0.10)");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, ts, ts);

      // Fine grout border
      ctx.strokeStyle = groutColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 0.5, y + 0.5, ts - 1, ts - 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3); // 24x24 tiles across the 12m classroom (0.5m per tile)
  return tex;
}

/**
 * Creates custom illuminated EXIT sign texture.
 */
function makeExitSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 12;
  ctx.strokeRect(12, 12, 488, 232);

  ctx.font = "bold 130px Arial, sans-serif";
  ctx.fillStyle = "#22c55e";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("EXIT", 256, 128);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Creates college pennant texture for wall decor.
 */
function makePennantTexture(college: string, motto: string, bg: string, fg: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 1024, 384);

  // Triangular pennant shape
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(20, 20);
  ctx.lineTo(1000, 192);
  ctx.lineTo(20, 364);
  ctx.closePath();
  ctx.fill();

  // White border
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.stroke();

  // Inner border
  ctx.strokeStyle = fg;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(36, 40);
  ctx.lineTo(950, 192);
  ctx.lineTo(36, 344);
  ctx.closePath();
  ctx.stroke();

  // Text
  ctx.font = "900 80px system-ui, Arial Black";
  ctx.fillStyle = fg;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(college, 120, 170);

  ctx.font = "bold 40px system-ui";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(motto, 125, 235);

  return new THREE.CanvasTexture(canvas);
}

// ---------------------------------------------------------------------------
// CACHED ASSETS: PROCEDURAL BLUE TENNIS BALLS, NET DRAWERS & TRIANGULAR FURNITURE
// ---------------------------------------------------------------------------

let cachedTennisBallTex: THREE.CanvasTexture | null = null;
/**
 * Creates authentic procedural blue tennis ball texture with felt fibers and white curved seam.
 */
function getTennisBallTexture(): THREE.CanvasTexture {
  if (cachedTennisBallTex) return cachedTennisBallTex;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  // 1) Vibrant royal felt blue base
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(0, 0, 256, 128);

  // 2) Subtle felt fiber noise
  for (let i = 0; i < 1500; i++) {
    const rx = Math.random() * 256;
    const ry = Math.random() * 128;
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(59, 130, 246, 0.4)" : "rgba(29, 78, 216, 0.4)";
    ctx.fillRect(rx, ry, 1.5, 1.5);
  }

  // 3) Exact spherical tennis ball curve: x(t) = a*cos(t)+b*cos(3t), y(t) = a*sin(t)-b*sin(3t), z(t) = 2*sqrt(ab)*sin(2t)
  const a = 0.82;
  const b = 0.18;
  const steps = 1000;

  // Darker blue recessed seam groove
  ctx.fillStyle = "rgba(30, 58, 138, 0.65)";
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const x = a * Math.cos(t) + b * Math.cos(3 * t);
    const y = a * Math.sin(t) - b * Math.sin(3 * t);
    const z = 2 * Math.sqrt(a * b) * Math.sin(2 * t);
    const u = (Math.atan2(x, z) / (2 * Math.PI) + 0.5) * 256;
    const v = (Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI + 0.5) * 128;
    ctx.beginPath();
    ctx.arc(u, v, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp white/cream seam line
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const x = a * Math.cos(t) + b * Math.cos(3 * t);
    const y = a * Math.sin(t) - b * Math.sin(3 * t);
    const z = 2 * Math.sqrt(a * b) * Math.sin(2 * t);
    const u = (Math.atan2(x, z) / (2 * Math.PI) + 0.5) * 256;
    const v = (Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI + 0.5) * 128;
    ctx.beginPath();
    ctx.arc(u, v, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  cachedTennisBallTex = new THREE.CanvasTexture(canvas);
  cachedTennisBallTex.wrapS = THREE.RepeatWrapping;
  cachedTennisBallTex.wrapT = THREE.ClampToEdgeWrapping;
  return cachedTennisBallTex;
}

let cachedNetDrawerTex: THREE.CanvasTexture | null = null;
/**
 * Creates transparent wire net texture for desk storage drawers.
 */
function getNetDrawerTexture(): THREE.CanvasTexture {
  if (cachedNetDrawerTex) return cachedNetDrawerTex;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 64, 64);

  // Sturdy dark steel mesh grid
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 4;
  for (let x = 0; x <= 64; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x, 64);
    ctx.stroke();
  }
  for (let y = 0; y <= 64; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(64, y);
    ctx.stroke();
  }

  // Diagonal mesh wire weaves
  ctx.strokeStyle = "rgba(71, 85, 105, 0.7)";
  ctx.lineWidth = 2;
  for (let d = -64; d <= 128; d += 32) {
    ctx.beginPath();
    ctx.moveTo(d, 0); ctx.lineTo(d + 64, 64);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(d, 64); ctx.lineTo(d + 64, 0);
    ctx.stroke();
  }

  cachedNetDrawerTex = new THREE.CanvasTexture(canvas);
  cachedNetDrawerTex.wrapS = THREE.RepeatWrapping;
  cachedNetDrawerTex.wrapT = THREE.RepeatWrapping;
  cachedNetDrawerTex.repeat.set(4, 3);
  return cachedNetDrawerTex;
}

let cachedTriDeskGeo: THREE.BufferGeometry | null = null;
/**
 * Generates triangular desk top scaled to adult proportions (1.05m x 0.84m)
 * with significantly rounded corners (20cm-24cm fillets) and smooth bullnose bevel.
 */
function getTriangularDeskGeometry(): THREE.BufferGeometry {
  if (cachedTriDeskGeo) return cachedTriDeskGeo;

  const shape = new THREE.Shape();
  // Width: 1.05m, Depth: 0.84m
  // The wide base (facing student) is at y = -0.36, apex is at y = +0.48
  const halfW = 0.525;
  const yBase = -0.36;
  const yApex = 0.48;
  const rBase = 0.20; // 20cm rounded corners at student base
  const rApex = 0.24; // 24cm broad rounded apex nose

  // Slanted edge direction vector: (-0.525, 0.84), length ~ 0.9907m
  // Unit vector: (-0.5299, 0.8479)
  const ux = -0.5299;
  const uy = 0.8479;

  // 1) Bottom base edge (facing student)
  shape.moveTo(-halfW + rBase, yBase);
  shape.lineTo(halfW - rBase, yBase);

  // 2) Right base corner - generous smooth curve
  shape.quadraticCurveTo(halfW, yBase, halfW + ux * rBase, yBase + uy * rBase);

  // 3) Right slanted edge leading to apex
  shape.lineTo(0 - ux * rApex, yApex - uy * rApex);

  // 4) Apex corner - broad, friendly rounded nose
  shape.quadraticCurveTo(0, yApex, 0 + ux * rApex, yApex - uy * rApex);

  // 5) Left slanted edge leading back down
  shape.lineTo(-halfW - ux * rBase, yBase + uy * rBase);

  // 6) Left base corner - generous smooth curve back to start
  shape.quadraticCurveTo(-halfW, yBase, -halfW + rBase, yBase);

  cachedTriDeskGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.020, // smooth bullnose rounded perimeter
    bevelThickness: 0.012,
  });
  cachedTriDeskGeo.center();
  return cachedTriDeskGeo;
}

let cachedSeatGeo: THREE.BufferGeometry | null = null;
/**
 * Ergonomic molded school chair seat shell scaled to fit character pelvis (0.56m x 0.48m).
 */
function getStudentSeatGeometry(): THREE.BufferGeometry {
  if (cachedSeatGeo) return cachedSeatGeo;
  const shape = new THREE.Shape();
  const halfW = 0.28; // 0.56m wide
  const halfD = 0.24; // 0.48m deep
  const r = 0.08; // 8cm rounded corners
  shape.moveTo(-halfW + r, -halfD);
  shape.lineTo(halfW - r, -halfD);
  shape.quadraticCurveTo(halfW, -halfD, halfW, -halfD + r);
  shape.lineTo(halfW, halfD - r);
  shape.quadraticCurveTo(halfW, halfD, halfW - r, halfD);
  shape.lineTo(-halfW + r, halfD);
  shape.quadraticCurveTo(-halfW, halfD, -halfW, halfD - r);
  shape.lineTo(-halfW, -halfD + r);
  shape.quadraticCurveTo(-halfW, -halfD, -halfW + r, -halfD);

  cachedSeatGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.008,
  });
  cachedSeatGeo.center();
  return cachedSeatGeo;
}

let cachedBackGeo: THREE.BufferGeometry | null = null;
/**
 * Ergonomic school chair backrest scaled to character torso (0.52m x 0.44m) with carry handle.
 */
function getStudentBackGeometry(): THREE.BufferGeometry {
  if (cachedBackGeo) return cachedBackGeo;
  const shape = new THREE.Shape();
  const halfW = 0.26; // 0.52m wide
  const halfH = 0.22; // 0.44m tall
  const r = 0.08; // 8cm rounded corners
  shape.moveTo(-halfW + r, -halfH);
  shape.lineTo(halfW - r, -halfH);
  shape.quadraticCurveTo(halfW, -halfH, halfW, -halfH + r);
  shape.lineTo(halfW, halfH - r);
  shape.quadraticCurveTo(halfW, halfH, halfW - r, halfH);
  shape.lineTo(-halfW + r, halfH);
  shape.quadraticCurveTo(-halfW, halfH, -halfW, halfH - r);
  shape.lineTo(-halfW, -halfH + r);
  shape.quadraticCurveTo(-halfW, -halfH, -halfW + r, -halfH);

  // Ergonomic oval handle cutout slot
  const hole = new THREE.Path();
  const slotW = 0.08;
  const slotH = 0.02;
  const slotY = 0.10;
  const hr = 0.015;
  hole.moveTo(-slotW + hr, slotY - slotH);
  hole.lineTo(slotW - hr, slotY - slotH);
  hole.quadraticCurveTo(slotW, slotY - slotH, slotW, slotY);
  hole.quadraticCurveTo(slotW, slotY + slotH, slotW - hr, slotY + slotH);
  hole.lineTo(-slotW + hr, slotY + slotH);
  hole.quadraticCurveTo(-slotW, slotY + slotH, -slotW, slotY);
  hole.quadraticCurveTo(-slotW, slotY - slotH, -slotW + hr, slotY - slotH);
  shape.holes.push(hole);

  cachedBackGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.010,
    bevelThickness: 0.007,
  });
  cachedBackGeo.center();
  return cachedBackGeo;
}

// ---------------------------------------------------------------------------
// CLASSROOM DECOR: clock face, posters, bulletin boards, flag (canvas textures, cached)
// ---------------------------------------------------------------------------

/** Small deterministic random generator, so every visit to a room looks the same */
function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

const hex = (c: number) => "#" + c.toString(16).padStart(6, "0");
const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const have = texCache.get(key);
  if (have) return have;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  texCache.set(key, t);
  return t;
}

/** Low-pile gray classroom carpet (music room) */
function carpetTexture(): THREE.CanvasTexture {
  const t = canvasTex("carpet", 512, 512, (ctx) => {
    ctx.fillStyle = "#7a7d82";
    ctx.fillRect(0, 0, 512, 512);
    const r = rng(7);
    for (let i = 0; i < 26000; i++) {
      const v = 100 + Math.floor(r() * 50);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 6},0.55)`;
      ctx.fillRect(r() * 512, r() * 512, 2, 2);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
}

/** Sheet music: staves with notes */
function sheetMusicTexture(): THREE.CanvasTexture {
  return canvasTex("sheet", 256, 192, (ctx) => {
    ctx.fillStyle = "#fbfaf5"; ctx.fillRect(0, 0, 256, 192);
    const r = rng(3);
    ctx.strokeStyle = "#333"; ctx.fillStyle = "#222"; ctx.lineWidth = 1;
    for (let s = 0; s < 4; s++) {
      const y0 = 22 + s * 42;
      for (let l = 0; l < 5; l++) { ctx.beginPath(); ctx.moveTo(12, y0 + l * 5); ctx.lineTo(244, y0 + l * 5); ctx.stroke(); }
      for (let x = 30; x < 236; x += 16) {
        const ny = y0 + Math.floor(r() * 9) * 2.5;
        ctx.beginPath(); ctx.ellipse(x, ny, 3.2, 2.4, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x + 3, ny); ctx.lineTo(x + 3, ny - 12); ctx.stroke();
      }
    }
  });
}

/** Piano keys seen from above: white keys with the black keys in groups of 2 and 3 */
function pianoKeysTexture(): THREE.CanvasTexture {
  return canvasTex("keys", 1024, 140, (ctx) => {
    const n = 36, w = 1024 / n;
    ctx.fillStyle = "#f5f5f2"; ctx.fillRect(0, 0, 1024, 140);
    ctx.strokeStyle = "#9a9a9a"; ctx.lineWidth = 2;
    for (let k = 0; k <= n; k++) { ctx.beginPath(); ctx.moveTo(k * w, 0); ctx.lineTo(k * w, 140); ctx.stroke(); }
    ctx.fillStyle = "#111";
    for (let k = 0; k < n; k++) if ([0, 1, 3, 4, 5].includes(k % 7)) ctx.fillRect((k + 1) * w - w * 0.3, 0, w * 0.6, 86);
  });
}

function clockFaceTexture(): THREE.CanvasTexture {
  return canvasTex("clock", 256, 256, (ctx) => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(128, 128, 126, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "bold 30px Arial, sans-serif";
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92);
    }
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 114 : 108;
      ctx.lineWidth = i % 5 ? 2 : 4;
      ctx.beginPath(); ctx.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0); ctx.lineTo(128 + Math.sin(a) * 120, 128 - Math.cos(a) * 120); ctx.stroke();
    }
    const hand = (a: number, len: number, wid: number, col: string) => {
      ctx.strokeStyle = col; ctx.lineWidth = wid; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); ctx.stroke();
    };
    hand(((10 + 10 / 60) / 12) * Math.PI * 2, 58, 8, "#111827"); // 10:10
    hand((10 / 60) * Math.PI * 2, 86, 5, "#111827");
    hand((38 / 60) * Math.PI * 2, 94, 2, "#dc2626");
    ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(128, 128, 7, 0, Math.PI * 2); ctx.fill();
  });
}

function usFlagTexture(): THREE.CanvasTexture {
  return canvasTex("flag", 380, 200, (ctx) => {
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff" : "#b91c1c";
      ctx.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1);
    }
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(0, 0, 152, (200 * 7) / 13);
    ctx.fillStyle = "#ffffff";
    for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) {
      ctx.beginPath(); ctx.arc(13 + c * 25 + (r % 2 ? 12 : 0), 9 + r * 11.5, 3, 0, Math.PI * 2); ctx.fill();
    }
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number): number {
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = word; y += lh; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, y);
  return y + lh;
}

/** The subject poster beside the whiteboard (periodic table, math talk, reading strategies, timeline) */
function subjectPosterTexture(subject: string, accent: string): THREE.CanvasTexture {
  return canvasTex(`poster-${subject}-${accent}`, 512, 600, (ctx) => {
    ctx.fillStyle = "#fffdf7"; ctx.fillRect(0, 0, 512, 600);
    ctx.fillStyle = accent; ctx.fillRect(0, 0, 512, 96);
    ctx.lineWidth = 14; ctx.strokeStyle = accent; ctx.strokeRect(7, 7, 498, 586);
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "900 46px Arial Black, Arial, sans-serif";
    const title = subject === "Theater" ? "STAGE AREAS" : subject === "Music" ? "NOTE VALUES" : subject === "Science" ? "PERIODIC TABLE" : subject === "Math" ? "MATH TALK" : subject === "English" ? "READING STRATEGIES" : subject === "Humanities" ? "HISTORY TIMELINE" : "ACADEMIC TALK";
    ctx.font = `900 ${title.length > 14 ? 38 : 46}px Arial Black, Arial, sans-serif`;
    ctx.fillText(title, 256, 50);
    ctx.textAlign = "left"; ctx.fillStyle = "#1f2937";
    if (subject === "Theater") {
      // the stage seen from above: the 9 areas, with the audience at the bottom
      const gx = 40, gy = 130, gw = 432, gh = 330;
      const labels = [["UR", "UC", "UL"], ["R", "C", "L"], ["DR", "DC", "DL"]];
      for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 3; c++) {
        ctx.fillStyle = (r2 + c) % 2 ? "#fde7ea" : "#fff7f8";
        ctx.fillRect(gx + (c * gw) / 3, gy + (r2 * gh) / 3, gw / 3, gh / 3);
        ctx.strokeStyle = accent; ctx.lineWidth = 3;
        ctx.strokeRect(gx + (c * gw) / 3, gy + (r2 * gh) / 3, gw / 3, gh / 3);
        ctx.fillStyle = "#1f2937"; ctx.font = "900 40px Arial Black, Arial"; ctx.textAlign = "center";
        ctx.fillText(labels[r2][c], gx + ((c + 0.5) * gw) / 3, gy + ((r2 + 0.5) * gh) / 3 + 14);
      }
      ctx.textAlign = "center"; ctx.fillStyle = accent; ctx.font = "bold 26px Arial";
      ctx.fillText("UPSTAGE", 256, gy - 14);
      ctx.fillText("↓ AUDIENCE ↓", 256, gy + gh + 40);
      ctx.font = "20px Arial"; ctx.fillStyle = "#1f2937";
      ctx.fillText("Stage left & right are the ACTOR's left & right", 256, gy + gh + 80);
      ctx.textAlign = "left";
    } else if (subject === "Music") {
      // a staff with the note values and their beats
      const notes: Array<[string, string, boolean, boolean, number]> = [["Whole", "4 beats", false, false, 0], ["Half", "2 beats", false, true, 0], ["Quarter", "1 beat", true, true, 0], ["Eighth", "1/2 beat", true, true, 1]];
      notes.forEach(([name, beats, filled, stem, flags], i) => {
        const y0 = 140 + i * 112;
        ctx.strokeStyle = "#1f2937"; ctx.lineWidth = 2;
        for (let l = 0; l < 5; l++) { ctx.beginPath(); ctx.moveTo(30, y0 + l * 12); ctx.lineTo(200, y0 + l * 12); ctx.stroke(); }
        const nx = 115, ny = y0 + 30;
        ctx.save(); ctx.translate(nx, ny); ctx.rotate(-0.35);
        ctx.beginPath(); ctx.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2);
        if (filled) { ctx.fillStyle = "#111827"; ctx.fill(); } else { ctx.lineWidth = 4; ctx.stroke(); }
        ctx.restore();
        if (stem) { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(nx + 12, ny - 3); ctx.lineTo(nx + 12, ny - 50); ctx.stroke(); }
        if (flags) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(nx + 12, ny - 50); ctx.quadraticCurveTo(nx + 34, ny - 34, nx + 26, ny - 14); ctx.stroke(); }
        ctx.fillStyle = accent; ctx.font = "900 34px Arial Black, Arial"; ctx.fillText(name, 230, y0 + 22);
        ctx.fillStyle = "#1f2937"; ctx.font = "26px Arial"; ctx.fillText(beats, 232, y0 + 56);
      });
    } else if (subject === "Science") {
      const cols = ["#fca5a5", "#fdba74", "#fde68a", "#86efac", "#93c5fd", "#c4b5fd", "#f9a8d4", "#a5f3fc"];
      const layout = [[1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1], [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]];
      const sz = 26, x0 = 22, y0 = 130;
      for (let r = 0; r < 7; r++) for (let c = 0; c < 18; c++) {
        if (r < 3 && !layout[r][c]) continue;
        ctx.fillStyle = cols[c < 2 ? 0 : c < 12 ? 2 + (c % 2) : c < 17 ? 4 + (c % 2) : 7];
        ctx.fillRect(x0 + c * sz, y0 + r * sz, sz - 2, sz - 2);
      }
      for (let r = 0; r < 2; r++) for (let c = 3; c < 17; c++) { ctx.fillStyle = cols[6]; ctx.fillRect(x0 + c * sz, y0 + 200 + r * sz, sz - 2, sz - 2); }
      ctx.fillStyle = "#1f2937"; ctx.font = "bold 26px Arial";
      wrapText(ctx, "Elements are organized by atomic number and properties.", 26, 430, 460, 34);
      ctx.font = "22px Arial"; wrapText(ctx, "Talk frame: “I notice that ___ because ___.”", 26, 530, 460, 30);
    } else if (subject === "Math") {
      ctx.font = "bold 28px Arial";
      let y = 145;
      for (const s of ["I solved it by ___.", "My strategy was ___ because ___.", "I agree / disagree with ___ because ___.", "Another way to solve it is ___.", "Can you explain how you got ___?"]) {
        ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(36, y + 4, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1f2937"; y = wrapText(ctx, s, 56, y, 430, 34) + 18;
      }
      ctx.strokeStyle = "#1f2937"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(30, 545); ctx.lineTo(482, 545); ctx.stroke();
      ctx.font = "bold 20px Arial"; ctx.textAlign = "center";
      for (let i = -5; i <= 5; i++) { const x = 256 + i * 42; ctx.beginPath(); ctx.moveTo(x, 535); ctx.lineTo(x, 555); ctx.stroke(); ctx.fillText(String(i), x, 575); }
    } else if (subject === "English") {
      let y = 145;
      for (const [h, s] of [["PREDICT", "What will happen next?"], ["CONNECT", "This reminds me of ___."], ["QUESTION", "I wonder why ___."], ["VISUALIZE", "I picture ___."], ["SUMMARIZE", "The main idea is ___."]]) {
        ctx.fillStyle = accent; ctx.font = "900 30px Arial Black, Arial"; ctx.fillText(h, 30, y);
        ctx.fillStyle = "#1f2937"; ctx.font = "26px Arial"; ctx.fillText(s, 30, y + 36); y += 88;
      }
    } else if (subject === "Humanities") {
      ctx.strokeStyle = "#1f2937"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(60, 130); ctx.lineTo(60, 570); ctx.stroke();
      let y = 150;
      for (const [d, s] of [["3000 BCE", "Writing begins in Mesopotamia"], ["500 BCE", "Democracy in Athens"], ["1215", "Magna Carta"], ["1776", "Declaration of Independence"], ["1965", "Voting Rights Act"]]) {
        ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(60, y + 10, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1f2937"; ctx.font = "bold 28px Arial"; ctx.fillText(d, 90, y);
        ctx.font = "24px Arial"; ctx.fillText(s, 90, y + 32); y += 86;
      }
    } else {
      ctx.font = "bold 28px Arial";
      let y = 150;
      for (const s of ["I think ___ because ___.", "I agree with ___ and ___.", "Can you say more about ___?", "In my own words, ___."]) { y = wrapText(ctx, s, 30, y, 450, 36) + 30; }
    }
  });
}

/** Cork bulletin board with a border in the homeroom colors: sentence frames or student work */
function bulletinTexture(kind: "talk" | "work", title: string, accent: string, light: string, seed: number): THREE.CanvasTexture {
  return canvasTex(`bb-${kind}-${title}-${accent}`, 768, 384, (ctx) => {
    const r = rng(seed);
    ctx.fillStyle = "#c08a55"; ctx.fillRect(0, 0, 768, 384);
    for (let i = 0; i < 2500; i++) { ctx.fillStyle = r() > 0.5 ? "rgba(120,72,30,0.35)" : "rgba(230,190,140,0.35)"; ctx.fillRect(r() * 768, r() * 384, 2, 2); }
    // scalloped border in the homeroom colors
    for (let x = 0; x < 768; x += 32) for (const y of [0, 384]) { ctx.fillStyle = (x / 32) % 2 ? accent : light; ctx.beginPath(); ctx.arc(x + 16, y, 22, 0, Math.PI * 2); ctx.fill(); }
    for (let y = 0; y < 384; y += 32) for (const x of [0, 768]) { ctx.fillStyle = (y / 32) % 2 ? accent : light; ctx.beginPath(); ctx.arc(x, y + 16, 22, 0, Math.PI * 2); ctx.fill(); }
    // title banner
    ctx.fillStyle = accent; ctx.fillRect(184, 34, 400, 58);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 34px Arial Black, Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(title, 384, 64);
    const papers = ["#ffffff", "#fef9c3", "#dbeafe", "#dcfce7", "#fce7f3"];
    if (kind === "talk") {
      const frames = ["I agree with ___ because ___.", "I respectfully disagree...", "Can you say more about ___?", "Another example is ___.", "I'd like to add ___.", "So, you're saying ___?"];
      frames.forEach((f, i) => {
        const x = 52 + (i % 3) * 228, y = 118 + Math.floor(i / 3) * 124;
        ctx.save(); ctx.translate(x + 100, y + 50); ctx.rotate((r() - 0.5) * 0.08);
        ctx.fillStyle = papers[i % papers.length]; ctx.fillRect(-100, -50, 200, 100);
        ctx.fillStyle = "#1f2937"; ctx.font = "bold 22px Arial"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
        wrapText(ctx, f, -88, -14, 180, 28);
        ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(0, -44, 6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    } else {
      for (let i = 0; i < 8; i++) {
        const x = 50 + (i % 4) * 172, y = 112 + Math.floor(i / 4) * 128;
        ctx.save(); ctx.translate(x + 70, y + 54); ctx.rotate((r() - 0.5) * 0.12);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-62, -54, 124, 108);
        ctx.fillStyle = "#94a3b8"; for (let l = 0; l < 6; l++) ctx.fillRect(-50, -36 + l * 14, 60 + r() * 40, 4);
        ctx.fillStyle = r() > 0.5 ? accent : "#16a34a"; ctx.font = "bold 22px Arial"; ctx.textAlign = "center"; ctx.fillText(r() > 0.5 ? "A+" : "★", 38, 40);
        ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(0, -50, 6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  });
}

/** Homeroom identity poster: college name, mascot motto and grade */
function homeroomPosterTexture(title: string, motto: string, sub: string, bg: string, fg: string): THREE.CanvasTexture {
  return canvasTex(`hr-${title}-${sub}`, 512, 400, (ctx) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 400);
    ctx.strokeStyle = fg; ctx.lineWidth = 10; ctx.strokeRect(16, 16, 480, 368);
    ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "900 112px Arial Black, Arial"; ctx.fillText(title, 256, 140);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 34px Arial"; ctx.fillText(motto, 256, 236);
    ctx.font = "bold 28px Arial"; ctx.fillText(sub, 256, 300);
    ctx.font = "26px Arial"; ctx.fillStyle = fg; ctx.fillText("★ COLLEGE BOUND ★", 256, 344);
  });
}

/**
 * Merge the static furniture into one mesh per material (from hundreds of small meshes to a few dozen draw calls).
 * Wall-mounted pieces stay separate: the camera cut-away fades them together with their wall, using the same rule.
 */
function mergeStaticFurniture(group: THREE.Group, cx: number, cz: number, half: number, height: number): void {
  group.updateMatrixWorld(true);
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const merged: THREE.Object3D[] = [];
  const box = new THREE.Box3();
  const sz = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (const child of group.children) {
    if (child.userData.noMerge) continue;
    box.setFromObject(child);
    if (box.isEmpty()) continue;
    box.getSize(sz);
    box.getCenter(c);
    const wallish =
      (sz.y <= 0.3 && c.y > height - 0.5) ||
      (sz.x <= 0.3 && sz.z > 0.8 && (Math.abs(c.x - (cx - half)) <= 0.25 || Math.abs(c.x - (cx + half)) <= 0.25)) ||
      (sz.z <= 0.3 && sz.x > 0.8 && (Math.abs(c.z - (cz - half)) <= 0.25 || Math.abs(c.z - (cz + half)) <= 0.25));
    if (wallish) continue;
    let ok = true;
    child.traverse((o) => {
      const m = o as THREE.Mesh;
      if ((o as THREE.Light).isLight || (o as THREE.Sprite).isSprite || (m.isMesh && Array.isArray(m.material))) ok = false;
    });
    if (!ok) continue;
    child.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal" && name !== "uv") g.deleteAttribute(name);
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.clearGroups();
      g.applyMatrix4(m.matrixWorld);
      const mat = m.material as THREE.Material;
      const list = buckets.get(mat) ?? [];
      list.push(g);
      buckets.set(mat, list);
    });
    merged.push(child);
  }
  for (const o of merged) group.remove(o);
  for (const [mat, geos] of buckets) {
    const g = mergeGeometries(geos, false);
    for (const x of geos) x.dispose();
    if (!g) continue;
    g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, mat);
    const transparent = (mat as THREE.MeshStandardMaterial).transparent;
    mesh.castShadow = !transparent;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}

/**
 * Builds a single, self-contained classroom instance.
 */
export function buildClassroom(roomId: string, index: number): ClassroomInstance | null {
  const roomData = (classroomsData.classrooms as ClassroomData[]).find((c) => c.id === roomId);
  const campusDoor = getCampusDoor(roomId);

  if (!roomData || !campusDoor) {
    console.warn(`[classrooms] Room or campus door not found for: ${roomId}`);
    return null;
  }

  const col = index % 5;
  const row = Math.floor(index / 5);
  const worldX = BASE_X + col * SPACING;
  const worldZ = BASE_Z + row * SPACING;

  const group = new THREE.Group();
  const solids: Solid[] = [];
  const chairs: ChairSlot[] = [];

  const half = CLASSROOM_SIZE / 2; // 6.0m
  const minX = worldX - half;
  const maxX = worldX + half;
  const minZ = worldZ - half;
  const maxZ = worldZ + half;

  // Primary accent color
  let accentColor = 0x3b82f6;
  let pennantTitle = "VALOR";
  let pennantMotto = "ACADEMICS";
  let pennantBg = "#1e3a8a";
  let pennantFg = "#facc15";

  if (roomData.homeroom && COLLEGE_COLORS[roomData.homeroom]) {
    const colCfg = COLLEGE_COLORS[roomData.homeroom];
    accentColor = colCfg.primary;
    pennantTitle = roomData.homeroom;
    pennantMotto = colCfg.motto;
    pennantBg = colCfg.bannerBg;
    pennantFg = colCfg.bannerText;
  } else if (SPECIAL_THEMES[roomData.id]) {
    const spCfg = SPECIAL_THEMES[roomData.id];
    accentColor = spCfg.primary;
    pennantTitle = roomData.shortLabel.toUpperCase();
    pennantMotto = spCfg.motto;
    pennantBg = spCfg.bannerBg;
    pennantFg = spCfg.bannerText;
  }

  // 1) FLOOR (the music room has gray carpet)
  const isMusic = roomData.id === "music";
  const isTheater = roomData.id === "theater";
  const noShelves = isMusic || isTheater; // these rooms use the west wall for guitars / costumes
  const floorMat = new THREE.MeshStandardMaterial({
    map: isMusic ? carpetTexture() : makeClassroomFloorTexture(roomData),
    roughness: isMusic ? 0.95 : 0.45,
    metalness: isMusic ? 0 : 0.05,
  });
  const floorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(CLASSROOM_SIZE, CLASSROOM_SIZE),
    floorMat
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(worldX, 0, worldZ);
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Special rug for ELD classroom
  if (roomData.id === "eld") {
    const rugCanvas = document.createElement("canvas");
    rugCanvas.width = 512;
    rugCanvas.height = 512;
    const rctx = rugCanvas.getContext("2d")!;
    rctx.fillStyle = "#ea580c";
    rctx.fillRect(0, 0, 512, 512);
    rctx.strokeStyle = "#fef3c7";
    rctx.lineWidth = 16;
    rctx.strokeRect(16, 16, 480, 480);
    rctx.fillStyle = "#c2410c";
    rctx.beginPath();
    rctx.arc(256, 256, 180, 0, Math.PI * 2);
    rctx.fill();
    rctx.strokeStyle = "#fef3c7";
    rctx.lineWidth = 10;
    rctx.stroke();
    rctx.font = "bold 34px system-ui";
    rctx.fillStyle = "#ffffff";
    rctx.textAlign = "center";
    rctx.fillText("COMMUNITY CIRCLE", 256, 265);

    const rugTex = new THREE.CanvasTexture(rugCanvas);
    const rugMat = new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.9 });
    const rugMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), rugMat);
    rugMesh.rotation.x = -Math.PI / 2;
    rugMesh.position.set(worldX, 0.015, worldZ + 0.5);
    group.add(rugMesh);
  }

  // 2) Open-Top Diorama Room (No ceiling, so orbital camera has clear diorama visibility)

  // 3) WALLS
  const valorRed = 0x991b1b; // Valor Academy logo crimson red
  const wallPlasterMat = new THREE.MeshStandardMaterial({ color: 0xf3eee3, roughness: 0.9 }); // warm off-white paint
  const wallRedMat = new THREE.MeshStandardMaterial({ color: valorRed, roughness: 0.75 });
  const baseboardMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const wallCapMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.5 }); // Oak wall cap trim

  // North Wall (Tall Back Teaching Wall painted Valor Red like the logo - Full 4m height)
  const northWall = new THREE.Mesh(
    new THREE.BoxGeometry(CLASSROOM_SIZE, CLASSROOM_HEIGHT, 0.2),
    wallRedMat
  );
  northWall.position.set(worldX, CLASSROOM_HEIGHT / 2, minZ);
  northWall.castShadow = true;
  northWall.receiveShadow = true;
  group.add(northWall);

  // East Wall (Full height)
  const eastWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, CLASSROOM_HEIGHT, CLASSROOM_SIZE),
    wallPlasterMat
  );
  eastWall.position.set(maxX, CLASSROOM_HEIGHT / 2, worldZ);
  eastWall.castShadow = true;
  eastWall.receiveShadow = true;
  group.add(eastWall);

  // West Wall (Full height)
  const westWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, CLASSROOM_HEIGHT, CLASSROOM_SIZE),
    wallPlasterMat
  );
  westWall.position.set(minX, CLASSROOM_HEIGHT / 2, worldZ);
  westWall.castShadow = true;
  westWall.receiveShadow = true;
  group.add(westWall);

  // South Wall (Back Entrance Wall - painted Valor Red like the logo: Cutaway 1.1m half-wall for clear isometric sightlines)
  const exitDoorX = worldX - 3.5;
  const exitDoorZ = maxZ;
  const doorW = 1.3;
  const doorH = 2.6;
  const CUTAWAY_H = 1.1;

  // South wall left segment (minX to exitDoorX - doorW/2)
  const swLeftW = (exitDoorX - doorW / 2) - minX;
  const swLeftMesh = new THREE.Mesh(
    new THREE.BoxGeometry(swLeftW, CUTAWAY_H, 0.2),
    wallRedMat
  );
  swLeftMesh.position.set(minX + swLeftW / 2, CUTAWAY_H / 2, maxZ);
  const swLeftCap = new THREE.Mesh(
    new THREE.BoxGeometry(swLeftW, 0.05, 0.26),
    wallCapMat
  );
  swLeftCap.position.set(minX + swLeftW / 2, CUTAWAY_H + 0.025, maxZ);
  group.add(swLeftMesh, swLeftCap);

  // South wall right segment (exitDoorX + doorW/2 to maxX)
  const swRightW = maxX - (exitDoorX + doorW / 2);
  const swRightMesh = new THREE.Mesh(
    new THREE.BoxGeometry(swRightW, CUTAWAY_H, 0.2),
    wallRedMat
  );
  swRightMesh.position.set((exitDoorX + doorW / 2) + swRightW / 2, CUTAWAY_H / 2, maxZ);
  const swRightCap = new THREE.Mesh(
    new THREE.BoxGeometry(swRightW, 0.05, 0.26),
    wallCapMat
  );
  swRightCap.position.set((exitDoorX + doorW / 2) + swRightW / 2, CUTAWAY_H + 0.025, maxZ);
  group.add(swRightMesh, swRightCap);

  // Doorway posts and lintel for Exit Door
  const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const postLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, doorH + 0.5, 0.22), postMat);
  postLeft.position.set(exitDoorX - doorW / 2, (doorH + 0.5) / 2, maxZ);
  const postRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, doorH + 0.5, 0.22), postMat);
  postRight.position.set(exitDoorX + doorW / 2, (doorH + 0.5) / 2, maxZ);
  const lintelMesh = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.5, 0.22), postMat);
  lintelMesh.position.set(exitDoorX, doorH + 0.25, maxZ);
  group.add(postLeft, postRight, lintelMesh);

  // Solid collisions for the South half-wall segments
  solids.push(
    { x: minX + swLeftW / 2, z: maxZ, w: swLeftW, d: 0.3, yBase: 0, yTop: 3.5 },
    { x: (exitDoorX + doorW / 2) + swRightW / 2, z: maxZ, w: swRightW, d: 0.3, yBase: 0, yTop: 3.5 }
  );

  // Baseboards along walls
  const bbN = new THREE.Mesh(new THREE.BoxGeometry(CLASSROOM_SIZE, 0.16, 0.04), baseboardMat);
  bbN.position.set(worldX, 0.08, minZ + 0.11);
  const bbE = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, CLASSROOM_SIZE), baseboardMat);
  bbE.position.set(maxX - 0.11, 0.08, worldZ);
  const bbW = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, CLASSROOM_SIZE), baseboardMat);
  bbW.position.set(minX + 0.11, 0.08, worldZ);
  group.add(bbN, bbE, bbW);

  // 4) INTERIOR EXIT DOOR (Realistic frame + leaf + push bar + illuminated EXIT sign)
  const exitDoorGroup = new THREE.Group();
  exitDoorGroup.position.set(exitDoorX, 0, exitDoorZ - 0.02);

  const doorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const doorGlassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.35, roughness: 0.1 });
  const pushBarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });

  // Door leaf
  const leafMesh = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.05, doorH, 0.06), doorMat);
  leafMesh.position.y = doorH / 2;
  const glassMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.1, 0.07), doorGlassMat);
  glassMesh.position.set(0, doorH * 0.62, 0);
  const pushBar = new THREE.Mesh(new THREE.BoxGeometry(doorW * 0.75, 0.06, 0.06), pushBarMat);
  pushBar.position.set(0, 1.05, -0.05);
  exitDoorGroup.add(leafMesh, glassMesh, pushBar);

  // Illuminated EXIT sign
  const exitSignMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.32, 0.10),
    new THREE.MeshBasicMaterial({ map: makeExitSignTexture() })
  );
  exitSignMesh.position.set(0, doorH + 0.22, -0.06);
  const exitSignLight = new THREE.PointLight(0x22c55e, 0.45, 3.5);
  exitSignLight.position.set(0, doorH + 0.22, -0.15);
  exitDoorGroup.add(exitSignMesh, exitSignLight);
  group.add(exitDoorGroup);

  // 5) LIGHTING
  // Warm ambient light inside the room
  const roomAmbient = new THREE.AmbientLight(0xfffbeb, 0.75);
  group.add(roomAmbient);

  // Recessed fluorescent/LED ceiling troffers
  const lightOffsets = [
    [-3, -3],
    [3, -3],
    [-3, 2],
    [3, 2],
  ];
  for (const [lx, lz] of lightOffsets) {
    const troffer = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.06, 0.8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    troffer.position.set(worldX + lx, CLASSROOM_HEIGHT - 0.03, worldZ + lz);
    const pLight = new THREE.PointLight(0xfffbeb, 0.55, 7.5);
    pLight.position.set(worldX + lx, CLASSROOM_HEIGHT - 0.3, worldZ + lz);
    group.add(troffer, pLight);
  }

  // 6) FRONT WHITEBOARD / SMARTBOARD
  const wbTex = makeWhiteboardTexture(roomData);
  const wbMat = new THREE.MeshStandardMaterial({ map: wbTex, roughness: 0.25, metalness: 0.05 });
  const wbWidth = 6.4;
  const wbHeight = 2.1;
  const wbMesh = new THREE.Mesh(new THREE.PlaneGeometry(wbWidth, wbHeight), wbMat);
  wbMesh.position.set(worldX - 0.3, 2.15, minZ + 0.11);
  group.add(wbMesh);

  // Whiteboard marker tray
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
  const trayMesh = new THREE.Mesh(new THREE.BoxGeometry(wbWidth, 0.04, 0.12), trayMat);
  trayMesh.position.set(worldX - 0.3, 1.08, minZ + 0.16);
  group.add(trayMesh);

  // Wall clock above the teacher's desk: black rim, white face with numbers
  {
    const clock = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 32), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 }));
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshStandardMaterial({ map: clockFaceTexture(), roughness: 0.5 }));
    face.position.z = -0.005;
    clock.add(rim, face);
    clock.position.set(worldX + 3.8, 3.35, minZ + 0.14);
    group.add(clock);
  }

  // ---- Wall decor (thin and flat on the walls, so the camera cut-away fades it with its wall) ----
  const accentHex = hex(accentColor);
  const lightHex = roomData.homeroom ? hex(COLLEGE_COLORS[roomData.homeroom].secondary) : "#ffffff";
  const decorMat = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, roughness: 0.8 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x8a8f98, roughness: 0.4, metalness: 0.6 });
  /** A framed flat panel on a wall. side: "N" north wall (faces +z), "W" west wall (faces +x), "E" east wall (faces -x) */
  function wallPanel(map: THREE.Texture, side: "N" | "W" | "E", along: number, y: number, w: number, h: number): void {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.03), frameMat);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), decorMat(map));
    pic.position.z = 0.017;
    g.add(frame, pic);
    if (side === "N") g.position.set(along, y, minZ + 0.12);
    else if (side === "W") { g.position.set(minX + 0.12, y, along); g.rotation.y = Math.PI / 2; }
    else { g.position.set(maxX - 0.12, y, along); g.rotation.y = -Math.PI / 2; }
    group.add(g);
  }
  // subject poster left of the whiteboard
  wallPanel(subjectPosterTexture(isMusic ? "Music" : isTheater ? "Theater" : roomData.subject ?? "", accentHex), "N", worldX - 4.85, 2.15, 1.5, 1.76);
  // academic-talk sentence frames (west wall, front) and student work (west wall, above the laptop cart)
  wallPanel(bulletinTexture("talk", "ACADEMIC TALK", accentHex, lightHex, index + 1), "W", worldZ - 4.15, 1.75, 2.7, 1.35);
  wallPanel(bulletinTexture("work", "STUDENT WORK", accentHex, lightHex, index + 101), "W", worldZ + 2.1, 2.55, 2.8, 1.4);
  // homeroom identity poster (east wall, front)
  wallPanel(
    homeroomPosterTexture(pennantTitle, pennantMotto, roomData.grade ? `GRADE ${roomData.grade} · ${(roomData.subject ?? "").toUpperCase()}` : roomData.label.toUpperCase(), pennantBg, pennantFg),
    "E", worldZ - 4.3, 2.2, 1.5, 1.17
  );
  // chair rail in the homeroom color along the side walls
  {
    const railMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.5 });
    for (const x of [minX + 0.115, maxX - 0.115]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, CLASSROOM_SIZE - 0.2), railMat);
      rail.position.set(x, 1.0, worldZ);
      group.add(rail);
    }
  }
  // US flag on an angled pole in the front corner
  {
    const flag = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.7, roughness: 0.3 }));
    pole.position.y = 0.6;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), pole.material);
    tip.position.y = 1.22;
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.36), new THREE.MeshStandardMaterial({ map: usFlagTexture(), side: THREE.DoubleSide, roughness: 0.9 }));
    cloth.position.set(0, 0.92, 0.33);
    // facing into the room (-x), with the blue field up at the pole (hoist) end like a real US flag
    cloth.rotation.y = -Math.PI / 2;
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.06), frameMat);
    flag.add(pole, tip, cloth, bracket);
    flag.position.set(maxX - 0.4, 2.55, minZ + 0.14);
    flag.rotation.x = 0.75; // tilted out from the wall
    group.add(flag);
  }

  // 7) TEACHER WORKSTATION
  const tDeskX = worldX + 3.8;
  const tDeskZ = minZ + 2.0;
  const tDeskMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
  const tLegMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });

  // Shared building blocks for furniture: one unit box / cylinder, scaled per piece (merged into few meshes later)
  const UB = new THREE.BoxGeometry(1, 1, 1);
  const UC = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
  const part = (parent: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, geo: THREE.BufferGeometry = UB): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const woodTopMat = new THREE.MeshStandardMaterial({ color: 0xa8743f, roughness: 0.55 });
  const woodEdgeMat = new THREE.MeshStandardMaterial({ color: 0x5b3a1e, roughness: 0.6 });
  const metalGrayMat = new THREE.MeshStandardMaterial({ color: 0xb7bcc4, roughness: 0.45, metalness: 0.5 });
  const darkPlasticMat = new THREE.MeshStandardMaterial({ color: 0x1f2328, roughness: 0.55 });
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, emissive: 0x3b82f6, emissiveIntensity: 0.55, roughness: 0.2 });
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.9 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.5 });

  // Teacher's desk: wood top, steel drawer pedestal, side panel, modesty panel
  {
    const d = new THREE.Group();
    d.position.set(tDeskX, 0, tDeskZ);
    part(d, woodTopMat, 1.8, 0.04, 0.9, 0, 0.75, 0);
    part(d, woodEdgeMat, 1.82, 0.03, 0.92, 0, 0.72, 0);
    part(d, metalGrayMat, 0.46, 0.7, 0.82, 0.62, 0.355, 0); // pedestal
    for (let k = 0; k < 3; k++) {
      part(d, metalGrayMat, 0.42, 0.2, 0.02, 0.62, 0.15 + k * 0.215, 0.415); // drawer fronts (toward the chair)
      part(d, darkPlasticMat, 0.16, 0.02, 0.02, 0.62, 0.22 + k * 0.215, 0.43);
    }
    part(d, metalGrayMat, 0.04, 0.7, 0.82, -0.86, 0.355, 0); // side panel
    part(d, metalGrayMat, 1.3, 0.45, 0.03, -0.18, 0.46, -0.4); // modesty panel
    // monitor, keyboard, mouse
    part(d, darkPlasticMat, 0.22, 0.015, 0.16, -0.05, 0.775, -0.25);
    part(d, darkPlasticMat, 0.04, 0.2, 0.03, -0.05, 0.87, -0.28);
    part(d, darkPlasticMat, 0.6, 0.36, 0.03, -0.05, 1.08, -0.27);
    part(d, screenMat, 0.56, 0.32, 0.005, -0.05, 1.08, -0.253);
    part(d, darkPlasticMat, 0.44, 0.015, 0.14, -0.05, 0.778, 0.08);
    part(d, darkPlasticMat, 0.05, 0.02, 0.08, 0.27, 0.78, 0.1);
    // papers, binders, pencil cup with pencils, mug, apple
    part(d, paperMat, 0.22, 0.04, 0.29, -0.62, 0.79, 0.1);
    part(d, new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 }), 0.22, 0.012, 0.29, -0.6, 0.816, 0.08).rotation.y = 0.15;
    part(d, accentMat, 0.06, 0.28, 0.24, -0.78, 0.91, -0.3);
    part(d, new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }), 0.06, 0.28, 0.24, -0.71, 0.91, -0.3);
    part(d, darkPlasticMat, 0.07, 0.1, 0.07, 0.45, 0.82, -0.28, UC);
    const pencilMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
    for (const [px, pz, t] of [[0.44, -0.29, 0.15], [0.46, -0.27, -0.12], [0.45, -0.26, 0.05]]) {
      part(d, pencilMat, 0.01, 0.17, 0.01, px, 0.9, pz, UC).rotation.z = t;
    }
    part(d, accentMat, 0.085, 0.1, 0.085, 0.55, 0.82, 0.12, UC);
    const apple = part(d, new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.4 }), 0.08, 0.075, 0.08, 0.32, 0.808, -0.05, new THREE.SphereGeometry(0.5, 12, 10));
    apple.castShadow = true;
    group.add(d);
  }

  // Teacher's office chair: 5-star base on casters, gas lift, cushioned seat and back, armrests
  const tChairX = tDeskX;
  const tChairZ = tDeskZ + 0.65;
  {
    const ch = new THREE.Group();
    ch.position.set(tChairX, 0, tChairZ);
    const fabric = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 });
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const leg = part(ch, darkPlasticMat, 0.05, 0.04, 0.3, Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15);
      leg.rotation.y = a;
      part(ch, darkPlasticMat, 0.05, 0.05, 0.05, Math.sin(a) * 0.29, 0.03, Math.cos(a) * 0.29, UC);
    }
    part(ch, metalGrayMat, 0.05, 0.36, 0.05, 0, 0.26, 0, UC);
    part(ch, fabric, 0.5, 0.08, 0.48, 0, 0.47, 0);
    part(ch, darkPlasticMat, 0.06, 0.32, 0.04, 0, 0.62, 0.24);
    part(ch, fabric, 0.46, 0.5, 0.07, 0, 0.92, 0.27).rotation.x = -0.08;
    for (const sx of [-0.27, 0.27]) {
      part(ch, darkPlasticMat, 0.03, 0.2, 0.03, sx, 0.6, 0.02);
      part(ch, darkPlasticMat, 0.06, 0.03, 0.26, sx, 0.7, 0.02);
    }
    group.add(ch);
  }

  // Register Teacher Chair
  chairs.push({
    chairX: tChairX,
    chairZ: tChairZ,
    seatY: 0.48,
    tableX: tDeskX,
    tableZ: tDeskZ,
    facingAngle: Math.PI, // Faces North toward whiteboard & desk
  });

  // Solid collision for teacher desk
  solids.push({
    x: tDeskX,
    z: tDeskZ,
    w: 2.0,
    d: 1.1,
    yBase: 0,
    yTop: 1.2,
  });

  // 8) STUDENT FURNITURE & LAYOUTS (Proportional Scale, Extra Rounded Corners, Correct Seating)
  const sDeskTopMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.45,
    metalness: 0.05,
  });
  // Uniform royal school blue chair material across EVERY classroom
  const sChairBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.45,
    metalness: 0.05,
  });
  const tennisBallMat = new THREE.MeshStandardMaterial({
    map: getTennisBallTexture(),
    roughness: 0.9,
    metalness: 0.02,
  });
  const netDrawerMat = new THREE.MeshStandardMaterial({
    map: getNetDrawerTexture(),
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    metalness: 0.4,
    roughness: 0.4,
  });

  // Proportional geometries for adult educator avatar
  const tennisBallGeo = new THREE.SphereGeometry(0.046, 12, 9);
  const chairTennisBallGeo = new THREE.SphereGeometry(0.040, 12, 8);
  const deskLegGeo = new THREE.CylinderGeometry(0.020, 0.020, 0.67, 10);
  const chairLegGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.44, 8);
  // built once per room and shared by every desk / chair
  const waterfallGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.52, 12);
  const seatFrameGeo = new THREE.BoxGeometry(0.42, 0.025, 0.36);
  const edgeTrimGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.98, 10);
  const collarGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.010, 12);
  const grommetGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.016, 10);
  const rimXGeo = new THREE.BoxGeometry(0.64, 0.012, 0.012);
  const rimZGeo = new THREE.BoxGeometry(0.012, 0.012, 0.44);
  const armGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.03, 6);
  const netBottomGeo = new THREE.PlaneGeometry(0.64, 0.44);
  const netSideGeo = new THREE.PlaneGeometry(0.44, 0.07);
  const netBackGeo = new THREE.PlaneGeometry(0.64, 0.07);
  const netLipGeo = new THREE.PlaneGeometry(0.64, 0.028);
  const ribGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.44, 4);
  const notebookColors = [0x0284c7, 0xdc2626, 0x16a34a, 0xf59e0b, 0x7c3aed].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
  let deskCount = 0;
  const notebookGeo = new THREE.BoxGeometry(0.28, 0.022, 0.34);

  /**
   * Adds the standardized school blue chair with 4 tubular legs and tennis balls.
   * In chair local space:
   *  +Z is forward (where the seated character looks, thighs extend, and desk is).
   *  -Z is backward (where the character's back rests against the backrest).
   */
  function addStudentChair(cx: number, cz: number, facing: number = Math.PI) {
    const chairGroup = new THREE.Group();
    chairGroup.position.set(cx, 0, cz);
    chairGroup.rotation.y = facing;

    // 1) Contoured blue seat shell with waterfall front
    const seatMesh = new THREE.Mesh(getStudentSeatGeometry(), sChairBlueMat);
    seatMesh.rotation.x = Math.PI / 2;
    seatMesh.position.set(0, 0.48, 0);
    seatMesh.castShadow = true;
    chairGroup.add(seatMesh);

    // Waterfall front lip curve at +Z (front of seat)
    const waterfallFront = new THREE.Mesh(waterfallGeo, sChairBlueMat);
    waterfallFront.rotation.z = Math.PI / 2;
    waterfallFront.position.set(0, 0.468, 0.24);
    chairGroup.add(waterfallFront);

    // 2) Ergonomic blue backrest at -Z (behind the character)
    const backMesh = new THREE.Mesh(getStudentBackGeometry(), sChairBlueMat);
    backMesh.position.set(0, 0.72, -0.22);
    backMesh.rotation.x = -0.10; // leans back naturally away from seat
    backMesh.castShadow = true;
    chairGroup.add(backMesh);

    // 3) Steel under-seat mounting frame
    const seatFrame = new THREE.Mesh(seatFrameGeo, tLegMat);
    seatFrame.position.set(0, 0.44, 0);
    chairGroup.add(seatFrame);

    // 4) 4 Tubular steel legs with tennis balls at the bottom
    const chairLegCorners = [
      [-0.22, 0.20],  // Front-left
      [0.22, 0.20],   // Front-right
      [-0.24, -0.22], // Rear-left
      [0.24, -0.22],  // Rear-right
    ];

    for (const [lx, lz] of chairLegCorners) {
      // Tennis ball resting on the floor
      const tBall = new THREE.Mesh(chairTennisBallGeo, tennisBallMat);
      tBall.position.set(lx, 0.040, lz);
      tBall.rotation.y = (lx * 7 + lz * 13 + cx) % (Math.PI * 2);
      tBall.castShadow = true;
      chairGroup.add(tBall);

      // Angled tubular steel leg
      const leg = new THREE.Mesh(chairLegGeo, tLegMat);
      leg.position.set(lx * 0.90, 0.24, lz * 0.90);
      leg.rotation.z = -lx * 0.22;
      leg.rotation.x = -lz * 0.20;
      chairGroup.add(leg);
    }

    group.add(chairGroup);

    // Register chair for player sitting interaction
    chairs.push({
      chairX: cx,
      chairZ: cz,
      seatY: 0.48,
      tableX: cx + Math.sin(facing) * 0.68,
      tableZ: cz + Math.cos(facing) * 0.68,
      facingAngle: facing,
    });
  }

  /**
   * Adds triangular student desk with rounded edges, 3 legs with blue tennis balls,
   * net storage drawer, and matching blue student chair.
   */
  function addStudentDesk(dx: number, dz: number, facing: number = Math.PI) {
    const deskGroup = new THREE.Group();
    deskGroup.position.set(dx, 0, dz);
    deskGroup.rotation.y = facing;

    // 1) Triangular Desk Top with Rounded Edges & Bevel (1.05m x 0.84m)
    // In local desk space:
    //  -Z is the wide rounded base (facing the student)
    //  +Z is the broad rounded apex (facing forward)
    const deskTop = new THREE.Mesh(getTriangularDeskGeometry(), sDeskTopMat);
    deskTop.rotation.x = Math.PI / 2;
    deskTop.position.set(0, 0.76, 0);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    // Protective dark armor edge trim along student base edge
    const edgeTrim = new THREE.Mesh(edgeTrimGeo, tLegMat);
    edgeTrim.rotation.z = Math.PI / 2;
    edgeTrim.position.set(0, 0.76, -0.38);
    deskGroup.add(edgeTrim);

    // 2) 3 Legs (1 on each rounded corner) with Blue Tennis Balls
    const cornerLegs = [
      [-0.38, -0.26], // Corner 1: Base-Left
      [0.38, -0.26],  // Corner 2: Base-Right
      [0.0, 0.30],    // Corner 3: Apex Nose
    ];

    for (const [lx, lz] of cornerLegs) {
      // Blue Tennis Ball at the bottom of the leg
      const tennisBall = new THREE.Mesh(tennisBallGeo, tennisBallMat);
      tennisBall.position.set(lx, 0.046, lz);
      tennisBall.rotation.y = (lx * 7 + lz * 13 + dx) % (Math.PI * 2);
      tennisBall.castShadow = true;
      deskGroup.add(tennisBall);

      // Tubular steel leg
      const leg = new THREE.Mesh(deskLegGeo, tLegMat);
      leg.position.set(lx, 0.40, lz);
      deskGroup.add(leg);

      // Steel mounting collar at desk underside
      const collar = new THREE.Mesh(collarGeo, tLegMat);
      collar.position.set(lx, 0.735, lz);
      deskGroup.add(collar);

      // Rubber grommet where leg enters tennis ball
      const grommet = new THREE.Mesh(grommetGeo, tLegMat);
      grommet.position.set(lx, 0.07, lz);
      deskGroup.add(grommet);
    }

    // 3) Net Storage Drawer Under Desk (High clearance for character thighs)
    const netFrameW = 0.64;
    const netFrameD = 0.44;
    const rimY = 0.715;
    const netBottomY = 0.645;

    // Rim perimeter tubes
    const rimFront = new THREE.Mesh(rimXGeo, tLegMat);
    rimFront.position.set(0, rimY, -0.22);
    const rimBack = new THREE.Mesh(rimXGeo, tLegMat);
    rimBack.position.set(0, rimY, 0.22);
    const rimLeft = new THREE.Mesh(rimZGeo, tLegMat);
    rimLeft.position.set(-netFrameW / 2, rimY, 0);
    const rimRight = new THREE.Mesh(rimZGeo, tLegMat);
    rimRight.position.set(netFrameW / 2, rimY, 0);
    deskGroup.add(rimFront, rimBack, rimLeft, rimRight);

    // 4 suspension arms attaching drawer to desk underside
    for (const sx of [-netFrameW / 2 + 0.03, netFrameW / 2 - 0.03]) {
      for (const sz of [-0.18, 0.18]) {
        const arm = new THREE.Mesh(armGeo, tLegMat);
        arm.position.set(sx, 0.73, sz);
        deskGroup.add(arm);
      }
    }

    // Net Basket: Bottom wire net shelf
    const netBottom = new THREE.Mesh(netBottomGeo, netDrawerMat);
    netBottom.rotation.x = Math.PI / 2;
    netBottom.position.set(0, netBottomY, 0);
    deskGroup.add(netBottom);

    // Net basket walls (left, right, rear)
    const netLeft = new THREE.Mesh(netSideGeo, netDrawerMat);
    netLeft.rotation.y = Math.PI / 2;
    netLeft.position.set(-netFrameW / 2, (rimY + netBottomY) / 2, 0);

    const netRight = new THREE.Mesh(netSideGeo, netDrawerMat);
    netRight.rotation.y = -Math.PI / 2;
    netRight.position.set(netFrameW / 2, (rimY + netBottomY) / 2, 0);

    const netBack = new THREE.Mesh(netBackGeo, netDrawerMat);
    netBack.position.set(0, (rimY + netBottomY) / 2, 0.22);

    // Front retaining wire lip facing student (open top for notebooks)
    const netFrontLip = new THREE.Mesh(netLipGeo, netDrawerMat);
    netFrontLip.position.set(0, netBottomY + 0.014, -0.22);

    // Bottom wire support ribs
    for (let r = -0.24; r <= 0.24; r += 0.08) {
      const rib = new THREE.Mesh(ribGeo, tLegMat);
      rib.rotation.x = Math.PI / 2;
      rib.position.set(r, netBottomY + 0.003, 0);
      deskGroup.add(rib);
    }

    deskGroup.add(netLeft, netRight, netBack, netFrontLip);

    // Student notebook tucked inside net drawer
    const notebook = new THREE.Mesh(notebookGeo, notebookColors[deskCount++ % notebookColors.length]);
    notebook.position.set(0.04, netBottomY + 0.015, -0.04);
    notebook.rotation.y = 0.06;
    deskGroup.add(notebook);

    group.add(deskGroup);

    // 4) Student Blue Chair placed behind desk (direction opposite of facing)
    const dist = 0.68;
    const cx = dx - Math.sin(facing) * dist;
    const cz = dz - Math.cos(facing) * dist;
    addStudentChair(cx, cz, facing);

    // Solid collision for desk footprint (compact core tripod zone so players can walk freely down aisles)
    solids.push({
      x: dx,
      z: dz,
      w: 0.55,
      d: 0.45,
      yBase: 0,
      yTop: 0.80,
    });
  }

  // If Science room: a lab bench along the East wall (cabinets, black epoxy top, sink, faucet, glassware, microscope)
  if (roomData.subject === "Science") {
    const labX = maxX - 0.75;
    const labZ = worldZ - 0.8;
    const lab = new THREE.Group();
    lab.position.set(labX, 0, labZ);
    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: 0.6 });
    const epoxyMat = new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.25, metalness: 0.1 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.2, metalness: 0.9 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xcfeefc, transparent: true, opacity: 0.4, roughness: 0.05 });
    part(lab, darkPlasticMat, 1.0, 0.1, 2.5, 0.05, 0.05, 0); // toe kick
    part(lab, cabinetMat, 1.1, 0.72, 2.56, 0, 0.45, 0);
    part(lab, epoxyMat, 1.2, 0.05, 2.6, 0, 0.835, 0);
    for (let k = 0; k < 4; k++) {
      const z = -0.96 + k * 0.64;
      part(lab, cabinetMat, 0.02, 0.6, 0.6, -0.56, 0.44, z); // door (faces the room, -x)
      part(lab, steelMat, 0.02, 0.14, 0.02, -0.575, 0.62, z + (k % 2 ? -0.22 : 0.22));
    }
    part(lab, steelMat, 0.44, 0.012, 0.4, 0, 0.862, 0); // sink rim
    part(lab, new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.3, metalness: 0.6 }), 0.36, 0.006, 0.32, 0, 0.866, 0);
    part(lab, steelMat, 0.035, 0.36, 0.035, 0.22, 1.04, 0, UC); // gooseneck faucet
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.017, 6, 12, Math.PI), steelMat);
    arc.position.set(0.12, 1.22, 0);
    lab.add(arc);
    part(lab, steelMat, 0.03, 0.08, 0.03, 0.02, 1.18, 0, UC);
    // glassware
    part(lab, glassMat, 0.1, 0.14, 0.1, -0.2, 0.93, -0.75, UC);
    part(lab, glassMat, 0.08, 0.11, 0.08, -0.05, 0.915, -0.85, UC);
    const flask = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 12), glassMat);
    flask.position.set(-0.25, 0.94, -0.45);
    lab.add(flask);
    part(lab, new THREE.MeshStandardMaterial({ color: 0x22c55e, transparent: true, opacity: 0.75 }), 0.085, 0.05, 0.085, -0.2, 0.885, -0.75, UC);
    // test tube rack
    part(lab, woodTopMat, 0.1, 0.06, 0.3, -0.25, 0.89, 0.55);
    for (let k = 0; k < 4; k++) part(lab, glassMat, 0.025, 0.14, 0.025, -0.25, 0.95, 0.43 + k * 0.08, UC);
    // microscope
    {
      const blackM = darkPlasticMat;
      part(lab, blackM, 0.16, 0.03, 0.2, -0.2, 0.875, 0.95);
      part(lab, blackM, 0.04, 0.24, 0.05, -0.12, 1.0, 0.95);
      const tube = part(lab, metalGrayMat, 0.05, 0.18, 0.05, -0.2, 1.08, 0.95, UC);
      tube.rotation.z = 0.35;
      part(lab, blackM, 0.1, 0.015, 0.1, -0.2, 0.95, 0.95);
    }
    group.add(lab);

    solids.push({
      x: labX,
      z: labZ,
      w: 1.3,
      d: 2.7,
      yBase: 0,
      yTop: 0.9,
    });
  }

  /**
   * The music room: gray carpet (above), a keyboard on an X-stand at the front (Mr. Dominguez plays it), a drum set in
   * the front-left corner on a rug, guitars lined up along the west wall (a floor row and a hanging row), and a band
   * section in the middle: two arcs of chairs facing the keyboard, each with a music stand and a wind instrument
   * standing on its own little stand beside it.
   */
  function buildMusicRoom(): void {
    const black = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.5, metalness: 0.3 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xd9dde3, roughness: 0.2, metalness: 0.9 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xd4a72c, roughness: 0.25, metalness: 0.85 });
    const silver = new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.2, metalness: 0.9 });
    const ebony = new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.35 });
    const cymbalMat = new THREE.MeshStandardMaterial({ color: 0xc9a23a, roughness: 0.3, metalness: 0.8, side: THREE.DoubleSide });
    const shellMat = new THREE.MeshStandardMaterial({ color: 0x9b1c1c, roughness: 0.3, metalness: 0.25 }); // Valor red drums
    const headMat = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: 0.7 });
    const sheetMat = new THREE.MeshStandardMaterial({ map: sheetMusicTexture(), roughness: 0.9 });

    // --- Keyboard on an X-stand at the front, centred on the whiteboard (the teacher stands behind it) ---
    {
      const kb = new THREE.Group();
      kb.position.set(worldX - 0.3, 0, minZ + 1.83);
      const legs = (sx: number) => {
        for (const t of [0.55, -0.55]) {
          const bar = part(kb, black, 0.04, 1.05, 0.04, sx, 0.44, 0);
          bar.rotation.x = t;
        }
      };
      legs(-0.42);
      legs(0.42);
      part(kb, black, 0.9, 0.03, 0.05, 0, 0.44, 0); // cross brace
      part(kb, black, 0.9, 0.04, 0.3, 0, 0.88, 0); // support arms
      part(kb, black, 1.22, 0.09, 0.34, 0, 0.945, 0); // keyboard body
      const keys = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.15), new THREE.MeshStandardMaterial({ map: pianoKeysTexture(), roughness: 0.4 }));
      keys.rotation.x = -Math.PI / 2;
      keys.position.set(0, 0.992, -0.06); // the keys face the player standing behind it (towards the wall)
      keys.rotation.z = Math.PI;
      kb.add(keys);
      part(kb, new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.4 }), 1.0, 0.01, 0.1, 0, 0.993, 0.1); // control panel
      const lcd = part(kb, new THREE.MeshStandardMaterial({ color: 0x0b3a2e, emissive: 0x16a34a, emissiveIntensity: 0.6 }), 0.16, 0.004, 0.05, 0, 0.999, 0.1);
      lcd.castShadow = false;
      group.add(kb);
      solids.push({ x: worldX - 0.3, z: minZ + 1.88, w: 1.3, d: 0.4, yBase: 0, yTop: 1.2 });
    }

    // --- Drum set in the front-left corner, on a rug, facing the room ---
    {
      const dx = minX + 1.55, dz = minZ + 1.6;
      const rugMat = new THREE.MeshStandardMaterial({ color: 0x3b1f2b, roughness: 1 });
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.0), rugMat);
      rug.rotation.x = -Math.PI / 2;
      rug.position.set(dx, 0.012, dz + 0.1);
      rug.receiveShadow = true;
      group.add(rug);
      const kit = new THREE.Group();
      kit.position.set(dx, 0, dz);
      kit.rotation.y = 0.5; // angled out toward the middle of the room
      const drum = (r: number, h: number, x: number, y: number, z: number, rx = 0, rz = 0) => {
        const d = new THREE.Group();
        const shell = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true), shellMat);
        shell.material.side = THREE.DoubleSide;
        const top = new THREE.Mesh(new THREE.CircleGeometry(r, 24), headMat);
        top.rotation.x = -Math.PI / 2;
        top.position.y = h / 2;
        const bot = top.clone();
        bot.rotation.x = Math.PI / 2;
        bot.position.y = -h / 2;
        const rim1 = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 6, 24), chrome);
        rim1.rotation.x = Math.PI / 2;
        rim1.position.y = h / 2;
        const rim2 = rim1.clone();
        rim2.position.y = -h / 2;
        d.add(shell, top, bot, rim1, rim2);
        d.position.set(x, y, z);
        d.rotation.set(rx, 0, rz);
        d.traverse((o) => { o.castShadow = true; });
        kit.add(d);
        return d;
      };
      const stand = (x: number, z: number, h: number) => {
        part(kit, chrome, 0.018, h, 0.018, x, h / 2, z, UC);
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2;
          const leg = part(kit, chrome, 0.012, 0.3, 0.012, x + Math.sin(a) * 0.1, 0.1, z + Math.cos(a) * 0.1, UC);
          leg.rotation.set(Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7);
        }
      };
      const cymbal = (x: number, y: number, z: number, r: number, tilt: number) => {
        const c = new THREE.Mesh(new THREE.ConeGeometry(r, 0.03, 28, 1, true), cymbalMat);
        c.position.set(x, y, z);
        c.rotation.x = tilt;
        c.castShadow = true;
        kit.add(c);
      };
      drum(0.28, 0.4, 0, 0.3, 0.05, Math.PI / 2); // bass drum on its side, front head toward the room (+z)
      drum(0.14, 0.14, -0.17, 0.72, 0.0, -0.25); // rack toms on the bass drum
      drum(0.15, 0.15, 0.17, 0.72, 0.0, -0.25);
      part(kit, chrome, 0.02, 0.22, 0.02, 0, 0.6, 0.0, UC);
      stand(-0.42, -0.25, 0.55); drum(0.18, 0.13, -0.42, 0.62, -0.25, -0.15); // snare
      drum(0.2, 0.36, 0.45, 0.42, -0.3); // floor tom
      for (const [lx, lz] of [[0.31, -0.15], [0.59, -0.15], [0.45, -0.48]]) part(kit, chrome, 0.015, 0.25, 0.015, lx, 0.12, lz, UC);
      stand(-0.72, -0.15, 0.85); cymbal(-0.72, 0.86, -0.15, 0.17, 0); cymbal(-0.72, 0.9, -0.15, 0.17, Math.PI); // hi-hat
      stand(-0.35, 0.35, 1.25); cymbal(-0.35, 1.27, 0.35, 0.24, 0.3); // crash
      stand(0.62, 0.3, 1.15); cymbal(0.62, 1.17, 0.3, 0.27, -0.25); // ride
      // drum throne behind the kit, sticks on the snare
      part(kit, black, 0.36, 0.08, 0.36, 0, 0.55, -0.65, UC);
      stand(0, -0.65, 0.5);
      for (const s of [-0.03, 0.03]) part(kit, new THREE.MeshStandardMaterial({ color: 0xd9b382 }), 0.012, 0.012, 0.4, -0.42 + s, 0.7, -0.25, UB);
      group.add(kit);
      solids.push({ x: dx, z: dz, w: 1.9, d: 1.6, yBase: 0, yTop: 1.3 });
    }

    // --- Guitars lined up along the west wall: a floor row on a long rack and a row hanging above ---
    {
      const bodies = [0xb5651d, 0x6b3e1f, 0xd9a35f, 0x1c1c1f, 0x8a1c1c, 0xc98a3e, 0x3d2614, 0x2c4a7a];
      const fretMat = new THREE.MeshStandardMaterial({ color: 0x2b1a10, roughness: 0.6 });
      const holeMat = new THREE.MeshStandardMaterial({ color: 0x0c0806, roughness: 1 });
      const guitar = (x: number, y: number, z: number, lean: number, color: number, idx: number) => {
        const g = new THREE.Group();
        const body = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.05 });
        // body: lower and upper bouts (flattened cylinders), waist between them
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.09, 24), body);
        lower.rotation.z = Math.PI / 2;
        lower.position.y = 0.2;
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.09, 24), body);
        upper.rotation.z = Math.PI / 2;
        upper.position.y = 0.45;
        const hole = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), holeMat);
        hole.rotation.y = Math.PI / 2;
        hole.position.set(0.046, 0.38, 0);
        const neck = part(g, fretMat, 0.03, 0.5, 0.05, 0.03, 0.82, 0);
        neck.castShadow = true;
        const head = part(g, fretMat, 0.03, 0.15, 0.07, 0.03, 1.12, 0);
        head.rotation.z = -0.15;
        const bridge = part(g, fretMat, 0.02, 0.02, 0.1, 0.048, 0.18, 0);
        g.add(lower, upper, hole);
        for (const m of [lower, upper]) m.castShadow = true;
        g.position.set(x, y, z);
        g.rotation.z = lean; // leaning back against the wall
        g.rotation.y = idx % 2 ? 0.06 : -0.06;
        void bridge;
        group.add(g);
      };
      // long floor rack: a low padded rail and a back rail, guitars standing in it facing the room (+x)
      const z0 = worldZ - 2.6, z1 = worldZ + 4.2;
      const rack = new THREE.Group();
      part(rack, black, 0.3, 0.06, z1 - z0 + 0.3, minX + 0.42, 0.1, (z0 + z1) / 2);
      part(rack, black, 0.04, 0.04, z1 - z0 + 0.3, minX + 0.2, 0.72, (z0 + z1) / 2);
      for (const z of [z0 - 0.1, (z0 + z1) / 2, z1 + 0.1]) part(rack, black, 0.04, 0.72, 0.04, minX + 0.2, 0.36, z);
      group.add(rack);
      const n = 11;
      for (let k = 0; k < n; k++) guitar(minX + 0.36, 0.07, z0 + (k * (z1 - z0)) / (n - 1), 0.16, bodies[k % bodies.length], k);
      // hanging row above (wall hangers): spaced wider
      for (let k = 0; k < 6; k++) {
        const z = z0 + 0.3 + (k * (z1 - z0 - 0.6)) / 5;
        guitar(minX + 0.17, 1.55, z, 0, bodies[(k * 3 + 2) % bodies.length], k + 1);
        part(group, black, 0.06, 0.04, 0.08, minX + 0.13, 2.75, z); // hanger
      }
      solids.push({ x: minX + 0.4, z: (z0 + z1) / 2, w: 0.7, d: z1 - z0 + 0.4, yBase: 0, yTop: 1.3 });
    }

    // --- Band section in the middle: two arcs of chairs facing the keyboard, each with a music stand in front and a
    // wind instrument on a small stand beside it ---
    {
      const cx = worldX - 0.3, cz = minZ + 1.95;
      const winds = ["trumpet", "clarinet", "flute", "saxophone", "trombone"];
      const standUnit = (x: number, z: number, face: number) => {
        // music stand: tripod base, pole, tilted desk with sheet music
        const s = new THREE.Group();
        s.position.set(x, 0, z);
        s.rotation.y = face;
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2;
          const leg = part(s, black, 0.012, 0.28, 0.012, Math.sin(a) * 0.1, 0.1, Math.cos(a) * 0.1, UC);
          leg.rotation.set(Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8);
        }
        part(s, black, 0.018, 0.95, 0.018, 0, 0.6, 0, UC);
        const desk = part(s, black, 0.5, 0.34, 0.012, 0, 1.12, 0);
        desk.rotation.x = -0.35;
        const sheet = part(s, sheetMat, 0.44, 0.3, 0.004, 0, 1.123, 0.009);
        sheet.rotation.x = -0.35;
        part(s, black, 0.5, 0.03, 0.04, 0, 0.965, 0.05);
        group.add(s);
      };
      const instrument = (kind: string, x: number, z: number) => {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        // small peg / tripod stand
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2;
          const leg = part(g, black, 0.01, 0.14, 0.01, Math.sin(a) * 0.06, 0.05, Math.cos(a) * 0.06, UC);
          leg.rotation.set(Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9);
        }
        part(g, black, 0.014, 0.18, 0.014, 0, 0.12, 0, UC);
        if (kind === "clarinet" || kind === "flute") {
          const m = kind === "flute" ? silver : ebony;
          part(g, m, kind === "flute" ? 0.022 : 0.03, 0.62, kind === "flute" ? 0.022 : 0.03, 0, 0.52, 0, UC);
          if (kind === "clarinet") {
            const bell = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 16, 1, true), ebony);
            bell.position.y = 0.24;
            bell.rotation.x = Math.PI;
            g.add(bell);
            for (let k = 0; k < 5; k++) part(g, silver, 0.034, 0.01, 0.034, 0, 0.4 + k * 0.08, 0, UC);
          } else for (let k = 0; k < 6; k++) part(g, silver, 0.03, 0.012, 0.03, 0.012, 0.36 + k * 0.07, 0, UC);
        } else if (kind === "trumpet") {
          // upright on its peg, bell up
          part(g, brass, 0.028, 0.34, 0.028, 0, 0.38, 0, UC);
          const bell = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 20, 1, true), brass);
          bell.position.y = 0.6;
          bell.rotation.x = Math.PI;
          g.add(bell);
          for (let k = 0; k < 3; k++) part(g, brass, 0.022, 0.08, 0.022, 0.045, 0.36 + k * 0.035, 0, UC);
          part(g, brass, 0.03, 0.2, 0.03, -0.04, 0.33, 0, UC);
        } else if (kind === "saxophone") {
          // body tilted, the curved bottom bow and the flared bell up the front
          const body = part(g, brass, 0.06, 0.5, 0.06, 0, 0.5, 0, UC);
          body.rotation.z = 0.12;
          const bow = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.035, 10, 16, Math.PI), brass);
          bow.position.set(0.04, 0.27, 0);
          bow.rotation.z = Math.PI;
          g.add(bow);
          part(g, brass, 0.07, 0.22, 0.07, 0.11, 0.38, 0, UC);
          const bell = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 20, 1, true), brass);
          bell.position.set(0.12, 0.53, 0);
          bell.rotation.x = Math.PI;
          g.add(bell);
          const neck = part(g, brass, 0.02, 0.16, 0.02, -0.06, 0.8, 0, UC);
          neck.rotation.z = 0.9;
        } else {
          // trombone: long slide upright with the bell beside it
          part(g, brass, 0.02, 0.8, 0.02, -0.03, 0.55, 0, UC);
          part(g, brass, 0.02, 0.8, 0.02, 0.03, 0.55, 0, UC);
          const bell = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 20, 1, true), brass);
          bell.position.set(0.1, 0.9, 0);
          bell.rotation.x = Math.PI;
          g.add(bell);
          part(g, brass, 0.025, 0.4, 0.025, 0.1, 0.7, 0, UC);
        }
        g.traverse((o) => { o.castShadow = true; });
        group.add(g);
      };
      let k = 0;
      for (const r of [2.9, 4.3]) {
        const step = r < 3 ? 0.38 : 0.3;
        for (let a = -step * 2; a <= step * 2 + 1e-6; a += step) {
          const px = cx + Math.sin(a) * r;
          const pz = cz + Math.cos(a) * r;
          addStudentChair(px, pz, Math.PI + a); // facing the keyboard
          // music stand between the chair and the keyboard, its desk facing the player
          standUnit(cx + Math.sin(a) * (r - 0.75), cz + Math.cos(a) * (r - 0.75), a);
          // the instrument on its stand at the chair's right
          const side = a + Math.PI / 2;
          instrument(winds[k % winds.length], px + Math.sin(side) * -0.45, pz + Math.cos(side) * -0.45);
          k++;
        }
      }
    }
  }

  /**
   * The theater: a raised stage across the front (the whiteboard stays above it), red side curtains and a valance,
   * spike tape on the stage floor marking actors' positions (colored X's, a center line, a glow-tape edge), a taped
   * acting box on the floor in front, stage-light trees at the front corners, audience chairs in rows facing the stage,
   * and a costume rack with a prop trunk along the west wall.
   */
  function buildTheaterRoom(): void {
    const SX = worldX - 0.6, SW = 7.0; // stage centre x and width
    const Z0 = minZ + 0.15, Z1 = minZ + 3.3; // back and front edge of the stage
    const SH = 0.45; // stage height
    const SZ = (Z0 + Z1) / 2, SD = Z1 - Z0;
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 0.75 }); // painted black-brown deck
    const fasciaMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
    const velvet = new THREE.MeshStandardMaterial({ color: 0x7a0f1c, roughness: 0.9 });
    const black = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.5, metalness: 0.3 });

    // --- the stage deck, front fascia, nosing and steps (stage right, in front) ---
    {
      const st = new THREE.Group();
      part(st, deckMat, SW, 0.06, SD, SX, SH - 0.03, SZ);
      part(st, fasciaMat, SW, SH - 0.06, 0.04, SX, (SH - 0.06) / 2, Z1 - 0.02);
      part(st, fasciaMat, 0.04, SH - 0.06, SD, SX - SW / 2 + 0.02, (SH - 0.06) / 2, SZ);
      part(st, fasciaMat, 0.04, SH - 0.06, SD, SX + SW / 2 - 0.02, (SH - 0.06) / 2, SZ);
      part(st, woodEdgeMat, SW + 0.02, 0.03, 0.06, SX, SH - 0.015, Z1); // nosing
      // two steps up at stage right (the audience's left... the actor's right = the room's west side)
      for (let k = 0; k < 2; k++) {
        const h = (SH * (k + 1)) / 3;
        part(st, deckMat, 1.0, h, 0.32, SX - SW / 2 + 0.75, h / 2, Z1 + 0.16 + (1 - k) * 0.32);
      }
      group.add(st);
      solids.push({ x: SX, z: SZ, w: SW, d: SD, yBase: 0, yTop: SH });
    }

    // --- spike tape on the stage: colored X marks, a center line, glow tape along the edge ---
    {
      const tapeColors = [0xfacc15, 0xf472b6, 0x38bdf8, 0x4ade80, 0xffffff, 0xfb923c];
      const tapeMats = tapeColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
      const tape = new THREE.Group();
      const y = SH + 0.004;
      const strip = (m: THREE.Material, x: number, z: number, len: number, rot: number, w = 0.05, yy = y) => {
        const s = new THREE.Mesh(new THREE.PlaneGeometry(len, w), m);
        s.rotation.x = -Math.PI / 2;
        s.rotation.z = rot;
        s.position.set(x, yy, z);
        s.receiveShadow = true;
        tape.add(s);
      };
      const cross = (m: THREE.Material, x: number, z: number, yy = y) => {
        strip(m, x, z, 0.32, Math.PI / 4, 0.05, yy);
        strip(m, x, z, 0.32, -Math.PI / 4, 0.05, yy);
      };
      // actors' marks spread over the nine stage areas
      const marks: Array<[number, number]> = [[-2.4, 0.9], [-0.9, 0.6], [1.2, 0.8], [-1.8, 1.9], [0.4, 1.7], [2.1, 1.9], [-2.6, 2.7], [-0.5, 2.6], [1.6, 2.7]];
      marks.forEach(([mx, mz], i) => cross(tapeMats[i % tapeMats.length], SX + mx, Z0 + mz));
      // a dashed center line from upstage to downstage, and glow tape along the front edge
      for (let z = Z0 + 0.3; z < Z1 - 0.2; z += 0.4) strip(tapeMats[4], SX, z, 0.22, Math.PI / 2, 0.035);
      strip(new THREE.MeshStandardMaterial({ color: 0xd9ffd0, emissive: 0x7cff6b, emissiveIntensity: 0.35 }), SX, Z1 - 0.05, SW - 0.1, 0, 0.04);
      // a taped acting box on the classroom floor in front of the stage, with its own marks
      const fy = 0.006, bx = SX, bz = Z1 + 1.35, bw = 3.6, bd = 1.6;
      strip(tapeMats[0], bx, bz - bd / 2, bw, 0, 0.05, fy);
      strip(tapeMats[0], bx, bz + bd / 2, bw, 0, 0.05, fy);
      strip(tapeMats[0], bx - bw / 2, bz, bd, Math.PI / 2, 0.05, fy);
      strip(tapeMats[0], bx + bw / 2, bz, bd, Math.PI / 2, 0.05, fy);
      cross(tapeMats[1], bx - 0.9, bz, fy);
      cross(tapeMats[2], bx + 0.9, bz, fy);
      group.add(tape);
    }

    // --- red velvet side curtains (legs) and a valance above the whiteboard ---
    {
      const legGeo = new THREE.CylinderGeometry(0.09, 0.09, 3.35, 8, 1, true);
      for (const side of [-1, 1]) {
        const x0 = SX + side * (SW / 2 - 0.35);
        for (let k = 0; k < 6; k++) {
          const fold = new THREE.Mesh(legGeo, velvet);
          fold.position.set(x0 - side * k * 0.11, SH + 1.67, Z0 + 0.25 + (k % 2) * 0.05);
          fold.castShadow = true;
          group.add(fold);
        }
      }
      const val = new THREE.Group();
      for (let k = 0; k < 40; k++) {
        const f = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.55, 8, 1, true), velvet);
        f.position.set(SX - SW / 2 + 0.1 + (k * (SW - 0.2)) / 39, 3.62, minZ + 0.22 + (k % 2) * 0.05);
        val.add(f);
      }
      part(val, new THREE.MeshStandardMaterial({ color: 0xd4a72c, metalness: 0.7, roughness: 0.3 }), SW, 0.05, 0.05, SX, 3.33, minZ + 0.3); // gold trim
      group.add(val);
    }

    // --- stage-light trees at the front corners of the stage, aimed at it ---
    for (const side of [-1, 1]) {
      const lt = new THREE.Group();
      lt.position.set(SX + side * (SW / 2 + 0.55), 0, Z1 + 0.5);
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2;
        const leg = part(lt, black, 0.025, 0.6, 0.025, Math.sin(a) * 0.22, 0.25, Math.cos(a) * 0.22, UC);
        leg.rotation.set(Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7);
      }
      part(lt, black, 0.04, 2.3, 0.04, 0, 1.25, 0, UC);
      part(lt, black, 0.7, 0.04, 0.04, 0, 2.35, 0, UC).rotation.z = Math.PI / 2;
      for (const off of [-0.3, 0.3]) {
        const can = new THREE.Group();
        can.position.set(off, 2.25, 0);
        part(can, black, 0.16, 0.26, 0.16, 0, 0, 0, UC);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd77a, emissiveIntensity: 0.9 }));
        lens.position.y = -0.131;
        lens.rotation.x = Math.PI / 2;
        can.add(lens);
        can.rotation.set(-0.9, side * 0.6, 0); // tilted down toward the stage
        lt.add(can);
      }
      group.add(lt);
      solids.push({ x: SX + side * (SW / 2 + 0.55), z: Z1 + 0.5, w: 0.5, d: 0.5, yBase: 0, yTop: 2.5 });
    }

    // --- audience: three rows of chairs facing the stage ---
    for (let row = 0; row < 3; row++) {
      const z = worldZ + 1.2 + row * 1.2;
      for (let c = -2; c <= 2; c++) addStudentChair(SX + c * 0.95 + (row % 2 ? 0.45 : 0), z, Math.PI);
    }

    // --- costume rack and prop trunk along the west wall ---
    {
      const rack = new THREE.Group();
      const rx = minX + 0.55, rz0 = worldZ - 2.2, rz1 = worldZ + 0.6;
      for (const z of [rz0, rz1]) {
        part(rack, metalGrayMat, 0.03, 1.7, 0.03, rx, 0.85, z, UC);
        part(rack, metalGrayMat, 0.5, 0.03, 0.03, rx, 0.05, z, UC).rotation.y = Math.PI / 2;
      }
      part(rack, metalGrayMat, 0.025, rz1 - rz0, 0.025, rx, 1.7, (rz0 + rz1) / 2, UC).rotation.x = Math.PI / 2;
      const costumeColors = [0x7a0f1c, 0x1e3a8a, 0x166534, 0xfacc15, 0x6b21a8, 0x111111, 0xf5f5f4, 0xb45309, 0xdb2777, 0x0f766e];
      const n = 11;
      for (let k = 0; k < n; k++) {
        const z = rz0 + 0.15 + (k * (rz1 - rz0 - 0.3)) / (n - 1);
        const m = new THREE.MeshStandardMaterial({ color: costumeColors[k % costumeColors.length], roughness: 0.85 });
        const long = k % 3 === 0;
        part(rack, m, 0.42, long ? 1.15 : 0.75, 0.07, rx, 1.62 - (long ? 1.15 : 0.75) / 2, z); // garment
        part(rack, metalGrayMat, 0.36, 0.02, 0.02, rx, 1.64, z); // hanger
      }
      group.add(rack);
      solids.push({ x: rx, z: (rz0 + rz1) / 2, w: 0.6, d: rz1 - rz0 + 0.2, yBase: 0, yTop: 1.8 });
      // prop trunk (south of the rack) with a crown and a sword on top
      const tr = new THREE.Group();
      tr.position.set(minX + 0.5, 0, worldZ + 2.0);
      part(tr, new THREE.MeshStandardMaterial({ color: 0x5b3a1e, roughness: 0.6 }), 0.6, 0.5, 1.0, 0, 0.25, 0);
      for (const z of [-0.35, 0.35]) part(tr, metalGrayMat, 0.62, 0.52, 0.04, 0, 0.26, z);
      part(tr, new THREE.MeshStandardMaterial({ color: 0xd4a72c, metalness: 0.7, roughness: 0.3 }), 0.16, 0.08, 0.16, 0.05, 0.54, -0.2, UC);
      part(tr, metalGrayMat, 0.03, 0.02, 0.7, -0.05, 0.51, 0.15);
      group.add(tr);
      solids.push({ x: minX + 0.5, z: worldZ + 2.0, w: 0.7, d: 1.1, yBase: 0, yTop: 0.6 });
    }
  }

  // Room-specific layouts for all classrooms
  if (roomData.id === "music") {
    buildMusicRoom();
  } else if (roomData.id === "theater") {
    buildTheaterRoom();
  } else if (roomData.grade === 5 || roomData.id === "eld") {
    // Grade 5 & ELD: Collaborative table pods with wide peripheral aisles
    const podCenters = [
      [-2.4, -0.8],
      [2.4, -0.8],
      [-2.4, 2.2],
      [2.4, 2.2],
    ];
    for (const [px, pz] of podCenters) {
      // North side of pod facing South into cluster
      addStudentDesk(worldX + px - 0.70, worldZ + pz - 0.55, 0);
      addStudentDesk(worldX + px + 0.70, worldZ + pz - 0.55, 0);
      // South side of pod facing North into cluster
      addStudentDesk(worldX + px - 0.70, worldZ + pz + 0.55, Math.PI);
      addStudentDesk(worldX + px + 0.70, worldZ + pz + 0.55, Math.PI);
    }
  } else if (roomData.grade === 8) {
    // Grade 8: Seminar U-Shape Conference Arrangement
    for (let x = -2.8; x <= 2.8; x += 1.4) {
      addStudentDesk(worldX + x, worldZ + 2.8, Math.PI); // bottom of U facing North
    }
    for (let z = -0.6; z <= 1.6; z += 1.3) {
      addStudentDesk(worldX - 3.2, worldZ + z, Math.PI / 2); // left wing facing East
      addStudentDesk(worldX + 3.2, worldZ + z, -Math.PI / 2);  // right wing facing West
    }
  } else {
    // Traditional paired desk rows (Grade 6 & 7 and other classrooms) facing North toward whiteboard
    const rowX = [-2.8, 1.4];
    const rowZ = [-1.1, 0.7, 2.5];
    for (const rx of rowX) {
      for (const rz of rowZ) {
        addStudentDesk(worldX + rx, worldZ + rz, Math.PI);
        addStudentDesk(worldX + rx + 1.25, worldZ + rz, Math.PI);
      }
    }
  }

  // 9) BOOKSHELVES & WALL STORAGE
  const r = rng(index * 31 + 7);
  const bookMats = [0xb91c1c, 0x1d4ed8, 0x15803d, 0xd97706, 0x7c3aed, 0xdb2777, 0x0f766e, 0x334155, 0xf5f5f4, 0xea580c].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })
  );
  const shelfWoodMat = new THREE.MeshStandardMaterial({ color: 0xc89a62, roughness: 0.6 });

  // Open bookcase on the West wall (shelves face the room, +x), filled with books and a few bins
  const bkX = minX + 0.33;
  const bkZ = worldZ - 1.2;
  if (!noShelves) {
    const bc = new THREE.Group();
    bc.position.set(bkX, 0, bkZ);
    const H = 1.95, D = 0.4, W = 1.8;
    part(bc, shelfWoodMat, D, H, 0.03, 0, H / 2, -W / 2); // sides
    part(bc, shelfWoodMat, D, H, 0.03, 0, H / 2, W / 2);
    part(bc, woodEdgeMat, 0.02, H, W, -D / 2 + 0.01, H / 2, 0); // back
    const shelfYs = [0.06, 0.52, 0.98, 1.44, H - 0.015];
    for (const y of shelfYs) part(bc, shelfWoodMat, D, 0.03, W - 0.03, 0, y, 0);
    for (let s = 0; s < 4; s++) {
      const y0 = shelfYs[s] + 0.015;
      if (s === 0) {
        // bottom shelf: colored book bins
        for (let k = 0; k < 4; k++) {
          const bin = part(bc, bookMats[(index + k) % 5], 0.32, 0.26, 0.38, 0.02, y0 + 0.13, -0.66 + k * 0.44);
          bin.receiveShadow = true;
        }
        continue;
      }
      let z = -W / 2 + 0.04;
      while (z < W / 2 - 0.08) {
        if (r() < 0.07) { z += 0.12 + r() * 0.15; continue; } // gap
        const th = 0.025 + r() * 0.045;
        const h = 0.22 + r() * 0.16;
        const d = 0.2 + r() * 0.1;
        const b = part(bc, bookMats[Math.floor(r() * bookMats.length)], d, h, th, D / 2 - 0.015 - d / 2, y0 + h / 2, z + th / 2);
        if (r() < 0.06 && z > -W / 2 + 0.3) { b.rotation.x = 0.25; b.position.y -= 0.01; }
        z += th + 0.004;
      }
    }
    // a stack of books lying on top and a globe
    for (let k = 0; k < 3; k++) part(bc, bookMats[(k * 3 + index) % bookMats.length], 0.28 - k * 0.02, 0.05, 0.2 - k * 0.01, 0.02, H + 0.025 + k * 0.05, 0.5);
    part(bc, darkPlasticMat, 0.12, 0.02, 0.12, 0.02, H + 0.01, -0.45, UC);
    part(bc, metalGrayMat, 0.02, 0.18, 0.02, 0.02, H + 0.1, -0.45, UC);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: 0x2b7bb9, roughness: 0.5 }));
    globe.position.set(0.02, H + 0.27, -0.45);
    globe.castShadow = true;
    bc.add(globe);
    group.add(bc);
  }
  if (!noShelves) solids.push({
    x: bkX,
    z: bkZ,
    w: 0.5,
    d: 1.9,
    yBase: 0,
    yTop: 2.5,
  });

  // Student cubbies along the South wall: open wood cubbies (facing the room) with bins and backpacks
  const cubbyX = maxX - 2.2;
  const cubbyZ = maxZ - 0.35;
  {
    const cb = new THREE.Group();
    cb.position.set(cubbyX, 0, cubbyZ);
    const W = 2.4, H = 1.05, D = 0.45, cols = 6, rows = 3;
    const cw = W / cols, rh = (H - 0.06) / rows;
    part(cb, woodEdgeMat, W, H, 0.02, 0, H / 2, D / 2 - 0.01); // back
    for (let k = 0; k <= cols; k++) part(cb, shelfWoodMat, 0.025, H, D, -W / 2 + k * cw, H / 2, 0);
    for (let k = 0; k <= rows; k++) part(cb, shelfWoodMat, W + 0.025, 0.025, D, 0, 0.05 + k * rh, 0);
    part(cb, darkPlasticMat, W, 0.05, D - 0.04, 0, 0.025, 0.02); // base
    const packColors = [0x111827, 0x6b7280, 0x1d4ed8, 0xb91c1c, accentColor].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const x = -W / 2 + (col + 0.5) * cw;
      const y0 = 0.05 + row * rh + 0.0125;
      const pick = r();
      if (pick < 0.35) part(cb, row === 0 ? accentMat : bookMats[(col + row) % bookMats.length], cw - 0.07, rh * 0.6, D - 0.08, x, y0 + rh * 0.3, 0.0); // bin
      else if (pick < 0.65) {
        const m = packColors[Math.floor(r() * packColors.length)];
        part(cb, m, cw - 0.12, rh * 0.75, 0.22, x, y0 + rh * 0.375, 0.06); // backpack
        part(cb, m, cw - 0.18, rh * 0.3, 0.06, x, y0 + rh * 0.25, -0.07); // front pocket
      } else if (pick < 0.8) for (let k = 0; k < 3; k++) part(cb, bookMats[Math.floor(r() * bookMats.length)], 0.04, rh * 0.7, 0.28, x - 0.08 + k * 0.05, y0 + rh * 0.35, 0.02);
    }
    // supplies on top: a tray of markers and a tissue box
    part(cb, accentMat, 0.4, 0.06, 0.25, -0.7, H + 0.03, 0);
    part(cb, new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.7 }), 0.24, 0.1, 0.13, 0.5, H + 0.05, 0);
    part(cb, paperMat, 0.06, 0.04, 0.04, 0.5, H + 0.12, 0);
    group.add(cb);
  }
  solids.push({
    x: cubbyX,
    z: cubbyZ,
    w: 2.5,
    d: 0.6,
    yBase: 0,
    yTop: 1.2,
  });

  // Black laptop cart along the West wall (south of the bookcase): Chromebooks standing in its slots
  const lcX = minX + 0.42;
  const lcZ = worldZ + 1.8;
  if (!noShelves) {
    const black = new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: 0.55, metalness: 0.3 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa1aa, roughness: 0.35, metalness: 0.8 });
    const shell = new THREE.MeshStandardMaterial({ color: 0x3a3d43, roughness: 0.5, metalness: 0.4 });
    const cartBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 1.25), black);
    cartBody.position.set(lcX, 0.5, lcZ);
    cartBody.castShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 1.3), black);
    top.position.set(lcX, 0.91, lcZ);
    // front doors: two panels with vents, a latch
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.62, 0.58), new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.5 }));
    doorL.position.set(lcX + 0.32, 0.5, lcZ - 0.3);
    const doorR = doorL.clone();
    doorR.position.z = lcZ + 0.3;
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.05), steel);
    latch.position.set(lcX + 0.34, 0.6, lcZ);
    group.add(cartBody, top, doorL, doorR, latch);
    for (let v = 0; v < 6; v++) {
      for (const dz of [-0.3, 0.3]) {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.015, 0.4), new THREE.MeshStandardMaterial({ color: 0x0c0d0f }));
        vent.position.set(lcX + 0.332, 0.35 + v * 0.06, lcZ + dz);
        group.add(vent);
      }
    }
    // the Chromebooks standing on top, in a rack
    for (let k = 0; k < 8; k++) {
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.025), shell);
      book.position.set(lcX, 1.03, lcZ - 0.5 + k * 0.142);
      book.castShadow = true;
      const logo = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), new THREE.MeshBasicMaterial({ color: 0xd8dde3 }));
      logo.rotation.y = Math.PI / 2;
      logo.position.set(lcX + 0.131, 1.04, lcZ - 0.5 + k * 0.142);
      group.add(book, logo);
    }
    for (const dz of [-0.63, 0.63]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.02), steel);
      rail.position.set(lcX, 1.0, lcZ + dz);
      group.add(rail);
    }
    // push handle and casters
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), steel);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(lcX + 0.36, 0.86, lcZ);
    group.add(handle);
    for (const dx of [-0.24, 0.24]) {
      for (const dz of [-0.55, 0.55]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.035, 12), black);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(lcX + dx, 0.05, lcZ + dz);
        group.add(wheel);
      }
    }
    solids.push({ x: lcX, z: lcZ, w: 0.7, d: 1.35, yBase: 0, yTop: 1.2 });
  }

  // Trash & recycle bins by the door
  {
    const bins = new THREE.Group();
    bins.position.set(exitDoorX + 1.4, 0, maxZ - 0.38);
    const trash = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.55, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.6, side: THREE.DoubleSide }));
    trash.position.set(-0.24, 0.275, 0);
    trash.castShadow = true;
    const bag = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 6, 20), darkPlasticMat);
    bag.rotation.x = Math.PI / 2;
    bag.position.set(-0.24, 0.55, 0);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), darkPlasticMat);
    bottom.rotation.x = -Math.PI / 2;
    bottom.position.set(-0.24, 0.01, 0);
    const blue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 });
    part(bins, blue, 0.36, 0.58, 0.3, 0.2, 0.29, 0);
    part(bins, new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.5 }), 0.38, 0.03, 0.32, 0.2, 0.595, 0);
    part(bins, paperMat, 0.16, 0.16, 0.005, 0.2, 0.34, -0.153); // recycle label
    bins.add(trash, bag, bottom);
    group.add(bins);
  }

  // 10) COLLEGE PENNANT / MOTTO BANNER on East Wall
  const pennantTex = makePennantTexture(pennantTitle, pennantMotto, pennantBg, pennantFg);
  const pennantMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.9),
    new THREE.MeshStandardMaterial({ map: pennantTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })
  );
  pennantMesh.rotation.y = -Math.PI / 2;
  pennantMesh.position.set(maxX - 0.11, 2.6, worldZ - 1.2);
  group.add(pennantMesh);

  // 11) WINDOWS on the East wall: aluminum frame, center mullion, sill, half-raised blinds, daylight glass
  const winFrameMat = new THREE.MeshStandardMaterial({ color: 0xcbd2da, roughness: 0.35, metalness: 0.5 });
  const winGlassMat = new THREE.MeshStandardMaterial({
    color: 0xcfe9fb,
    emissive: 0x7cc4f0,
    emissiveIntensity: 0.45,
    roughness: 0.1,
  });
  const blindMat = new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.6 });
  for (const wz of [worldZ + 1.5, worldZ + 3.8]) {
    const win = new THREE.Group();
    win.position.set(maxX - 0.1, 2.3, wz);
    part(win, winGlassMat, 0.02, 1.6, 1.4, 0.03, 0, 0);
    part(win, winFrameMat, 0.06, 0.08, 1.56, 0, 0.82, 0);
    part(win, winFrameMat, 0.06, 0.08, 1.56, 0, -0.82, 0);
    part(win, winFrameMat, 0.06, 1.72, 0.08, 0, 0, -0.74);
    part(win, winFrameMat, 0.06, 1.72, 0.08, 0, 0, 0.74);
    part(win, winFrameMat, 0.05, 1.6, 0.04, 0, 0, 0);
    part(win, shelfWoodMat, 0.16, 0.04, 1.62, -0.06, -0.88, 0); // sill
    for (let k = 0; k < 9; k++) part(win, blindMat, 0.035, 0.012, 1.42, -0.05, 0.76 - k * 0.04, 0); // blinds stacked at the top
    part(win, blindMat, 0.05, 0.03, 1.46, -0.05, 0.4, 0); // bottom rail
    group.add(win);
  }

  // Merge the static furniture into a few big meshes (far fewer draw calls)
  mergeStaticFurniture(group, worldX, worldZ, half, CLASSROOM_HEIGHT);

  // Hide by default until entered
  group.visible = false;

  const instance: ClassroomInstance = {
    id: roomId,
    data: roomData,
    group,
    solids,
    chairs,
    worldX,
    worldZ,
    size: CLASSROOM_SIZE,
    height: CLASSROOM_HEIGHT,
    spawnX: exitDoorX,
    spawnZ: maxZ - 1.2,
    exitDoorX,
    exitDoorZ,
    whiteboard: { x: worldX - 0.3, z: minZ + 0.11, w: wbWidth },
    laptopCart: noShelves ? { x: 1e6, z: 1e6 } : { x: lcX + 0.95, z: lcZ }, // no laptop cart in the music room / theater
    campusDoor,
  };

  instances.set(roomId, instance);
  return instance;
}

/**
 * Gets or lazily creates a classroom instance.
 */
export function getClassroom(roomId: string): ClassroomInstance | null {
  if (instances.has(roomId)) {
    return instances.get(roomId)!;
  }
  const allIds = getAllClassroomIds();
  const idx = allIds.indexOf(roomId);
  if (idx === -1) return null;
  return buildClassroom(roomId, idx);
}

/**
 * Returns all valid classroom IDs that have single doors.
 */
export function getAllClassroomIds(): string[] {
  const doors = (layoutData as any).doors as Array<{ id: string }>;
  const classrooms = (classroomsData.classrooms as ClassroomData[]);
  // Only include single doors that exist in classrooms.json
  return classrooms
    .filter((c) => doors.some((d) => d.id === c.id))
    .map((c) => c.id);
}
