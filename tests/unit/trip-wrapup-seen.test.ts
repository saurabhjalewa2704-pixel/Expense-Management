import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { WRAPUP_SEEN_KEY, isWrapupSeen, markWrapupSeen, readWrapupSeen, withWrapupSeen } from "@/lib/trip-wrapup-seen";

const USA = { id: "trip-usa", end_on: "2027-03-20" };
const ITALY = { id: "trip-italy", end_on: "2026-09-14" };

class MemoryStorage {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, v); }
  removeItem(k: string) { this.data.delete(k); }
}

describe("TRIP-01 a reviewed wrap-up leaves Home", () => {
  let store: MemoryStorage;
  beforeEach(() => { store = new MemoryStorage(); (globalThis as { localStorage?: unknown }).localStorage = store; });
  afterEach(() => { delete (globalThis as { localStorage?: unknown }).localStorage; });

  it("nothing is reviewed until the wrap-up is opened, and opening one leaves the others alone", () => {
    expect(isWrapupSeen(readWrapupSeen(), USA)).toBe(false);
    markWrapupSeen(USA);
    expect(isWrapupSeen(readWrapupSeen(), USA)).toBe(true);
    expect(isWrapupSeen(readWrapupSeen(), ITALY)).toBe(false);
  });
  it("editing the trip's end date brings a fresh wrap-up back to Home", () => {
    markWrapupSeen(USA);
    expect(isWrapupSeen(readWrapupSeen(), { ...USA, end_on: "2027-03-22" })).toBe(false);
  });
  it("not read yet (null) is not the same as reviewed; the card decides how to treat it", () => {
    expect(isWrapupSeen(null, USA)).toBe(false);
    expect(isWrapupSeen(withWrapupSeen({}, USA), USA)).toBe(true);
  });
  it("garbage or missing storage is treated as nothing reviewed and never throws", () => {
    store.setItem(WRAPUP_SEEN_KEY, "not json");
    expect(readWrapupSeen()).toEqual({});
    store.setItem(WRAPUP_SEEN_KEY, "[1,2]");
    expect(readWrapupSeen()).toEqual({});
    delete (globalThis as { localStorage?: unknown }).localStorage;
    expect(readWrapupSeen()).toEqual({});
    expect(() => markWrapupSeen(USA)).not.toThrow();
  });
});
