import { describe, expect, it } from "vitest";
import { INTEREST_SPOTS, searchSpots, spotsByCity } from "../src/data/interests";

describe("관심사 장소 자료", () => {
  it("모든 장소는 공식 https 출처와 확인일이 있다", () => {
    for (const s of INTEREST_SPOTS) {
      expect(s.source.url, s.id).toMatch(/^https:\/\//);
      expect(s.source.checked, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.name.ko && s.name.en && s.why.ko && s.why.en, s.id).toBeTruthy();
    }
  });
  it("id 가 겹치지 않는다", () => {
    expect(new Set(INTEREST_SPOTS.map(s => s.id)).size).toBe(INTEREST_SPOTS.length);
  });
  it("검색: 작품명·한국어 지명·대소문자 무시", () => {
    expect(searchSpots("kpop demon").length).toBe(9);
    expect(searchSpots("빈센조").map(s => s.id)).toContain("vincenzo-sewoon");
    expect(searchSpots("twice").map(s => s.id)).toEqual(["jyp-center"]);
    expect(searchSpots("  ")).toEqual([]);
  });
  it("들어갈 수 없는 곳은 공공장소가 아니다", () => {
    for (const s of INTEREST_SPOTS.filter(x => x.outsideOnly)) expect(s.publicPlace).toBe(false);
  });
  it("도시별 묶기", () => {
    const m = spotsByCity("screen");
    expect(m.suwon?.map(s => s.id)).toEqual(["summer-haenggung"]);
    expect((m.seoul ?? []).length).toBeGreaterThan(10);
  });
});
