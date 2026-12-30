import { describe, expect, it } from "vitest";
import { DAYS, dayFor, PLAN, planIds } from "../src/data/course";
import { usd } from "../src/data/facts";
import { AREAS, areaById, naverUrl } from "../src/data/areas";
import { dowNames, enabledLangs, LANGS, t } from "../src/i18n";
import { makeMemory, todayStr, type Store } from "../src/memory";
import { parse, sideOf, tabTarget, toHash } from "../src/routes";

const fakeStore = (): Store & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: k => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: k => void data.delete(k) };
};

describe("주소와 화면", () => {
  it("주소를 읽고 다시 만든다", () => {
    expect(parse("")).toEqual({ screen: "intro", lang: null });
    expect(parse("#/")).toEqual({ screen: "intro", lang: null });
    expect(parse("#/en")).toEqual({ screen: "split", lang: "en" });
    expect(parse("#/en/first")).toEqual({ screen: "length", lang: "en" });
    expect(parse("#/en/first/7")).toEqual({ screen: "course", lang: "en", days: 7 });
    expect(parse("#/en/first/9")).toEqual({ screen: "course", lang: "en", days: 9 });
    expect(parse("#/en/first/15")).toEqual({ screen: "length", lang: "en" });
    expect(parse("#/en/first/0")).toEqual({ screen: "length", lang: "en" });
    expect(parse("#/en/airport").screen).toBe("airport");
    expect(parse("#/ko/airport/hongdae")).toEqual({ screen: "airport", lang: "ko", area: "hongdae" });
    expect(toHash(parse("#/ko/airport/hongdae"))).toBe("#/ko/airport/hongdae");
    expect(parse("#/ko/first/7/2")).toEqual({ screen: "day", lang: "ko", days: 7, day: 2 });
    expect(parse("#/ko/first/3/5")).toEqual({ screen: "course", lang: "ko", days: 3 }); // 3일 코스에 5일차는 없다
    expect(parse("#/xx/route").screen).toBe("intro"); // 모르는 언어
    for (const h of ["#/en", "#/en/first", "#/en/first/5", "#/en/first/5/3", "#/ko/route", "#/en/start"]) expect(toHash(parse(h))).toBe(h);
  });

  it("쪽 나누기: 첫 방문 · 재방문 · 공용", () => {
    expect(sideOf("course")).toBe("first");
    expect(sideOf("route")).toBe("return");
    expect(sideOf("airport")).toBeNull();
    expect(sideOf("split")).toBeNull();
  });

  it("탭은 그 쪽 마지막 위치로, 없으면 그 쪽 첫 화면으로", () => {
    expect(tabTarget("first", "en", {})).toBe("#/en/first");
    expect(tabTarget("return", "en", {})).toBe("#/en/route");
    expect(tabTarget("first", "en", { first: "#/en/first/7" })).toBe("#/en/first/7");
    expect(tabTarget("first", "en", { first: "#/en/route" })).toBe("#/en/first"); // 다른 쪽 주소면 무시
  });
});

describe("기기 기록", () => {
  it("방문은 하루에 한 번만 센다 → 2일째부터 재방문", () => {
    const m = makeMemory(fakeStore());
    m.countVisit("2026-12-17"); m.countVisit("2026-12-17");
    expect(m.visits()).toBe(1);
    expect(m.isReturning()).toBe(false);
    m.countVisit("2026-12-18");
    expect(m.isReturning()).toBe(true);
  });

  it("언어·마지막 위치를 기억하고, Forget me 로 모두 지운다", () => {
    const st = fakeStore();
    const m = makeMemory(st);
    m.setLang("en");
    m.remember("first", "#/en/first/7");
    m.remember("return", "#/en/route");
    expect(m.lang()).toBe("en");
    expect(m.lastSide()).toBe("return");
    expect(m.lastPos()).toEqual({ first: "#/en/first/7", return: "#/en/route" });
    st.setItem("other", "keep");
    m.forget();
    expect(m.lang()).toBeNull();
    expect(m.visits()).toBe(0);
    expect(st.data.get("other")).toBe("keep"); // 우리 것만 지운다
  });

  it("저장소가 막혀도 (사생활 보호 모드) 멈추지 않는다", () => {
    const broken: Store = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); }, removeItem: () => { throw new Error("x"); } };
    const m = makeMemory(broken);
    expect(() => { m.countVisit("2026-12-17"); m.setLang("en"); m.forget(); }).not.toThrow();
    expect(m.lang()).toBeNull();
    expect(makeMemory(null).visits()).toBe(0);
  });

  it("오늘 날짜는 YYYY-MM-DD", () => {
    expect(todayStr(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("문구", () => {
  it("버튼 순서는 EN·ES·ZH·JA (+ 검수용 KO), 지금은 영어·중국어·일본어·한국어를 켠다 (12-21)", () => {
    expect(LANGS.map(l => l.code)).toEqual(["EN", "ES", "ZH", "TW", "JA", "KO"]);
    expect(enabledLangs().map(l => l.id)).toEqual(["en", "zh", "tw", "ja", "ko"]);
  });
  it("한국어 문구는 영어 키를 빠짐없이 갖고, {n} 자리를 채운다", () => {
    expect(t("ko", "s4.title", { n: 7 })).toBe("서울 7일");
    expect(t("en", "s5.meta", { n: 2, total: 7 })).toBe("Day 2 of 7");
    expect(dowNames("ko")).toHaveLength(7);
  });
  it("없는 언어 문구는 영어로", () => {
    expect(t("ja", "brand.name")).toBe("KOREA IN ORDER");
  });
});

describe("코스", () => {
  it("7일 데이터에서 3·5·7일을 잘라 쓰고, 마지막 날은 늘 출국", () => {
    expect(DAYS).toHaveLength(7);
    for (const n of [3, 5, 7] as const) { expect(PLAN[n]).toHaveLength(n); expect(PLAN[n][n - 1]).toBe(7); }
    for (let n = 2; n <= 14; n++) { const ids = planIds(n); expect(ids).toHaveLength(n); expect(ids[0]).toBe(1); expect(ids[n - 1]).toBe(7); }
    expect(planIds(1)).toEqual([1]);
    expect(planIds(9)).toEqual([1, 2, 3, 4, 5, 6, 0, 0, 7]);
    expect(dayFor(0, null).day.title.ko).toBe("자유일");
  });
  it("모든 날·블록에 한국어와 영어가 다 있다", () => {
    for (const d of DAYS) {
      for (const tx of [d.title, d.tagline, d.next, d.cost]) { expect(tx.ko.length).toBeGreaterThan(0); expect(tx.en.length).toBeGreaterThan(0); }
      for (const bl of d.blocks) { expect(bl.title.ko).toBeTruthy(); expect(bl.title.en).toBeTruthy(); }
      expect(d.tips.ko.length).toBe(d.tips.en.length);
    }
  });
  it("월요일 도착이면 2일차(화요일)는 덕수궁, 다른 요일은 그대로", () => {
    expect(dayFor(2, 1).swapped).toBe(true);
    expect(dayFor(2, 1).day.title.ko).toContain("덕수궁");
    for (const d of [0, 2, 3, 4, 5, 6, null]) expect(dayFor(2, d).swapped).toBe(false);
    expect(dayFor(3, 1).swapped).toBe(false);
  });
  it("달러 환산은 정수", () => { expect(usd(13000)).toBe(10); });
});

describe("공항 → 숙소 권역 카드", () => {
  it("10곳, 모두 한국어·영어 · 첫 단계 · 늦게 도착 줄 · 지도 검색어가 있다", () => {
    expect(AREAS).toHaveLength(10);
    for (const a of AREAS) {
      expect(a.name.ko && a.name.en).toBeTruthy();
      expect(a.steps.length).toBeGreaterThan(0);
      expect(a.rows.some(r => r.kind === "late")).toBe(true);
      expect(a.naver).toMatch(/[가-힣]/);
      for (const r of a.rows) { expect(r.text.ko).toBeTruthy(); expect(r.text.en).toBeTruthy(); }
    }
  });
  it("없는 노선을 만들지 않는다: 이태원은 6030 중단 안내, 홍대는 직통 금지 안내", () => {
    expect(areaById("itaewon")!.rows.some(r => r.warn && r.text.ko.includes("6030"))).toBe(true);
    expect(areaById("hongdae")!.rows.some(r => r.warn && r.text.ko.includes("직통"))).toBe(true);
    expect(areaById("nowhere")).toBeNull();
  });
  it("네이버 지도 주소는 한국어 검색어를 인코딩한다", () => {
    expect(naverUrl("명동역")).toBe("https://map.naver.com/p/search/%EB%AA%85%EB%8F%99%EC%97%AD");
  });
});

describe("여행자들은 이렇게 말해요", () => {
  it("영어는 7일 모두 있고, 짧게(한 줄 300자 안), 출처·확인일이 있다. 한국어는 아직 없다", async () => {
    const { VOICES } = await import("../src/data/voices");
    const en = VOICES.en!;
    for (let d = 1; d <= 7; d++) expect(en.days[d]?.length).toBeGreaterThan(0);
    for (const line of [...Object.values(en.days).flat(), ...en.general]) expect(line.length).toBeLessThan(300);
    expect(en.source).toMatch(/Reddit/);
    expect(en.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(VOICES.ko).toBeUndefined();
  });
});

describe("촬영지 설명 (공식 출처만)", () => {
  it("screen 이 있는 장소는 공식 https 출처·확인일·3개 언어 글이 있다", async () => {
    const { SPOTS } = await import("../src/data/spots");
    const withScreen = Object.values(SPOTS).filter(s => s.screen);
    expect(withScreen.length).toBeGreaterThan(0);
    for (const s of withScreen) {
      expect(s.screen!.src).toMatch(/^https:\/\/www\.netflix\.com\//);
      expect(s.screen!.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.screen!.text.ko && s.screen!.text.en).toBeTruthy();
    }
  });
});

import { NOW_EVENTS, nowEvent } from "../src/data/home";
describe("첫 화면 「지금 알아 둘 일」", () => {
  it("서울 날짜에 맞춰 바뀌고, 다 지나면 사라진다", () => {
    expect(nowEvent(new Date("2026-12-31T23:59:00+09:00"))?.icon).toBe("🔔");
    expect(nowEvent(new Date("2027-01-01T01:00:00+09:00"))?.href).toBe("korea-grand-sale-2027/");
    expect(nowEvent(new Date("2027-01-26T01:00:00+09:00"))?.icon).toBe("🧧");
    expect(nowEvent(new Date("2027-02-10T00:00:00+09:00"))).toBeNull();
    for (const e of NOW_EVENTS) for (const l of ["en", "ko", "ja", "zh", "tw"]) expect(e.text[l]).toBeTruthy();
  });
});

describe("선 아이콘 (12-30)", () => {
  it("모든 아이콘이 같은 틀로 그려진다", async () => {
    const { ICON_NAMES, iconSvg } = await import("../src/icons");
    for (const n of ICON_NAMES) { expect(iconSvg(n)).toMatch(/^<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"/); expect(iconSvg(n)).toMatch(/<(path|rect|circle) /); }
  });
});
