// TRIP-01 / TRIP-08: once a trip's wrap-up has been opened, the "wrap-up ready" card leaves Home. The wrap-up itself stays on the trip.
// Kept on the device, like the other Home card dismissals (bills prompt, month close), so no database change is needed.
// The mark is keyed by the trip and its end date: if the trip's dates are edited later, the new wrap-up shows on Home again.
import type { ISODate } from "@/lib/dates";

export const WRAPUP_SEEN_KEY = "trips.wrapup.seen";

/** trip id → the end date the wrap-up was reviewed for. */
export type WrapupSeen = Record<string, ISODate>;

export const isWrapupSeen = (seen: WrapupSeen | null, t: { id: string; end_on: ISODate }): boolean => !!seen && seen[t.id] === t.end_on;

export const withWrapupSeen = (seen: WrapupSeen, t: { id: string; end_on: ISODate }): WrapupSeen => ({ ...seen, [t.id]: t.end_on });

export function readWrapupSeen(): WrapupSeen {
  try {
    const v = JSON.parse(localStorage.getItem(WRAPUP_SEEN_KEY) ?? "{}") as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as WrapupSeen) : {};
  } catch { return {}; }
}

export function markWrapupSeen(t: { id: string; end_on: ISODate }): void {
  const seen = readWrapupSeen();
  if (isWrapupSeen(seen, t)) return;
  try { localStorage.setItem(WRAPUP_SEEN_KEY, JSON.stringify(withWrapupSeen(seen, t))); } catch { /* storage unavailable: the card just stays until 7 days after the trip */ }
}
