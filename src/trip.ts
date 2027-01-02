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

/** 01-02 매일 개선 (참고: Booking.com 의 「날짜 먼저 넣으면 그 날짜에 맞춘 정보」 — 구조만):
 * 도착일을 넣으면 여행 날짜에 걸리는 일만 골라 보여 준다. 우리 안내에서 공식 확인한 것만 넣는다.
 * from·to = 서울 날짜(둘 다 포함). 세일 시작일은 여행자에게 상관없어서 오늘 기준 1/1 로 둔다. */
export type TripNotice = { id: string; from: string; to: string; href?: string; icon: string; text: Record<"en" | "ko" | "ja" | "zh" | "tw", string> };
export const TRIP_NOTICES: TripNotice[] = [
  { id: "seollal", from: "2027-02-06", to: "2027-02-09", href: "lunar-new-year-seoul-2027/", icon: "🧧", text: {
    en: "Feb 6–9: Lunar New Year holiday. Some small shops and restaurants close",
    ko: "2/6~9 설 연휴: 작은 가게·식당은 쉬는 곳이 있어요",
    ja: "2/6〜9 旧正月の連休：休む小さな店や食堂があります",
    zh: "2/6–9 春节假期：一些小店和餐馆休息",
    tw: "2/6–9 春節假期：一些小店和餐館休息" } },
  { id: "grand-sale", from: "2027-01-01", to: "2027-02-13", href: "korea-grand-sale-2027/", icon: "🛍️", text: {
    en: "Until Feb 13: Korea Grand Sale, discounts for visitors",
    ko: "2/13까지 코리아그랜드세일: 외국인 할인",
    ja: "2/13まで コリアグランドセール：旅行者向け割引",
    zh: "2/13前 韩国购物季：外国游客优惠",
    tw: "2/13前 韓國購物季：外國遊客優惠" } },
  { id: "tower", from: "2027-01-01", to: "2027-03-31", icon: "🗼", text: {
    en: "Jan–Mar: YTN Seoul Tower observation deck closed for renovation. The Namsan trail and plaza cafés stay open",
    ko: "1~3월 YTN서울타워 전망대 공사로 휴장. 남산 산책길과 1~4층 카페는 그대로",
    ja: "1〜3月 YTNソウルタワー展望台は改装で休み。南山の散策路と広場のカフェは営業",
    zh: "1–3月 YTN首尔塔观景台装修关闭，南山步道和塔下咖啡馆照常",
    tw: "1–3月 YTN首爾塔觀景台整修關閉，南山步道和塔下咖啡館照常" } }
];

/** 여행 날짜(도착일 ~ 도착일+days-1)와 겹치는 안내만, 먼저 시작하는 순 */
export function noticesFor(trip: TripDate | null, list: TripNotice[] = TRIP_NOTICES): TripNotice[] {
  if (!trip || !isIsoDate(trip.land) || trip.days < 1) return [];
  const a = dayNum(trip.land), b = a + trip.days - 1;
  return list.filter(n => dayNum(n.from) <= b && dayNum(n.to) >= a).sort((x, y) => dayNum(x.from) - dayNum(y.from));
}
