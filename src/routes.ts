// 주소(# 뒤)와 화면. GitHub Pages 에서도 새로고침이 되도록 # 주소를 쓴다.
//   #/            S1 언어 선택
//   #/en          S2 분할 화면
//   #/en/first    S3 기간 고르기        (첫 방문 쪽)
//   #/en/first/7  S4 7일 코스           (첫 방문 쪽)
//   #/en/first/7/2  S5 7일 코스의 2일차  (첫 방문 쪽)
//   #/en/route    R3 내 동선 짜기       (재방문 쪽)
//   #/en/plan?in=…&out=…&area=…  R4 내 일정 (재방문 쪽, 공유 링크)
//   #/en/saved    저장한 일정           (재방문 쪽)
//   #/en/deeper   심화 코스             (재방문 쪽)
//   #/en/airport  S6 공항 → 숙소        (공용)
//   #/en/airport/hongdae  S6 홍대 카드  (공용)
//   #/en/start    S7 첫걸음             (공용)
//   #/en/cards    「Ask a local」 문장 카드 (현지인에게 보여 주기)
import { isLang, type Lang } from "./i18n";
import type { Side } from "./memory";

export type Screen = "intro" | "split" | "length" | "course" | "day" | "route" | "plan" | "saved" | "deeper" | "airport" | "start" | "cards" | "ask" | "book";

export type Route = { screen: Screen; lang: Lang | null; days?: number; day?: number; area?: string; query?: string };

export function parse(hash: string): Route {
  const [path, query = ""] = hash.replace(/^#\/?/, "").split("?");
  const parts = path.split("/").filter(Boolean);
  const lang = parts[0];
  if (!isLang(lang)) return { screen: "intro", lang: null };
  const [, a, b, c] = parts;
  if (!a) return { screen: "split", lang };
  if (a === "first") {
    const d = Number(b);
    if (!Number.isInteger(d) || d < 1 || d > 14) return { screen: "length", lang };
    const n = Number(c);
    return Number.isInteger(n) && n >= 1 && n <= d ? { screen: "day", lang, days: d, day: n } : { screen: "course", lang, days: d };
  }
  if (a === "airport") return b ? { screen: "airport", lang, area: b } : { screen: "airport", lang };
  if (a === "plan") return { screen: "plan", lang, query };
  if (a === "route" || a === "saved" || a === "deeper" || a === "start" || a === "cards" || a === "ask" || a === "book") return { screen: a, lang };
  return { screen: "split", lang };
}

export function toHash(r: Route): string {
  if (r.screen === "intro" || !r.lang) return "#/";
  if (r.screen === "split") return `#/${r.lang}`;
  if (r.screen === "length") return `#/${r.lang}/first`;
  if (r.screen === "course") return `#/${r.lang}/first/${r.days ?? 7}`;
  if (r.screen === "airport" && r.area) return `#/${r.lang}/airport/${r.area}`;
  if (r.screen === "plan") return `#/${r.lang}/plan?${r.query ?? ""}`;
  if (r.screen === "day") return `#/${r.lang}/first/${r.days ?? 7}/${r.day ?? 1}`;
  return `#/${r.lang}/${r.screen}`;
}

/** 이 화면은 어느 쪽인가 (공용 화면·첫 화면·분할 화면은 null) */
export function sideOf(screen: Screen): Side | null {
  if (screen === "length" || screen === "course" || screen === "day") return "first";
  if (screen === "route" || screen === "plan" || screen === "saved" || screen === "deeper") return "return";
  return null;
}

/** 탭을 눌렀을 때 갈 곳: 그 쪽에서 마지막으로 보던 화면, 없으면 그 쪽 첫 화면 */
export function tabTarget(side: Side, lang: Lang, last: Partial<Record<Side, string>>): string {
  const saved = last[side];
  if (saved) {
    const r = parse(saved);
    if (r.lang && sideOf(r.screen) === side) return toHash({ ...r, lang });
  }
  return toHash({ screen: side === "first" ? "length" : "route", lang });
}
