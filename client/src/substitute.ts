/**
 * The substitute teachers covering the classrooms whose teachers aren't in the game yet. In those rooms the
 * assignment runs on the Chromebooks on every desk (scene.ts CHROMEBOOK_ROOMS), and a substitute introduces it.
 */

/** The classroom teachers who are out today, by room */
export const ABSENT_TEACHERS: Record<string, string> = {
  "5th-lmu-math": "Ms. Bautista",
  "8th-csun-english": "Ms. Rae",
  "8th-usc-science": "Mr. Drori",
};

/** The substitute's "photo": a simple badge (there is no substitute character) */
export const SUB_PORTRAIT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#475569"/><circle cx="32" cy="24" r="11" fill="#e2e8f0"/><path d="M12 58c2-12 10-18 20-18s18 6 20 18z" fill="#e2e8f0"/><rect x="18" y="45" width="28" height="11" rx="3" fill="#f59e0b"/><text x="32" y="54" font-family="Arial,sans-serif" font-size="9" font-weight="700" fill="#1f2937" text-anchor="middle">SUB</text></svg>`
  );

/** The same badge, tall, for the conversation pop-up's portrait panel */
export const SUB_PORTRAIT_TALL =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 116"><rect width="64" height="116" fill="#475569"/><circle cx="32" cy="56" r="13" fill="#e2e8f0"/><path d="M8 116c2-26 11-40 24-40s22 14 24 40z" fill="#e2e8f0"/><rect x="16" y="88" width="32" height="13" rx="3" fill="#f59e0b"/><text x="32" y="98" font-family="Arial,sans-serif" font-size="10" font-weight="700" fill="#1f2937" text-anchor="middle">SUB</text></svg>`
  );
