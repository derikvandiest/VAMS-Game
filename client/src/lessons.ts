/** The interactive lessons, by classroom (see lessonEngine.ts) */
import { openLessonDef, type LessonDef } from "./lessonEngine";
import { OBJECTIVES_LESSON } from "./lessonObjectives";
import { GRADING_LESSON } from "./lessonGrading";
import { ALGEBRA_LESSON } from "./lessonAlgebra";
import { ORGANIZERS_LESSON } from "./lessonOrganizers";
import { MANIPULATIVES_LESSON } from "./lessonManipulatives";
import { ELPAC_LESSON } from "./lessonElpac";
import { MATH_PRACTICES_LESSON } from "./lessonMathPractices";
import { READING_LESSON } from "./lessonReading";
import { LTEL_LESSON } from "./lessonLtel";
import { DELD_LESSON } from "./lessonDeld";
import { MS_MATH_LESSON } from "./lessonMsMath";
import { TRANSLANGUAGING_LESSON } from "./lessonTranslanguaging";

export { isLessonOpen, closeLesson } from "./lessonEngine";

const LESSONS: Record<string, LessonDef> = Object.fromEntries([OBJECTIVES_LESSON, GRADING_LESSON, ALGEBRA_LESSON, ORGANIZERS_LESSON, MANIPULATIVES_LESSON, ELPAC_LESSON, MATH_PRACTICES_LESSON, READING_LESSON, LTEL_LESSON, DELD_LESSON, MS_MATH_LESSON, TRANSLANGUAGING_LESSON].map((l) => [l.roomId, l]));

/** The topic of a room's assignment (its lesson's title), if it has one yet */
export function lessonTitle(roomId: string): string | undefined {
  return LESSONS[roomId]?.title;
}

/** The rooms that have one of these interactive lessons */
export function hasLesson(roomId: string): boolean {
  return roomId in LESSONS;
}

export function openLesson(roomId: string, alreadyDone: boolean, complete: () => void): void {
  const def = LESSONS[roomId];
  if (def) openLessonDef(def, alreadyDone, complete);
}
