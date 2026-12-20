// 여행 날짜로 「지금 어디쯤인가」를 계산한다 (화면 없는 순수 함수 — 테스트하기 쉽게).
// 첫 방문자가 여행 중에 매일 여는 앱이 되도록: 출발 전엔 D-몇, 여행 중엔 「오늘 n일차」.
export type TripDate = { land: string; days: number };
export type TripStatus = { phase: "before"; daysLeft: number } | { phase: "during"; day: number } | { phase: "after" };

const dayNum = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
export const isIsoDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(dayNum(s));

export function tripStatus(trip: TripDate | null, today: string): TripStatus | null {
  if (!trip || !isIsoDate(trip.land) || !isIsoDate(today)) return null;
  const diff = dayNum(today) - dayNum(trip.land);
  if (diff < 0) return { phase: "before", daysLeft: -diff };
  if (diff < trip.days) return { phase: "during", day: diff + 1 };
  return { phase: "after" };
}

/** 도착일의 요일 (0=일 … 6=토) */
export const dowOfDate = (iso: string) => new Date(dayNum(iso) * 86400000).getUTCDay();
