// 화면 그리기. 화면은 # 주소 하나로 정해지고, 주소가 바뀔 때마다 다시 그린다.
import "./style.css";
import { DEPART_TABLE, ASK_URL } from "./data/facts";
import { PHRASES } from "./data/phrases";
import { ALT_DAYS, dayFor, MAX_TRIP, MIN_TRIP, planIds } from "./data/course";
import { VOICES } from "./data/voices";
import { AREAS, areaById, naverUrl } from "./data/areas";
import { codeOf, dowNames, enabledLangs, htmlLang, INTRO_IMAGE, pick, pickList, t, type Key, type Lang } from "./i18n";
import { hotelHref, HOTEL, offer } from "./data/affiliates";
import { creditOf, spotImg, spotsFor, type Spot } from "./data/spots";
import { STAY_AREA, STAY_CHECKED, STAY_PARTNER, STAYS, stayHref } from "./data/stay";
import { guidePre, HOME_CARDS, HOME_TEXT, L5of, nowEvent } from "./data/home";
import { browserStore, makeMemory, todayStr } from "./memory";
import { dowOfDate, noticesFor, tripStatus } from "./trip";
import { parse, sideOf, toHash, type Route } from "./routes";
import { iconSvg, type IconName } from "./icons";

const mem = makeMemory(browserStore());
const app = document.getElementById("app")!;

/* ---------- 작은 도구 ---------- */

type Child = Node | string | null | false | undefined;
function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  for (const c of kids) if (c) node.append(c);
  return node;
}
const link = (href: string, cls: string, ...kids: Child[]) => h("a", { href, class: cls }, ...kids);
const go = (hash: string) => { if (location.hash !== hash) location.hash = hash; else render(); };

function toast(text: string) {
  document.querySelectorAll(".toast").forEach(n => n.remove());
  const n = h("div", { class: "toast", role: "status" }, text);
  document.body.append(n);
  setTimeout(() => n.classList.add("out"), 1400);
  setTimeout(() => n.remove(), 1800);
}

/** 언어 고르기 (아래에서 올라오는 판) */
function langSheet(current: Lang) {
  const close = () => wrap.remove();
  const list = h("div", { class: "sheet-list" });
  for (const l of enabledLangs()) {
    const b = h("button", { type: "button", class: l.id === current ? "sheet-item on" : "sheet-item" }, l.label, h("small", {}, l.code));
    b.addEventListener("click", () => {
      mem.setLang(l.id);
      close();
      const r = parse(location.hash);
      go(toHash({ ...r, lang: l.id }));
    });
    list.append(b);
  }
  const wrap = h("div", { class: "sheet-wrap" }, h("div", { class: "sheet", role: "dialog", "aria-label": t(current, "tab.lang_a11y") }, list));
  wrap.addEventListener("click", e => { if (e.target === wrap) close(); });
  document.body.append(wrap);
}

function langChip(lang: Lang) {
  const b = h("button", { type: "button", class: "chip", "aria-label": t(lang, "tab.lang_a11y") }, `${codeOf(lang)} ▾`);
  b.addEventListener("click", () => langSheet(lang));
  return b;
}

const homeBtn = (_lang: Lang) => link("#/", "home brandlink", h("img", { class: "logo-mark", src: "logo-tri3.svg", alt: "", width: "32", height: "32" }), h("span", {}, "KOREA IN ORDER"));

/* ---------- S1 언어 고르기 ---------- */


// 처음 온 사람: 언어 버튼들. 다시 온 사람: 전에 고른 언어로 「○○로 시작하기」 큰 버튼 하나 + 아래 「다른 언어」.
// 저절로 넘어가지 않는다 — 버튼을 눌러야 다음 화면.
function intro(): HTMLElement {
  const langs = enabledLangs();
  const saved = mem.lang();
  const back = saved && langs.some(l => l.id === saved) ? saved : null;
  const choose = (id: Lang) => { mem.setLang(id); go(toHash({ screen: "split", lang: id })); };
  // 12-25 유진님 결정: 첫 화면 = 레딧 느낌 질문 피드. 언어는 위 줄에서 바꾸고, 「내 여행 짜기」로 앱에 들어간다
  return homeFeed(homeLang ?? back ?? "en", choose);
}

/* ---------- 첫 화면: 처음 가는 사람이 묻는 질문 (레딧 느낌, 유진님 12-25) ---------- */
let homeLang: Lang | null = null;
function homeFeed(L: Lang, choose: (id: Lang) => void): HTMLElement {
  const k = L5of(L), pre = guidePre(L);
  const tx = (o: Record<string, string>) => o[k] ?? o.en;
  const langBar = h("div", { class: "hf-langs" });
  for (const l of enabledLangs()) {
    const b = h("button", { type: "button", class: l.id === L ? "on" : "", "aria-label": l.label }, l.code);
    b.addEventListener("click", () => { homeLang = l.id; mem.setLang(l.id); render(); });
    langBar.append(b);
  }
  const plan = h("button", { type: "button", class: "hf-btn" }, tx(HOME_TEXT.plan) + " →");
  plan.addEventListener("click", () => choose(L));
  // 12-26 유진님: 레딧처럼 — 왼쪽 메뉴 · 가운데 글 목록(사진 포함) · 오른쪽 안내 칸. 사진은 위키미디어 자유 라이선스(spot-credits.json), 출처 표기
  const cards = HOME_CARDS.map(c => {
    const pid = HOME_PHOTO[c.id], cr = pid ? creditOf(pid) : null;
    return h("article", { class: "hf-post", id: "q-" + c.id },
      h("div", { class: "hf-meta" }, h("span", { class: `hf-flair f-${c.id}` }, tx(c.flair)), " · ", tx(c.meta)),
      h("h3", {}, tx(c.q)),
      pid ? h("figure", { class: "hf-media" }, h("img", { src: spotImg(pid), alt: tx(c.flair), loading: "lazy" }),
        cr ? h("figcaption", {}, h("a", { href: cr.page, target: "_blank", rel: "noopener" }, `Photo: ${(cr.artist || "Wikimedia Commons").split("\n")[0]} · ${cr.license}`)) : null) : null,
      h("p", {}, tx(c.a)),
      c.more ? h("details", {}, h("summary", {}, tx(HOME_TEXT.more)), h("ul", {}, ...c.more.map(m => h("li", {}, tx(m))))) : null,
      h("div", { class: "hf-bar" }, ...c.links.map(x => h("a", { href: x.href.startsWith("/") ? x.href + (k === "en" ? "" : "?l=" + k) : pre + x.href }, tx(x.label) + " →"))));
  });
  const nav = siteNav(L, "home");
  // 12-27 매일 개선 (참고: Klook·Airbnb 첫 화면의 가로 분류 줄): 폰에선 왼쪽 메뉴가 안 보이니 첫 화면 위에 손가락으로 넘기는 주제 줄
  const go = (id: string) => () => { document.getElementById("q-" + id)?.scrollIntoView({ behavior: "smooth", block: "start" }); countEvent("chip-" + id, "Home topic chip"); };
  const chip = (label: string, onClick: () => void) => { const b = h("button", { type: "button", class: "hf-chip" }, label); b.addEventListener("click", onClick); return b; };
  const chips = h("nav", { class: "hf-chips", "aria-label": tx(NAV_TXT.topics) },
    link(toHash({ screen: "course", lang: L, days: 7 }), "hf-chip on", ic("week"), tx(NAV_TXT.week)),
    ...HOME_CARDS.map(c => chip(tx(c.flair), go(c.id))),
    link(pre + "korea-tax-refund/", "hf-chip", ic("receipt"), tx(TAX_TXT)),
    link(`#/${L}/ask`, "hf-chip", ic("chat"), tx(HOME_TEXT.ask)));
  const topPlan = h("button", { type: "button", class: "hf-top-btn" }, tx(HOME_TEXT.plan));
  topPlan.addEventListener("click", () => choose(L));
  return h("main", { class: "hf", id: "top" },
    h("header", { class: "hf-top" }, h("a", { class: "hf-logo", href: "#/", "aria-label": "Home" }, h("img", { class: "logo-mark", src: "logo-tri3.svg", alt: "", width: "32", height: "32" }), t(L, "brand.name")), h("div", { class: "hf-top-r" }, langBar, topPlan)),
    h("div", { class: "hf-head" }, h("h1", {}, tx(HOME_TEXT.title)), h("p", {}, tx(HOME_TEXT.sub)), seoulNow(L)),
    chips,
    h("div", { class: "hf-main" },
      nav,
      siteSide(L, plan),
      h("div", { class: "hf-feed" }, cards[0], knowCard(L), ...cards.slice(1),
        h("section", { class: "hf-card", id: "about" }, h("div", { class: "hf-h" }, tx(HOME_TEXT.who)), h("p", {}, tx(HOME_TEXT.who1)), h("p", {}, tx(HOME_TEXT.who2)), h("p", {}, tx(HOME_TEXT.who3))),
        h("p", { class: "fine" }, ...([["guide/", "Guides"], ["ja/guide/", "日本語"], ["zh/guide/", "简体"], ["tw/guide/", "繁體"]] as const).flatMap(([href, label], i) => [i ? " · " : "", h("a", { href }, label)])),
        h("p", { class: "fine" }, t(L, "s1.fares_note")))));
}

/** 12-26 유진님: 「메인 화면 말고 다른 페이지에 가도 좌우 레이아웃이 따라왔으면」 — 왼쪽 메뉴·오른쪽 안내 칸을 모든 화면에서 같이 쓴다 (PC 1240px 이상에서만 보임) */
/** 12-29 매일 개선 (참고: Lonely Planet 나라 페이지의 「Things to know · Money · Get connected」 묶음 — 구조만): 흩어진 생활 안내를 첫 화면 한 칸에 타일로 */
/** 선 아이콘 하나 (icons.ts) */
function ic(n: IconName): HTMLElement { const e = h("span", { class: "ic-w", "aria-hidden": "true" }); e.innerHTML = iconSvg(n); return e; }
const KNOW_TXT = { en: "Things to know", ko: "알아 둘 것", ja: "知っておくこと", zh: "须知", tw: "須知" };
const KNOW: [string, IconName, Record<string, string>][] = [
  ["before-you-fly-korea/", "passport", { en: "Before you fly", ko: "출발 전 준비", ja: "出発前の準備", zh: "出发前准备", tw: "出發前準備" }],
  ["paying-in-korea/", "card", { en: "Paying", ko: "돈 내기", ja: "支払い", zh: "付钱", tw: "付錢" }],
  ["naver-map-without-korean-number/", "map", { en: "NAVER Map, booking", ko: "네이버 지도·예약", ja: "NAVERマップ・予約", zh: "NAVER地图·预订", tw: "NAVER地圖·預訂" }],
  ["ktx-from-seoul-busan-gyeongju/", "train", { en: "KTX to Busan", ko: "KTX로 지방 가기", ja: "KTXで地方へ", zh: "坐KTX去釜山", tw: "搭KTX去釜山" }],
  ["korean-menu-names/", "bowl", { en: "Reading a menu", ko: "메뉴판 읽기", ja: "メニューを読む", zh: "看懂菜单", tw: "看懂菜單" }],
  ["korean-restaurant-call-bell/", "bell", { en: "Calling the staff", ko: "직원 부르기", ja: "店員を呼ぶ", zh: "叫服务员", tw: "叫服務員" }],
  ["korea-tax-refund/", "receipt", { en: "Tax refund", ko: "세금 환급", ja: "免税", zh: "退税", tw: "退稅" }],
  ["first-time-korea-faq/", "help", { en: "First-timer FAQ", ko: "처음 질문 모음", ja: "初めての質問集", zh: "第一次常见问题", tw: "第一次常見問題" }]
];
function knowCard(L: Lang): HTMLElement {
  const k = L5of(L), pre = guidePre(L), tx = (o: Record<string, string>) => o[k] ?? o.en;
  return h("section", { class: "hf-card know", id: "know" }, h("div", { class: "hf-h" }, ic("bag"), tx(KNOW_TXT)),
    h("div", { class: "know-grid" }, ...KNOW.map(([href, icon, label]) => h("a", { class: "know-a", href: pre + href }, h("span", { class: "know-i" }, ic(icon)), h("span", {}, tx(label))))));
}
const TAX_TXT = { en: "Tax refund", ko: "세금 환급", ja: "免税", zh: "退税", tw: "退稅" };
/** 12-28 매일 개선 (참고: VisitSeoul 머리말의 현재 기온): 첫 화면에 「지금 서울 — 시각 · 기온」. 기온은 Open-Meteo(무료, CC BY 4.0) — 못 받으면 시각만 */
const NOW_TXT = { now: { en: "Seoul now", ko: "지금 서울", ja: "いまのソウル", zh: "首尔现在", tw: "首爾現在" }, cold: { en: "Cold — what to pack", ko: "추워요 — 옷 챙기기", ja: "寒いです — 持ち物", zh: "很冷 — 带什么", tw: "很冷 — 帶什麼" } };
function seoulNow(L: Lang): HTMLElement {
  const k = L5of(L), tx = (o: Record<string, string>) => o[k] ?? o.en;
  const time = h("b", {}, ""), temp = h("span", {}, ""), src = h("a", { class: "sn-src", href: "https://open-meteo.com/", target: "_blank", rel: "noopener", hidden: "" }, "Open-Meteo"), tip = h("a", { class: "sn-tip", href: guidePre(L) + "seoul-in-winter/", hidden: "" }, tx(NOW_TXT.cold) + " →");
  const tick = () => { time.textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit" }); };
  tick(); setInterval(tick, 30000);
  fetch("https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.978&current=temperature_2m&timezone=Asia%2FSeoul")
    .then(r => r.json()).then(j => { const c = Math.round(j?.current?.temperature_2m); if (Number.isFinite(c)) { temp.textContent = " · " + c + "°C"; src.removeAttribute("hidden"); if (c <= 5) tip.removeAttribute("hidden"); } }).catch(() => {});
  const ev = nowEvent(new Date());
  return h("div", { class: "seoul-now" }, h("p", {}, ic("clock"), tx(NOW_TXT.now) + " ", time, temp, " ", src, " ", tip),
    ev ? h("a", { class: "sn-ev", href: guidePre(L) + ev.href }, ev.icon + " " + tx(ev.text) + " →") : null);
}

function siteNav(L: Lang, active: string): HTMLElement {
  const k = L5of(L), pre = guidePre(L), tx = (o: Record<string, string>) => o[k] ?? o.en;
  const a = (id: string, href: string, ...kids: Child[]) => h("a", { class: id === active ? "hf-nav-a on" : "hf-nav-a", href }, ...kids);
  const topicHref = (href: string) => href.startsWith("/") ? href + (k === "en" ? "" : "?l=" + k) : pre + href;
  return h("nav", { class: "hf-nav", "aria-label": "Menu" },
    a("home", "#/", ic("home"), tx(NAV_TXT.home)),
    a("plan", toHash({ screen: "split", lang: L }), ic("plan"), tx(NAV_TXT.plan)),
    a("course", toHash({ screen: "course", lang: L, days: 7 }), ic("week"), tx(NAV_TXT.week)),
    a("airport", toHash({ screen: "airport", lang: L }), ic("plane"), tx(NAV_TXT.airport)),
    a("ask", `#/${L}/ask`, ic("chat"), tx(HOME_TEXT.ask)),
    a("book", `#/${L}/book`, ic("hand"), tx(BOOK_TXT.title)),
    h("div", { class: "hf-nav-h" }, tx(NAV_TXT.topics)),
    ...HOME_CARDS.map(c => a("t-" + c.id, topicHref(c.links[0].href), h("i", { class: `hf-dot f-${c.id}` }), tx(c.flair))),
    h("div", { class: "hf-nav-h" }, tx(NAV_TXT.guides)),
    ...([["guide/", "Guides (EN)"], ["ja/guide/", "日本語ガイド"], ["zh/guide/", "简体指南"], ["tw/guide/", "繁體指南"]] as const).map(([href, label]) => h("a", { class: "hf-nav-a", href }, ic("book"), label)));
}
function siteSide(L: Lang, planBtn?: HTMLElement): HTMLElement {
  const k = L5of(L), tx = (o: Record<string, string>) => o[k] ?? o.en;
  const plan = planBtn ?? link(toHash({ screen: "split", lang: L }), "hf-btn", tx(HOME_TEXT.plan) + " →");
  return h("aside", { class: "hf-side" },
    h("div", { class: "hf-card" }, h("div", { class: "hf-h" }, tx(HOME_TEXT.about)), h("p", {}, tx(HOME_TEXT.aboutBody)), plan, h("a", { class: "hf-btn o", href: `#/${L}/ask` }, tx(HOME_TEXT.ask))),
    h("div", { class: "hf-card book-side" }, h("div", { class: "hf-h" }, ic("hand"), tx(BOOK_TXT.title)), h("p", {}, tx(BOOK_TXT.side)), h("a", { class: "hf-btn", href: `#/${L}/book` }, tx(BOOK_TXT.cta) + " →")),
    h("div", { class: "hf-card rules" }, h("div", { class: "hf-h" }, tx(HOME_TEXT.rules)), h("ol", {}, h("li", {}, tx(HOME_TEXT.r1)), h("li", {}, tx(HOME_TEXT.r2)), h("li", {}, tx(HOME_TEXT.r3)), h("li", {}, tx(HOME_TEXT.r4)))));
}

/** 첫 화면 글마다 붙는 사진 (public/img/spots, 출처는 spot-credits.json) */
const HOME_PHOTO: Record<string, string> = { airport: "airport", plan: "gyeongbokgung", route: "hwaseong", before: "namsan", palaces: "deoksugung", kculture: "hongdae", winter: "bukchon" };
const NAV_TXT = {
  home: { en: "Home", ko: "홈", ja: "ホーム", zh: "首页", tw: "首頁" },
  week: { en: "The 7-day plan", ko: "7일 일정", ja: "7日間のプラン", zh: "7天行程", tw: "7天行程" },
  airport: { en: "Airport → hotel", ko: "공항 → 숙소", ja: "空港 → ホテル", zh: "机场 → 酒店", tw: "機場 → 飯店" },
  plan: { en: "Plan my trip", ko: "내 일정 만들기", ja: "旅のプランを作る", zh: "制定行程", tw: "規劃行程" },
  topics: { en: "TOPICS", ko: "주제", ja: "トピック", zh: "话题", tw: "話題" },
  guides: { en: "GUIDES", ko: "안내서", ja: "ガイド", zh: "指南", tw: "指南" }
} as const;

/* ---------- 현지인에게 묻기 (12-26 유진님: 구글 폼처럼 보이지 않게 우리 디자인으로 — 받는 곳은 그대로 구글 폼) ---------- */
const ASK_TXT = {
  title: { en: "Ask a local", ko: "현지인에게 묻기", ja: "地元の人に聞く", zh: "问问当地人", tw: "問問當地人" },
  intro: { en: "First time in Korea? Ask anything about your trip. A local living in Korea reads every question. Common ones become answers on this site.", ko: "한국이 처음이세요? 여행에 대해 무엇이든 물어보세요. 한국에 사는 사람이 질문을 하나하나 읽어요. 자주 나오는 질문은 이 사이트의 답이 돼요.", ja: "はじめての韓国？ 旅のことを何でも聞いてください。韓国に住む人がすべての質問を読みます。よくある質問はこのサイトの答えになります。", zh: "第一次来韩国？关于旅行什么都可以问。住在韩国的人会读每一个问题。常见的问题会变成本站的答案。", tw: "第一次來韓國？關於旅行什麼都可以問。住在韓國的人會讀每一個問題。常見的問題會變成本站的答案。" },
  q: { en: "Your question", ko: "질문", ja: "質問", zh: "你的问题", tw: "你的問題" },
  qph: { en: "e.g. I land at 9 p.m. at T2. Can I still get to Hongdae by train?", ko: "예: 밤 9시에 2터미널 도착이에요. 홍대까지 기차로 갈 수 있나요?", ja: "例：夜9時に第2ターミナル着。弘大まで電車で行けますか？", zh: "例：晚上9点到2号航站楼，还能坐火车去弘大吗？", tw: "例：晚上9點到2號航廈，還能搭火車去弘大嗎？" },
  when: { en: "When is your trip? (optional)", ko: "여행 날짜 (선택)", ja: "旅行の日付（任意）", zh: "旅行日期（可不填）", tw: "旅行日期（可不填）" },
  email: { en: "Your email, if you want a personal reply (optional)", ko: "따로 답장을 원하면 이메일 (선택)", ja: "個別に返信がほしい場合のメール（任意）", zh: "想要单独回复的话，留下邮箱（可不填）", tw: "想要單獨回覆的話，留下信箱（可不填）" },
  send: { en: "Send my question", ko: "질문 보내기", ja: "質問を送る", zh: "发送问题", tw: "送出問題" },
  note: { en: "We only use your email to reply. Questions may be shared on the site without your name or email.", ko: "이메일은 답장에만 써요. 질문은 이름·이메일 없이 사이트에 소개될 수 있어요.", ja: "メールは返信にだけ使います。質問は名前・メールなしでサイトに載ることがあります。", zh: "邮箱只用于回复。问题可能会在不显示姓名和邮箱的情况下出现在网站上。", tw: "信箱只用於回覆。問題可能會在不顯示姓名和信箱的情況下出現在網站上。" },
  thanks: { en: "Thank you! A local will read it. Common questions become answers on the home page.", ko: "고마워요! 현지인이 꼭 읽어요. 자주 나오는 질문은 첫 화면의 답이 돼요.", ja: "ありがとうございます！地元の人が必ず読みます。よくある質問はトップページの答えになります。", zh: "谢谢！当地人一定会读。常见问题会变成首页的答案。", tw: "謝謝！當地人一定會讀。常見問題會變成首頁的答案。" },
  again: { en: "Ask another question", ko: "질문 하나 더", ja: "もう一つ質問する", zh: "再问一个", tw: "再問一個" },
  fail: { en: "Could not send. Check your connection and try again.", ko: "보내지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.", ja: "送信できませんでした。接続を確認してもう一度。", zh: "没能发送。请检查网络后再试。", tw: "沒能送出。請檢查網路後再試。" }
} as const;
function askPage(lang: Lang): HTMLElement {
  const k = L5of(lang), tx = (o: Record<string, string>) => o[k] ?? o.en;
  const q = h("textarea", { id: "ask-q", rows: "5", required: "", maxlength: "2000", placeholder: tx(ASK_TXT.qph) }) as HTMLTextAreaElement;
  const when = h("input", { id: "ask-when", type: "date" }) as HTMLInputElement;
  const email = h("input", { id: "ask-email", type: "email", autocomplete: "email", placeholder: "name@example.com" }) as HTMLInputElement;
  const msg = h("p", { class: "ask-msg", role: "status" });
  const btn = h("button", { type: "submit", class: "hf-btn ask-send" }, tx(ASK_TXT.send)) as HTMLButtonElement;
  const form = h("form", { class: "ask-form" },
    h("label", { for: "ask-q" }, tx(ASK_TXT.q), h("b", { "aria-hidden": "true" }, " *")), q,
    h("label", { for: "ask-when" }, tx(ASK_TXT.when)), when,
    h("label", { for: "ask-email" }, tx(ASK_TXT.email)), email,
    btn, msg, h("p", { class: "fine" }, tx(ASK_TXT.note))) as HTMLFormElement;
  const done = h("div", { class: "ask-done", hidden: "" }, h("p", { class: "ask-ok" }, "✅ " + tx(ASK_TXT.thanks)),
    h("button", { type: "button", class: "hf-btn o" }, tx(ASK_TXT.again)), h("a", { class: "hf-btn", href: "#/" }, "🏠 " + tx({ en: "Back to home", ko: "첫 화면으로", ja: "トップへ", zh: "回首页", tw: "回首頁" })));
  done.querySelector("button")!.addEventListener("click", () => { form.reset(); done.hidden = true; form.hidden = false; q.focus(); });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!q.value.trim()) { q.focus(); return; }
    btn.disabled = true; msg.textContent = "";
    const body = new URLSearchParams({ "entry.833267821": q.value.trim() });
    if (when.value) { const [y, m, d] = when.value.split("-"); body.set("entry.1775765153_year", y); body.set("entry.1775765153_month", String(+m)); body.set("entry.1775765153_day", String(+d)); }
    if (email.value.trim()) body.set("entry.1417007659", email.value.trim());
    try {
      await fetch(ASK_URL.replace(/viewform$/, "formResponse"), { method: "POST", mode: "no-cors", body });
      form.hidden = true; done.hidden = false;
      (window as unknown as { goatcounter?: { count: (o: object) => void } }).goatcounter?.count({ path: "ask-sent", title: "Ask a local sent", event: true });
    } catch { msg.textContent = tx(ASK_TXT.fail); }
    btn.disabled = false;
  });
  return h("main", { class: "hf ask" },
    h("div", { class: "ask-wrap" },
      h("figure", { class: "hf-media ask-hero" }, h("img", { src: spotImg("bukchon"), alt: "", loading: "eager" })),
      h("section", { class: "hf-card ask-card" }, h("div", { class: "hf-h" }, ic("chat"), tx(ASK_TXT.title)), h("p", {}, tx(ASK_TXT.intro)), form, done)));
}

/** 12-26 유진님: 서브 화면에도 사진 — 화면 맨 위 사진 1장 (자유 라이선스, 출처 표기) */
function pageHero(id: string): HTMLElement {
  const c = creditOf(id);
  return h("figure", { class: "hf-media page-hero" }, h("img", { src: spotImg(id), alt: "", loading: "eager" }),
    c ? h("figcaption", {}, h("a", { href: c.page, target: "_blank", rel: "noopener" }, `Photo: ${(c.artist || "Wikimedia Commons").split("\n")[0]} · ${c.license}`)) : null);
}

/* ---------- 예약 도와 드려요 (12-27 유진님: 「수요 시험부터 해」) — 결제 없이 신청만, 같은 구글 폼으로. 몇 건 오는지 GoatCounter 「book-sent」로 센다 ---------- */
const BOOK_TXT = {
  title: { en: "Booking help", ko: "예약 도와 드려요", ja: "予約のお手伝い", zh: "预约帮忙", tw: "預約幫忙" },
  side: { en: "Hair salon, personal color, a popular local restaurant — no Korean phone number? Tell us, a local will help. Free while we test.", ko: "미용실, 퍼스널 컬러, 인기 로컬 식당 — 한국 번호가 없나요? 알려 주시면 현지인이 도와 드려요. 시험 기간엔 무료예요.", ja: "美容室、パーソナルカラー、人気の地元の店 — 韓国の電話番号がない？ 教えてください、地元の人が手伝います。テスト期間中は無料。", zh: "美发店、个人色彩诊断、热门本地餐厅 — 没有韩国手机号？告诉我们，当地人来帮忙。测试期间免费。", tw: "美髮店、個人色彩診斷、熱門在地餐廳 — 沒有韓國手機號？告訴我們，當地人來幫忙。測試期間免費。" },
  cta: { en: "Ask for booking help", ko: "예약 도움 신청", ja: "予約の手伝いを頼む", zh: "申请预约帮忙", tw: "申請預約幫忙" },
  intro: { en: "Many Korean shops only take bookings with a Korean phone number or through Korean apps. Tell us what you want to book. A local reads every request and replies by email within 2 days: either how to book it yourself, or whether we can help. Free while we test — we never ask for payment here.", ko: "한국 가게는 한국 번호나 한국 앱으로만 예약받는 곳이 많아요. 무엇을 예약하고 싶은지 알려 주세요. 현지인이 하나하나 읽고 2일 안에 이메일로 답해요: 직접 예약하는 방법, 또는 우리가 도와 드릴 수 있는지. 시험 기간엔 무료이고, 여기서 돈을 받지 않아요.", ja: "韓国のお店は、韓国の電話番号や韓国のアプリでしか予約できないことが多いです。予約したいものを教えてください。地元の人がすべて読み、2日以内にメールで返信します：自分で予約する方法か、手伝えるかどうか。テスト期間中は無料、ここで支払いを求めることはありません。", zh: "很多韩国店只接受韩国手机号或韩国App预约。告诉我们你想预约什么。当地人会逐条阅读，2天内用邮件回复：教你自己预约的方法，或告诉你我们能否帮忙。测试期间免费，这里绝不收费。", tw: "很多韓國店只接受韓國手機號或韓國App預約。告訴我們你想預約什麼。當地人會逐條閱讀，2天內用信件回覆：教你自己預約的方法，或告訴你我們能否幫忙。測試期間免費，這裡絕不收費。" },
  what: { en: "What do you want to book?", ko: "무엇을 예약할까요?", ja: "何を予約しますか？", zh: "想预约什么？", tw: "想預約什麼？" },
  kinds: { en: "Hair salon|Personal color test|Makeup|Popular restaurant|One-day class (cooking, K-pop dance…)|Photo shoot|Something else", ko: "미용실|퍼스널 컬러 진단|메이크업|인기 식당|원데이 클래스(요리·K-팝 댄스…)|스냅 촬영|그 밖에", ja: "美容室|パーソナルカラー診断|メイク|人気のお店|ワンデークラス（料理・K-POPダンス…）|スナップ撮影|その他", zh: "美发店|个人色彩诊断|化妆|热门餐厅|一日课程（料理、K-pop舞蹈…）|旅拍|其他", tw: "美髮店|個人色彩診斷|化妝|熱門餐廳|一日課程（料理、K-pop舞蹈…）|旅拍|其他" },
  where: { en: "Area or shop name (if you know it)", ko: "지역이나 가게 이름 (알면)", ja: "エリアや店名（わかれば）", zh: "地区或店名（知道的话）", tw: "地區或店名（知道的話）" },
  when: { en: "Date you want", ko: "원하는 날짜", ja: "希望日", zh: "想要的日期", tw: "想要的日期" },
  people: { en: "How many people", ko: "몇 명", ja: "人数", zh: "几位", tw: "幾位" },
  more: { en: "Anything else (time, budget, language, style…)", ko: "그 밖에 (시간·예산·언어·스타일…)", ja: "その他（時間・予算・言語・スタイル…）", zh: "其他（时间、预算、语言、风格…）", tw: "其他（時間、預算、語言、風格…）" },
  email: { en: "Your email (so we can reply)", ko: "이메일 (답장받을 곳)", ja: "メール（返信先）", zh: "邮箱（用来回复）", tw: "信箱（用來回覆）" },
  send: { en: "Send request", ko: "신청 보내기", ja: "申し込む", zh: "提交申请", tw: "送出申請" },
  note: { en: "We only use your email to reply about this request. Medical procedures are not included.", ko: "이메일은 이 신청 답장에만 써요. 의료 시술은 도와 드리지 않아요.", ja: "メールはこの申し込みの返信にだけ使います。医療施術は対象外です。", zh: "邮箱只用于回复本次申请。不包括医疗项目。", tw: "信箱只用於回覆本次申請。不包括醫療項目。" },
  thanks: { en: "Got it! A local will email you within 2 days.", ko: "받았어요! 현지인이 2일 안에 이메일로 답해요.", ja: "受け付けました！ 2日以内に地元の人からメールが届きます。", zh: "收到！当地人会在2天内给你发邮件。", tw: "收到！當地人會在2天內寄信給你。" }
} as const;
function bookPage(lang: Lang): HTMLElement {
  const k = L5of(lang), tx = (o: Record<string, string>) => o[k] ?? o.en;
  const kinds = tx(BOOK_TXT.kinds).split("|"), kindsEn = BOOK_TXT.kinds.en.split("|");
  let picked = -1;
  const chips = h("div", { class: "book-kinds", role: "group" });
  kinds.forEach((label, i) => { const b = h("button", { type: "button", class: "book-kind" }, label) as HTMLButtonElement;
    b.addEventListener("click", () => { picked = i; chips.querySelectorAll(".book-kind").forEach((x, j) => x.classList.toggle("on", j === i)); }); chips.append(b); });
  const where = h("input", { id: "bk-where", type: "text", maxlength: "200" }) as HTMLInputElement;
  const when = h("input", { id: "bk-when", type: "date" }) as HTMLInputElement;
  const people = h("input", { id: "bk-people", type: "number", min: "1", max: "20", value: "1" }) as HTMLInputElement;
  const more = h("textarea", { id: "bk-more", rows: "3", maxlength: "1500" }) as HTMLTextAreaElement;
  const email = h("input", { id: "bk-email", type: "email", required: "", autocomplete: "email", placeholder: "name@example.com" }) as HTMLInputElement;
  const msg = h("p", { class: "ask-msg", role: "status" });
  const btn = h("button", { type: "submit", class: "hf-btn ask-send" }, tx(BOOK_TXT.send)) as HTMLButtonElement;
  const form = h("form", { class: "ask-form" },
    h("label", {}, tx(BOOK_TXT.what), h("b", { "aria-hidden": "true" }, " *")), chips,
    h("label", { for: "bk-where" }, tx(BOOK_TXT.where)), where,
    h("div", { class: "book-row" }, h("div", {}, h("label", { for: "bk-when" }, tx(BOOK_TXT.when)), when), h("div", {}, h("label", { for: "bk-people" }, tx(BOOK_TXT.people)), people)),
    h("label", { for: "bk-more" }, tx(BOOK_TXT.more)), more,
    h("label", { for: "bk-email" }, tx(BOOK_TXT.email), h("b", { "aria-hidden": "true" }, " *")), email,
    btn, msg, h("p", { class: "fine" }, tx(BOOK_TXT.note))) as HTMLFormElement;
  const done = h("div", { class: "ask-done", hidden: "" }, h("p", { class: "ask-ok" }, "✅ " + tx(BOOK_TXT.thanks)), h("a", { class: "hf-btn o", href: "#/" }, "🏠 Home"));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (picked < 0) { msg.textContent = tx(BOOK_TXT.what); chips.scrollIntoView({ block: "center" }); return; }
    if (!email.value.trim()) { email.focus(); return; }
    btn.disabled = true; msg.textContent = "";
    const text = ["[BOOKING HELP]", "kind: " + kindsEn[picked], "where: " + (where.value.trim() || "-"), "people: " + (people.value || "1"), "lang: " + lang, "more: " + (more.value.trim() || "-")].join("\n");
    const body = new URLSearchParams({ "entry.833267821": text, "entry.1417007659": email.value.trim() });
    if (when.value) { const [y, m, d] = when.value.split("-"); body.set("entry.1775765153_year", y); body.set("entry.1775765153_month", String(+m)); body.set("entry.1775765153_day", String(+d)); }
    try {
      await fetch(ASK_URL.replace(/viewform$/, "formResponse"), { method: "POST", mode: "no-cors", body });
      form.hidden = true; done.hidden = false;
      countEvent("book-sent-" + kindsEn[picked].split(" ")[0].toLowerCase(), "Booking help sent");
    } catch { msg.textContent = tx(ASK_TXT.fail); }
    btn.disabled = false;
  });
  return h("main", { class: "hf ask" }, h("div", { class: "ask-wrap" },
    h("figure", { class: "hf-media ask-hero" }, h("img", { src: spotImg("seongsu"), alt: "", loading: "eager" })),
    h("section", { class: "hf-card ask-card" }, h("div", { class: "hf-h" }, ic("hand"), tx(BOOK_TXT.title)), h("p", {}, tx(BOOK_TXT.intro)), form, done)));
}

/** 12-27: 「택시 기사님께 보여 주기」 — 누르면 화면 가득 크게 + 한글 복사(지도·택시 앱에 붙여넣기) */
const DRV_TXT = {
  full: { en: "Show full screen", ko: "크게 보여 주기", ja: "大きく見せる", zh: "全屏显示", tw: "全螢幕顯示" },
  copy: { en: "Copy Korean", ko: "한글 복사", ja: "韓国語をコピー", zh: "复制韩文", tw: "複製韓文" },
  copied: { en: "Copied — paste it into Naver Map or Kakao T", ko: "복사했어요 — 네이버 지도·카카오 T 에 붙여 넣으세요", ja: "コピーしました — Naver地図・Kakao Tに貼り付け", zh: "已复制 — 粘贴到Naver地图或Kakao T", tw: "已複製 — 貼到Naver地圖或Kakao T" }
} as const;
/** 받침에 따라 「으로/로」 (ㄹ 받침은 「로」) */
const euro = (w: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; if (c < 0 || c > 11171) return "(으)로"; const jong = c % 28; return jong === 0 || jong === 8 ? "로" : "으로"; };
function driverBox(lang: Lang, ko: string): HTMLElement {
  const k = L5of(lang), tx = (o: Record<string, string>) => o[k] ?? o.en;
  const msg = h("p", { class: "hint left", role: "status" });
  const full = h("button", { type: "button", class: "sub-btn" }, "🚕 " + tx(DRV_TXT.full));
  full.addEventListener("click", () => {
    const o = h("div", { class: "card-full", role: "dialog" }, h("div", { class: "cf-ko", lang: "ko" }, ko + euro(ko) + " 가 주세요."), h("div", { class: "cf-sub" }, lang === "ko" ? "" : "Please take me here."), h("div", { class: "cf-close" }, t(lang, "cards.close")));
    o.addEventListener("click", () => o.remove()); document.body.append(o); countEvent("driver-full", "Show driver full");
  });
  const copy = h("button", { type: "button", class: "sub-btn" }, "📋 " + tx(DRV_TXT.copy));
  copy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(ko); msg.textContent = "✅ " + tx(DRV_TXT.copied); countEvent("driver-copy", "Copy Korean"); } catch { msg.textContent = ko; } });
  return h("div", { class: "show-driver" }, h("p", { class: "label" }, t(lang, "s6.show_driver")), h("p", { class: "big-ko", lang: "ko" }, ko), h("div", { class: "drv-btns" }, full, copy), msg);
}

/* ---------- S2 분할 화면 ---------- */

/** 태극 무늬 (빨강·파랑 두 물결). 아주 연하게 깔기만 한다 */
const TAEGEUK_SVG = `<svg class="taegeuk" viewBox="-100 -100 200 200"><circle r="100" fill="#cd2e3a"/><path d="M0-100A100 100 0 0 0 0 100A50 50 0 0 0 0 0A50 50 0 0 1 0-100" fill="#0047a0" transform="rotate(-56.3)"/></svg>`;

/** 며칠 여행인지: 큰 숫자를 손가락으로 위로 밀면 늘고, 아래로 밀면 준다 (휠·화살표 키·위아래 버튼도 된다) */
let pickedDays = 7;
function dayPicker(lang: Lang, onChange: (n: number) => void): HTMLElement {
  const unit = (n: number) => t(lang, n === 1 ? "s2.first.unit_one" : "s2.first.unit");
  const prev = h("span", { class: "dp-ghost" });
  const num = h("span", { class: "dp-num" });
  const unitEl = h("span", { class: "dp-unit" });
  const next = h("span", { class: "dp-ghost" });
  const wheel = h("div", { class: "dp-wheel", role: "spinbutton", tabindex: "0", "aria-valuemin": String(MIN_TRIP), "aria-valuemax": String(MAX_TRIP), "aria-label": t(lang, "s2.first.body") },
    next, h("span", { class: "dp-main" }, num, unitEl), prev);
  const set = (n: number) => {
    const v = Math.max(MIN_TRIP, Math.min(MAX_TRIP, n));
    if (v === pickedDays && num.textContent) return;
    pickedDays = v;
    num.textContent = String(v); unitEl.textContent = unit(v);
    next.textContent = v < MAX_TRIP ? String(v + 1) : "";
    prev.textContent = v > MIN_TRIP ? String(v - 1) : "";
    wheel.setAttribute("aria-valuenow", String(v));
    wheel.classList.remove("bump"); void wheel.offsetWidth; wheel.classList.add("bump");
    onChange(v);
  };
  // 손가락으로 끌기: 28px 마다 하루
  let startY = 0, startV = 0, dragging = false;
  wheel.addEventListener("pointerdown", e => { dragging = true; startY = e.clientY; startV = pickedDays; wheel.setPointerCapture(e.pointerId); wheel.classList.add("drag"); });
  wheel.addEventListener("pointermove", e => { if (dragging) set(startV + Math.round((startY - e.clientY) / 28)); });
  const end = () => { dragging = false; wheel.classList.remove("drag"); };
  wheel.addEventListener("pointerup", end);
  wheel.addEventListener("pointercancel", end);
  wheel.addEventListener("wheel", e => { e.preventDefault(); set(pickedDays + (e.deltaY < 0 ? 1 : -1)); }, { passive: false });
  wheel.addEventListener("keydown", e => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); set(pickedDays + 1); }
    if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); set(pickedDays - 1); }
  });
  num.textContent = ""; set(pickedDays);
  return h("div", { class: "dp" }, h("div", { class: "dp-row" }, wheel));
}

/** 첫 화면과 같은 배경 (광화문 사진 + 태극, 아주 연하게) */
function darkBg(): HTMLElement {
  const bg = h("div", { class: "s2-bg", "aria-hidden": "true" }, h("img", { src: INTRO_IMAGE.src, alt: "" }));
  bg.insertAdjacentHTML("beforeend", TAEGEUK_SVG);
  return bg;
}

function split(lang: Lang): HTMLElement {
  const L = (k: Key) => t(lang, k);
  // 2026-12-20 유진님: 「며칠?」도 묻지 않는다. 한국 처음이면 7일(6박 7일). 답을 먼저 내민다.
  const see = link(toHash({ screen: "course", lang, days: 7 }), "cta", L("s2.first.see7"), h("span", { "aria-hidden": "true" }, "→"));
  const answer = h("div", { class: "dp answer" }, h("div", { class: "dp-row" },
    h("span", { class: "dp-main" }, h("span", { class: "dp-num" }, "7"), h("span", { class: "dp-unit" }, L("s2.first.unit")))));
  // 12-26 유진님: 「더 적거나 많은 일정을 고르는 칸이 너무 없어」 → 3~14일 바로 고르기 칩. 7일은 추천(평균 체류 2024 6.7일·2025 6.5일, 국회예산정책처 NABO 대외경제동향 2026-12, 뉴시스 보도)
  const k5 = L5of(lang), tx5 = (o: Record<string, string>) => o[k5] ?? o.en;
  const chip = (n: number) => link(toHash({ screen: "course", lang, days: n }), n === 7 ? "dchip on" : "dchip", String(n), h("small", {}, n === 1 ? L("s2.first.unit_one") : L("s2.first.unit")));
  const shorter = h("div", { class: "dchips-wrap" },
    h("p", { class: "dchips-h" }, tx5(SPLIT_TXT.other)),
    h("nav", { class: "dchips" }, ...[3, 4, 5, 6, 7, 8, 9, 10, 12, 14].map(chip)),
    link(toHash({ screen: "length", lang }), "sub", L("s2.first.other")));
  const hero = h("figure", { class: "s2-hero" }, h("img", { src: spotImg("gyeongbokgung"), alt: "", loading: "eager" }),
    h("figcaption", {}, tx5(SPLIT_TXT.promise)));

  const first = h("section", { class: "panel lead", "aria-labelledby": "p-first" },
    h("div", { class: "grow" }),
    hero,
    h("h2", { id: "p-first" }, L("s2.first.title")),
    h("p", { class: "body pitch" }, L("s2.first.verdict")),
    answer,
    h("p", { class: "why7" }, "📊 " + tx5(SPLIT_TXT.why7) + " ", h("a", { href: "https://www.newsis.com/view/NISX20261221_0003918221", target: "_blank", rel: "noopener" }, tx5(SPLIT_TXT.src7))),
    h("p", { class: "body why" }, L("s2.first.why")),
    see,
    shorter,
    h("nav", { class: "more more-row" },
      link(toHash({ screen: "airport", lang }), "sub", L("s2.first.airport")),
      link(toHash({ screen: "start", lang }), "sub", L("s2.first.steps_short"))));
  // 위 패널에서 공용 화면으로 가면 「First visit ›」 로 표시
  first.addEventListener("click", () => mem.setSide("first"), { capture: true });

  // 뒤에 연하게: 광화문 사진 + 태극 무늬 (꾸밈이라 화면 읽기에서는 숨김)
  const bg = h("div", { class: "s2-bg", "aria-hidden": "true" }, h("img", { src: INTRO_IMAGE.src, alt: "" }));
  bg.insertAdjacentHTML("beforeend", TAEGEUK_SVG);
  return h("main", { class: "s2 dark" },
    bg,
    h("header", { class: "bar" }, homeBtn(lang), h("span", { class: "grow" }), langChip(lang)),
    tripBanner(lang),
    winterLine(lang, 1),
    seollalLine(lang, 0),
    nyeLine(lang, 0),
    first,
    guideLine(lang));
}

const SPLIT_TXT = {
  other: { en: "Different length? Pick your days", ko: "더 짧게·길게? 날짜를 고르세요", ja: "日数を変える？ 日数を選んでください", zh: "天数不同？选你的天数", tw: "天數不同？選你的天數" },
  why7: { en: "Why 7 days? Foreign visitors to Korea stay about a week on average: 7.8 days in 2023, 6.7 in 2024, 6.5 in 2025.", ko: "왜 7일일까요? 한국에 오는 외국인 관광객은 평균 약 일주일 머물러요: 2023년 7.8일, 2024년 6.7일, 2025년 6.5일.", ja: "なぜ7日？ 韓国を訪れる外国人旅行者の平均滞在は約1週間です：2023年7.8日、2024年6.7日、2025年6.5日。", zh: "为什么是7天？来韩国的外国游客平均停留约一周：2023年7.8天、2024年6.7天、2025年6.5天。", tw: "為什麼是7天？來韓國的外國遊客平均停留約一週：2023年7.8天、2024年6.7天、2025年6.5天。" },
  src7: { en: "Source: National Assembly Budget Office (NABO), Dec 2026, reported by Newsis", ko: "출처: 국회예산정책처 「NABO 대외경제동향」(2026-12), 뉴시스 보도", ja: "出典：韓国国会予算政策処（NABO）2026年12月、Newsis報道", zh: "来源：韩国国会预算政策处（NABO）2026年12月，Newsis报道", tw: "來源：韓國國會預算政策處（NABO）2026年12月，Newsis報導" },
  promise: { en: "The classic first-trip route, in order. Just follow it.", ko: "처음 가는 대표 코스, 순서대로. 따라만 오세요.", ja: "はじめての定番コースを順番どおりに。そのまま辿るだけ。", zh: "第一次的经典路线，按顺序走。照着走就行。", tw: "第一次的經典路線，按順序走。照著走就行。" }
} as const;

/* ---------- 탭 바 (S3 이후 공통) ---------- */

function tabBar(r: Route & { lang: Lang }) {
  // 첫 방문자 전용: 코스 · 공항 → 숙소 · 첫걸음
  const on = r.screen === "airport" ? "airport" : r.screen === "start" ? "start" : "first";
  const tab = (id: string, href: string, label: string) => {
    const a = link(href, on === id ? "tab on" : "tab", label);
    if (on === id) a.setAttribute("aria-current", "page");
    return a;
  };
  const home = homeBtn(r.lang);
  home.setAttribute("aria-label", t(r.lang, "tab.home_a11y"));
  return h("header", { class: "bar tabs" },
    home,
    tab("first", toHash({ screen: "course", lang: r.lang, days: r.screen === "course" || r.screen === "day" ? r.days ?? 7 : 7 }), t(r.lang, "tab.course")),
    tab("airport", toHash({ screen: "airport", lang: r.lang }), t(r.lang, "tab.airport")),
    tab("start", toHash({ screen: "start", lang: r.lang }), t(r.lang, "tab.start")),
    h("span", { class: "grow" }), langChip(r.lang));
}

/** 공용 화면 위에 「어느 쪽에서 왔는지」 */
function crumb(_lang: Lang, _title: string): HTMLElement | null {
  return null; // 탭이 늘 보이니 따로 「어디서 왔는지」는 안 쓴다
}

/* ---------- S3 기간 고르기 ---------- */

function length(lang: Lang): HTMLElement {
  const list = h("div", { class: "choices" });
  for (const d of [7, 5, 3] as const) {
    list.append(link(toHash({ screen: "course", lang, days: d }), d === 7 ? "choice best" : "choice",
      h("span", { class: "choice-text" }, t(lang, `s2.first.day${d}` as Key), d === 7 ? h("span", { class: "badge" }, t(lang, "s3.recommended")) : null, h("small", {}, t(lang, `s3.day${d}_note` as Key))),
      h("span", { class: "arrow", "aria-hidden": "true" }, "→")));
  }
  return h("main", { class: "page" },
    h("div", { class: "page-top" }, pageHero("hwaseong"), h("h1", {}, t(lang, "s3.title")), h("p", { class: "body" }, t(lang, "s3.body"))),
    h("div", { class: "page-foot" }, list, h("p", { class: "hint" }, t(lang, "s3.hint")), customLength(lang)));
}

/** 3·5·7 말고 다른 날수 (1~14): 큰 숫자를 밀어서 고른다 */
function customLength(lang: Lang): HTMLElement {
  const go = link(toHash({ screen: "course", lang, days: pickedDays }), "cta wide", t(lang, "s2.first.see"), h("span", { "aria-hidden": "true" }, "→"));
  const picker = dayPicker(lang, n => go.setAttribute("href", toHash({ screen: "course", lang, days: n })));
  return h("div", { class: "custom-length" }, h("p", { class: "label" }, t(lang, "s2.first.other")), picker, go);
}

/* ---------- S4 코스 일별 목록 ---------- */

/** n번째 날의 요일 이름 (도착 요일을 모르면 빈 값) */
const dowOf = (lang: Lang, n: number, arrival: number | null) => (arrival === null ? "" : dowNames(lang)[(arrival + n - 1) % 7]);

function course(lang: Lang, days: number): HTMLElement {
  const arrival = mem.arrivalDow();
  const ids = planIds(days);
  // 도착 요일: 고르면 2일차가 바뀌는지 바로 보인다
  const names = dowNames(lang);
  const order = [1, 2, 3, 4, 5, 6, 0];
  const chips = h("div", { class: "dows", role: "group", "aria-label": t(lang, "s4.arrival") });
  for (const d of [...order, null]) {
    const on = arrival === d;
    const btn = h("button", { type: "button", class: on ? "dow on" : "dow", "aria-pressed": on ? "true" : "false" }, d === null ? t(lang, "s4.arrival_skip") : names[d]);
    btn.addEventListener("click", () => { mem.setArrivalDow(d); render(); });
    chips.append(btn);
  }
  const list = h("ol", { class: "days-list" });
  ids.forEach((id, i) => {
    const n = i + 1;
    const { day, swapped, alt } = dayFor(id, arrival, mem.altDays().includes(id));
    const dow = dowOf(lang, n, arrival);
    const hero = alt ? undefined : spotsFor(day, swapped)[0];
    list.append(h("li", { class: hero ? "has-photo" : "" }, link(toHash({ screen: "day", lang, days, day: n }), "day-row",
      hero ? h("span", { class: "day-photo" }, h("img", { src: spotImg(hero.id), alt: pick(lang, hero.name), loading: "lazy" }), h("span", { class: "day-photo-name" }, pick(lang, hero.name))) : null,
      h("span", { class: "day-n" }, t(lang, "s4.day", { n }), dow ? h("small", {}, dow) : null),
      h("span", { class: "day-main" },
        h("b", {}, pick(lang, day.title)),
        h("span", { class: "day-tag" }, pick(lang, day.tagline)),
        h("span", { class: "day-meta" }, t(lang, "s4.day_meta", { stops: day.stops, walk: day.walk })),
        swapped ? h("span", { class: "badge" }, t(lang, "s4.swapped")) : null,
        alt ? h("span", { class: "badge" }, t(lang, "s5.alt_badge")) : null),
      h("span", { class: "arrow", "aria-hidden": "true" }, "→"))));
  });
  return h("main", { class: "page course" },
    h("div", { class: "page-top" },
      h("h1", {}, t(lang, "s4.title", { n: days })),
      h("div", { class: "assumes" },
        h("p", { class: "label" }, t(lang, "s4.assumes_title")),
        h("p", {}, t(lang, "s4.assumes_1")),
        h("p", {}, t(lang, "s4.assumes_2")),
        h("p", { class: arrival === 1 ? "rule on" : "rule" }, t(lang, arrival === 1 ? "s4.rule_on" : "s4.rule_mon"))),
      landBox(lang, days),
      h("p", { class: "label" }, t(lang, "s4.arrival")),
      chips),
    list,
    stayBox(lang),
    VOICES[lang]?.general.length ? h("div", { class: "voices" },
      h("p", { class: "label" }, "💬 " + t(lang, "s5.voices")),
      h("ul", {}, ...VOICES[lang]!.general.map(x => h("li", {}, x))),
      h("p", { class: "fine" }, t(lang, "s5.voices_src", { src: VOICES[lang]!.source, date: VOICES[lang]!.checked }))) : null,
    h("div", { class: "page-foot" },
      link(toHash({ screen: "airport", lang }), "cta wide", `${t(lang, "page.airport")} →`)));
}

/** 도착일 넣기: 넣으면 요일도 맞춰지고, 여행 중엔 첫 화면에 「오늘 n일차」 */
function landBox(lang: Lang, days: number): HTMLElement {
  const cur = mem.tripDate();
  const input = h("input", { type: "date", class: "land-input", "aria-label": t(lang, "s4.land_date") });
  if (cur) input.value = cur.land;
  input.addEventListener("change", () => {
    if (!input.value) return;
    mem.setTripDate({ land: input.value, days });
    mem.setArrivalDow(dowOfDate(input.value));
    render();
  });
  const clear = h("button", { type: "button", class: "land-clear" }, t(lang, "s4.land_clear"));
  clear.addEventListener("click", () => { mem.setTripDate(null); render(); });
  // 이미 넣은 날짜가 있고 기간이 바뀌었으면 기간만 맞춘다
  if (cur && cur.days !== days) mem.setTripDate({ land: cur.land, days });
  return h("div", { class: "land-box" },
    h("p", { class: "label" }, t(lang, "s4.land_date")),
    h("div", { class: "land-row" }, input, cur ? clear : null),
    h("p", { class: "hint left" }, t(lang, "s4.land_hint")),
    tripNotes(lang, cur ? { land: cur.land, days } : null));
}

/** 도착일을 넣었으면 그 날짜에 걸리는 일 (설 연휴·세일·공사) */
function tripNotes(lang: Lang, trip: { land: string; days: number } | null): HTMLElement | null {
  const list = noticesFor(trip);
  if (!list.length) return null;
  const L = L5of(lang);
  return h("div", { class: "trip-notes" },
    h("p", { class: "label" }, t(lang, "s4.on_dates")),
    h("ul", {}, ...list.map(n => {
      if (!n.href) return h("li", {}, n.icon + " " + n.text[L]);
      const a = h("a", { href: guidePre(lang) + n.href }, n.icon + " " + n.text[L] + " →");
      a.addEventListener("click", () => countEvent("note-" + n.id, "날짜 안내"));
      return h("li", {}, a);
    })));
}

/** 첫 화면 맨 위: 출발 전이면 D-몇, 여행 중이면 「오늘 n일차」 */
function tripBanner(lang: Lang): HTMLElement | null {
  const trip = mem.tripDate();
  const st = tripStatus(trip, todayStr());
  if (!trip || !st || st.phase === "after") return null;
  if (st.phase === "before") {
    return h("div", { class: "trip-banner" },
      h("b", {}, st.daysLeft === 1 ? t(lang, "home.before_one") : t(lang, "home.before", { n: st.daysLeft })),
      link(toHash({ screen: "start", lang }), "sub", t(lang, "home.before_cta")));
  }
  return h("div", { class: "trip-banner now" },
    h("b", {}, t(lang, "home.today", { n: st.day })),
    link(toHash({ screen: "day", lang, days: trip.days, day: st.day }), "sub", t(lang, "home.today_cta")));
}

/* ---------- S5 하루 상세 ---------- */

function dayPage(lang: Lang, days: number, n: number): HTMLElement {
  const arrival = mem.arrivalDow();
  const ids = planIds(days);
  const id = ids[n - 1];
  const { day, swapped, alt } = dayFor(id, arrival, mem.altDays().includes(id));
  const dow = dowOf(lang, n, arrival);
  // 「이날 바꾸기」: 바꿀 수 있는 날에만 버튼 하나 (기본 코스는 그대로)
  let swapBtn: HTMLElement | null = null;
  if (ALT_DAYS[id] && !(id === 2 && arrival === 0)) {
    swapBtn = h("button", { type: "button", class: "sub-btn swap-btn" }, t(lang, alt ? "s5.swap_back" : "s5.swap"));
    swapBtn.addEventListener("click", () => { countEvent(alt ? "swap-back-" + id : "swap-" + id, alt ? "원래 일정으로" : "이날 바꾸기"); mem.toggleAlt(id); render(); });
  }
  const blocks = h("ol", { class: "blocks" });
  for (const bl of day.blocks) {
    blocks.append(h("li", {},
      h("span", { class: "time" }, bl.t),
      h("span", { class: "what" }, h("b", {}, pick(lang, bl.title)), bl.detail ? h("span", {}, pick(lang, bl.detail)) : null)));
  }
  const box = (cls: string, label: string, text: string) => h("div", { class: `box ${cls}` }, h("b", {}, label), h("span", {}, text));
  // 더 보기: 비용 · 알아 두면 좋은 것
  const more = h("details", { class: "more-box" },
    h("summary", {}, t(lang, "ui.more")),
    h("p", { class: "label" }, t(lang, "s5.cost")), h("p", {}, pick(lang, day.cost)),
    h("p", { class: "label" }, t(lang, "s5.tips")),
    h("ul", {}, ...pickList(lang, day.tips).map(x => h("li", {}, x))));
  // 마지막 날: 비행기 시간 → 숙소 출발 시간
  let table: HTMLElement | null = null;
  if (day.departTable) {
    table = h("table", { class: "depart" },
      h("thead", {}, h("tr", {}, h("th", {}, t(lang, "s5.depart_flight")), h("th", {}, t(lang, "s5.depart_train")), h("th", {}, t(lang, "s5.depart_leave")))),
      h("tbody", {}, ...DEPART_TABLE.map(r => h("tr", {}, h("td", {}, r.flight), h("td", {}, r.train ?? t(lang, "s5.depart_taxi")), h("td", {}, h("b", {}, r.leave))))));
  }
  const nav = h("nav", { class: "day-nav" },
    n > 1 ? link(toHash({ screen: "day", lang, days, day: n - 1 }), "sub-btn", t(lang, "s5.prev_day", { n: n - 1 })) : h("span", {}),
    link(toHash({ screen: "course", lang, days }), "sub-btn", t(lang, "s5.all_days")),
    n < days ? link(toHash({ screen: "day", lang, days, day: n + 1 }), "sub-btn", t(lang, "s5.next_day", { n: n + 1 })) : h("span", {}));
  return h("main", { class: "page dayp" },
    h("div", {},
      h("p", { class: "crumb" }, `${t(lang, "tab.first")} › ${t(lang, "s4.title", { n: days })} › ${t(lang, "s4.day", { n })}`),
      h("p", { class: "meta" }, t(lang, "s5.meta", { n, total: days }) + (dow ? ` · ${dow}` : ""),
        (() => { const st = tripStatus(mem.tripDate(), todayStr()); return st?.phase === "during" && st.day === n ? h("span", { class: "badge today" }, t(lang, "s5.today")) : null; })()),
      h("h1", {}, pick(lang, day.title)),
      h("p", { class: "body" }, pick(lang, day.tagline)),
      swapped ? h("p", { class: "badge" }, t(lang, "s4.swapped")) : null,
      swapBtn,
      alt ? null : mustSee(lang, spotsFor(day, swapped)),
      blocks,
      box("next", t(lang, "s5.next"), pick(lang, day.next)),
      day.caution ? box("caution", t(lang, "s5.caution"), pick(lang, day.caution)) : null,
      table ? h("div", {}, h("p", { class: "label" }, t(lang, "s5.depart_title")), table) : null,
      winterLine(lang, n),
      seollalLine(lang, n),
      nyeLine(lang, n),
      day.rain ? h("p", { class: "rain" }, "☂ " + t(lang, "s5.rain", { alt: pick(lang, day.rain) })) : null,
      alt ? null : voicesBox(lang, day.id),
      ...(alt ? [] : dayOffers(lang, day.id)),
      more),
    nav);
}

/** 12~2월 여행(날짜를 넣었으면 그 달, 아니면 오늘 달)이면 1일째에만 겨울 안내 한 줄 → seoul-in-winter/ 페이지 */
function winterLine(lang: Lang, n: number): HTMLElement | null {
  if (n !== 1) return null;
  const land = mem.tripDate()?.land ?? todayStr();
  const m = Number(land.slice(5, 7));
  if (![12, 1, 2].includes(m)) return null;
  const pre = lang === "ja" || lang === "zh" || lang === "tw" ? lang + "/" : "";
  return h("p", { class: "rain" }, h("a", { href: `${pre}seoul-in-winter/` }, "❄ " + t(lang, "s5.winter")));
}

/** 첫 화면 맨 아래: 앱 없이 읽는 안내 페이지 모음으로 (첫 화면만 보고 나가는 사람이 많아서, 12-24 팀장 회의) */
function guideLine(lang: Lang): HTMLElement {
  const pre = lang === "ja" || lang === "zh" || lang === "tw" ? lang + "/" : "";
  return h("p", { class: "rain" }, h("a", { href: `${pre}guide/` }, "📖 " + t(lang, "s2.guides")));
}

/** 날짜가 정해진 행사·연휴 줄: 그날(n일째)이 기간에 걸리면 한 줄, n=0(첫 화면)이면 여행 날짜 중 하루라도 걸리면 → 그 안내 페이지
 * 설 연휴 2027 (2/6~9) → lunar-new-year-seoul-2027/ · 제야의 종 (12/31, 서울시 12-28 발표) → new-years-eve-seoul-bosingak-bell/ */
const SEOLLAL = ["2027-02-06", "2027-02-09"], NYE = ["2026-12-31", "2026-12-31"];
function dateLine(lang: Lang, n: number, range: string[], href: string, icon: string, key: "s5.seollal" | "s5.nye"): HTMLElement | null {
  const trip = mem.tripDate();
  const land = trip?.land;
  if (!land) return null;
  const at = (k: number) => { const d = new Date(land + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
  const inHol = (x: string) => x >= range[0] && x <= range[1];
  const hit = n > 0 ? inHol(at(n - 1)) : Array.from({ length: trip!.days }, (_, k) => k).some(k => inHol(at(k)));
  if (!hit) return null;
  const pre = lang === "ja" || lang === "zh" || lang === "tw" ? lang + "/" : "";
  return h("p", { class: "rain" }, h("a", { href: `${pre}${href}` }, icon + " " + t(lang, key)));
}
const seollalLine = (lang: Lang, n: number) => dateLine(lang, n, SEOLLAL, "lunar-new-year-seoul-2027/", "🧧", "s5.seollal");
const nyeLine = (lang: Lang, n: number) => dateLine(lang, n, NYE, "new-years-eve-seoul-bosingak-bell/", "🔔", "s5.nye");

/** 「여기는 꼭」: 그날의 꼭 볼 곳 사진 (진짜 사진, 출처 표기) */
function mustSee(lang: Lang, spots: Spot[]): HTMLElement | null {
  if (!spots.length) return null;
  const card = (x: Spot) => {
    const c = creditOf(x.id);
    return h("figure", { class: "spot" },
      h("img", { src: spotImg(x.id), alt: pick(lang, x.name), loading: "lazy" }),
      h("figcaption", {},
        h("b", {}, pick(lang, x.name)),
        h("span", {}, pick(lang, x.line)),
        x.screen ? h("span", { class: "screen" }, pick(lang, x.screen.text) + " ", h("a", { href: x.screen.src, target: "_blank", rel: "noopener" }, x.screen.srcName)) : null,
        c ? h("a", { class: "credit", href: c.page, target: "_blank", rel: "noopener" }, `Photo: ${c.artist || "Wikimedia Commons"} · ${c.license}`) : null));
  };
  return h("section", { class: "must-see" }, h("p", { class: "label" }, t(lang, "s5.must_see")), ...spots.map(card));
}

/** 「이 코스는 여기서 자세요」 — 명동 3곳 (추천 · 알뜰 · 큰맘) */
function stayBox(lang: Lang): HTMLElement {
  const L2 = lang === "ko" || lang === "ja" || lang === "zh" || lang === "tw" ? lang : "en";
  const anySponsored = STAYS.some(x => stayHref(x, L2).sponsored);
  const cards = STAYS.map(x => {
    const { href, sponsored } = stayHref(x, L2);
    return h("article", { class: x.id === "l7" ? "stay best" : "stay" },
      h("span", { class: "stay-tier" }, pick(lang, x.tier)),
      h("b", {}, x.name),
      h("span", { class: "stay-why" }, pick(lang, x.why)),
      h("span", { class: "stay-price" }, pick(lang, x.price)),
      h("a", { class: "offer-btn", href, target: "_blank", rel: sponsored ? "sponsored noopener" : "noopener" }, t(lang, "stay.cta", { partner: STAY_PARTNER }), " →"));
  });
  return h("section", { class: "stay-box" },
    h("p", { class: "label" }, t(lang, "stay.label")),
    h("h2", {}, t(lang, "stay.title", { area: pick(lang, STAY_AREA) })),
    h("p", { class: "hint left" }, t(lang, "stay.why")),
    h("div", { class: "stay-list" }, ...cards),
    h("p", { class: "fine dark" }, t(lang, "stay.note", { date: STAY_CHECKED }) + (anySponsored ? " " + t(lang, "aff.disclosure") : "")));
}

/** 그날 실제로 필요한 것만 제휴 카드로 (링크가 없으면 안 보인다).
 *  1일차: 도착 — eSIM · 공항철도 표 · 교통카드 · 명동 숙소 (코스가 명동 숙소 기준). 2일차: 한복 대여·투어(DMZ 등). 6일차: 한강 유람선. */
function dayOffers(lang: Lang, dayId: number): (HTMLElement | null)[] {
  if (dayId === 1) return [offerCard(lang, "esim"), offerCard(lang, "arex"), offerCard(lang, "card"), stayBox(lang)];
  if (dayId === 2) return [offerCard(lang, "hanbok"), offerCard(lang, "tour")];
  if (dayId === 6) return [offerCard(lang, "cruise")];
  return [];
}

/** 「여행자들은 이렇게 말해요」: 그 언어 커뮤니티 후기에서 뽑은 말 (없으면 안 보인다) */
function voicesBox(lang: Lang, dayId: number): HTMLElement | null {
  const v = VOICES[lang];
  const lines = v?.days[dayId];
  if (!v || !lines?.length) return null;
  return h("div", { class: "voices" },
    h("p", { class: "label" }, "💬 " + t(lang, "s5.voices")),
    h("ul", {}, ...lines.map(x => h("li", {}, x))),
    h("p", { class: "fine" }, t(lang, "s5.voices_src", { src: v.source, date: v.checked })));
}

/* ---------- S6 공항 → 숙소 ---------- */

function airport(lang: Lang, areaId?: string): HTMLElement {
  const term = mem.terminal();
  const chips = h("div", { class: "dows", role: "group", "aria-label": t(lang, "s6.terminal_q") });
  for (const v of ["t1", "t2", "unsure"] as const) {
    const on = term === v;
    const btn = h("button", { type: "button", class: on ? "dow on" : "dow", "aria-pressed": on ? "true" : "false" }, t(lang, v === "unsure" ? "s6.unsure" : (`s6.${v}` as Key)));
    btn.addEventListener("click", () => { mem.setTerminal(v); render(); });
    chips.append(btn);
  }
  const termNote = term === "t2" ? h("p", { class: "box caution small" }, t(lang, "s6.t2_bus"))
    : term === "unsure" ? h("p", { class: "hint left" }, t(lang, "s6.unsure_note")) : null;
  const top = h("div", { class: "page-top" },
    pageHero("airport"),
    crumb(lang, t(lang, "page.airport")),
    h("h1", {}, t(lang, "s6.title")),
    h("p", { class: "label" }, t(lang, "s6.terminal_q")), chips, termNote,
    // 김포(GMP)에 내린 사람: 김포 길 페이지로 (12-24)
    h("p", { class: "hint left" }, h("a", { href: `${lang === "ja" || lang === "zh" || lang === "tw" ? lang + "/" : ""}gimpo-airport-to-seoul/` }, "✈ " + t(lang, "s6.gimpo"))));

  const area = areaById(areaId);
  if (!area) {
    const grid = h("div", { class: "areas" });
    for (const a of AREAS) grid.append(link(toHash({ screen: "airport", lang, area: a.id }), "area-btn", pick(lang, a.name)));
    return h("main", { class: "page tight" }, top,
      h("div", { class: "page-foot" }, h("p", { class: "label" }, t(lang, "s6.area_q")), h("p", { class: "hint left" }, t(lang, "s6.area_hint")), grid,
        link(toHash({ screen: "day", lang, days: 7, day: 7 }), "sub-btn center", t(lang, "s6.to_airport"))));
  }
  const steps = h("ol", { class: "steps" });
  area.steps.forEach((s, i) => steps.append(h("li", {}, h("span", { class: "num" }, String(i + 1)),
    h("span", { class: "what" }, h("b", {}, pick(lang, s.title)), s.detail ? h("span", {}, pick(lang, s.detail)) : null))));
  const rows = h("dl", { class: "rows" });
  for (const r of area.rows) {
    rows.append(h("div", { class: r.warn ? "row warn" : "row" },
      h("dt", {}, r.label ? pick(lang, r.label) : t(lang, `s6.${r.kind}` as Key)),
      h("dd", {}, pick(lang, r.text))));
  }
  return h("main", { class: "page tight" }, top,
    h("section", { class: "area-card" },
      h("h2", {}, t(lang, "s6.card_title", { area: pick(lang, area.name) })),
      h("p", { class: "label" }, t(lang, "s6.fastest")),
      steps, rows,
      offerCard(lang, "arex"),
      h("div", { class: "box next" }, h("b", {}, t(lang, "s5.next")), h("span", {}, pick(lang, area.next))),
      hotelCard(lang, area),
      driverBox(lang, area.naver),
      h("a", { class: "cta wide", href: naverUrl(area.naver), target: "_blank", rel: "noopener" }, t(lang, "s6.open_map")),
      h("p", { class: "hint left" }, t(lang, "s6.map_keyword", { kw: area.naver })),
      h("p", { class: "fine dark" }, t(lang, "s6.planned")),
      h("p", { class: "fine dark" }, t(lang, "s1.fares_note"))),
    link(toHash({ screen: "airport", lang }), "sub-btn center", t(lang, "s6.other_area")));
}

/* ---------- S7 첫걸음 ---------- */

/** 숙소 제휴 카드: 고른 지역 근처 숙소 검색 (cid 가 있을 때만) */
function hotelCard(lang: Lang, area: { name: { ko: string; en: string } }): HTMLElement | null {
  const href = hotelHref(area.name.en, lang === "ko" || lang === "ja" || lang === "zh" || lang === "tw" ? lang : "en");
  if (!href) return null;
  return h("aside", { class: "offer" },
    h("p", { class: "offer-label" }, t(lang, "aff.label")),
    h("b", {}, t(lang, "aff.hotel_title", { area: pick(lang, area.name) })),
    h("span", { class: "offer-note" }, t(lang, "aff.hotel_note")),
    h("a", { class: "offer-btn", href, target: "_blank", rel: "sponsored noopener" }, t(lang, "aff.cta", { partner: HOTEL.partner }), " →"),
    h("small", { class: "offer-fine" }, t(lang, "aff.disclosure")));
}

/** 제휴 카드 (링크가 있을 때만). 수익: 여행자가 어차피 사는 것을 미리 사게 돕는다 */
function offerCard(lang: Lang, id: string): HTMLElement | null {
  const o = offer(id, lang === "ko" ? "ko" : "en");
  if (!o) return null;
  return h("aside", { class: "offer" },
    h("p", { class: "offer-label" }, t(lang, "aff.label")),
    h("b", {}, pick(lang, o.title)),
    h("span", { class: "offer-note" }, pick(lang, o.note)),
    h("a", { class: "offer-btn", href: o.href, target: "_blank", rel: "sponsored noopener" }, t(lang, "aff.cta", { partner: o.partner }), " →"),
    h("small", { class: "offer-fine" }, t(lang, "aff.disclosure")));
}

/** 「Ask a local」 문장 카드: 누르면 화면 가득 큰 한국어 (현지인에게 보여 주기). 숙소 주소 카드는 기기 안에만 저장 */
function cards(lang: Lang): HTMLElement {
  const big = (ko: string, sub: string) => {
    const o = h("div", { class: "card-full", role: "dialog" }, h("div", { class: "cf-ko" }, ko), sub ? h("div", { class: "cf-sub" }, sub) : h("span", {}), h("div", { class: "cf-close" }, t(lang, "cards.close")));
    o.addEventListener("click", () => o.remove());
    document.body.append(o);
  };
  let addr = ""; try { addr = localStorage.getItem("kio:addr") || ""; } catch { /* 저장 못 해도 됨 */ }
  const input = h("textarea", { class: "addr", rows: "2", placeholder: t(lang, "cards.addr_ph") }) as HTMLTextAreaElement;
  input.value = addr;
  input.addEventListener("input", () => { try { localStorage.setItem("kio:addr", input.value); } catch { /* */ } });
  const showAddr = h("button", { type: "button", class: "btn" }, "🏨 " + t(lang, "cards.addr_show"));
  showAddr.addEventListener("click", () => { if (input.value.trim()) big("여기로 가 주세요.\n" + input.value.trim(), pick(lang, { ko: "", en: "Please take me here." })); else input.focus(); });
  const list = PHRASES.map(p => {
    const b = h("button", { type: "button", class: "phrase" }, h("span", { class: "ph-i" }, p.icon), h("span", { class: "ph-ko" }, p.ko), lang === "ko" ? h("span", {}) : h("span", { class: "ph-en" }, pick(lang, { ko: "", en: p.en })));
    b.addEventListener("click", () => big(p.ko, lang === "ko" ? "" : pick(lang, { ko: "", en: p.en })));
    return b;
  });
  return h("main", { class: "page cards" },
    h("div", { class: "page-top" }, crumb(lang, t(lang, "cards.title")), h("h1", {}, t(lang, "cards.title")), h("p", { class: "body" }, t(lang, "cards.sub"))),
    h("section", { class: "fs-block" }, h("p", { class: "small" }, t(lang, "cards.addr_label")), input, showAddr),
    h("div", { class: "phrase-list" }, ...list),
    h("a", { class: "sub", href: "https://papago.naver.com/", target: "_blank", rel: "noopener" }, t(lang, "cards.reply")));
}

function start(lang: Lang): HTMLElement {
  const block = (title: Key, ...lines: Key[]) => h("section", { class: "fs-block" }, h("h2", {}, t(lang, title)), ...lines.map(k => h("p", {}, t(lang, k))));
  const tel = (num: string, key: Key) => h("a", { class: "tel", href: `tel:${num}` }, h("b", {}, num), h("span", {}, t(lang, key)));
  const forget = h("button", { type: "button", class: "forget" }, t(lang, "s7.forget"));
  forget.addEventListener("click", () => {
    // 되돌릴 수 없으니 한 번 더 묻는다
    const yes = h("button", { type: "button", class: "forget danger" }, t(lang, "s7.forget_yes"));
    const no = h("button", { type: "button", class: "forget" }, t(lang, "s7.forget_no"));
    const ask = h("div", { class: "confirm" }, h("p", {}, t(lang, "s7.forget_q")), h("div", { class: "confirm-row" }, no, yes));
    yes.addEventListener("click", () => { mem.forget(); ask.remove(); toast(t(lang, "s7.forgotten")); });
    no.addEventListener("click", () => ask.remove());
    forget.after(ask);
  });
  return h("main", { class: "page first-steps" },
    h("div", { class: "page-top" }, pageHero("namsan"), crumb(lang, t(lang, "page.start")), h("h1", {}, t(lang, "s7.title")), h("p", { class: "body" }, t(lang, "s7.sub"))),
    // 출발 전에 (2026-: 전자입국신고서 의무) · 미리 깔 앱 — 다른 여행 앱들이 꼭 말하는 것
    h("section", { class: "fs-block" }, h("h2", {}, t(lang, "s7.before_title")),
      h("p", { class: "box next small" }, "📶 " + t(lang, "s7.offline")),
      h("p", {}, t(lang, "s7.before_arrival")),
      h("a", { class: "sub", href: "https://www.e-arrivalcard.go.kr", target: "_blank", rel: "noopener" }, t(lang, "s7.before_arrival_link")),
      h("p", {}, t(lang, "s7.before_keta")),
      h("a", { class: "sub", href: "https://www.k-eta.go.kr", target: "_blank", rel: "noopener" }, t(lang, "s7.before_keta_link"))),
    // 「Ask a local」 — 현지인에게 묻기 (구글 폼). 쓸모 먼저: 사람이 무엇을 궁금해하는지 모으는 창구
    h("a", { class: "btn", href: `#/${lang}/cards` }, t(lang, "cards.open")),
    h("section", { class: "fs-block" }, h("h2", {}, t(lang, "ask.title")), h("p", {}, t(lang, "ask.body")),
      h("a", { class: "btn", href: `#/${lang}/ask` }, t(lang, "ask.btn"))),
    offerCard(lang, "esim"),
    h("section", { class: "fs-block" }, h("h2", {}, t(lang, "s7.apps_title")),
      h("p", {}, t(lang, "s7.app_naver")), h("p", {}, t(lang, "s7.app_papago")), h("p", {}, t(lang, "s7.app_kakaot"))),
    block("s7.money_title", "s7.money_1", "s7.money_2"),
    block("s7.card_title", "s7.card_1", "s7.card_2"),
    offerCard(lang, "card"),
    block("s7.net_title", "s7.net_1", "s7.net_2"),
    block("s7.hotel_title", "s7.hotel_1", "s7.hotel_2"),
    block("s7.taxi_title", "s7.taxi_1", "s7.taxi_2"),
    h("section", { class: "fs-block" }, h("h2", {}, t(lang, "s7.help_title")),
      h("div", { class: "tels" }, tel("1330", "s7.help_1330"), tel("1345", "s7.help_1345"), tel("112", "s7.help_112"), tel("119", "s7.help_119")),
      h("p", {}, t(lang, "s7.pharmacy"))),
    h("div", { class: "page-foot" },
      h("p", { class: "fine dark" }, t(lang, "s7.privacy")), forget,
      h("p", { class: "fine dark" }, INTRO_IMAGE.credit), h("p", { class: "fine dark" }, t(lang, "s1.fares_note"))));
}

/* ---------- 그리기 ---------- */

function render() {
  document.querySelectorAll(".sheet-wrap").forEach(n => n.remove());
  const r = parse(location.hash);
  if (r.screen === "intro" || !r.lang) {
    mem.countVisit(todayStr());
    app.classList.remove("dark-app"); document.body.classList.remove("dark-body");
    app.replaceChildren(intro());
    document.documentElement.lang = "en";
    return;
  }
  const lang = r.lang;
  document.documentElement.lang = htmlLang(lang);
  // 재방문 화면(내 동선 짜기 · 일정 · 저장 · 더 깊이)은 뺐다 → 옛 주소로 오면 첫 방문 코스로
  if (r.screen === "route" || r.screen === "plan" || r.screen === "saved" || r.screen === "deeper") { location.replace(toHash({ screen: "length", lang })); return; }
  const side = sideOf(r.screen);
  if (side) mem.remember(side, toHash(r));
  let view: HTMLElement;
  switch (r.screen) {
    case "split": view = split(lang); break;
    case "length": view = length(lang); break;
    case "course": view = course(lang, r.days ?? 7); break;
    case "day": view = dayPage(lang, r.days ?? 7, r.day ?? 1); break;
    case "start": view = start(lang); break;
    case "cards": view = cards(lang); break;
    case "ask": view = askPage(lang); break;
    case "book": view = bookPage(lang); break;
    default: view = airport(lang, r.area);
  }
  app.classList.add("dark-app");
  document.body.classList.add("dark-body");
  const act = r.screen === "split" || r.screen === "length" ? "plan" : r.screen === "course" || r.screen === "day" ? "course" : r.screen === "airport" ? "airport" : r.screen === "ask" ? "ask" : "";
  const mainCol = r.screen === "split" ? h("div", { class: "shell-main" }, view) : h("div", { class: "shell-main" }, tabBar({ ...r, lang }), view);
  app.replaceChildren(darkBg(), h("div", { class: "shell" }, siteNav(lang, act), mainCol, siteSide(lang)));
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);

// 방문자 수 (GoatCounter: 쿠키 없음, 개인 정보 안 모음). 화면이 # 주소라 바뀔 때마다 그 화면을 한 번 센다.
type GC = { count?: (o: { path: string; title?: string; event?: boolean }) => void };
/** 버튼 누른 횟수 (GoatCounter 이벤트, 개인정보 없음) — 「이날 바꾸기」가 쓸모 있는지 보려고 */
const countEvent = (path: string, title: string) => { try { (window as unknown as { goatcounter?: GC }).goatcounter?.count?.({ path, title, event: true }); } catch { /* 못 세도 괜찮다 */ } };
const countView = () => { try { const gc = (window as unknown as { goatcounter?: GC }).goatcounter; gc?.count?.({ path: location.pathname + location.hash.replace(/\?.*$/, "") }); } catch { /* 못 세도 괜찮다 */ } };
window.addEventListener("hashchange", countView);
// 세는 스크립트(count.js)가 늦게 올 수 있어서, 준비될 때까지 잠깐 기다렸다가 첫 화면을 센다
let gcTries = 0;
const firstCount = () => { const gc = (window as unknown as { goatcounter?: GC }).goatcounter; if (gc?.count) countView(); else if (gcTries++ < 20) setTimeout(firstCount, 500); };
window.addEventListener("load", firstCount);
render();

// 오프라인 저장 (빌드한 사이트에서만; 개발 서버에서는 안 씀)
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("./sw.js").catch(() => {}); });
}
