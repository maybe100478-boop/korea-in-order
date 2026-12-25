// 제휴(어필리에이트) 링크: 여행자가 어차피 사는 것(eSIM·공항철도 표·교통카드·투어)을 미리 사게 돕고, 사면 수수료를 받는다.
// url 이 비어 있으면 그 카드는 화면에 안 나온다 → 제휴 가입 후 받은 링크만 여기에 붙여 넣으면 된다.
// 링크는 공개 정보라 저장소에 있어도 된다 (비밀번호·키 아님). 가격·내용은 제휴사 페이지 기준, 우리 사이트에는 「약」 정도만.

export type Offer = {
  id: string;
  partner: string; // 버튼에 보이는 제휴사 이름
  url: { ko: string; en: string }; // 언어별 링크 (같아도 됨)
  title: { ko: string; en: string };
  note: { ko: string; en: string };
};

// 클룩 제휴 가입 12-25 (aid=150212). 지금은 검색 결과로 연결 — 좋은 상품이 정해지면 상품 주소 + ?aid=150212 로 바꿔도 됨
export const OFFERS: Record<string, Offer> = {
  esim: {
    id: "esim", partner: "Klook",
    url: { ko: "https://www.klook.com/ko/activity/109354-south-korea-esim/?aid=150212", en: "https://www.klook.com/en-US/activity/109354-south-korea-esim/?aid=150212" },
    title: { ko: "한국 eSIM (데이터)", en: "Korea eSIM (data)" },
    note: { ko: "출발 전에 사 두면 공항에서 줄 안 서고 내리자마자 인터넷.", en: "Buy before you fly: online the moment you land, no SIM queue." }
  },
  arex: {
    id: "arex", partner: "Klook",
    url: { ko: "https://www.klook.com/ko/activity/1163-airport-to-seoul-city-center-arex-train-incheon/?aid=150212", en: "https://www.klook.com/en-US/activity/1163-airport-to-seoul-city-center-arex-train-incheon/?aid=150212" },
    title: { ko: "공항철도 직통열차 표", en: "AREX Express train ticket" },
    note: { ko: "미리 사면 보통 현장보다 조금 쌉니다. 휴대폰 QR로 바로 탑승.", en: "Usually a little cheaper than at the counter. Board with the QR on your phone." }
  },
  card: {
    id: "card", partner: "Klook",
    url: { ko: "https://www.klook.com/ko/search/result/?query=korea%20transportation%20card&aid=150212", en: "https://www.klook.com/en-US/search/result/?query=korea%20transportation%20card&aid=150212" },
    title: { ko: "교통카드 · 충전식 여행카드", en: "Transit card / prepaid travel card" },
    note: { ko: "공항에서 받아 지하철·버스·편의점에 바로.", en: "Pick it up at the airport, use it on subway, bus and stores." }
  },
  hanbok: {
    id: "hanbok", partner: "Klook",
    // 12-25: 경복궁 근처 「Dorothy Hanbok」(클룩 4.8/5, 20K+ 예약) 상품 페이지로 — 검색 결과보다 바로 예약
    url: { ko: "https://www.klook.com/ko/activity/20866-hanbok-rental-chagdeok-palace-dorothy-seoul/?aid=150212", en: "https://www.klook.com/en-US/activity/20866-hanbok-rental-chagdeok-palace-dorothy-seoul/?aid=150212" },
    title: { ko: "경복궁 앞 한복 대여", en: "Hanbok rental by Gyeongbokgung" },
    note: { ko: "한복을 입으면 궁궐 입장이 무료. 오전에 빌려 궁궐부터.", en: "Wear hanbok and palace entry is free. Rent in the morning, palace first." }
  },
  cruise: {
    id: "cruise", partner: "Klook",
    url: { ko: "https://www.klook.com/ko/search/result/?query=han%20river%20cruise&aid=150212", en: "https://www.klook.com/en-US/search/result/?query=han%20river%20cruise&aid=150212" },
    title: { ko: "한강 유람선 (저녁)", en: "Han River evening cruise" },
    note: { ko: "강 위에서 보는 서울의 밤. 6일차 강가 저녁과 잘 맞아요.", en: "Seoul at night from the water. Pairs with Day 6 by the river." }
  },
  tour: {
    id: "tour", partner: "Klook",
    url: { ko: "https://www.klook.com/ko/activity/10575-dmz-third-tunnel-tour-seoul/?aid=150212", en: "https://www.klook.com/en-US/activity/10575-dmz-third-tunnel-tour-seoul/?aid=150212" },
    title: { ko: "인기 투어 (DMZ · 궁궐 한복)", en: "Popular tours (DMZ · palace hanbok)" },
    note: { ko: "주말·성수기에는 일찍 마감됩니다.", en: "Weekends and peak season sell out early." }
  }
};

/** 지금 보여 줄 수 있는(링크가 있는) 제휴만 */
export const offer = (id: string, lang: "ko" | "en"): (Offer & { href: string }) | null => {
  const o = OFFERS[id];
  const href = o && (lang === "ko" ? o.url.ko || o.url.en : o.url.en || o.url.ko);
  return o && href ? { ...o, href } : null;
};

/**
 * 숙소 제휴 (지역별). 고른 숙소 지역 이름으로 아고다 검색을 열어 준다.
 * 아고다 제휴는 CJ(Commission Junction) 를 거친다. pid = CJ 에 등록한 사이트 번호(Korea in Order, 2026-12-20 등록),
 * aid = 아고다 승인 뒤 CJ 「Links」에서 받는 광고 번호. aid 가 비어 있으면 버튼이 안 보인다.
 * 수익: 숙소는 여행 지출 중 가장 커서 수수료 금액도 가장 크다 (완료된 예약의 약 5%).
 */
export const HOTEL = { partner: "Agoda", pid: "101964761", aid: "" };
export const hotelHref = (areaEn: string, lang: "ko" | "en" | "ja" | "zh" | "tw"): string => {
  if (!HOTEL.pid || !HOTEL.aid) return "";
  const q = new URLSearchParams({ textToSearch: `${areaEn.split("/")[0].trim()}, Seoul`, locale: lang === "ko" ? "ko-kr" : lang === "ja" ? "ja-jp" : lang === "zh" ? "zh-cn" : lang === "tw" ? "zh-tw" : "en-us" });
  const dest = `https://www.agoda.com/search?${q}`;
  return `https://www.anrdoezrs.net/click-${HOTEL.pid}-${HOTEL.aid}?url=${encodeURIComponent(dest)}`;
};
