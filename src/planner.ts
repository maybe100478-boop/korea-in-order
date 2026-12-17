// 내 동선 짜기 (R3 → R4): 규칙으로 7일 코스를 다시 깐다 (기획서 §6-2). 실시간 경로 계산은 2차.
//   첫날 = 도착(공항 → 내 숙소), 마지막 날 = 출국, 가운데 = 관심사에 맞는 날을 골라 원래 순서대로.
//   2일차(경복궁)가 화요일에 걸리면 덕수궁으로 바꾼다 (R1). 머무는 날이 짧으면 근교(수원)는 뺀다 (R8).
import { DAY2_SWAP, DAYS, type Day } from "./data/course";

export const TAGS = ["food", "palace", "market", "kpop", "shopping", "night", "cafe", "nature", "photo"] as const;
export type Tag = (typeof TAGS)[number];
export type Walk = "less" | "normal" | "more";
export const MAX_TAGS = 3;
/** 너무 긴 일정은 자르지 않고 받되, 화면은 이만큼까지 */
export const MAX_DAYS = 14;

/** 관심사마다 어울리는 날 (7일 코스의 날 번호) */
const TAG_DAYS: Record<Tag, number[]> = {
  food: [2, 4, 3, 6],
  palace: [2, 5],
  market: [6, 2],
  kpop: [4],
  shopping: [6, 3],
  night: [4, 6, 5],
  cafe: [3, 4],
  nature: [3, 4],
  photo: [2, 5, 3]
};
/** 가운데 날 후보 (아무 관심사도 없을 때의 순서) */
const POOL = [2, 3, 4, 6, 5];

export type PlanInput = { land: string; out: string; area: string; tags: Tag[]; walk: Walk; picks?: number[] };
export type PlanDay = { n: number; date: string; dow: number; kind: "arrive" | "main" | "free" | "leave"; day: Day; swapped: boolean; dayId: number };
export type Plan = { total: number; days: PlanDay[]; middle: number[] };

/** 쉬는 날 (가운데 날이 다섯 날보다 많을 때) */
export const FREE_DAY: Day = {
  id: 0,
  title: { ko: "자유일", en: "Free day" },
  tagline: { ko: "쉬거나, 마음에 든 곳을 한 번 더.", en: "Rest, or go back to the place you liked." },
  stops: 0, walk: 0, blocks: [],
  next: { ko: "내일 일정은 아래에 있습니다.", en: "Tomorrow is below." },
  cost: { ko: "그날 쓰는 만큼.", en: "Whatever you spend." },
  tips: { ko: [], en: [] }
};

const parseDate = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCMonth() === +m[2] - 1 ? t : null;
};
const DAY_MS = 86400000;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** 서울에서 지내는 날 수 (도착일·출국일 포함). 날짜가 틀리면 0 */
export function stayDays(land: string, out: string): number {
  const a = parseDate(land), b = parseDate(out);
  if (a === null || b === null || b <= a) return 0;
  return Math.round((b - a) / DAY_MS) + 1;
}

/** 가운데 날 고르기: 관심사 점수 → 걷기 싫으면 많이 걷는 날은 뒤로 → 짧으면 근교 빼기 → 원래 순서대로 */
export function chooseMiddle(count: number, tags: Tag[], walk: Walk): number[] {
  if (count <= 0) return [];
  const score = (id: number) => {
    let s = 0;
    for (const tg of tags) { const i = TAG_DAYS[tg].indexOf(id); if (i >= 0) s += 10 - i; }
    if (walk === "less" && DAYS[id - 1].walk >= 40) s -= 3;
    return s - POOL.indexOf(id) * 0.1; // 점수가 같으면 기본 순서
  };
  let pool = [...POOL];
  if (count < 3) pool = pool.filter(id => id !== 5); // 짧은 일정에 근교는 무리
  const picked = pool.sort((a, b) => score(b) - score(a)).slice(0, count);
  return picked.sort((a, b) => a - b);
}

/** 바꿔 넣을 수 있는 날 (지금 안 쓰는 날) */
export const swapOptions = (middle: number[]) => POOL.filter(id => !middle.includes(id)).sort((a, b) => a - b);

/** 그날 하나를 안 쓰는 다른 날로 (차례대로 돌아간다) */
export function swapDay(middle: number[], index: number): number[] {
  const opts = swapOptions(middle);
  if (!opts.length || index < 0 || index >= middle.length) return middle;
  const cur = middle[index];
  const next = opts.find(id => id > cur) ?? opts[0];
  const out = [...middle];
  out[index] = next;
  return out;
}

export function buildPlan(inp: PlanInput): Plan | null {
  const total = Math.min(stayDays(inp.land, inp.out), MAX_DAYS);
  if (total < 2) return null;
  const start = parseDate(inp.land)!;
  const count = total - 2;
  const real = Math.min(count, POOL.length);
  const valid = inp.picks && inp.picks.length === real && inp.picks.every(id => POOL.includes(id)) && new Set(inp.picks).size === real;
  const middle = valid ? inp.picks! : chooseMiddle(real, inp.tags, inp.walk);
  const days: PlanDay[] = [];
  for (let i = 0; i < total; i++) {
    const t = start + i * DAY_MS;
    const dow = new Date(t).getUTCDay();
    const base = { n: i + 1, date: iso(t), dow };
    if (i === 0) days.push({ ...base, kind: "arrive", day: DAYS[0], swapped: false, dayId: 1 });
    else if (i === total - 1) days.push({ ...base, kind: "leave", day: DAYS[6], swapped: false, dayId: 7 });
    else if (i - 1 < middle.length) {
      const id = middle[i - 1];
      // R1: 경복궁 날이 화요일이면 덕수궁으로
      const swapped = id === 2 && dow === 2;
      days.push({ ...base, kind: "main", day: swapped ? DAY2_SWAP : DAYS[id - 1], swapped, dayId: id });
    } else days.push({ ...base, kind: "free", day: FREE_DAY, swapped: false, dayId: 0 });
  }
  return { total, days, middle };
}

/* ---------- 주소로 주고받기 (공유 링크) ---------- */

export function toQuery(inp: PlanInput): string {
  const q = new URLSearchParams({ in: inp.land, out: inp.out, area: inp.area, tags: inp.tags.join(","), walk: inp.walk });
  if (inp.picks?.length) q.set("d", inp.picks.join(","));
  return q.toString();
}

export function fromQuery(query: string): PlanInput | null {
  const q = new URLSearchParams(query);
  const land = q.get("in") ?? "", out = q.get("out") ?? "", area = q.get("area") ?? "";
  if (!land || !out || !area) return null;
  const tags = (q.get("tags") ?? "").split(",").filter((x): x is Tag => (TAGS as readonly string[]).includes(x)).slice(0, MAX_TAGS);
  const w = q.get("walk");
  const walk: Walk = w === "less" || w === "more" ? w : "normal";
  const picks = (q.get("d") ?? "").split(",").map(Number).filter(n => Number.isInteger(n) && n > 0);
  return { land, out, area, tags, walk, picks: picks.length ? picks : undefined };
}
