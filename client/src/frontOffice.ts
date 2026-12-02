/**
 * The front office (glass double doors on the office building's west side, by the parking lot). There are no characters
 * to walk up to: pressing E at the doors opens a short front-desk message. (Nancy and Johanna, the front office staff,
 * are kept out of the game until they give permission: their dialogue waits in frontOfficeStaff.ts.)
 */
import type { DialogTree, DialogSpeaker } from "./dialog";

export const FRONT_OFFICE_DOOR = { x: -30, z: -15.25 };

export const FRONT_DESK: { speaker: DialogSpeaker; tree: DialogTree } = {
  speaker: { name: "Front Office", title: "Valor Academy · Administration" },
  tree: {
    start: "root",
    nodes: {
      root: {
        paragraphs: [
          "You step into the front office. The front desk team is busy helping families today, but a sign on the counter reads:",
          "PD participants: everyone starts in the MPR. Head through the main gate; it's the big building on your right. Your map (press M) and agenda will keep you on track.",
        ],
        options: [{ label: "Leave the office" }],
      },
    },
  },
};
