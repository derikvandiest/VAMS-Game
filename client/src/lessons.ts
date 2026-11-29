/**
 * The interactive lessons, by classroom (see lessonEngine.ts). All 16 homerooms are the "Learning Objectives campus"
 * (assets/Learning-Objectives-16-Room-Game-Blueprint.md), except 5 CSUN (Ms. Blessing's Graphic Organizers lesson,
 * lessonOrganizers.ts) and 6 LMU (Mr. Stauffer's Manipulatives lesson, lessonManipulatives.ts). 6 CSUN covers Rooms 5 + 6. Rooms 2–4 in the 5th grade wing (foundations) up to
 * Rooms 13–16 in the 8th grade wing (mastery). Every room is open from the start (free roam).
 */
import { openLessonDef, type LessonDef } from "./lessonEngine";
import { ROOM_02, ROOM_03, ROOM_04 } from "./loWing5";
import { ORGANIZERS_LESSON } from "./lessonOrganizers";
import { ROOM_05, ROOM_07, ROOM_08 } from "./loWing6";
import { MANIPULATIVES_LESSON } from "./lessonManipulatives";
import { ROOM_09, ROOM_10, ROOM_11 } from "./loWing7";
import { OBJECTIVES_LESSON } from "./lessonObjectives";
import { ROOM_13, ROOM_14, ROOM_15, ROOM_16 } from "./loWing8";

export { isLessonOpen, closeLesson } from "./lessonEngine";

const ROOMS = [ORGANIZERS_LESSON, ROOM_02, ROOM_03, ROOM_04, ROOM_05, MANIPULATIVES_LESSON, ROOM_07, ROOM_08, ROOM_09, ROOM_10, ROOM_11, OBJECTIVES_LESSON, ROOM_13, ROOM_14, ROOM_15, ROOM_16];
const LESSONS: Record<string, LessonDef> = Object.fromEntries(ROOMS.map((l) => [l.roomId, l]));

/** The topic of a room's assignment (its lesson's title), if it has one yet */
export function lessonTitle(roomId: string): string | undefined {
  return LESSONS[roomId]?.title;
}

/** The rooms that have one of these interactive lessons */
export function hasLesson(roomId: string): boolean {
  return roomId in LESSONS;
}

/** The badge a room's assignment awards (shown in the Assignment Folder) */
export function badgeFor(roomId: string): { icon: string; name: string } | undefined {
  return LESSONS[roomId]?.badge;
}

export function openLesson(roomId: string, alreadyDone: boolean, complete: () => void): void {
  const def = LESSONS[roomId];
  if (def) openLessonDef(def, alreadyDone, complete);
}
