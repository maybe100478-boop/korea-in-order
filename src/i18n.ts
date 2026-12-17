// 화면 문구. 키 이름은 기획 문구표(4개언어-문구 · 나머지화면)와 1:1.
// 영어 = 화면용 기본, 한국어 = 검수용 원문(사이트 주인이 읽고 확인). 나머지 3개 언어는 나중에.
export type Lang = "en" | "ko" | "es" | "zh" | "ja";

/** 첫 화면 버튼 순서. enabled 가 false 면 숨긴다. 한국어는 검수용 — 숨기려면 enabled 만 false 로 */
export const LANGS: { id: Lang; label: string; code: string; enabled: boolean }[] = [
  { id: "en", label: "English", code: "EN", enabled: true },
  { id: "es", label: "Español", code: "ES", enabled: false },
  { id: "zh", label: "中文", code: "ZH", enabled: false },
  { id: "ja", label: "日本語", code: "JA", enabled: false },
  { id: "ko", label: "한국어", code: "KO", enabled: true }
];

export const isLang = (v: unknown): v is Lang => LANGS.some(l => l.id === v);
export const enabledLangs = () => LANGS.filter(l => l.enabled);

/** 첫 화면 사진 (계절·행사 때 이 한 줄만 바꾼다) */
export const INTRO_IMAGE = {
  src: "img/s1-gwanghwamun-night.webp",
  credit: "Photo: Seoul Tourism Organization / Seoul Tourism Archive (KOGL Type 1)",
  license: "KOGL-1"
};

/** 요금·시각을 확인한 날 */
export const FARES_CHECKED = "2026-12-17";

const en = {
  "brand.name": "KOREA IN ORDER",
  "brand.tagline": "Land. Follow. Leave.",
  "s1.subcopy": "From landing to takeoff, step by step.",
  "s1.lang_prompt": "Choose your language",
  "s1.fares_note": `Fares checked ${FARES_CHECKED}`,

  "s2.pill": "either way · one tap",
  "s2.first.title": "First time in Korea?",
  "s2.first.body": "Pick a plan. We'll walk you through it.",
  "s2.first.plans": "3 · 5 · 7-day plans",
  "s2.first.day3": "3 days",
  "s2.first.day5": "5 days",
  "s2.first.day7": "7 days",
  "s2.first.airport": "Airport → your hotel",
  "s2.first.steps_short": "First steps",
  "s2.first.steps_full": "money, card, help",
  "s2.return.title": "Been here before?",
  "s2.return.body": "Plot your own line.",
  "s2.return.cta": "Build my route",
  "s2.return.saved": "My saved trips",
  "s2.return.deeper_short": "Go deeper",
  "s2.return.deeper_full": "soju, markets, day trips",
  "s2.welcome_back": "Welcome back.",
  "s2.continue_trip": "Continue your trip",

  "tab.first": "First visit",
  "tab.return": "Been here",
  "tab.home_a11y": "Back to both",
  "tab.lang_a11y": "Change language",
  "toast.to_return": "Switched to Been here — tap ⌂ for both.",
  "toast.to_first": "Switched to First visit — tap ⌂ for both.",

  "ui.back": "Back",
  "ui.next": "Next",
  "ui.more": "More",
  "ui.less": "Less",
  "ui.start_from_hotel": "Start from my hotel",
  "ui.save_route": "Save this route",
  "ui.saved": "Saved on this phone.",

  "s3.title": "How long in Korea?",
  "s3.body": "Pick a length. We built the days.",
  "s3.day3_note": "A long weekend",
  "s3.day5_note": "Five days, no rush",
  "s3.day7_note": "The whole week",
  "s3.hint": "You can stretch or cut it later.",

  "s4.title": "Seoul in {n} Days",
  "s4.assumes_title": "What this route assumes",
  "s4.assumes_1": "A Myeongdong hotel, afternoon arrival.",
  "s4.assumes_2": "Four moves a day, forty minutes walking.",
  "s4.arrival": "Which day do you land?",
  "s4.arrival_skip": "Not sure",
  "s4.rule_mon": "Landing on Monday? Day 2 becomes Deoksugung.",
  "s4.rule_on": "You land on Monday, so Day 2 is now Deoksugung.",
  "s4.tap_hint": "Tap a day to open it.",
  "s4.day": "Day {n}",
  "s4.day_meta": "{stops} stops · {walk} min walking",
  "s4.swapped": "Swapped: palace closed today",

  "s5.meta": "Day {n} of {total}",
  "s5.next": "Next",
  "s5.caution": "Careful",
  "s5.rain": "If it rains: {alt}.",
  "s5.cost": "Cost",
  "s5.tips": "Good to know",
  "s5.depart_title": "Find your flight time",
  "s5.depart_flight": "Flight",
  "s5.depart_train": "Express",
  "s5.depart_leave": "Leave hotel",
  "s5.depart_taxi": "Taxi",
  "s5.prev_day": "← Day {n}",
  "s5.next_day": "Day {n} →",
  "s5.all_days": "All days",

  "soon.title": "Coming next",
  "soon.body": "This page is being written. The plan is ready — the words come next.",
  "s7.title": "First steps",
  "s7.privacy": "Everything you enter stays on this phone.",
  "s7.forget": "Forget me on this device",
  "s7.forgotten": "Done. This phone no longer remembers you.",

  "page.route": "Build my route",
  "page.saved": "My saved trips",
  "page.deeper": "Go deeper",
  "page.airport": "Airport → your hotel",
  "page.start": "First steps",
  "page.course": "{n}-day plan",
  "saved.none": "Nothing saved yet. Open a plan and tap \"Save this route\".",
  "saved.item": "{n}-day plan · saved {date}",

  "dow": "Sun,Mon,Tue,Wed,Thu,Fri,Sat"
};

export type Key = keyof typeof en;

const ko: Record<Key, string> = {
  "brand.name": "KOREA IN ORDER",
  "brand.tagline": "Land. Follow. Leave.",
  "s1.subcopy": "도착부터 출발까지, 순서대로 따라 하는 서울 여행.",
  "s1.lang_prompt": "언어를 고르세요",
  "s1.fares_note": `요금 확인일 ${FARES_CHECKED}`,

  "s2.pill": "어느 쪽이든 · 한 번의 탭",
  "s2.first.title": "한국이 처음인가요?",
  "s2.first.body": "일정을 고르세요. 순서대로 안내합니다.",
  "s2.first.plans": "3 · 5 · 7일 추천 코스",
  "s2.first.day3": "3일",
  "s2.first.day5": "5일",
  "s2.first.day7": "7일",
  "s2.first.airport": "공항 → 내 숙소",
  "s2.first.steps_short": "첫걸음",
  "s2.first.steps_full": "결제·교통카드·도움",
  "s2.return.title": "와 본 적 있나요?",
  "s2.return.body": "내 동선을 직접 그려 보세요.",
  "s2.return.cta": "내 동선 짜기",
  "s2.return.saved": "저장한 일정",
  "s2.return.deeper_short": "더 깊이",
  "s2.return.deeper_full": "소주·시장·근교",
  "s2.welcome_back": "다시 오셨네요.",
  "s2.continue_trip": "여행 이어 가기",

  "tab.first": "첫 방문",
  "tab.return": "재방문",
  "tab.home_a11y": "양쪽 다 보기",
  "tab.lang_a11y": "언어 바꾸기",
  "toast.to_return": "재방문 쪽으로 왔어요 — ⌂ 를 누르면 양쪽이 다 보여요.",
  "toast.to_first": "첫 방문 쪽으로 왔어요 — ⌂ 를 누르면 양쪽이 다 보여요.",

  "ui.back": "뒤로",
  "ui.next": "다음",
  "ui.more": "더 보기",
  "ui.less": "접기",
  "ui.start_from_hotel": "내 숙소에서 시작",
  "ui.save_route": "이 코스 저장",
  "ui.saved": "이 폰에 저장했어요.",

  "s3.title": "얼마나 머무나요?",
  "s3.body": "기간을 고르세요. 날짜는 짜 뒀습니다.",
  "s3.day3_note": "긴 주말",
  "s3.day5_note": "닷새, 서두르지 않고",
  "s3.day7_note": "꽉 찬 일주일",
  "s3.hint": "나중에 늘리거나 줄일 수 있어요.",

  "s4.title": "서울 {n}일",
  "s4.assumes_title": "이 코스의 전제",
  "s4.assumes_1": "명동 숙소, 오후 도착.",
  "s4.assumes_2": "하루 이동 4회, 도보 40분.",
  "s4.arrival": "무슨 요일에 도착하나요?",
  "s4.arrival_skip": "모름",
  "s4.rule_mon": "월요일 도착이면 2일차는 덕수궁으로 바뀝니다.",
  "s4.rule_on": "월요일 도착이라 2일차를 덕수궁으로 바꿨어요.",
  "s4.tap_hint": "날짜를 눌러 펼치세요.",
  "s4.day": "{n}일차",
  "s4.day_meta": "{stops}곳 · 도보 {walk}분",
  "s4.swapped": "변경: 오늘 궁궐 휴무",

  "s5.meta": "{total}일 중 {n}일차",
  "s5.next": "다음",
  "s5.caution": "주의",
  "s5.rain": "비 오면: {alt}.",
  "s5.cost": "비용",
  "s5.tips": "알아 두면 좋은 것",
  "s5.depart_title": "비행기 시간으로 찾기",
  "s5.depart_flight": "비행기",
  "s5.depart_train": "직통열차",
  "s5.depart_leave": "숙소 출발",
  "s5.depart_taxi": "택시",
  "s5.prev_day": "← {n}일차",
  "s5.next_day": "{n}일차 →",
  "s5.all_days": "전체 일정",

  "soon.title": "준비 중",
  "soon.body": "이 화면은 쓰는 중이에요. 기획은 끝났고, 글이 다음이에요.",
  "s7.title": "첫걸음",
  "s7.privacy": "입력한 내용은 모두 이 폰에만 남아요.",
  "s7.forget": "이 기기에서 내 기록 지우기",
  "s7.forgotten": "지웠어요. 이 폰은 이제 기억하지 않아요.",

  "page.route": "내 동선 짜기",
  "page.saved": "저장한 일정",
  "page.deeper": "더 깊이",
  "page.airport": "공항 → 내 숙소",
  "page.start": "첫걸음",
  "page.course": "{n}일 코스",
  "saved.none": "아직 저장한 일정이 없어요. 코스를 열고 「이 코스 저장」을 누르세요.",
  "saved.item": "{n}일 코스 · {date} 저장",

  "dow": "일,월,화,수,목,금,토"
};

const TABLE: Record<Lang, Partial<Record<Key, string>>> = { en, ko, es: {}, zh: {}, ja: {} };

/** 문구 꺼내기. 그 언어에 없으면 영어. vars 로 {n} 같은 자리를 채운다 */
export function t(lang: Lang, key: Key, vars?: Record<string, string | number>) {
  const s = TABLE[lang][key] ?? en[key];
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? "")) : s;
}
export const codeOf = (lang: Lang) => LANGS.find(l => l.id === lang)!.code;
export const dowNames = (lang: Lang) => t(lang, "dow").split(",");

/** 코스 데이터의 {ko, en} 고르기 (그 밖의 언어는 영어) */
export const pick = (lang: Lang, tx: { ko: string; en: string }) => (lang === "ko" ? tx.ko : tx.en);
