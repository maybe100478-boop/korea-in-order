import { describe, expect, it } from "vitest";
import { dowOfDate, tripStatus } from "../src/trip";

describe("여행 날짜 → 오늘 n일차", () => {
  const trip = { land: "2026-12-24", days: 5 };
  it("출발 전에는 남은 날", () => {
    expect(tripStatus(trip, "2026-12-20")).toEqual({ phase: "before", daysLeft: 4 });
    expect(tripStatus(trip, "2026-12-23")).toEqual({ phase: "before", daysLeft: 1 });
  });
  it("여행 중에는 n일차 (도착일이 1일차, 해 넘어가도)", () => {
    expect(tripStatus(trip, "2026-12-24")).toEqual({ phase: "during", day: 1 });
    expect(tripStatus(trip, "2026-12-28")).toEqual({ phase: "during", day: 5 });
    expect(tripStatus({ land: "2026-12-30", days: 4 }, "2027-01-02")).toEqual({ phase: "during", day: 4 });
  });
  it("끝나면 after, 날짜가 이상하면 null", () => {
    expect(tripStatus(trip, "2026-12-29")).toEqual({ phase: "after" });
    expect(tripStatus(null, "2026-12-20")).toBeNull();
    expect(tripStatus({ land: "x", days: 3 }, "2026-12-20")).toBeNull();
  });
  it("도착일 요일", () => { expect(dowOfDate("2026-12-24")).toBe(4); });
});
