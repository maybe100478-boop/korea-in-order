import { describe, expect, it } from "vitest";
import { enabledLangs, LANGS, t } from "../src/i18n";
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
    expect(parse("#/en/first/9")).toEqual({ screen: "length", lang: "en" });
    expect(parse("#/en/airport").screen).toBe("airport");
    expect(parse("#/xx/route").screen).toBe("intro"); // 모르는 언어
    for (const h of ["#/en", "#/en/first", "#/en/first/5", "#/en/route", "#/en/start"]) expect(toHash(parse(h))).toBe(h);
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
  it("버튼 순서는 EN·ES·ZH·JA, 1차는 영어만 켠다", () => {
    expect(LANGS.map(l => l.code)).toEqual(["EN", "ES", "ZH", "JA"]);
    expect(enabledLangs().map(l => l.id)).toEqual(["en"]);
  });
  it("없는 언어 문구는 영어로", () => {
    expect(t("ja", "brand.name")).toBe("KOREA IN ORDER");
  });
});
