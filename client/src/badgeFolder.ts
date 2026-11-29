/**
 * The Assignment Folder's badge collection: clicking the folder in the backpack opens it. Every classroom assignment
 * awards a badge at the end (its lesson's `badge`); earned ones show in full color, the ones still to collect are
 * grayed out. Laid out by grade wing (5th → 8th), one row each.
 */
import { getActiveSlotId, loadSlot } from "./saveManager";
import { ROOMS } from "./rooms";
import { badgeFor, lessonTitle } from "./lessons";

let overlay: HTMLElement | null = null;

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const WINGS: Record<number, string> = { 5: "5th Grade Wing", 6: "6th Grade Wing", 7: "7th Grade Wing", 8: "8th Grade Wing" };

export function isBadgeFolderOpen(): boolean {
  return !!overlay;
}

export function closeBadgeFolder(): void {
  if (!overlay) return;
  window.removeEventListener("keydown", onKey, true);
  overlay.remove();
  overlay = null;
}

function onKey(e: KeyboardEvent): void {
  if (!overlay) return;
  e.stopImmediatePropagation();
  if (e.key === "Escape") {
    e.preventDefault();
    closeBadgeFolder();
  }
}

export function openBadgeFolder(): void {
  if (overlay) return;
  const done = new Set(loadSlot(getActiveSlotId())?.objectives.completedIds ?? []);
  const rooms = ROOMS.filter((r) => r.type === "stamp" && r.objectiveId).sort(
    (a, b) => (a.grade ?? 0) - (b.grade ?? 0) || (a.homeroom ?? "").localeCompare(b.homeroom ?? "")
  );
  const earned = rooms.filter((r) => done.has(r.objectiveId!)).length;
  const rows = [5, 6, 7, 8]
    .map((g) => {
      const inWing = rooms.filter((r) => r.grade === g);
      if (!inWing.length) return "";
      return `<div class="bf-wing">${WINGS[g]}</div>
        <div class="bf-row">${inWing
          .map((r) => {
            const b = badgeFor(r.id) ?? { icon: "🎖️", name: "Badge" };
            const got = done.has(r.objectiveId!);
            const topic = lessonTitle(r.id) ?? r.label;
            return `<div class="bf-badge ${got ? "got" : "locked"}" title="${esc(got ? `${b.name}: earned!` : `Complete ${r.shortLabel}'s assignment to earn this badge`)}">
              <span class="bf-icon">${b.icon}</span>
              <b>${esc(b.name)}</b>
              <small>${esc(r.shortLabel)} · ${esc(topic)}</small>
              ${got ? `<i class="bf-check">✓</i>` : `<i class="bf-lock">🔒</i>`}
            </div>`;
          })
          .join("")}</div>`;
    })
    .join("");
  overlay = document.createElement("div");
  overlay.className = "modal-overlay bf-overlay";
  overlay.innerHTML = `
    <div class="bf-wrap" role="dialog" aria-modal="true" aria-label="Assignment Folder badges">
      <div class="bf-top">
        <div><span class="bf-kicker">📁 Assignment Folder</span><b>My Badge Collection</b></div>
        <div class="bf-count"><b>${earned}</b> / ${rooms.length} badges</div>
        <button type="button" class="bf-close" aria-label="Close">✕</button>
      </div>
      <div class="bf-prog"><i style="width:${Math.round((earned / Math.max(1, rooms.length)) * 100)}%"></i></div>
      <div class="bf-main">${rows}</div>
      <div class="bf-foot">${earned === rooms.length ? "🎉 You've collected every badge! Turn in your assignments at the ELD classroom door upstairs." : "Complete each classroom's assignment to earn its badge. Grayed-out badges are still waiting for you!"}</div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector(".bf-close")!.addEventListener("click", closeBadgeFolder);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeBadgeFolder();
  });
  window.addEventListener("keydown", onKey, true);
}
