// 화면 문구. 키 이름은 기획 문구표(4개언어-문구)와 1:1. 1차는 영어만 채운다.
export type Lang = "en" | "es" | "zh" | "ja";

/** 언어 버튼 순서는 EN · ES · ZH · JA. enabled 가 false 면 첫 화면에서 숨긴다 */
export const LANGS: { id: Lang; label: string; code: string; enabled: boolean }[] = [
  { id: "en", label: "English", code: "EN", enabled: true },
  { id: "es", label: "Español", code: "ES", enabled: false },
  { id: "zh", label: "中文", code: "ZH", enabled: false },
  { id: "ja", label: "日本語", code: "JA", enabled: false }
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

  "s3.title": "How long are you staying?",
  "s3.body": "Pick one. You can switch later.",
  "soon.title": "Coming next",
  "soon.body": "This page is being written. The plan is ready — the words come next.",
  "s7.title": "First steps",
  "s7.privacy": "Everything you enter stays on this phone.",
  "s7.forget": "Forget me on this device",
  "s7.forgotten": "Done. This phone no longer remembers you."
};

export type Key = keyof typeof en;
const TABLE: Record<Lang, Partial<Record<Key, string>>> = { en, es: {}, zh: {}, ja: {} };

/** 문구 꺼내기. 그 언어에 없으면 영어 */
export const t = (lang: Lang, key: Key) => TABLE[lang][key] ?? en[key];
export const codeOf = (lang: Lang) => LANGS.find(l => l.id === lang)!.code;
