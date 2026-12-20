// 「이 코스는 여기서 자세요」: 코스가 명동 숙소 기준이라 명동역 근처 3곳을 딱 정해 준다 (값 · 추천 · 큰맘).
// 출처: 여러 여행 안내(크리에이트립·서울관광·아고다 지역 목록 등)에서 첫 방문자에게 반복해서 추천된 곳. 확인 2026-12-20.
// 가격은 계절마다 크게 달라서 「대략」만. 예약 버튼은 숙소 제휴(HOTEL.aid)가 켜지면 제휴 링크, 아니면 그냥 검색.
import { HOTEL, hotelHref } from "./affiliates";
import type { Tx } from "./course";

export type Stay = { id: string; tier: Tx; name: string; why: Tx; price: Tx };

export const STAY_AREA: Tx = { ko: "명동", en: "Myeongdong" };
export const STAY_CHECKED = "2026-12-20";

export const STAYS: Stay[] = [
  { id: "l7", tier: { ko: "추천", en: "Our pick" }, name: "L7 Myeongdong by LOTTE",
    why: { ko: "명동역 바로 앞. 처음 오는 사람에게 가장 무난하고 깔끔해요.", en: "Right by Myeongdong Station. Clean, modern, the safest first-trip choice." },
    price: { ko: "1박 대략 ₩180,000~300,000", en: "About ₩180,000–300,000 a night" } },
  { id: "skypark", tier: { ko: "알뜰", en: "Value" }, name: "Skypark Central Myeongdong",
    why: { ko: "값은 낮추고 위치는 그대로. 방은 작지만 잠자기엔 충분해요.", en: "Same location, lower price. Small rooms, fine for sleeping." },
    price: { ko: "1박 대략 ₩130,000~200,000", en: "About ₩130,000–200,000 a night" } },
  { id: "lotte", tier: { ko: "큰맘", en: "Splurge" }, name: "Lotte Hotel Seoul",
    why: { ko: "을지로입구역과 백화점이 바로 붙어 있어요. 한 번쯤 제대로 쉬고 싶다면.", en: "Connected to Euljiro 1-ga Station and a department store. For a proper treat." },
    price: { ko: "1박 대략 ₩300,000 이상", en: "From about ₩300,000 a night" } }
];

/** 예약 버튼 주소: 제휴가 켜지면 제휴(CJ→아고다), 아니면 아고다 일반 검색 */
export function stayHref(s: Stay, lang: "ko" | "en" | "ja" | "zh" | "tw"): { href: string; sponsored: boolean } {
  const aff = hotelHref(s.name, lang);
  if (aff) return { href: aff, sponsored: true };
  const q = new URLSearchParams({ textToSearch: s.name, locale: lang === "ko" ? "ko-kr" : lang === "ja" ? "ja-jp" : lang === "zh" ? "zh-cn" : lang === "tw" ? "zh-tw" : "en-us" });
  return { href: `https://www.agoda.com/search?${q}`, sponsored: false };
}
export const STAY_PARTNER = HOTEL.partner;
