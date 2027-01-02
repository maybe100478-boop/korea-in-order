// 구글 검색용 정적 페이지. 빌드할 때 dist/ 에 실제 HTML 파일로 쓴다 (vite.config.ts 의 seoPages 플러그인).
// 왜: 앱 화면은 # 주소라 구글이 안쪽 내용을 거의 못 읽는다. 「Incheon Airport to Hongdae」 같은 검색에 걸리려면
//     주제마다 글이 들어 있는 진짜 페이지가 있어야 한다. 내용은 앱과 같은 데이터(areas.ts · course.ts)에서 만든다.
// 언어: 영어(주소 그대로)와 일본어(ja/ 아래 같은 구조). 서로 hreflang 으로 짝지어 구글이 언어별로 보여 주게.
// 수익: 검색으로 들어온 여행자 → 앱 · 제휴 카드(숙소 등)로 이어진다.
import { AREAS, naverUrl, type Area } from "../data/areas";
import { MENU, MENU_SRC } from "../data/menu-words";
import { ALT_DAYS, DAYS, planIds, type Day } from "../data/course";
import { STAYS, STAY_CHECKED, stayHref } from "../data/stay";
import { CHECKED, DEPART_TABLE, GIMPO, PALACE, SEOUL_SKY, GUARD, usd, won } from "../data/facts";
import { t, type Key } from "../i18n";
import { hotelHref, HOTEL, offer } from "../data/affiliates";
import { creditOf, spotImg, spotsFor } from "../data/spots";
import { HOME_CARDS, HOME_TEXT } from "../data/home";
import { INTEREST_SPOTS } from "../data/interests";
import { JA } from "../data/ja-content";
import { ZH } from "../data/zh-content";
import { TW } from "../data/tw-content";
import OpenCC from "opencc-js";
import { iconSvg } from "../icons";
/** 번체(대만식): 페이지 제목·안내 문구는 간체를 빌드할 때 바꾼다 */
const toTW = OpenCC.Converter({ from: "cn", to: "twp" });

export const SITE = "https://koreainorder.com/";
export type PL = "en" | "ja" | "zh" | "tw";
export const PAGE_LANGS: PL[] = ["en", "ja", "zh", "tw"];
const DICT: Partial<Record<PL, Record<string, string>>> = { ja: JA, zh: ZH, tw: TW };
/** hreflang 표기 */
const HL: Record<PL, string> = { en: "en", ja: "ja", zh: "zh-Hans", tw: "zh-Hant" };
/** key = 언어 앞머리를 뺀 주소 (영어·일본어 짝을 찾는 데 씀) */
export type Page = { path: string; key: string; lang: PL; title: string; description: string; body: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tx = (L: PL, o: { en: string }) => esc(DICT[L]?.[o.en] ?? o.en);
const list = (L: PL, a: string[]) => a.map(x => esc(DICT[L]?.[x] ?? x));
const X = (L: PL, en: string, ja: string, zh: string) => (L === "ja" ? ja : L === "zh" ? zh : L === "tw" ? toTW(zh) : en);
const short = (L: PL, a: Area) => (L === "en" ? esc(a.name.en.split("/")[0].trim()) : esc(DICT[L]?.[a.name.en] ?? a.name.en));
const tt = (L: PL, k: Key) => esc(t(L, k));
const ROW: Record<string, Key> = { fastest: "s6.fastest", cheapest: "s6.cheapest", door: "s6.door", taxi: "s6.taxi", late: "s6.late", note: "s6.note" };
const BRAND = " | Korea in Order";

/** 페이지 깊이만큼 ../ (사이트 맨 위로 가는 상대 주소) */
const up = (path: string) => "../".repeat(path.split("/").filter(Boolean).length);
const pre = (L: PL) => (L === "en" ? "" : L + "/");

function page(L: PL, key: string, title: string, description: string, body: string): Page {
  return { path: pre(L) + key, key, lang: L, title: title + BRAND, description, body };
}

function hotelBox(L: PL, a: Area): string {
  const href = hotelHref(a.name.en, L);
  if (!href) return "";
  return `<aside class="offer"><p class="offer-label">${tt(L, "aff.label")}</p><b>${esc(t(L, "aff.hotel_title", { area: L === "en" ? a.name.en.split("/")[0].trim() : DICT[L]?.[a.name.en] ?? a.name.en }))}</b>
<span>${tt(L, "aff.hotel_note")}</span>
<a class="btn" href="${esc(href)}" target="_blank" rel="sponsored noopener">${esc(t(L, "aff.cta", { partner: HOTEL.partner }))} →</a>
<small>${tt(L, "aff.disclosure")}</small></aside>`;
}

function offerBox(L: PL, id: string): string {
  const o = offer(id, "en");
  if (!o) return "";
  return `<aside class="offer"><p class="offer-label">${tt(L, "aff.label")}</p><b>${tx(L, o.title)}</b><span>${tx(L, o.note)}</span>
<a class="btn" href="${esc(o.href)}" target="_blank" rel="sponsored noopener">${esc(t(L, "aff.cta", { partner: o.partner }))} →</a>
<small>${tt(L, "aff.disclosure")}</small></aside>`;
}

const crumb = (L: PL, depth: string, ...rest: string[]) => `<p class="crumb"><a href="${depth}guide/">${X(L, "Seoul guides", "ソウル旅行ガイド", "首尔旅行指南")}</a>${rest.map(r => ` › ${r}`).join("")}</p>`;

function airportPage(L: PL, a: Area): Page {
  const key = `airport/${a.id}/`;
  const path = pre(L) + key;
  const name = short(L, a);
  const steps = a.steps.map((s, i) => `<li><span class="n">${i + 1}</span><div><b>${tx(L, s.title)}</b>${s.detail ? `<p>${tx(L, s.detail)}</p>` : ""}</div></li>`).join("");
  const rows = a.rows.map(r => `<div class="row${r.warn ? " warn" : ""}"><dt>${r.label ? tx(L, r.label) : tt(L, ROW[r.kind])}</dt><dd>${tx(L, r.text)}</dd></div>`).join("");
  const others = AREAS.filter(x => x.id !== a.id).map(x => `<li><a href="../${x.id}/">${X(L, `Incheon Airport to ${short(L, x)}`, `仁川空港から${short(L, x)}へ`, `仁川机场到${short(L, x)}`)}</a></li>`).join("");
  return page(L, key,
    X(L, `Incheon Airport to ${name}: fastest, cheapest and late-night options`, `仁川空港から${name}への行き方：いちばん速い・安い・深夜の方法`, `仁川机场到${name}怎么走：最快、最便宜和深夜的方法`),
    X(L, `How to get from Incheon Airport (ICN) to ${a.name.en} in Seoul: the fastest train, the cheapest way, the bus to your door, taxi fares and what to do if you land late. Fares checked ${CHECKED}.`, `仁川空港からソウル・${name}への行き方。いちばん速い列車、いちばん安い方法、ホテル前まで行くバス、タクシー料金、遅く着いたときの方法まで。運賃確認日 ${CHECKED}。`, `从仁川机场到首尔${name}怎么走：最快的列车、最便宜的方法、到酒店门口的巴士、出租车价格，以及晚到时怎么办。票价核对日期 ${CHECKED}。`),
    `${crumb(L, "../../", X(L, "Airport to hotel", "空港からホテルへ", "从机场到酒店"))}
<h1>${X(L, `Incheon Airport to ${esc(a.name.en)}`, `仁川空港 → ${name}`, `仁川机场 → ${name}`)}</h1>
<p class="lead">${X(L, `Staying in ${name}? Here is the whole ride from the arrival gate to your hotel, in order.`, `${name}に泊まりますか？到着ゲートからホテルまで、順番にすべて書いてあります。`, `住在${name}？从到达口到酒店，按顺序全部写好了。`)}</p>
<h2>${X(L, "Fastest way", "いちばん速い行き方", "最快的走法")}</h2><ol class="steps">${steps}</ol>
<h2>${X(L, "Other ways", "ほかの行き方", "其他走法")}</h2><dl class="rows">${rows}</dl>
<p class="box"><b>${tt(L, "s5.next")}</b> ${tx(L, a.next)}</p>
${hotelBox(L, a)}
<div class="driver"><small>${tt(L, "s6.show_driver")}</small><b lang="ko">${esc(a.naver)}</b></div>
<a class="btn wide" href="${up(path)}#/${L}/airport/${a.id}">${X(L, "Open the step-by-step card →", "アプリで手順カードを開く →", "在应用中打开步骤卡片 →")}</a>
<a class="btn ghost wide" href="${esc(naverUrl(a.naver))}" target="_blank" rel="noopener">${tt(L, "s6.open_map")} (${esc(a.naver)})</a>
<p class="fine">${tt(L, "s6.planned")} ${X(L, `Fares checked ${CHECKED}.`, `運賃確認日 ${CHECKED}。`, `票价核对日期 ${CHECKED}。`)}</p>
<h2>${X(L, "Staying somewhere else?", "ほかのエリアに泊まるなら", "住在其他区域？")}</h2><ul class="links">${others}</ul>
<p class="fine">❄ <a href="../../seoul-in-winter/">${X(L, "Landing between December and February? How cold it gets, and what to pack", "12〜2月に着くなら：寒さと持ち物", "12月到2月到达？有多冷、带什么")}</a></p>
<p class="fine">🧧 <a href="../../lunar-new-year-seoul-2027/">${X(L, "Landing during Lunar New Year (Feb 6–9, 2027)? What is open and what changes", "旧正月の連休（2027年2月6〜9日）に着くなら：開いているもの・変わること", "春节假期（2027年2月6日至9日）到达？什么开门、有什么变化")}</a></p>`);
}

function dayPage(L: PL, d: Day): Page {
  const key = `seoul-itinerary/day-${d.id}/`;
  const path = pre(L) + key;
  const blocks = d.blocks.map(b => `<li><span class="t">${esc(b.t)}</span><div><b>${tx(L, b.title)}</b>${b.detail ? `<p>${tx(L, b.detail)}</p>` : ""}</div></li>`).join("");
  const tips = d.tips.en.length ? `<h2>${tt(L, "s5.tips")}</h2><ul>${list(L, d.tips.en).map(x => `<li>${x}</li>`).join("")}</ul>` : "";
  const dn = (n: number) => X(L, `Day ${n}`, `${n}日目`, `第${n}天`);
  const all = X(L, "All 7 days", "7日間すべて", "全部7天");
  const prev = d.id > 1 ? `<a href="../day-${d.id - 1}/">← ${dn(d.id - 1)}</a>` : `<a href="../">${all}</a>`;
  const next = d.id < DAYS.length ? `<a href="../day-${d.id + 1}/">${dn(d.id + 1)} →</a>` : `<a href="../">${all}</a>`;
  const spots = spotsFor(d, false).map(x => { const c = creditOf(x.id); return `<figure class="spot"><img src="${up(path)}${spotImg(x.id)}" alt="${tx(L, x.name)}" loading="lazy" width="1200" height="700"><figcaption><b>${tx(L, x.name)}</b> ${tx(L, x.line)}${c ? `<small><a href="${esc(c.page)}" rel="noopener">Photo: ${esc(c.artist || "Wikimedia Commons")} · ${esc(c.license)}</a></small>` : ""}</figcaption></figure>`; }).join("");
  return page(L, key,
    X(L, `Seoul itinerary Day ${d.id}: ${d.title.en}`, `ソウル旅行${d.id}日目：${JA[d.title.en] ?? d.title.en}`, `首尔旅行第${d.id}天：${ZH[d.title.en] ?? d.title.en}`),
    X(L, `Day ${d.id} of a 7-day first-time Seoul itinerary: ${d.tagline.en} Times, transit and costs in order.`, `はじめてのソウル7日間プランの${d.id}日目：${JA[d.tagline.en] ?? d.tagline.en} 時間・移動・費用を順番に。`, `首次首尔7日游第${d.id}天：${ZH[d.tagline.en] ?? d.tagline.en} 时间、交通、花费按顺序写好。`),
    `${crumb(L, "../../", `<a href="../">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a>`)}
<h1>${dn(d.id)}: ${tx(L, d.title)}</h1>
<p class="lead">${tx(L, d.tagline)}</p>
<p class="meta">${esc(t(L, "s4.day_meta", { stops: d.stops, walk: d.walk }))} · ${tx(L, d.cost)}</p>
${spots}
<ol class="steps time">${blocks}</ol>
<p class="box"><b>${tt(L, "s5.next")}</b> ${tx(L, d.next)}</p>
${d.caution ? `<p class="box warn"><b>${tt(L, "s5.caution")}</b> ${tx(L, d.caution)}</p>` : ""}
${d.rain ? `<p class="box"><b>${X(L, "If it rains", "雨なら", "下雨的话")}</b> ${tx(L, d.rain)}</p>` : ""}
${tips}
${d.id === 2 ? `<p class="box">🎬 <a href="../../kpop-demon-hunters-seoul-locations/">${X(L, "Bukchon and Gyeongbokgung are in KPop Demon Hunters: see the 9 real places", "北村と景福宮はKPop Demon Huntersに登場：本物の場所9か所", "北村和景福宫出现在《KPop猎魔女团》里：9个真实地点")} →</a></p>` : d.id === 5 ? `<p class="box">🎬 <a href="../../k-drama-filming-locations-seoul/">${X(L, "Haenggung-dong next to the fortress is where Our Beloved Summer was filmed", "城壁のそばの行宮洞は「その年、私たちは」のロケ地", "城墙旁的行宫洞是《那年，我们的夏天》的取景地")} →</a></p>` : ""}
${ALT_DAYS[d.id] ? `<p class="box"><b>${X(L, "Another plan for this day", "この日の別プラン", "这一天的另一个行程")}</b> <a href="swap/">${tx(L, ALT_DAYS[d.id].title)} →</a></p>` : ""}
<a class="btn wide" href="${up(path)}#/${L}/first/7/${d.id}">${X(L, "Open this day in the app →", "アプリでこの日を開く →", "在应用中打开这一天 →")}</a>
<nav class="pager">${prev}${next}</nav>`);
}

/** 「이날 바꾸기」 대체 일정 검색 페이지 (2026-12-23): 장소 이름으로 검색하는 사람을 데려온다 */
const ALT_SEO: Record<number, [string, string, string]> = {
  2: ["Changdeokgung Palace and Gwangjang Market: a quiet Seoul day", "昌徳宮と広蔵市場：静かなソウルの1日", "昌德宫和广藏市场：安静的首尔一日"],
  3: ["Seokchon Lake and Seoul Sky: Seoul from the top in one day", "石村湖とソウルスカイ：高い所から見るソウルの1日", "石村湖和首尔天空：从高处看首尔的一天"],
  4: ["Starfield Library, Bongeunsa and COEX: a rainy-day Seoul plan", "ピョルマダン図書館・奉恩寺・COEX：雨の日のソウルプラン", "星空图书馆、奉恩寺和COEX：首尔雨天行程"],
  5: ["Incheon Chinatown day trip from Seoul by subway", "ソウルから地下鉄で仁川チャイナタウン日帰り", "从首尔坐地铁去仁川唐人街一日游"]
};
function altDayPage(L: PL, id: number): Page {
  const d = ALT_DAYS[id];
  const key = `seoul-itinerary/day-${id}/swap/`;
  const path = pre(L) + key;
  const [en, ja, zh] = ALT_SEO[id];
  const blocks = d.blocks.map(b => `<li><span class="t">${esc(b.t)}</span><div><b>${tx(L, b.title)}</b>${b.detail ? `<p>${tx(L, b.detail)}</p>` : ""}</div></li>`).join("");
  const tips = d.tips.en.length ? `<h2>${tt(L, "s5.tips")}</h2><ul>${list(L, d.tips.en).map(x => `<li>${x}</li>`).join("")}</ul>` : "";
  const dn = X(L, `Day ${id}`, `${id}日目`, `第${id}天`);
  return page(L, key, X(L, en, ja, zh),
    X(L, `${d.tagline.en} A swap-in day for a first Seoul trip, with times, transit and costs in order.`, `${JA[d.tagline.en] ?? d.tagline.en} はじめてのソウル旅行の入れ替えプラン。時間・移動・費用を順番に。`, `${ZH[d.tagline.en] ?? d.tagline.en} 首次首尔旅行的替换行程，时间、交通、花费按顺序写好。`),
    `${crumb(L, "../../../", `<a href="../../">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a> › <a href="../">${dn}</a>`)}
<h1>${X(L, en, ja, zh)}</h1>
<p class="lead">${tx(L, d.tagline)}</p>
<p class="meta">${esc(t(L, "s4.day_meta", { stops: d.stops, walk: d.walk }))} · ${tx(L, d.cost)}</p>
<ol class="steps time">${blocks}</ol>
${d.caution ? `<p class="box warn"><b>${tt(L, "s5.caution")}</b> ${tx(L, d.caution)}</p>` : ""}
${d.rain ? `<p class="box"><b>${X(L, "If it rains", "雨なら", "下雨的话")}</b> ${tx(L, d.rain)}</p>` : ""}
${tips}
<a class="btn wide" href="${up(path)}#/${L}/first/7/${id}">${X(L, "Open this day in the app and tap Swap →", "アプリでこの日を開いて入れ替え →", "在应用中打开这一天并点「更换」 →")}</a>
<nav class="pager"><a href="../">← ${X(L, "Original plan", "元のプラン", "原行程")}</a><a href="../../">${X(L, "All 7 days", "7日間すべて", "全部7天")}</a></nav>`);
}

function itineraryPage(L: PL): Page {
  const key = "seoul-itinerary/";
  const items = DAYS.map(d => `<li><a href="day-${d.id}/"><b>${X(L, `Day ${d.id}`, `${d.id}日目`, `第${d.id}天`)}: ${tx(L, d.title)}</b><span>${tx(L, d.tagline)}</span></a></li>`).join("");
  return page(L, key,
    X(L, "7-day Seoul itinerary for first-timers, written in order", "はじめてのソウル7日間プラン：順番どおりに", "首次首尔7日游：按顺序走"),
    X(L, "A first-time Seoul trip in 7 days: from Incheon Airport to palaces, markets and neighborhoods, with times, transit and costs for each day. Fits 3 to 14 days.", "はじめてのソウル旅行を7日間で。仁川空港から宮殿、市場、街歩きまで、毎日の時間・移動・費用つき。3〜14日にも合わせられます。", "第一次来首尔，7天玩转。从仁川机场到宫殿、市场、街区，每天的时间、交通和花费都写好了。3到14天也能调整。"),
    `${crumb(L, "../")}
<h1>${X(L, "7-day Seoul itinerary for first-timers", "はじめてのソウル7日間プラン", "首次首尔7日游")}</h1>
<p class="lead">${X(L, "One week, written as a to-do list. Each day has times, transit and what it costs. It assumes a hotel in central Seoul and an afternoon arrival.", "1週間をやることリストにしました。毎日の時間・移動・費用つき。ソウル中心部のホテル、午後到着が前提です。", "把一周写成待办清单。每天都有时间、交通和花费。前提是住在首尔市中心、下午到达。")}</p>
<ol class="days">${items}</ol>
<a class="btn wide" href="${up(pre(L) + key)}#/${L}/first">${X(L, "Make it fit your dates (3–14 days) →", "日数に合わせる（3〜14日）→", "按你的天数调整（3–14天）→")}</a>
<p class="fine">${X(L, `Fares checked ${CHECKED}.`, `運賃確認日 ${CHECKED}。`, `票价核对日期 ${CHECKED}。`)}</p>`);
}

function departPage(L: PL): Page {
  const key = "seoul-to-incheon-airport/";
  const rows = DEPART_TABLE.map(r => `<tr><td>${r.flight}</td><td><b>${r.leave}</b></td><td>${r.train ?? tt(L, "s5.depart_taxi")}</td><td>${r.arrive}</td></tr>`).join("");
  const last = DAYS[DAYS.length - 1];
  return page(L, key,
    X(L, "When to leave Seoul for Incheon Airport, by flight time", "ソウルから仁川空港へ何時に出るか（フライト時間別）", "从首尔几点出发去仁川机场（按航班时间）"),
    X(L, "Find your flight time and see when to leave your Seoul hotel, which AREX express train to take from Seoul Station, and when you reach Terminal 1 or 2.", "フライトの時間から、ソウルのホテルを何時に出るか、ソウル駅から乗るAREX直通列車、第1・第2ターミナルに着く時間がわかります。", "按航班时间查：几点离开首尔的酒店、从首尔站坐哪班AREX直达列车、几点到第1或第2航站楼。"),
    `${crumb(L, "../")}
<h1>${X(L, "When to leave Seoul for Incheon Airport", "ソウルから仁川空港へ、何時に出る？", "从首尔去仁川机场，几点出发？")}</h1>
<p class="lead">${X(L, "For international flights, be at the airport 3 hours before departure. This table works backwards from your flight, assuming a hotel in central Seoul (Myeongdong, about 35 minutes to Seoul Station) and the AREX express train.", "国際線は出発3時間前に空港へ。この表はフライト時間から逆算しています。ソウル中心部（明洞、ソウル駅まで約35分）のホテルとAREX直通列車が前提です。", "国际航班提前3小时到机场。这张表从航班时间倒推，前提是住在首尔市中心（明洞，到首尔站约35分钟）并坐AREX直达列车。")}</p>
<table class="tbl"><thead><tr><th>${tt(L, "s5.depart_flight")}</th><th>${tt(L, "s5.depart_leave")}</th><th>${X(L, "Express from Seoul Station", "ソウル駅発の直通", "首尔站发直达")}</th><th>${X(L, "Arrive T1 / T2", "第1 / 第2着", "到第1 / 第2航站楼")}</th></tr></thead><tbody>${rows}</tbody></table>
<p class="box"><b>${X(L, "Early flight?", "早朝の便？", "早班机？")}</b> ${X(L, "The first express train is too late for a 9:00 flight. Take a taxi, or stay near the airport the night before.", "9時の便には直通の始発では間に合いません。タクシーか、前の晩は空港の近くに泊まりましょう。", "9点的航班坐直达首班车来不及。坐出租车，或者前一晚住在机场附近。")}</p>
${last.caution ? `<p class="box warn"><b>${tt(L, "s5.caution")}</b> ${tx(L, last.caution)}</p>` : ""}
<a class="btn wide" href="${up(pre(L) + key)}#/${L}/first/7/${last.id}">${X(L, "Open your last day in the app →", "アプリで最終日を開く →", "在应用中打开最后一天 →")}</a>
<p class="fine">${X(L, `Planned times. Check the AREX timetable on the day. Checked ${CHECKED}.`, `予定の時刻です。当日はAREXの時刻表を確認してください。確認日 ${CHECKED}。`, `这是计划时间，当天请查看AREX时刻表。核对日期 ${CHECKED}。`)}</p>
<h2>${X(L, "Arriving instead?", "到着の日は？", "到达那天呢？")}</h2><ul class="links">${AREAS.slice(0, 5).map(a => `<li><a href="../airport/${a.id}/">${X(L, `Incheon Airport to ${short(L, a)}`, `仁川空港から${short(L, a)}へ`, `仁川机场到${short(L, a)}`)}</a></li>`).join("")}<li><a href="../guide/">${X(L, "All 10 hotel areas", "ホテルエリア10か所すべて", "全部10个酒店区域")}</a></li></ul>`);
}

function firstStepsPage(L: PL): Page {
  const key = "first-day-in-korea/";
  const sec = (title: Key, ...lines: Key[]) => `<h2>${tt(L, title)}</h2>${lines.map(l => `<p>${tt(L, l)}</p>`).join("")}`;
  return page(L, key,
    X(L, "First day in Korea: money, T-money card, eSIM and help numbers", "韓国旅行の初日：お金・T-money・eSIM・困ったときの番号", "韩国旅行第一天：钱、T-money、eSIM和求助电话"),
    X(L, "What to sort out on your first day in Korea: cards vs cash, buying a T-money transit card, getting online with an eSIM, hotel check-in, and the numbers to call for help.", "韓国に着いた日にやること。カードと現金、T-money交通カードの買い方、eSIMでネット接続、ホテルのチェックイン、困ったときの電話番号。", "到韩国第一天要做的事：刷卡还是现金、怎么买T-money交通卡、用eSIM上网、酒店入住，以及求助电话。"),
    `${crumb(L, "../")}
<h1>${X(L, "First day in Korea: the short list", "韓国旅行の初日：これだけ", "韩国旅行第一天：就这几件事")}</h1>
<p class="lead">${tt(L, "s7.sub")}</p>
${sec("s7.money_title", "s7.money_1", "s7.money_2")}
${sec("s7.card_title", "s7.card_1", "s7.card_2")}${offerBox(L, "card")}
${sec("s7.net_title", "s7.net_1", "s7.net_2")}${offerBox(L, "esim")}
${sec("s7.hotel_title", "s7.hotel_1", "s7.hotel_2")}
${sec("s7.taxi_title", "s7.taxi_1", "s7.taxi_2")}
<h2>${tt(L, "s7.help_title")}</h2>
<ul class="links"><li><a href="tel:1330"><b>1330</b></a> ${tt(L, "s7.help_1330")}</li><li><a href="tel:1345"><b>1345</b></a> ${tt(L, "s7.help_1345")}</li><li><a href="tel:112"><b>112</b></a> ${tt(L, "s7.help_112")}</li><li><a href="tel:119"><b>119</b></a> ${tt(L, "s7.help_119")}</li></ul>
<p>${tt(L, "s7.pharmacy")}</p>
<a class="btn wide" href="${up(pre(L) + key)}#/${L}/start">${X(L, "Open First steps in the app →", "アプリで「はじめの一歩」を開く →", "在应用中打开「第一步」→")}</a>
<h2>${tt(L, "s5.next")}</h2><ul class="links"><li><a href="../before-you-fly-korea/">${X(L, "Before you fly: e-Arrival Card, K-ETA, apps", "出発前に：e-Arrival Card・K-ETA・アプリ", "出发前：e-Arrival Card、K-ETA、应用")}</a></li><li><a href="../airport/myeongdong/">${X(L, "Incheon Airport to your hotel", "仁川空港からホテルへ", "从仁川机场到酒店")}</a></li><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li></ul>`);
}

function beforePage(L: PL): Page {
  const key = "before-you-fly-korea/";
  return page(L, key,
    X(L, "Before you fly to Korea: e-Arrival Card, K-ETA, eSIM and apps", "韓国へ出発する前に：e-Arrival Card・K-ETA・eSIM・アプリ", "去韩国之前：e-Arrival Card、K-ETA、eSIM和应用"),
    X(L, "The short checklist before a first trip to Korea: submit the free e-Arrival Card in the 3 days before landing, check K-ETA, get an eSIM, and install Naver Map, Papago and Kakao T.", "はじめての韓国旅行の前にやること。到着前3日以内に無料のe-Arrival Cardを提出、K-ETAの確認、eSIMの準備、Naver Map・Papago・Kakao Tのインストール。", "第一次去韩国前的清单：到达前3天内提交免费的e-Arrival Card，确认K-ETA，准备eSIM，装好Naver Map、Papago和Kakao T。"),
    `${crumb(L, "../")}
<h1>${X(L, "Before you fly to Korea", "韓国へ出発する前に", "去韩国之前")}</h1>
<p class="lead">${X(L, "Four things to do at home. Each takes a few minutes.", "家でやることは4つ。どれも数分で終わります。", "在家要做4件事，每件几分钟。")}</p>
<h2>1. e-Arrival Card</h2><p>${tt(L, "s7.before_arrival")}</p>
<p><a href="https://www.e-arrivalcard.go.kr" target="_blank" rel="noopener">${tt(L, "s7.before_arrival_link")}</a></p>
<h2>2. K-ETA</h2><p>${tt(L, "s7.before_keta")}</p>
<p><a href="https://www.k-eta.go.kr" target="_blank" rel="noopener">${tt(L, "s7.before_keta_link")}</a></p>
<h2>3. ${tt(L, "s7.net_title")}</h2><p>${tt(L, "s7.net_1")} ${tt(L, "s7.net_2")}</p>${offerBox(L, "esim")}
<h2>4. ${tt(L, "s7.apps_title")}</h2><ul><li>${tt(L, "s7.app_naver")}</li><li>${tt(L, "s7.app_papago")}</li><li>${tt(L, "s7.app_kakaot")}</li></ul>
<a class="btn wide" href="${up(pre(L) + key)}#/${L}/start">${X(L, "Open Essentials in the app →", "アプリで「準備」を開く →", "在应用中打开「准备」→")}</a>
<p class="fine">${X(L, "Entry rules change. Always check the official sites above before you travel. Checked 2026-12-20.", "入国のルールは変わります。出発前に必ず上の公式サイトで確認してください。確認日 2026-12-20。", "入境规定会变。出发前一定要在上面的官方网站确认。核对日期 2026-12-20。")}</p>
<h2>${tt(L, "s5.next")}</h2><ul class="links"><li><a href="../first-day-in-korea/">${X(L, "First day in Korea", "韓国旅行の初日", "韩国旅行第一天")}</a></li><li><a href="../airport/myeongdong/">${X(L, "Incheon Airport to your hotel", "仁川空港からホテルへ", "从仁川机场到酒店")}</a></li><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li></ul>`);
}

function guidePage(L: PL): Page {
  const key = "guide/";
  const areas = AREAS.map(a => `<li><a href="../airport/${a.id}/">${X(L, `Incheon Airport to ${short(L, a)}`, `仁川空港から${short(L, a)}へ`, `仁川机场到${short(L, a)}`)}</a></li>`).join("");
  return page(L, key,
    X(L, "Seoul travel guides: airport to hotel, 7-day itinerary", "ソウル旅行ガイド：空港からホテルへ、7日間プラン", "首尔旅行指南：从机场到酒店、7日游行程"),
    X(L, "Practical Seoul guides for first-time visitors: how to get from Incheon Airport to 10 hotel areas, and a 7-day itinerary with times and costs.", "はじめてのソウル旅行の実用ガイド。仁川空港からホテルエリア10か所への行き方と、時間・費用つきの7日間プラン。", "第一次去首尔的实用指南：从仁川机场到10个酒店区域的走法，以及含时间和花费的7日游行程。"),
    `<h1>${X(L, "Seoul guides", "ソウル旅行ガイド", "首尔旅行指南")}</h1>
<p class="lead">${X(L, "For a first trip to Korea. Everything in the order you will need it.", "はじめての韓国旅行のために。必要になる順番に並べました。", "为第一次去韩国的你准备。按需要的顺序排好了。")}</p>
<h2>${X(L, "Incheon Airport to your hotel", "仁川空港からホテルへ", "从仁川机场到酒店")}</h2><ul class="links">${areas}</ul>
<h2>${X(L, "Quick answers", "よくある質問", "常见问题")}</h2><ul class="links"><li><a href="../first-time-korea-faq/">${X(L, "First time in Korea: 10 questions, straight answers", "はじめての韓国：よくある質問10", "第一次去韩国：10个问题")}</a></li></ul>
<h2>${X(L, "Before you fly", "出発前に", "出发前")}</h2><ul class="links"><li><a href="../before-you-fly-korea/">${X(L, "e-Arrival Card, K-ETA, eSIM, apps", "e-Arrival Card・K-ETA・eSIM・アプリ", "e-Arrival Card、K-ETA、eSIM、应用")}</a></li></ul>
<h2>${X(L, "Your first day", "到着した日", "到达那天")}</h2><ul class="links"><li><a href="../first-day-in-korea/">${X(L, "First day in Korea: money, T-money, eSIM, help", "韓国旅行の初日：お金・T-money・eSIM・困ったとき", "韩国旅行第一天：钱、T-money、eSIM、求助")}</a></li></ul>
<h2>${X(L, "What to do each day", "毎日の予定", "每天的行程")}</h2><ul class="links"><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary for first-timers", "はじめてのソウル7日間プラン", "首次首尔7日游")}</a></li><li><a href="../seoul-itinerary-5-days/">${X(L, "Only 5 days", "5日間だけ", "只有5天")}</a> · <a href="../seoul-itinerary-3-days/">${X(L, "Only 3 days", "3日間だけ", "只有3天")}</a></li></ul>
<h2>${X(L, "Palaces", "王宮", "古宫")}</h2><ul class="links"><li><a href="../seoul-palaces-tickets-closing-days/">${X(L, "Tickets, closing days, winter hours", "料金・休館日・冬の時間", "门票、休息日、冬季时间")}</a></li><li><a href="../gyeongbokgung-royal-guard-changing-ceremony/">${X(L, "Royal guard ceremony times (free)", "守門将交代儀式の時間（無料）", "守门将换岗仪式时间（免费）")}</a></li></ul>
<h2>${X(L, "Where to sleep", "どこに泊まる", "住哪里")}</h2><ul class="links"><li><a href="../where-to-stay-seoul-first-time/">${X(L, "Myeongdong, and these three hotels", "明洞、この3つのホテル", "明洞，这三家酒店")}</a></li></ul>
<h2>${X(L, "Coming in winter?", "冬に行くなら", "冬天去？")}</h2><ul class="links"><li><a href="../seoul-in-winter/">${X(L, "Seoul in winter: how cold, what to pack", "冬のソウル：寒さと持ち物", "冬天的首尔：有多冷、带什么")}</a></li><li><a href="../new-years-eve-seoul-bosingak-bell/">${X(L, "New Year's Eve: Bosingak bell, last trains at 2 a.m.", "大晦日：普信閣の鐘、終電は午前2時", "跨年：普信阁敲钟，末班车凌晨2点")}</a></li><li><a href="../gimpo-airport-to-seoul/">${X(L, "Landing at Gimpo (GMP) instead of Incheon?", "仁川ではなく金浦（GMP）に着くなら", "到的是金浦（GMP）不是仁川？")}</a></li><li><a href="../korean-restaurant-call-bell/">${X(L, "Calling the staff in a restaurant: the bell and jeogiyo", "食堂で店員さんを呼ぶ：ボタンと「チョギヨ」", "在餐厅叫服务员：呼叫铃和「저기요」")}</a></li><li><a href="../lunar-new-year-seoul-2027/">${X(L, "Lunar New Year 2027 (Feb 6–9): what is open", "2027年の旧正月（2月6〜9日）：開いているもの", "2027年春节（2月6日至9日）：什么开门")}</a></li></ul>
<h2>${X(L, "K-pop, dramas and films", "K-POP・ドラマ・映画", "K-pop、韩剧和电影")}</h2><ul class="links"><li><a href="../kpop-demon-hunters-seoul-locations/">${X(L, "KPop Demon Hunters in Seoul: 9 real places", "KPop Demon Huntersのソウル：本物の場所9か所", "《KPop猎魔女团》首尔9个真实地点")}</a></li><li><a href="../k-drama-filming-locations-seoul/">${X(L, "K-drama filming locations: Itaewon Class, Vincenzo, Our Beloved Summer", "韓国ドラマのロケ地：梨泰院クラス・ヴィンチェンツォ・その年、私たちは", "韩剧取景地：《梨泰院Class》《黑道律师文森佐》《那年，我们的夏天》")}</a></li><li><a href="../kpop-agency-buildings-seoul/">${X(L, "K-pop agency buildings: HYBE, SM, YG, JYP", "K-POP事務所の建物：HYBE・SM・YG・JYP", "K-pop经纪公司大楼：HYBE、SM、YG、JYP")}</a></li></ul>
<h2>${X(L, "Apps", "アプリ", "应用")}</h2><ul class="links"><li><a href="../naver-map-without-korean-number/">${X(L, "NAVER Map in English, and booking without a Korean number", "NAVERマップの使い方と、韓国の番号なしでの予約", "NAVER地图怎么用，没有韩国手机号怎么预订")}</a></li></ul>
<h2>${X(L, "Beyond Seoul", "ソウルの外へ", "首尔以外")}</h2><ul class="links"><li><a href="../ktx-from-seoul-busan-gyeongju/">${X(L, "Busan, Gyeongju, Jeonju by KTX: times, stations, booking", "釜山・慶州・全州へKTXで：時間・駅・予約", "坐KTX去釜山、庆州、全州：时间、车站、订票")}</a></li></ul>
<h2>${X(L, "Food", "食事", "吃饭")}</h2><ul class="links"><li><a href="../korean-menu-names/">${X(L, "Reading a Korean menu: 55 dishes", "韓国のメニューを読む：55品", "看懂韩国菜单：55道菜")}</a></li></ul>
<h2>${X(L, "Money", "お金", "钱")}</h2><ul class="links"><li><a href="../korea-grand-sale-2027/">${X(L, "Korea Grand Sale 2027: visitor discounts until Feb 13", "コリアグランドセール2027：2月13日まで旅行者割引", "2027韩国购物季：2月13日前外国游客优惠")}</a></li><li><a href="../paying-in-korea/">${X(L, "Paying in Korea: cards, T-money, Climate Card, cash", "韓国での支払い：カード・T-money・気候同行カード・現金", "在韩国付钱：信用卡、T-money、气候同行卡、现金")}</a></li></ul>
<h2>${X(L, "Going home", "帰国の日", "回国那天")}</h2><ul class="links"><li><a href="../korea-tax-refund/">${X(L, "Tax refund: at the store or at the airport", "免税：お店か空港で", "退税：在店里或机场")}</a></li><li><a href="../seoul-to-incheon-airport/">${X(L, "When to leave Seoul for Incheon Airport", "ソウルから仁川空港へ何時に出るか", "从首尔几点出发去仁川机场")}</a></li><li><a href="../incheon-airport-transit-tour/">${X(L, "Just a layover? Incheon Airport transit tour", "乗り継ぎだけ？仁川空港トランジットツアー", "只是转机？仁川机场转机旅游")}</a></li></ul>
<a class="btn wide" href="${up(pre(L) + key)}#/${L}">${X(L, "Open Korea in Order →", "Korea in Orderを開く →", "打开Korea in Order →")}</a>`);
}

/** 처음 한국 FAQ — 답은 사이트에 이미 있는 사실(i18n 문구·코스 데이터)로만. FAQPage 구조화 데이터로 구글에 질문·답 펼침 */
type QA = { q: [string, string, string]; a: string; link?: [string, string, string, string] };
function faqItems(L: PL): QA[] {
  const T = (k: Key) => t(L, k);
  const C = (en: string) => DICT[L]?.[en] ?? en;
  return [
    { q: ["How many days should a first trip to Korea be?", "はじめての韓国旅行は何日がいい？", "第一次去韩国玩几天合适？"], a: `${X(L, "7 days.", "7日です。", "7天。")} ${T("s2.first.why")}`, link: ["seoul-itinerary/", "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游"] },
    { q: ["Where should I stay in Seoul on my first trip?", "はじめてのソウル、どこに泊まる？", "第一次去首尔住哪里？"], a: `${X(L, "Myeongdong.", "明洞です。", "明洞。")} ${T("stay.why")}`, link: ["airport/myeongdong/", "Incheon Airport to Myeongdong", "仁川空港から明洞へ", "仁川机场到明洞"] },
    { q: ["How do I get from Incheon Airport to Myeongdong?", "仁川空港から明洞への行き方は？", "从仁川机场怎么去明洞？"], a: `${C("Take the AREX express to Seoul Station")}. ${C("Change to Line 4. Two stops to Myeongdong")}. ${C("Express ₩13,000 + subway ₩1,550 = about ₩14,550 ($11). The card and top-up stay on your card.")}`, link: ["airport/myeongdong/", "All the ways, step by step", "すべての行き方を順番に", "所有走法，按步骤"] },
    { q: ["Does Google Maps work in Korea?", "韓国でGoogleマップは使える？", "在韩国能用谷歌地图吗？"], a: T("s7.app_naver") },
    { q: ["Do I need cash in Korea?", "韓国で現金は必要？", "在韩国需要现金吗？"], a: `${T("s7.money_1")} ${T("s7.money_2")}` },
    { q: ["Do I need an e-Arrival Card?", "e-Arrival Cardは必要？", "需要电子入境卡吗？"], a: T("s7.before_arrival"), link: ["before-you-fly-korea/", "Before you fly", "出発前に", "出发前"] },
    { q: ["Where do I buy a T-money card?", "T-moneyカードはどこで買う？", "T-money卡在哪买？"], a: `${T("s7.card_1")} ${T("s7.card_2")}`, link: ["first-day-in-korea/", "First day in Korea", "韓国旅行の初日", "韩国旅行第一天"] },
    { q: ["Can I pay by card in Korean taxis?", "韓国のタクシーはカードで払える？", "韩国出租车能刷卡吗？"], a: `${T("s7.taxi_2")} ${T("s7.taxi_1")}` },
    { q: ["Is Gyeongbokgung Palace open on Tuesday?", "景福宮は火曜日も開いている？", "景福宫星期二开吗？"], a: `${C("₩3,000 · last entry 16:00 in winter · closed Tuesdays.")} ${C("Tuesday? The palace is closed. We move Day 2 to Deoksugung for you.")}` },
    { q: ["When should I leave Seoul for Incheon Airport?", "ソウルから仁川空港へは何時に出る？", "从首尔几点去仁川机场？"], a: C("Arrive three hours before an international flight"), link: ["seoul-to-incheon-airport/", "Find your flight time", "フライト時間で探す", "按航班时间查"] }
  ];
}
const FAQ_LD = new Map<string, object>();
function faqPage(L: PL): Page {
  const key = "first-time-korea-faq/";
  const items = faqItems(L);
  const Q = (q: QA["q"]) => (L === "ja" ? q[1] : L === "zh" ? q[2] : L === "tw" ? toTW(q[2]) : q[0]);
  FAQ_LD.set(pre(L) + key, { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: HL[L], mainEntity: items.map(x => ({ "@type": "Question", name: Q(x.q), acceptedAnswer: { "@type": "Answer", text: x.a } })) });
  const body = items.map(x => `<h2>${esc(Q(x.q))}</h2><p>${esc(x.a)}</p>${x.link ? `<p><a href="../${x.link[0]}">${esc(L === "ja" ? x.link[2] : L === "zh" ? x.link[3] : L === "tw" ? toTW(x.link[3]) : x.link[1])} →</a></p>` : ""}`).join("\n");
  return page(L, key,
    X(L, "First time in Korea: 10 questions, straight answers", "はじめての韓国：よくある質問10、はっきり答えます", "第一次去韩国：10个问题，直接回答"),
    X(L, "How many days, where to stay, airport to hotel, Google Maps, cash, e-Arrival Card, T-money, taxis, palace closing days and when to leave for the airport. Straight answers for a first trip to Korea.",
      "何日いるか、どこに泊まるか、空港からホテル、Googleマップ、現金、e-Arrival Card、T-money、タクシー、宮殿の休み、空港へ出る時間。はじめての韓国旅行の質問にはっきり答えます。",
      "玩几天、住哪里、机场到酒店、谷歌地图、现金、电子入境卡、T-money、出租车、宫殿休息日、几点去机场。第一次去韩国的问题，直接回答。"),
    `${crumb(L, "../")}
<h1>${X(L, "First time in Korea: straight answers", "はじめての韓国：はっきり答えます", "第一次去韩国：直接回答")}</h1>
<p class="lead">${X(L, "No \"it depends\". One answer each. The full plan is in the app.", "「場合による」はなし。答えはひとつ。全部のプランはアプリに。", "不说「看情况」，每个问题一个答案。完整行程在应用里。")}</p>
${body}
<h2>${X(L, "Still stuck? Ask a local", "それでも迷ったら、現地の人に聞いてください", "还有疑问？问问当地人")}</h2>
<p>${X(L, "Someone who lives in Korea reads every question. The common ones become answers on this page.", "韓国に住む人がすべての質問を読みます。よくある質問はこのページで答えになります。", "住在韩国的人会读每一个问题。常见的问题会变成这一页的答案。")}</p>
<p><a href="${up(pre(L) + key)}#/${L}/ask">${X(L, "Ask your question →", "質問を送る →", "提交你的问题 →")}</a></p>
<a class="btn wide" href="${up(pre(L) + key)}#/${L}">${X(L, "Show me the 7-day plan →", "7日間のプランを見る →", "查看7天行程 →")}</a>`);
}

/** 3일·5일 코스: 7일 코스에서 덜어낸 순서(planIds) 그대로. 날마다 7일 코스의 그날 상세로 연결 */
function shortTripPage(L: PL, n: 3 | 5): Page {
  const key = `seoul-itinerary-${n}-days/`;
  const path = pre(L) + key;
  const ids = planIds(n);
  const items = ids.map((id, i) => {
    const d = DAYS.find(x => x.id === id)!;
    const hero = spotsFor(d, false)[0];
    const img = hero ? `<img src="${up(path)}${spotImg(hero.id)}" alt="${tx(L, hero.name)}" loading="lazy" width="1200" height="700" style="width:100%;height:auto;border-radius:6px;margin-bottom:8px">` : "";
    return `<li><a href="../seoul-itinerary/day-${id}/">${img}<b>${X(L, `Day ${i + 1}`, `${i + 1}日目`, `第${i + 1}天`)}: ${tx(L, d.title)}</b><span>${tx(L, d.tagline)}</span></a></li>`;
  }).join("");
  const n7 = X(L, "First time in Korea? We still say 7 days. This is the cut-down version when you really cannot stay longer.", "はじめての韓国なら、やっぱり7日がおすすめ。これは、どうしても長くいられない人のための短縮版です。", "第一次来韩国？我们还是建议7天。这是实在待不久时的缩短版。");
  return page(L, key,
    X(L, `Seoul in ${n} days: the first-timer plan, day by day`, `ソウル${n}日間：はじめての人のプランを1日ずつ`, `首尔${n}日游：第一次来的行程，一天一天写好`),
    X(L, `A ${n}-day first trip to Seoul, already decided: arrive, the must-sees in order, fly out. Times, transit and costs for each day.`, `はじめてのソウル${n}日間はもう決めてあります。到着、外せない場所を順番に、そして帰国。毎日の時間・移動・費用つき。`, `第一次去首尔玩${n}天，行程已经定好：到达、必去的地方按顺序走、回国。每天的时间、交通和花费都写好了。`),
    `${crumb(L, "../")}
<h1>${X(L, `Seoul in ${n} days`, `ソウル${n}日間`, `首尔${n}日游`)}</h1>
<p class="lead">${X(L, "Do these days in this order. Nothing to choose.", "この順番で回ってください。選ぶことはありません。", "按这个顺序走，什么都不用选。")}</p>
<ol class="days">${items}</ol>
<p class="box"><b>${tt(L, "s3.recommended")}</b> ${n7} <a href="../seoul-itinerary/">${X(L, "7-day plan →", "7日間プラン →", "7天行程 →")}</a></p>
<a class="btn wide" href="${up(path)}#/${L}/first/${n}">${X(L, `Open the ${n}-day plan in the app →`, `アプリで${n}日間プランを開く →`, `在应用中打开${n}天行程 →`)}</a>
<p class="fine">${X(L, `Fares checked ${CHECKED}.`, `運賃確認日 ${CHECKED}。`, `票价核对日期 ${CHECKED}。`)}</p>`);
}

/** 첫 방문 숙소: 명동 3곳. 「왜 명동인가」는 앱과 같은 문구 */
function stayPage(L: PL): Page {
  const key = "where-to-stay-seoul-first-time/";
  const cards = STAYS.map(x => {
    const { href, sponsored } = stayHref(x, L);
    return `<div class="offer"><p class="offer-label">${tx(L, x.tier)}</p><b>${esc(x.name)}</b><span>${tx(L, x.why)}</span><span>${tx(L, x.price)}</span><a class="btn" href="${esc(href)}" target="_blank" rel="${sponsored ? "sponsored noopener" : "noopener"}">${esc(t(L, "stay.cta", { partner: HOTEL.partner }))} →</a>${sponsored ? `<small>${tt(L, "aff.disclosure")}</small>` : ""}</div>`;
  }).join("");
  const area = L === "en" ? "Myeongdong" : DICT[L]?.["Myeongdong"] ?? "Myeongdong";
  return page(L, key,
    X(L, "Where to stay in Seoul on your first trip: Myeongdong, and these three hotels", "はじめてのソウル、どこに泊まる？明洞、この3つのホテルから", "第一次去首尔住哪里？明洞，从这三家酒店里选"),
    X(L, "First time in Seoul? Stay in Myeongdong. Two subway lines, the airport bus, Seoul Station one stop away. Our pick, a value option and a splurge.", "はじめてのソウルなら明洞に。地下鉄2路線、空港バス、ソウル駅まで1駅。おすすめ・お手頃・ちょっと贅沢の3つ。", "第一次去首尔就住明洞。两条地铁线、机场巴士，到首尔站只有一站。推荐、实惠、奢侈各一家。"),
    `${crumb(L, "../")}
<h1>${esc(t(L, "stay.title", { area }))}</h1>
<p class="lead">${tt(L, "stay.why")}</p>
${cards}
<p class="fine">${esc(t(L, "stay.note", { date: STAY_CHECKED }))}</p>
<h2>${tt(L, "s5.next")}</h2><ul class="links"><li><a href="../airport/myeongdong/">${X(L, "Incheon Airport to Myeongdong", "仁川空港から明洞へ", "仁川机场到明洞")}</a></li><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li></ul>`);
}

/** 겨울 서울 (12~2월): 숫자는 기상청 날씨누리 「서울지방 기후특성」(평년값 1991~2020)만. 나머지는 코스 안 실내 대안으로 잇기 */
function winterPage(L: PL): Page {
  const key = "seoul-in-winter/";
  const KMA = "https://www.weather.go.kr/w/climate/statistics/regional-char.do?area=1";
  return page(L, key,
    X(L, "Seoul in winter (December to February): how cold, what to pack, what to change", "冬のソウル（12〜2月）：どれくらい寒い？持ち物と予定の変え方", "冬天的首尔（12月到2月）：有多冷、带什么、行程怎么改"),
    X(L, "January is Seoul's coldest month, averaging -1.9°C, and winter is dry. What that means for clothes, skin and your 7-day plan, with indoor swaps.", "ソウルでいちばん寒いのは1月で平均-1.9°C、冬は乾燥します。服・肌・7日間プランへの影響と、屋内に切り替える方法。", "首尔最冷的是1月，平均-1.9°C，冬天很干燥。对穿衣、皮肤和7天行程的影响，以及换成室内的方法。"),
    `${crumb(L, "../")}
<h1>${X(L, "Seoul in winter", "冬のソウル", "冬天的首尔")}</h1>
<p class="lead">${X(L, "Cold and dry. Pack for the cold outside and the warm heating inside.", "寒くて乾燥しています。外の寒さと、室内の暖房の両方に備えて。", "又冷又干。既要防外面的冷，也要适应室内的暖气。")}</p>
<h2>${X(L, "The numbers", "数字で見ると", "看数字")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "January average: -1.9°C", "1月の平均：-1.9°C", "1月平均：-1.9°C")}</dt><dd>${X(L, "The coldest month of the year. Nights and windy days feel colder.", "1年でいちばん寒い月。夜や風の強い日はもっと寒く感じます。", "一年中最冷的月份。晚上和刮风的日子感觉更冷。")}</dd></div>
<div class="row"><dt>${X(L, "December to February: 67.6 mm of rain and snow in total", "12〜2月の降水量：合計67.6mm", "12月到2月降水：合计67.6毫米")}</dt><dd>${X(L, "About 5% of the year's total. Most days are dry; January is the driest month (16.8 mm).", "1年の約5%だけ。ほとんどの日は乾いていて、1月がいちばん少ない月（16.8mm）。", "只占全年的约5%。大多数日子很干，1月最少（16.8毫米）。")}</dd></div>
<div class="row"><dt>${X(L, "Humidity: about 56% in winter", "湿度：冬は約56%", "湿度：冬天约56%")}</dt><dd>${X(L, "Dry air. Lip balm and hand cream help, and indoor heating dries it further.", "空気が乾いています。リップクリームとハンドクリームがあると安心。室内の暖房でさらに乾きます。", "空气干燥。带上润唇膏和护手霜，室内暖气会让空气更干。")}</dd></div>
</dl>
<p class="fine">${X(L, "Source:", "出典：", "来源：")} <a href="${KMA}" target="_blank" rel="noopener">${X(L, "Korea Meteorological Administration, Seoul climate (1991–2020 normals)", "韓国気象庁 ソウルの気候（平年値1991〜2020）", "韩国气象厅 首尔气候（1991–2020平年值）")}</a>. ${X(L, "Check the forecast before each day.", "毎日、出かける前に天気予報を確認してください。", "每天出门前请看天气预报。")}</p>
<h2>${X(L, "What to pack", "持ち物", "带什么")}</h2>
<ul class="links">
<li>${X(L, "Layers you can take off: shops, subways and cafés are heated.", "脱ぎ着しやすい重ね着：お店・地下鉄・カフェは暖房が効いています。", "方便穿脱的多层衣服：商店、地铁和咖啡店都有暖气。")}</li>
<li>${X(L, "A warm coat, hat and gloves for palaces, markets and riverside walks.", "王宮・市場・川沿いの散歩には、暖かいコート・帽子・手袋。", "逛宫殿、市场和河边散步时，要穿暖和的外套，戴帽子和手套。")}</li>
<li>${X(L, "Shoes with grip, in case of ice after snow.", "雪のあとの凍った道に備えて、滑りにくい靴。", "防滑的鞋，以防下雪后路面结冰。")}</li>
<li>${X(L, "Lip balm and hand cream for the dry air.", "乾燥対策にリップクリームとハンドクリーム。", "防干燥的润唇膏和护手霜。")}</li>
</ul>
<h2>${X(L, "When it is too cold, swap the day", "寒すぎる日は、その日を入れ替え", "太冷的时候，换一天的行程")}</h2>
<p>${X(L, "Our 7-day plan has a swap plan for days 2 to 5. A good cold-day pick:", "7日間プランの2〜5日目には入れ替えプランがあります。寒い日のおすすめ：", "7天行程的第2到第5天都有替换方案。冷天推荐：")}</p>
<ul class="links"><li><a href="../seoul-itinerary/day-4/swap/">${X(L, "Starfield Library, Bongeunsa and COEX: an easy bad-weather day", "ピョルマダン図書館・奉恩寺・COEX：天気が悪くても大丈夫な日", "星空图书馆、奉恩寺和COEX：天气不好也没关系的一天")}</a></li><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li></ul>`);
}

/** 네이버 지도 + 한국 번호 없이 예약 (12-29): 네이버 공식 보도자료(2024-10-02, 2024-12-30, 2026-06-09, 06-10) + map.naver.com 직접 시험(12-29) */
function naverPage(L: PL): Page {
  const key = "naver-map-without-korean-number/";
  const N = "https://www.navercorp.com/en/media/pressReleasesDetail?seq=";
  return page(L, key,
    X(L, "NAVER Map in English, and booking without a Korean phone number", "NAVERマップを日本語で使う・韓国の電話番号なしで予約する", "用中文使用NAVER地图，没有韩国手机号也能预订"),
    X(L, "Use NAVER Map in English, Japanese or Chinese. Since June 2026, visitors can verify with a passport to book restaurants, order and pay without a Korean phone number.", "NAVERマップは日本語・英語・中国語に対応。2026年6月からはパスポート認証で、韓国の電話番号がなくてもお店の予約・注文・支払いができます。", "NAVER地图支持中文、英文、日文。2026年6月起，用护照认证后，没有韩国手机号也能预订餐厅、点餐和付款。"),
    `${crumb(L, "../")}
<h1>${X(L, "NAVER Map, set up for visitors", "旅行者のためのNAVERマップ", "游客怎么用NAVER地图")}</h1>
<p class="lead">${X(L, "Install the app before you fly and set it to your language. If you want to book popular restaurants, verify your passport once in the app.", "出発前にアプリを入れて、言語を日本語に。人気店を予約したいなら、アプリでパスポート認証を1回。", "出发前装好App，把语言设成中文。想订热门餐厅的话，在App里做一次护照认证。")}</p>
<h2>${X(L, "1. Use the app, not the website", "1. ウェブではなくアプリで", "1. 用App，不要用网页")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "Four languages in the app", "アプリは4言語", "App有四种语言")}</dt><dd>${X(L, "Korean, English, Japanese and Chinese. It follows your phone's language, or you can change it in the app's settings.", "韓国語・英語・日本語・中国語。スマホの言語に合わせて表示され、アプリの設定でも変えられます。", "韩文、英文、日文、中文。会跟随手机语言，也可以在App设置里改。")}</dd></div>
<div class="row"><dt>${X(L, "The website was in Korean when we tried it", "ウェブ版は試したとき韓国語だけでした", "我们试的时候网页版只有韩文")}</dt><dd>${X(L, "We opened map.naver.com in an English browser on December 29, 2026, and every menu was still Korean.", "2026年12月29日に英語のブラウザで map.naver.com を開いても、メニューはすべて韓国語でした。", "2026年12月29日用英文浏览器打开map.naver.com，菜单还是全韩文。")}</dd></div>
</dl>
<h2>${X(L, "2. Search so it finds the place", "2. 見つかる検索のしかた", "2. 怎么搜才搜得到")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "Landmark names in English work", "有名な場所は英語名でOK", "景点英文名可以搜")}</dt><dd>${X(L, "\"Gyeongbokgung Palace\" gave us the right place first.", "「Gyeongbokgung Palace」で、いちばん上に景福宮が出ました。", "搜“Gyeongbokgung Palace”，第一个就是景福宫。")}</dd></div>
<div class="row"><dt>${X(L, "Descriptions may not", "説明のような検索は苦手", "描述性的词不一定行")}</dt><dd>${X(L, "\"vegan restaurant Hongdae\" gave us no results on the website. Copy the Korean name of a place when you have it. That is the surest search.", "ウェブ版で「vegan restaurant Hongdae」は0件でした。韓国語の店名があればコピーして検索するのがいちばん確実。", "在网页版搜“vegan restaurant Hongdae”没有结果。有韩文店名就复制韩文搜，最可靠。")}</dd></div>
<div class="row"><dt>${X(L, "Read local reviews", "地元の人の口コミも読める", "可以看当地人的评论")}</dt><dd>${X(L, "Korean text reviews and restaurant filters are translated in the app.", "アプリでは韓国語の口コミとお店の絞り込みが翻訳されます。", "App会翻译韩文评论和餐厅筛选条件。")}</dd></div>
</dl>
<h2>${X(L, "3. Book without a Korean phone number", "3. 韓国の電話番号なしで予約する", "3. 没有韩国手机号也能预订")}</h2>
<p>${X(L, "This used to be the wall most visitors hit. NAVER opened Passport Verification on June 4, 2026.", "以前は多くの旅行者がここでつまずきました。NAVERは2026年6月4日にパスポート認証を始めました。", "以前很多游客卡在这一步。NAVER从2026年6月4日开始提供护照认证。")}</p>
<dl class="rows">
<div class="row"><dt>${X(L, "Who can use it", "使える人", "谁可以用")}</dt><dd>${X(L, "Anyone with a passport issued outside Korea.", "韓国以外で発行されたパスポートを持つ人。", "持有韩国以外签发护照的人。")}</dd></div>
<div class="row"><dt>${X(L, "What it opens", "できること", "能做什么")}</dt><dd>${X(L, "NAVER Booking, NAVER Order and payment through NAVER Map.", "NAVERマップからの予約（NAVER Booking）・注文（NAVER Order）・支払い。", "通过NAVER地图预订（NAVER Booking）、点餐（NAVER Order）和付款。")}</dd></div>
<div class="row"><dt>${X(L, "How", "やり方", "怎么做")}</dt><dd>${X(L, "On your phone, with your passport. NAVER says you do not need to contact customer support. Do it before you head out, not at the restaurant door.", "スマホとパスポートだけ。NAVERによると問い合わせは不要。お店の前ではなく、出かける前に済ませて。", "用手机和护照就行。NAVER表示不用联系客服。最好出门前先做好，别等到了店门口。")}</dd></div>
</dl>
<p class="fine">${X(L, "We have not tested Passport Verification ourselves, because we hold Korean passports. NAVER's announcement does not list which foreign cards are accepted.", "パスポート認証は私たち自身では試せていません（韓国のパスポートのため）。使える海外カードの種類はNAVERの発表に書かれていません。", "我们持韩国护照，所以没能亲自测试护照认证。NAVER的公告没有写支持哪些境外卡。")}</p>
<h2>${X(L, "4. Still stuck?", "4. それでも困ったら", "4. 还是不行？")}</h2>
<ul class="links">
<li>${X(L, "Ask your hotel front desk to call the restaurant.", "ホテルのフロントに電話をお願いする。", "请酒店前台帮忙打电话。")}</li>
<li>${X(L, "Call 1330, the Korea Travel Helpline, for travel questions in English, Japanese or Chinese. From abroad: +82-2-1330.", "旅行の質問は1330（韓国旅行ヘルプライン、日本語OK）へ。海外からは +82-2-1330。", "旅行问题可以打1330韩国旅游咨询热线（有中文）。从国外打 +82-2-1330。")}</li>
<li><a href="/#/${L}/book">${X(L, "Ask us for booking help (free while we test)", "予約の手伝いを頼む（お試し中は無料）", "找我们帮忙预订（测试期间免费）")}</a></li>
</ul>
<ul class="links"><li><a href="../korean-menu-names/">${X(L, "Reading a Korean menu: 55 dishes", "韓国のメニューを読む：55品", "看懂韩国菜单：55道菜")}</a></li><li><a href="../ktx-from-seoul-busan-gyeongju/">${X(L, "Trains also need no Korean number", "列車の予約も韓国の番号はいりません", "订火车票也不需要韩国手机号")}</a></li></ul>
<p class="fine">${X(L, "Sources: NAVER press releases", "出典：NAVERのプレスリリース", "来源：NAVER新闻稿")} <a href="${N}10034413" target="_blank" rel="noopener">2026-06-09</a> · <a href="${N}32216" target="_blank" rel="noopener">2024-12-30</a> · <a href="${N}32081" target="_blank" rel="noopener">2024-10-02</a>. ${X(L, "Checked 2026-12-29.", "2026-12-29確認。", "2026-12-29确认。")}</p>`);
}

/** 지방 가기 (12-29): 시간·편수는 코레일 공식 시간표(2026-10-13 게시, 매일 열차), 코버스·티머니 공식 조회 = plan-route 와 같은 값. 예매·패스·환불은 korail.com 외국인용 공지(2026-11-20, 12-04, 12-19) */
function trainsPage(L: PL): Page {
  const key = "ktx-from-seoul-busan-gyeongju/";
  const K = "https://www.korail.com/global/eng/siteInfo/notice/";
  const BUS = "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140657";
  const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  const T: [[string, string, string], [string, string, string], number, number, number][] = [
    [["Busan", "釜山", "釜山"], ["Seoul Station", "ソウル駅", "首尔站"], 138, 164, 49],
    [["Gyeongju", "慶州", "庆州"], ["Seoul Station", "ソウル駅", "首尔站"], 118, 134, 22],
    [["Daegu (Dongdaegu)", "大邱（東大邱駅）", "大邱（东大邱站）"], ["Seoul Station", "ソウル駅", "首尔站"], 98, 115, 50],
    [["Gangneung", "江陵", "江陵"], ["Seoul Station", "ソウル駅", "首尔站"], 111, 123, 14],
    [["Jeonju", "全州", "全州"], ["Yongsan Station", "龍山駅", "龙山站"], 88, 103, 18],
    [["Yeosu (Yeosu-Expo)", "麗水（麗水エキスポ駅）", "丽水（丽水世博站）"], ["Yongsan Station", "龍山駅", "龙山站"], 168, 185, 17],
    [["Andong", "安東", "安东"], ["Cheongnyangni Station", "清凉里駅", "清凉里站"], 114, 116, 10]
  ];
  const rows = T.map(([c, st, a, b, n]) => `<div class="row"><dt>${X(L, c[0], c[1], c[2])} · ${hm(a)}–${hm(b)}</dt><dd>${X(L, `From ${st[0]}, ${n} trains a day`, `${st[1]}から、1日${n}本`, `从${st[2]}出发，每天${n}班`)}</dd></div>`).join("\n");
  return page(L, key,
    X(L, "Seoul to Busan, Gyeongju and Jeonju by KTX: times, stations, booking", "ソウルから釜山・慶州・全州へKTXで：所要時間・駅・予約", "首尔坐KTX去釜山、庆州、全州：时间、车站、订票"),
    X(L, "Seoul to Busan takes 2:18 to 2:44 by KTX, Gyeongju about 2 hours. Which Seoul station to use, booking two months ahead with a foreign card, KORAIL PASS prices, and 2027 Lunar New Year ticket dates.", "ソウル〜釜山はKTXで2:18〜2:44、慶州は約2時間。出発駅、海外カードでの2か月前からの予約、KORAIL PASSの料金、2027年ソルラルの切符の注意まで。", "首尔到釜山坐KTX要2:18到2:44，庆州约2小时。从哪个车站出发、用境外信用卡提前两个月订票、KORAIL PASS价格、2027年春节车票注意事项。"),
    `${crumb(L, "../")}
<h1>${X(L, "Leaving Seoul by train", "ソウルから列車で出かける", "从首尔坐火车去别的城市")}</h1>
<p class="lead">${X(L, "Pick the city, go to the right Seoul station, and book on the official KORAIL website. You need an email address and a credit card, not a Korean phone number.", "行き先を決めて、正しい出発駅へ。予約はKORAILの公式サイトで。必要なのはメールアドレスとクレジットカードだけ、韓国の電話番号はいりません。", "选好城市，去对的车站，在KORAIL官网订票。只要邮箱和信用卡，不需要韩国手机号。")}</p>
<h2>${X(L, "1. How long it takes, and which station", "1. 所要時間と出発駅", "1. 要多久，从哪个站出发")}</h2>
<dl class="rows">
${rows}
</dl>
<p class="fine">${X(L, "KTX, fastest to typical time (hours:minutes), counting trains that run every day. Seoul has several stations, so check the name on your ticket. Some fast trains also leave from Suseo Station in the south of the city.", "KTXの最速〜標準の時間（時:分）、毎日走る列車だけを数えました。ソウルには駅がいくつもあるので、切符の駅名を確認。市の南側の水西（スソ）駅から出る高速列車もあります。", "KTX最快到一般所需时间（时:分），只算每天都开的车次。首尔有好几个火车站，请看清车票上的站名。城南的水西站也有高铁出发。")}</p>
<h2>${X(L, "2. Book the ticket", "2. 切符を予約する", "2. 订票")}</h2>
<p><a href="https://www.korail.com/global/${L === "ja" ? "jpn" : L === "zh" ? "chn" : "eng"}/main" target="_blank" rel="noopener">${X(L, "KORAIL official website for foreigners", "外国人向けKORAIL公式サイト", "面向外国人的KORAIL官网")}</a></p>
<dl class="rows">
<div class="row"><dt>${X(L, "Opens two months before departure", "出発の2か月前から", "出发前两个月开始")}</dt><dd>${X(L, "It was one month until October 1, 2026, so older guides are out of date.", "2026年10月1日より前は1か月前でした。古い案内にはまだそう書いてあります。", "2026年10月1日以前是提前一个月，所以旧攻略已经过时。")}</dd></div>
<div class="row"><dt>${X(L, "Foreign credit cards work", "海外のクレジットカードOK", "可以用境外信用卡")}</dt><dd>${X(L, "No membership needed. You enter an email address and a password. Write both down, because you need them to see your ticket again.", "会員登録は不要。メールアドレスとパスワードを入力します。あとで切符を見るのに必要なのでメモしておいて。", "不用注册会员，输入邮箱和密码即可。之后查看车票还要用，请记下来。")}</dd></div>
<div class="row"><dt>${X(L, "Show the original ticket, not a screenshot", "スクリーンショットではなく元の切符を", "出示原始车票，不要用截图")}</dt><dd>${X(L, "No printing needed, but a screenshot or photo may not be accepted on the train.", "印刷は不要。ただしスクリーンショットや写真は認められないことがあります。", "不用打印，但截图或照片可能不被承认。")}</dd></div>
<div class="row"><dt>${X(L, "Plans changed?", "予定が変わったら", "行程变了？")}</dt><dd>${X(L, "Refund it in MY TICKET before departure. Monday to Thursday it is free until 3 hours before. Friday to Sunday and on holidays it costs 400 won up to 2 days before, 5% the day before, then 10% and 20%.", "出発前ならMY TICKETから払い戻し。月〜木は3時間前まで無料。金〜日と祝日は2日前まで400ウォン、前日5%、当日は10%、3時間前からは20%。", "出发前在MY TICKET里退票。周一到周四，开车3小时前免费。周五到周日和节假日，2天前收400韩元，前一天5%，当天10%，3小时内20%。")}</dd></div>
</dl>
<h2>${X(L, "3. Traveling in February 2027? Read this first", "3. 2027年2月に行くなら先に確認", "3. 2027年2月去的话，先看这里")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "Feb 5–9 (Lunar New Year)", "2月5〜9日（ソルラル）", "2月5日至9日（春节）")}</dt><dd>${X(L, "These tickets go on sale separately in January 2027. KORAIL had not named the day when we checked.", "この期間の切符は2027年1月に別に発売されます。確認した時点で発売日はまだ発表されていません。", "这几天的车票在2027年1月单独发售。我们查的时候还没公布具体日期。")}</dd></div>
<div class="row"><dt>${X(L, "Feb 19 and later", "2月19日以降", "2月19日及以后")}</dt><dd>${X(L, "Not on sale yet. KORAIL is reviewing the timetable and will announce the new opening date.", "まだ発売前です。KORAILがダイヤの調整を検討中で、発売日はあらためて発表されます。", "还没开售。KORAIL正在调整时刻表，开售日期会另行公布。")}</dd></div>
</dl>
<h2>${X(L, "4. Is the KORAIL PASS worth it?", "4. KORAIL PASSは得？", "4. KORAIL PASS划算吗？")}</h2>
<p>${X(L, "For foreign visitors only. You choose 2 to 5 travel days within 10 days. It suits a trip with several cities. For one return trip, compare it with normal tickets first.", "外国人旅行者専用。10日間のうち2〜5日を選んで使います。いくつもの町を回る人向き。1往復だけなら、ふつうの切符と比べてから。", "只卖给外国游客。在10天内选2到5天使用。适合去好几个城市的人。只往返一次的话，先和普通车票比一比。")}</p>
<dl class="rows">
<div class="row"><dt>${X(L, "Adult (13+)", "大人（13歳以上）", "成人（13岁以上）")}</dt><dd>${X(L, "2 days 131,000 won · 3 days 186,000 · 4 days 234,000 · 5 days 275,000. Children 6–12 pay about half.", "2日 131,000ウォン・3日 186,000・4日 234,000・5日 275,000。6〜12歳は約半額。", "2天131,000韩元·3天186,000·4天234,000·5天275,000。6到12岁约半价。")}</dd></div>
<div class="row"><dt>${X(L, "Still reserve a seat", "座席の予約は別に必要", "还是要订座位")}</dt><dd>${X(L, "Up to two seats a day, in MY TICKET. The pass does not cover subways, city buses or temporary tourist trains.", "MY TICKETで1日2席まで。地下鉄・市内バス・臨時の観光列車には使えません。", "在MY TICKET里，每天最多两个座位。不能坐地铁、市内公交和临时观光列车。")}</dd></div>
</dl>
<h2>${X(L, "5. No KTX? Take the bus", "5. KTXがない町へはバスで", "5. 没有KTX的地方坐巴士")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "Sokcho (Seoraksan) · about 2:20", "束草（雪岳山）・約2:20", "束草（雪岳山）·约2:20")}</dt><dd>${X(L, "Express bus from Seoul Express Bus Terminal, subway Lines 3, 7 and 9.", "ソウル高速バスターミナル（地下鉄3・7・9号線）から高速バス。", "从首尔高速巴士客运站（地铁3、7、9号线）坐高速巴士。")}</dd></div>
<div class="row"><dt>${X(L, "Tongyeong · about 4:10", "統営・約4:10", "统营·约4:10")}</dt><dd>${X(L, "Same terminal. From Busan, intercity buses leave from Seobu (Sasang) Terminal.", "同じターミナルから。釜山からは西部（沙上）ターミナルの市外バス。", "同一个客运站。从釜山出发的话，在西部（沙上）客运站坐城际巴士。")}</dd></div>
<div class="row"><dt>${X(L, "Buy at the terminal", "切符はターミナルで", "在客运站买票")}</dt><dd>${X(L, "Counter or kiosk, by cash or card. Buses have no toilet, but longer routes stop at a rest area.", "窓口か券売機で、現金かカード。車内にトイレはありませんが、長い路線は休憩所に止まります。", "柜台或自助机，现金或刷卡。车上没有厕所，但长途车会在服务区停车。")}</dd></div>
</dl>
<ul class="links"><li><a href="/plan-route/${L === "en" ? "" : "?l=" + L}">${X(L, "Put your cities on the map and split the nights", "行きたい町を地図で選んで泊数を決める", "在地图上选城市、分配住几晚")}</a></li><li><a href="../lunar-new-year-seoul-2027/">${X(L, "Seoul during Lunar New Year 2027", "2027年ソルラルのソウル", "2027年春节的首尔")}</a></li><li><a href="../paying-in-korea/">${X(L, "Paying in Korea", "韓国での支払い", "在韩国付钱")}</a></li></ul>
<p class="fine">${X(L, "Sources:", "出典：", "来源：")} KORAIL <a href="https://www.korail.com/global/eng/siteInfo/notice" target="_blank" rel="noopener">${X(L, "booking, change and refund guides (Nov 20, 2026)", "予約・変更・払い戻し案内（2026-11-20）", "订票、改签、退票说明（2026-11-20）")}</a> · <a href="${K}26862" target="_blank" rel="noopener">KORAIL PASS</a> · <a href="${K}26981" target="_blank" rel="noopener">${X(L, "Lunar New Year notice", "ソルラルのお知らせ", "春节公告")}</a> · <a href="${K}27181" target="_blank" rel="noopener">${X(L, "February 19 notice", "2月19日以降のお知らせ", "2月19日公告")}</a> · <a href="${BUS}" target="_blank" rel="noopener">${X(L, "Korea Tourism Organization: buses", "韓国観光公社：バス", "韩国观光公社：巴士")}</a>. ${X(L, "Train times: official KORAIL timetable (checked 2026-12-26). Bus times: KOBUS and T-money (checked 2026-12-26). The rest checked 2026-12-29.", "列車の時間はKORAIL公式時刻表（2026-12-26確認）、バスはKOBUSとT-money（2026-12-26確認）。ほかは2026-12-29確認。", "火车时间来自KORAIL官方时刻表（2026-12-26确认），巴士来自KOBUS和T-money（2026-12-26确认）。其他内容2026-12-29确认。")}</p>`);
}

/** 메뉴판 읽기 (12-29): 이름·로마자·영어/일본어/중국어는 한식진흥원 「한식메뉴 외국어표기법」 그대로 (MENU_SRC) */
function menuPage(L: PL): Page {
  const key = "korean-menu-names/";
  const CAT: [string, [string, string, string]][] = [["stew", ["Stews (jjigae)", "チゲ（鍋・シチュー）", "汤锅（찌개）"]], ["soup", ["Soups and porridge", "スープ・粥", "汤和粥"]], ["rice", ["Rice dishes", "ご飯もの", "饭类"]], ["noodle", ["Noodles", "麺類", "面类"]], ["main", ["Grilled, braised and stir-fried", "焼き物・煮物・炒め物", "烤、炖、炒"]], ["snack", ["Street food, pancakes and sides", "屋台グルメ・チヂミ・おかず", "小吃、煎饼和小菜"]], ["sweet", ["Desserts and drinks", "デザート・飲み物", "甜点和饮料"]]];
  const nm = (r: typeof MENU[number]) => esc(L === "ja" ? r.ja : L === "zh" ? r.zh : L === "tw" ? r.tw : r.en);
  const sections = CAT.map(([c, t]) => { const rows = MENU.filter(r => r.c === c); if (!rows.length) return "";
    return `<h2>${X(L, t[0], t[1], t[2])}</h2><dl class="rows">${rows.map(r => `<div class="row"><dt><span lang="ko" style="font-size:1.25em">${esc(r.ko)}</span> · ${esc(r.rom)}</dt><dd>${nm(r)}</dd></div>`).join("")}</dl>`; }).join("\n");
  return page(L, key,
    X(L, "Korean menu names in English: 55 dishes, official translations", "韓国料理メニューの日本語名：55品（公式表記）", "韩国菜单中文名：55道菜（官方译名）"),
    X(L, "Match the Korean letters on the menu: kimchi jjigae, bibimbap, samgyeopsal, naengmyeon and more, with the official English names from the Korean Food Promotion Institute.", "メニューのハングルと見比べるだけ：キムチチゲ、ビビンバ、サムギョプサル、冷麺など。韓食振興院の公式表記。", "对照菜单上的韩文就行：泡菜汤、拌饭、五花肉、冷面等，采用韩食振兴院的官方译名。"),
    `${crumb(L, "../")}
<h1>${X(L, "Reading a Korean menu", "韓国のメニューを読む", "看懂韩国菜单")}</h1>
<p class="lead">${X(L, "Many small restaurants have a Korean-only menu on the wall. Find the same Korean letters below and you know what you are ordering.", "小さな食堂では、壁に韓国語だけのメニューが多いです。下の同じハングルを探せば、何を頼むか分かります。", "很多小餐馆墙上只有韩文菜单。在下面找到相同的韩文，就知道点的是什么了。")}</p>
<p class="fine">${X(L, "Tip: the last word often tells you the type — 찌개 (jjigae) is a stew, 탕/국 (tang/guk) a soup, 밥 (bap) rice, 구이 (gui) grilled, 볶음 (bokkeum) stir-fried.", "ヒント：最後の言葉で種類が分かります — 찌개（チゲ）は鍋、탕/국（タン/クク）はスープ、밥（パプ）はご飯、구이（クイ）は焼き物、볶음（ポックム）は炒め物。", "小窍门：最后一个词表示种类 — 찌개是汤锅，탕/국是汤，밥是饭，구이是烤，볶음是炒。")}</p>
${sections}
<p class="fine">${X(L, "Source:", "出典：", "来源：")} <a href="${MENU_SRC}" target="_blank" rel="noopener">${X(L, "Korean Food Promotion Institute, Korean menu foreign-language guide (checked 2026-12-29)", "韓食振興院「韓国料理メニュー外国語表記」（2026-12-29確認）", "韩食振兴院《韩餐菜单外语标记》（2026-12-29确认）")}</a></p>
<ul class="links"><li><a href="../korean-restaurant-call-bell/">${X(L, "Calling the staff: the bell and jeogiyo", "店員さんを呼ぶ：ボタンと「チョギヨ」", "叫服务员：呼叫铃和「저기요」")}</a></li><li><a href="../paying-in-korea/">${X(L, "Paying in Korea", "韓国での支払い", "在韩国付钱")}</a></li></ul>`);
}

/** 한국에서 돈 내기 (12-29): 한국관광공사 영문(화폐·교통카드·택시·공항 환전) + 티머니 외국인 안내 + 서울시 기후동행카드 단기권 FAQ 만. 키오스크·해외 ATM 은 공식 글이 없어 안 씀 */
function payPage(L: PL): Page {
  const key = "paying-in-korea/";
  const KTO_CUR = "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140040&menuSn=374";
  const KTO_CARD = "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140663&menuSn=479";
  const KTO_TAXI = "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140661&menuSn=477";
  const TMONEY = "https://pay.tmoney.co.kr/ncs/pct/ugd/ReadFrgnGd.dev";
  const CLIMATE = "https://news.seoul.go.kr/traffic/public/climatecard-faq/faq-short";
  return page(L, key,
    X(L, "Paying in Korea as a tourist: cards, T-money, the Climate Card pass, cash", "韓国での支払い：カード・T-money・気候同行カード短期券・現金", "在韩国怎么付钱：信用卡、T-money、气候同行卡短期券、现金"),
    X(L, "Most shops and taxis take Visa and Mastercard. Buses and subways need a T-money card (cash top-up) or Seoul's Climate Card pass from 5,000 won a day. What to carry and where to buy.", "ほとんどのお店とタクシーでVisa・Mastercardが使えます。バスと地下鉄はT-money（現金でチャージ）か、1日5,000ウォンからのソウル気候同行カード。何を持ち、どこで買うか。", "大多数商店和出租车可以刷Visa和Mastercard。公交和地铁要用T-money卡（现金充值）或首尔气候同行卡（一天5,000韩元起）。带什么、在哪里买。"),
    `${crumb(L, "../")}
<h1>${X(L, "Paying in Korea, in order", "韓国での支払い、順番どおりに", "在韩国付钱，按顺序来")}</h1>
<p class="lead">${X(L, "Bring a credit card for shops and a T-money card for buses and subways. Keep some cash in won for topping up.", "お店はクレジットカード、バスと地下鉄はT-money。チャージ用に現金（ウォン）も少し。", "商店用信用卡，公交地铁用T-money卡。再带一点韩元现金用来充值。")}</p>
<h2>${X(L, "1. Credit cards", "1. クレジットカード", "1. 信用卡")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "Shops and restaurants: usually yes", "お店・食堂：たいてい使えます", "商店和餐厅：一般可以")}</dt><dd>${X(L, "Visa, Mastercard, American Express and other cards work at most businesses. Ask first at small places and market stalls.", "Visa・Mastercard・American Expressなど、ほとんどのお店で使えます。小さなお店や市場の屋台では先に聞いてみて。", "Visa、Mastercard、American Express等在大多数店都能用。小店和市场摊位最好先问一下。")}</dd></div>
<div class="row"><dt>${X(L, "Taxis: cash, card or T-money", "タクシー：現金・カード・T-money", "出租车：现金、刷卡或T-money")}</dt><dd>${X(L, "The k.ride app (the foreigner version of Kakao T) lets you register an overseas credit card.", "k.rideアプリ（カカオTの外国人向け版）なら海外のクレジットカードを登録できます。", "k.ride应用（Kakao T的外国人版）可以绑定境外信用卡。")}</dd></div>
</dl>
<h2>${X(L, "2. T-money: the card for buses and subways", "2. T-money：バスと地下鉄のカード", "2. T-money：坐公交和地铁的卡")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "Buy it: 3,000–5,000 won", "買う：3,000〜5,000ウォン", "购买：3,000到5,000韩元")}</dt><dd>${X(L, "At convenience stores (GS25, CU, 7-Eleven) and at Seoul subway Line 1–8 information centers. The airport convenience stores sell it too.", "コンビニ（GS25・CU・セブン-イレブン）と、ソウル地下鉄1〜8号線の案内センターで。空港のコンビニでも買えます。", "在便利店（GS25、CU、7-Eleven）和首尔地铁1到8号线服务中心买。机场便利店也有。")}</dd></div>
<div class="row"><dt>${X(L, "Top it up with cash in won", "チャージは現金（ウォン）で", "用韩元现金充值")}</dt><dd>${X(L, "Hand the card and cash to the convenience-store staff, or use a subway ticket machine. 1,000 won steps, 1,000–90,000 won at a time.", "コンビニの店員にカードと現金を渡すか、地下鉄の券売機で。1,000ウォン単位、1回1,000〜90,000ウォン。", "把卡和现金交给便利店店员，或用地铁售票机。以1,000韩元为单位，每次1,000到90,000韩元。")}</dd></div>
<div class="row"><dt>${X(L, "Use it on buses, subways, taxis and at partner stores", "バス・地下鉄・タクシー・提携店で", "公交、地铁、出租车和合作商店都能用")}</dt><dd>${X(L, "Taxis, trains and partner convenience stores and cafés take it too.", "タクシー・列車・提携のコンビニやカフェでも使えます。", "出租车、火车和合作的便利店、咖啡店也能用。")}</dd></div>
<div class="row"><dt>${X(L, "Leftover money: refund with a 500 won fee", "残ったお金：手数料500ウォンで払い戻し", "余额：退款收500韩元手续费")}</dt><dd>${X(L, "Small amounts at convenience stores; over 50,000 won only at Tmoney Town (Seoul Station Exit 10).", "少額はコンビニで。50,000ウォンを超える分はTmoney Town（ソウル駅10番出口）だけ。", "少量余额在便利店退；超过50,000韩元只能在Tmoney Town（首尔站10号出口）退。")}</dd></div>
</dl>
<h2>${X(L, "3. Or Seoul's Climate Card short-term pass", "3. またはソウルの気候同行カード短期券", "3. 或者首尔的气候同行卡短期券")}</h2>
<p>${X(L, "Unlimited rides for a set number of days. It pays off if you ride a lot.", "決まった日数、乗り放題。たくさん乗るなら得。", "在规定天数内无限次乘坐。坐得多就划算。")}</p>
<dl class="rows">
<div class="row"><dt>${X(L, "1 day 5,000 · 2 days 8,000 · 3 days 10,000 · 5 days 15,000 · 7 days 20,000 won", "1日5,000・2日8,000・3日10,000・5日15,000・7日20,000ウォン", "1天5,000·2天8,000·3天10,000·5天15,000·7天20,000韩元")}</dt><dd>${X(L, "Plus 3,000 won for the card itself, from Line 1–8 station machines. Since March 17, 2026 those machines take foreign credit and debit cards. The pass starts on the day you load it.", "カード代3,000ウォンが別に。1〜8号線の駅の機械で買えます。2026年3月17日からは海外のクレジット・デビットカードも使えます。使える期間はチャージした日から。", "另外卡本身3,000韩元，在1到8号线车站机器上买。从2026年3月17日起，这些机器可以用境外信用卡和借记卡。从充值当天开始计算。")}</dd></div>
<div class="row"><dt>${X(L, "Covers", "使えるもの", "可以坐")}</dt><dd>${X(L, "Seoul subway (including the Incheon Airport Terminal 1 and 2 stops) and Seoul city buses.", "ソウルの地下鉄（仁川空港第1・第2ターミナル駅を含む）とソウルの市内バス。", "首尔地铁（包括仁川机场第1、第2航站楼站）和首尔市内公交。")}</dd></div>
<div class="row"><dt>${X(L, "Does not cover", "使えないもの", "不能坐")}</dt><dd>${X(L, "Taxis, airport buses and express buses, the Sinbundang Line, GTX, Ttareungyi bikes and the Han River bus.", "タクシー、空港バス・高速バス、新盆唐線、GTX、タルンイ（自転車）、漢江バス。", "出租车、机场大巴和高速巴士、新盆唐线、GTX、首尔公共自行车和汉江巴士。")}</dd></div>
</dl>
<h2>${X(L, "4. Cash", "4. 現金", "4. 现金")}</h2>
<ul class="links">
<li>${X(L, "Exchange at a bank (weekdays 9:00–16:00) or an authorized exchange counter. At Incheon Airport, exchange counters are generally open 6:00–22:00, some 24 hours.", "銀行（平日9:00〜16:00）か公認の両替所で。仁川空港の両替所はたいてい6:00〜22:00、24時間のところも。", "在银行（工作日9:00到16:00）或正规兑换处换钱。仁川机场的兑换处一般6:00到22:00营业，有的24小时。")}</li>
<li>${X(L, "Keep some cash for T-money top-ups and small market stalls.", "T-moneyのチャージと市場の小さな屋台用に、現金を少し。", "留一点现金给T-money充值和市场小摊。")}</li>
</ul>
${offerBox(L, "card")}
<p class="fine">${X(L, "Sources:", "出典：", "来源：")} <a href="${KTO_CUR}" target="_blank" rel="noopener">${X(L, "Korea Tourism Organization: currency", "韓国観光公社：通貨", "韩国观光公社：货币")}</a> · <a href="${KTO_CARD}" target="_blank" rel="noopener">${X(L, "transportation cards", "交通カード", "交通卡")}</a> · <a href="${KTO_TAXI}" target="_blank" rel="noopener">${X(L, "taxis", "タクシー", "出租车")}</a> · <a href="${TMONEY}" target="_blank" rel="noopener">T-money</a> · <a href="${CLIMATE}" target="_blank" rel="noopener">${X(L, "Seoul Climate Card FAQ", "ソウル気候同行カードFAQ", "首尔气候同行卡FAQ")}</a>. ${X(L, "Checked 2026-12-29. Prices can change.", "2026-12-29確認。料金は変わることがあります。", "2026-12-29确认。价格可能会变。")}</p>
<ul class="links"><li><a href="../first-day-in-korea/">${X(L, "First day in Korea: money, T-money, eSIM, help", "韓国旅行の初日：お金・T-money・eSIM・困ったとき", "韩国旅行第一天：钱、T-money、eSIM、求助")}</a></li><li><a href="../korea-tax-refund/">${X(L, "Tax refund: at the store or at the airport", "免税：お店か空港で", "退税：在店里或机场")}</a></li></ul>`);
}

/** 제야의 종 2026 (12/31 밤 → 2027 새해): 서울시 내 손안에 서울 2026-12-28 발표만 (mediahub.seoul.go.kr/archives/2020492) */
function nyePage(L: PL): Page {
  const key = "new-years-eve-seoul-bosingak-bell/";
  const SRC = "https://mediahub.seoul.go.kr/archives/2020492";
  return page(L, key,
    X(L, "New Year's Eve in Seoul 2026: Bosingak bell, road closures, last trains", "2026年 ソウルの大晦日：普信閣の除夜の鐘、交通規制、終電は午前2時", "2026年首尔跨年：普信阁敲钟、交通管制、末班车到凌晨2点"),
    X(L, "The bell is rung 33 times at Bosingak on Dec 31, 11:15 p.m. to 12:25 a.m. Jonggak station is skipped from 11 p.m.; subway Lines 1-9 run late so last trains reach the end of the line at 2 a.m.", "12月31日 午後11時15分〜午前0時25分、普信閣で鐘を33回つきます。鐘閣駅は午後11時から通過。地下鉄1〜9号線は終点に午前2時に着くまで延長運行。", "12月31日晚上11点15分到凌晨0点25分，在普信阁敲钟33下。钟阁站从晚上11点起不停车。地铁1到9号线延长运行，末班车凌晨2点到达终点站。"),
    `${crumb(L, "../")}
<h1>${X(L, "New Year's Eve in Seoul: the Bosingak bell", "ソウルの大晦日：普信閣の除夜の鐘", "首尔跨年：普信阁敲钟")}</h1>
<p class="lead">${X(L, "Every year Seoul welcomes the new year by ringing the old bell at Bosingak, in Jongno. It is free and outdoors, and it gets very crowded and cold.", "ソウルでは毎年、鍾路の普信閣で古い鐘をついて新年を迎えます。無料・屋外で、とても混んでとても寒いです。", "首尔每年在钟路的普信阁敲响古钟迎接新年。免费、在户外，人非常多，也非常冷。")}</p>
<h2>${X(L, "When and where", "いつ・どこで", "时间和地点")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "Thu, Dec 31, 2026, 11:15 p.m. to 12:25 a.m.", "2026年12月31日（木）午後11時15分〜午前0時25分", "2026年12月31日（星期四）晚上11点15分到凌晨0点25分")}</dt><dd>${X(L, "Around Bosingak pavilion, Jongno. Performances first, a countdown to midnight shown at Bosingak, Gwanghwamun Square and DDP, then the bell is struck 33 times by 17 people, including 12 citizen representatives and the Mayor of Seoul. A media-art show plays on the pavilion wall.", "鍾路の普信閣一帯。公演のあと、普信閣・光化門広場・DDPを結んだカウントダウン、そして市民代表12人とソウル市長など17人が鐘を33回つきます。普信閣の外壁にはメディアアートも。", "钟路普信阁一带。先有演出，然后普信阁、光化门广场和DDP连线倒计时，再由12位市民代表和首尔市长等17人敲钟33下。普信阁外墙还有媒体艺术表演。")}</dd></div>
<div class="row"><dt>${X(L, "Can't go? Watch online", "行けないならオンラインで", "去不了？在线看")}</dt><dd>${X(L, "Live on Seoul City's YouTube channel and on", "ソウル市の公式YouTubeと", "在首尔市官方YouTube和")} <a href="https://tv.seoul.go.kr/" target="_blank" rel="noopener">tv.seoul.go.kr</a>${X(L, ".", "で生中継。", "直播。")}</dd></div>
</dl>
<h2>${X(L, "Getting there and back", "行き方・帰り方", "怎么去、怎么回")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "Jonggak station (Line 1) is skipped from 11 p.m.", "鐘閣駅（1号線）は午後11時から通過", "钟阁站（1号线）从晚上11点起不停车")}</dt><dd>${X(L, "Use City Hall (Lines 1, 2), Jongno 3-ga (Lines 1, 3, 5) or Gwanghwamun (Line 5) and walk.", "市庁駅（1・2号線）、鍾路3街駅（1・3・5号線）、光化門駅（5号線）などで降りて歩きます。", "可以在市厅站（1、2号线）、钟路3街站（1、3、5号线）或光化门站（5号线）下车步行。")}</dd></div>
<div class="row"><dt>${X(L, "Subway runs late: last trains reach the end of the line at 2 a.m.", "地下鉄は延長：終電が終点に着くのは午前2時", "地铁延长运行：末班车凌晨2点到终点站")}</dt><dd>${X(L, "Lines 1–8 (Seoul Metro sections only), Line 9, the Ui-Sinseol Line and the Sillim Line. Trains running outside those sections (for example Line 1 towards Incheon or Suwon) and other lines such as AREX to the airport were not in the announcement, so check their own last train.", "1〜8号線（ソウル交通公社の区間のみ）、9号線、牛耳新設線、新林線。それ以外の区間（1号線の仁川・水原方面など）や空港鉄道などは発表に入っていないので、それぞれの終電を確認してください。", "1到8号线（仅限首尔交通公社区间）、9号线、牛耳新设线和新林线。其他区间（比如1号线往仁川、水原方向）和机场铁路等线路不在公告里，请另外查末班车。")}</dd></div>
<div class="row"><dt>${X(L, "44 city bus routes run late", "市内バス44路線も延長", "44条市内公交线路延长")}</dt><dd>${X(L, "Their last buses pass the 23 stops around the event area at 2 a.m.", "最終バスは会場まわりの停留所23か所を午前2時に通ります。", "末班车凌晨2点经过活动区周边的23个车站。")}</dd></div>
<div class="row"><dt>${X(L, "Roads closed 6 p.m. Dec 31 to 7 a.m. Jan 1", "12月31日午後6時〜1月1日午前7時は車両通行止め", "12月31日晚上6点到1月1日早上7点禁止车辆通行")}</dt><dd>${X(L, "Jongno (Sejong-daero intersection to Jongno 2-ga), Cheonggyecheon-ro (Cheonggye Plaza to Cheonggye 2-ga) and Ujeongguk-ro (Gongpyeong to Gwanggyo intersection). Bus stops there are closed and buses detour, and taxis cannot drop you at the pavilion.", "鍾路（世宗大路交差点〜鍾路2街交差点）、清渓川路（清渓広場〜清渓2街交差点）、郵政局路（公平交差点〜広橋交差点）。区間内のバス停は使えず、バスは迂回します。タクシーで普信閣の前までは行けません。", "钟路（世宗大路路口到钟路2街路口）、清溪川路（清溪广场到清溪2街路口）、邮政局路（公平路口到广桥路口）。这些路段的公交站暂停，公交绕行，出租车不能开到普信阁门口。")}</dd></div>
<div class="row"><dt>${X(L, "No Ddareungi bikes or e-scooters nearby", "近くのタルンイ・電動キックボードは使えません", "附近不能用首尔公共自行车和电动滑板车")}</dt><dd>${X(L, "15 Seoul Bike (Ddareungi) stations near Jonggak are closed from 9 a.m. Dec 31 to 9 a.m. Jan 1. Shared e-scooters and e-bikes cannot be rented or returned there from 6 p.m. to 9 a.m.", "鐘閣近くのタルンイ（ソウル公共自転車）貸出所15か所は12月31日午前9時〜1月1日午前9時まで閉鎖。シェア電動キックボード・電動自転車は午後6時〜午前9時、貸出も返却もできません。", "钟阁附近15个首尔公共自行车（따릉이）站点从12月31日上午9点到1月1日上午9点关闭。共享电动滑板车和电动自行车从晚上6点到第二天上午9点不能租也不能还。")}</dd></div>
</dl>
<h2>${X(L, "Staying safe and warm", "安全に、暖かく", "安全又暖和")}</h2>
<ul class="links">
<li>${X(L, "About 1,800 safety, traffic and fire staff are on duty. The crowd is split into fenced zones, and after the bell people leave zone by zone, so expect to wait.", "安全・交通・消防の人員約1,800人が配置されます。観覧エリアは柵で分けられ、終わったあとはエリアごとに順番に帰るので、待つ時間があります。", "现场约有1,800名安全、交通和消防人员。观看区用围栏分开，结束后按区域依次离场，要等一会儿。")}</li>
<li>${X(L, "There are 6 warming shelters with first aid around the Bosingak intersection.", "普信閣交差点のまわりに、救護所を兼ねた寒さよけの休憩所が6か所あります。", "普信阁路口周围有6个兼做医疗点的避寒处。")}</li>
<li>${X(L, "It is usually below freezing at midnight. Wear a hat, gloves and warm shoes:", "真夜中はふつう氷点下です。帽子・手袋・暖かい靴を：", "半夜通常在零度以下。戴帽子、手套，穿暖和的鞋：")} <a href="../seoul-in-winter/">${X(L, "Seoul in winter", "冬のソウル", "冬天的首尔")}</a></li>
<li>${X(L, "Questions in Korea: the 120 Dasan Call Center (02-120) has the latest changes, and the 1330 Korea Travel Hotline helps in English, Japanese and Chinese.", "韓国内での問い合わせ：最新の変更は120茶山コールセンター（02-120）、日本語・英語・中国語は観光案内1330へ。", "在韩国咨询：最新变化可以打120茶山呼叫中心（02-120），英语、日语、中文可以打旅游热线1330。")}</li>
</ul>
<p class="fine">${X(L, "Source:", "出典：", "来源：")} <a href="${SRC}" target="_blank" rel="noopener">${X(L, "Seoul Metropolitan Government, announcement of Dec 28, 2026 (Korean)", "ソウル市 2026年12月28日の発表（韓国語）", "首尔市 2026年12月28日公告（韩语）")}</a>. ${X(L, "Plans can change on the night; follow staff instructions.", "当日変わることもあります。現場の案内に従ってください。", "当晚可能有变化，请听从现场工作人员的指挥。")}</p>
<ul class="links"><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li><li><a href="../lunar-new-year-seoul-2027/">${X(L, "Lunar New Year 2027 in Seoul", "2027年 旧正月のソウル", "2027年首尔的春节")}</a></li></ul>`);
}

/** 🛍 2027 코리아그랜드세일: VISITKOREA 공식 글(2026-12-22)과 정부 매체 Korea.net(2026-12-23)만, 2026-12-30 확인. 행사가 끝나면(2/13) 「끝났어요」로 고치기 */
function grandSalePage(L: PL): Page {
  const key = "korea-grand-sale-2027/";
  const KTO = "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=1660229", KNET = "https://www.korea.net/NewsFocus/FoodTravel/view?articleId=305165", SITE_KGS = "https://en.koreagrandsale.co.kr/";
  return page(L, key,
    X(L, "Korea Grand Sale 2027 (until Feb 13): what foreign visitors get and where", "コリアグランドセール2027（2月13日まで）：外国人が受けられる割引と場所", "2027韩国购物季（Korea Grand Sale，至2月13日）：外国游客有什么优惠、在哪里领"),
    X(L, "Dec 23, 2026 to Feb 13, 2027. Discounts for international visitors on shopping, hotels, flights and tours. Welcome Center in Myeongdong, 11:00-20:00, and in Busan.", "2026年12月23日〜2027年2月13日。外国人旅行者向けの買い物・ホテル・航空券・体験の割引。明洞のウェルカムセンターは11:00〜20:00、釜山にもあります。", "2026年12月23日至2027年2月13日。面向外国游客的购物、酒店、机票和体验优惠。明洞欢迎中心11:00–20:00，釜山也有。"),
    `${crumb(L, "../")}
<h1>${X(L, "Korea Grand Sale 2027", "コリアグランドセール2027", "2027韩国购物季（Korea Grand Sale）")}</h1>
<p class="lead">${X(L, "In Korea before February 13? There is a national sale just for international visitors. Do these three things in order.", "2月13日までに韓国に行くなら、外国人旅行者だけの全国セールがあります。次の3つを順番に。", "2月13日之前来韩国？有一个专为外国游客办的全国优惠活动。按顺序做这三件事。")}</p>
<h2>${X(L, "In order", "順番に", "按顺序来")}</h2>
<ol class="steps">
<li><span class="n">1</span><div><b>${X(L, "Before you fly: look at the official list", "出発前：公式サイトで割引を見る", "出发前：先看官方优惠清单")}</b><p><a href="${SITE_KGS}" target="_blank" rel="noopener">koreagrandsale.co.kr</a> ${X(L, "is in English, Japanese and Chinese. Flights, hotels, department stores, duty-free shops, food and tours each have their own offers and rules.", "は日本語でも見られます。航空券・ホテル・百貨店・免税店・グルメ・体験ごとに、割引と条件が違います。", "有中文页面。机票、酒店、百货店、免税店、美食和体验，各有各的优惠和条件。")}</p></div></li>
<li><span class="n">2</span><div><b>${X(L, "In Seoul: stop at the Myeongdong Welcome Center", "ソウルで：明洞のウェルカムセンターへ", "到首尔：去明洞欢迎中心")}</b><p>${X(L, "First-floor lobby of NOON Square, 11:00–20:00, through February 13. Staff give out discount coupons and travel information in several languages.", "NOON Square（ヌーンスクエア）1階ロビー、11:00〜20:00、2月13日まで。割引クーポンと多言語の観光案内がもらえます。", "NOON Square一楼大厅，11:00–20:00，到2月13日。可以领优惠券，也有多语种旅游咨询。")}</p></div></li>
<li><span class="n">3</span><div><b>${X(L, "When you shop: keep every receipt", "買い物のあと：レシートを捨てない", "购物后：收好小票")}</b><p>${X(L, "The Welcome Centers run receipt events with souvenirs, and you need receipts for a tax refund too.", "ウェルカムセンターではレシートでおみやげがもらえるイベントがあります。免税の手続きにもレシートが必要です。", "欢迎中心有凭小票领纪念品的活动，办退税也需要小票。")} <a href="../korea-tax-refund/">${X(L, "How the tax refund works", "免税のしくみ", "退税怎么办")} →</a></p></div></li>
</ol>
<h2>${X(L, "Dates and places", "日程と場所", "日期和地点")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "Dec 23, 2026 – Feb 13, 2027 (53 days)", "2026年12月23日〜2027年2月13日（53日間）", "2026年12月23日至2027年2月13日（53天）")}</dt><dd>${X(L, "Nationwide, for international visitors. About 1,800 companies take part.", "全国で開催、外国人旅行者が対象。約1,800社が参加。", "全国举办，面向外国游客，约1,800家企业参加。")}</dd></div>
<div class="row"><dt>${X(L, "Busan Welcome Center", "釜山ウェルカムセンター", "釜山欢迎中心")}</dt><dd>${X(L, "Nampo Station, in front of Exit 7 (Gwangbok-ro Fountain Square), 12:00–20:00, through February 13.", "南浦駅7番出口前（光復路噴水広場）、12:00〜20:00、2月13日まで。", "南浦站7号出口前（光复路喷泉广场），12:00–20:00，到2月13日。")}</dd></div>
<div class="row"><dt>${X(L, "Going around the country until January 24", "1月24日までは全国を回ります", "1月24日前还会巡回各地")}</dt><dd>${X(L, "A travelling Welcome Center visits Myeongdong, Sinchon, Seomyeon (Busan), Daejeon, Jeonju, Hwacheon and Gyeongju. Check the official site for the day.", "移動ウェルカムセンターが明洞・新村・西面（釜山）・大田・全州・華川・慶州を回ります。日にちは公式サイトで。", "流动欢迎中心会去明洞、新村、西面（釜山）、大田、全州、华川和庆州。具体日期看官网。")}</dd></div>
</dl>
<p class="box">${X(L, "Big numbers like \"up to 97% off flights\" are the maximum, not the usual price cut. Compare the final price, with bags and fees, before you book.", "「航空券 最大97%割引」のような数字はあくまで最大値です。荷物代や手数料を入れた最終価格を比べてから予約しましょう。", "“机票最高优惠97%”这类数字只是上限。预订前请比较含行李和手续费的最终价格。")}</p>
${offerBox(L, "card")}
<p class="fine">${X(L, "Sources:", "出典：", "来源：")} <a href="${KTO}" target="_blank" rel="noopener">${X(L, "Korea Tourism Organization (VISITKOREA)", "韓国観光公社（VISITKOREA）", "韩国观光公社（VISITKOREA）")}</a> · <a href="${KNET}" target="_blank" rel="noopener">Korea.net</a>. ${X(L, "Checked 2026-12-30. Offers can end early; we are not part of the event.", "2026-12-30確認。割引は早く終わることがあります。当サイトはイベントの主催者ではありません。", "2026-12-30确认。优惠可能提前结束；本站与主办方无关。")}</p>
<ul class="links"><li><a href="../korea-tax-refund/">${X(L, "Tax refund: at the store or at the airport", "免税：お店か空港で", "退税：在店里或机场")}</a></li><li><a href="../paying-in-korea/">${X(L, "Paying in Korea: cards, cash, T-money", "韓国での支払い：カード・現金・T-money", "在韩国付钱：银行卡、现金、T-money")}</a></li><li><a href="../lunar-new-year-seoul-2027/">${X(L, "Lunar New Year 2027 in Seoul", "2027年 旧正月のソウル", "2027年首尔的春节")}</a></li></ul>`);
}

/** 설 연휴 2027: 날짜는 한국천문연구원 「2027년 월력요항」(우주항공청 발표), 궁 개방은 2026년 설 실제 사례만 (2027년 발표 전이라 「발표 확인」으로) */
function lunarNewYearPage(L: PL): Page {
  const key = "lunar-new-year-seoul-2027/";
  const KASI = "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2027";
  const NEWS = "https://www.newsis.com/view/NISX20260211_0003510898";
  const ROYAL = "https://royal.khs.go.kr/";
  return page(L, key,
    X(L, "Lunar New Year 2027 in Seoul (Seollal, Feb 6-9): what is open, what changes", "2027年の旧正月（ソルラル、2月6〜9日）のソウル：開いているもの・変わること", "2027年春节（韩国설날，2月6日至9日）的首尔：什么开门、什么有变化"),
    X(L, "Seollal 2027 is Sunday, February 7. The holiday runs Saturday Feb 6 to Tuesday Feb 9. What happened at the palaces last year, and how to plan around it.", "2027年のソルラルは2月7日（日）。連休は2月6日（土）〜9日（火）。去年の王宮の様子と、予定の立て方。", "2027年韩国春节是2月7日（星期日），假期从2月6日（星期六）到2月9日（星期二）。去年宫殿的情况，以及怎么安排行程。"),
    `${crumb(L, "../")}
<h1>${X(L, "Lunar New Year (Seollal) 2027 in Seoul", "2027年 旧正月（ソルラル）のソウル", "2027年 首尔的春节（설날）")}</h1>
<p class="lead">${X(L, "Korea's biggest family holiday. Many Seoul families travel or stay home, so the city is quieter, and some small places close.", "韓国でいちばん大きな家族の祝日。ソウルの家族の多くは帰省するか家で過ごすので、街は静かになり、小さなお店は休むところもあります。", "韩国最大的家庭节日。很多首尔家庭回老家或在家过节，城市变得安静，一些小店会关门。")}</p>
<h2>${X(L, "The dates", "日にち", "日期")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "Sat Feb 6 – Tue Feb 9, 2027: public holiday", "2027年2月6日（土）〜9日（火）：祝日", "2027年2月6日（六）至9日（二）：公共假期")}</dt><dd>${X(L, "Seollal itself is Sunday, Feb 7. Because it falls on a Sunday, Tuesday Feb 9 is added as a substitute holiday.", "ソルラル当日は2月7日（日）。日曜日に重なるので、2月9日（火）が振替休日になります。", "春节当天是2月7日（星期日）。因为正好是星期日，2月9日（星期二）补为替代假日。")}</dd></div>
</dl>
<p class="fine">${X(L, "Source:", "出典：", "来源：")} <a href="${KASI}" target="_blank" rel="noopener">${X(L, "Korea Astronomy and Space Science Institute, 2027 calendar", "韓国天文研究院 2027年 暦", "韩国天文研究院 2027年历")}</a></p>
<h2>${X(L, "Palaces: what happened in 2026", "王宮：2026年はどうだったか", "宫殿：2026年的情况")}</h2>
<p>${X(L, "At Seollal 2026, the four palaces (Gyeongbokgung, Changdeokgung, Deoksugung, Changgyeonggung), Jongmyo Shrine and the royal tombs were free and open every day of the holiday, with no closing day. The Secret Garden of Changdeokgung was not included. All of them closed on the day after the holiday.", "2026年のソルラルでは、4つの王宮（景福宮・昌徳宮・徳寿宮・昌慶宮）、宗廟、王陵が連休中の毎日、休みなしで無料開放されました。昌徳宮の後苑（秘苑）は対象外。連休の翌日はすべて休みでした。", "2026年春节期间，四大宫（景福宫、昌德宫、德寿宫、昌庆宫）、宗庙和朝鲜王陵在假期每天都免费开放，没有休息日。昌德宫后苑不在其中。假期结束后的第二天全部闭馆。")}</p>
<p>${X(L, "The 2027 plan is not announced yet. In 2026 it came out less than two weeks before the holiday. If 2027 follows the same pattern, Gyeongbokgung would open on Tuesday Feb 9 even though it normally closes on Tuesdays, and the palaces would close on Wednesday Feb 10. Check before you go:", "2027年の予定はまだ発表されていません。2026年は連休の2週間を切ってから発表されました。2027年も同じなら、景福宮はふだん火曜日休みですが2月9日（火）も開き、2月10日（水）が休みになります。行く前に確認を：", "2027年的安排还没有公布。2026年是在假期前不到两周公布的。如果2027年也一样，景福宫平时星期二休息，但2月9日（星期二）也会开放，2月10日（星期三）闭馆。出发前请确认：")} <a href="${ROYAL}" target="_blank" rel="noopener">${X(L, "Royal Palaces and Tombs Center", "宮陵遺跡本部", "宫陵遗迹本部")}</a>.</p>
<p class="fine">${X(L, "Source for 2026:", "2026年の出典：", "2026年来源：")} <a href="${NEWS}" target="_blank" rel="noopener">Newsis, 2026-02-11</a></p>
<h2>${X(L, "How to plan around it", "予定の立て方", "怎么安排")}</h2>
<ul class="links">
<li>${X(L, "Trains and buses out of Seoul fill up early, because many Koreans go to their hometowns. If you want a day trip, book seats early or pick a day outside Feb 6–9.", "多くの人が帰省するので、ソウルから出る列車やバスは早く埋まります。日帰り旅行をするなら早めに予約するか、2月6〜9日以外の日に。", "很多韩国人回老家，离开首尔的火车和巴士很早就满了。想一日游的话，要早点订票，或者选2月6日至9日以外的日子。")}</li>
<li>${X(L, "Train tickets for Feb 5–9 go on sale separately in January 2027 (KORAIL notice, Dec 4, 2026).", "2月5〜9日の列車の切符は2027年1月に別に発売されます（KORAIL、2026-12-04のお知らせ）。", "2月5日至9日的火车票在2027年1月单独发售（KORAIL 2026-12-04公告）。")} <a href="../ktx-from-seoul-busan-gyeongju/">${X(L, "How to book trains", "列車の予約方法", "怎么订火车票")}</a></li>
<li>${X(L, "Many small family restaurants and market stalls close for a day or more, most often on Seollal itself. Have a backup meal near your hotel. Convenience stores stay open.", "小さな家族経営の食堂や市場の店は、1日以上休むところが多く、いちばん多いのはソルラル当日です。ホテルの近くで食べられる場所を考えておくと安心。コンビニは開いています。", "很多家庭小餐馆和市场摊位会休息一天或更久，最常见的是春节当天。最好在酒店附近准备一个备选的吃饭地方。便利店照常营业。")}</li>
<li>${X(L, "A palace day fits the holiday well. Our day 2 is palaces in the morning:", "王宮の日は連休にぴったり。私たちの2日目は午前に王宮です：", "宫殿日很适合假期。我们的第2天上午就是宫殿：")} <a href="../seoul-itinerary/day-2/">${X(L, "Day 2: Old Seoul", "2日目：古いソウル", "第2天：老首尔")}</a></li>
</ul>
<ul class="links"><li><a href="../seoul-in-winter/">${X(L, "Seoul in winter: how cold, what to pack", "冬のソウル：寒さと持ち物", "冬天的首尔：有多冷、带什么")}</a></li><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li></ul>`);
}

/** 김포공항 도착 (일본·대만 등 짧은 노선 일부): 공항철도 일반열차 → 서울역 → 4호선 명동 */
function gimpoPage(L: PL): Page {
  const key = "gimpo-airport-to-seoul/";
  const fare = won(GIMPO.allStopToSeoul);
  return page(L, key,
    X(L, "Gimpo Airport (GMP) to Seoul Station and Myeongdong: the train, the fare", "金浦空港（GMP）からソウル駅・明洞へ：電車と運賃", "从金浦机场（GMP）到首尔站和明洞：坐哪趟车、多少钱"),
    X(L, "Landing at Gimpo, not Incheon? Take the all-stop AREX train to Seoul Station for " + fare + " with a T-money card, then Line 4 two stops to Myeongdong.", "仁川ではなく金浦に着く？空港鉄道の一般列車でソウル駅まで、交通カードで" + fare + "。そこから4号線で2駅、明洞です。", "到的是金浦不是仁川？坐机场铁路普通列车到首尔站，交通卡" + fare + "，再坐4号线两站到明洞。"),
    `${crumb(L, "../")}
<h1>${X(L, "Gimpo Airport to Seoul", "金浦空港からソウルへ", "从金浦机场到首尔")}</h1>
<p class="lead">${X(L, "Seoul has two airports. Check your ticket: <b>GMP</b> is Gimpo, <b>ICN</b> is Incheon. Some short flights, for example from Tokyo Haneda, Osaka Kansai or Taipei Songshan, land at Gimpo.", "ソウルには空港が2つ。航空券を見てください：<b>GMP</b> が金浦、<b>ICN</b> が仁川。羽田・関西・台北松山などからの短い便の一部は金浦に着きます。", "首尔有两个机场。看一下机票：<b>GMP</b> 是金浦，<b>ICN</b> 是仁川。一些短途航班，比如从东京羽田、大阪关西、台北松山出发的，会降落在金浦。")}</p>
<h2>${X(L, "To Myeongdong, step by step", "明洞まで、順番に", "到明洞，一步一步")}</h2>
<dl class="rows">
<div class="row"><dt>${X(L, "1. Walk to Gimpo Airport station", "1. 金浦空港駅へ歩く", "1. 走到金浦机场站")}</dt><dd>${X(L, "Follow the train signs from arrivals. Several lines stop here, including Line 5 and Line 9. You want <b>AREX</b> (Airport Railroad).", "到着ロビーから電車の案内に沿って。5号線・9号線など何本も通っています。乗るのは <b>AREX（空港鉄道）</b>。", "从到达大厅跟着地铁标志走。这里有好几条线，包括5号线和9号线。要坐的是 <b>AREX（机场铁路）</b>。")}</dd></div>
<div class="row"><dt>${X(L, "2. AREX all-stop train to Seoul Station: " + fare, "2. 空港鉄道 一般列車でソウル駅へ：" + fare, "2. 坐机场铁路普通列车到首尔站：" + fare)}</dt><dd>${X(L, "Adult fare with a T-money card. The Express train does not stop at Gimpo, so take the all-stop one. A single-use card costs " + won(GIMPO.singleExtra) + " more, plus a " + won(GIMPO.deposit) + " deposit you get back at your station.", "大人・交通カードの運賃。直通列車は金浦に止まらないので一般列車に。1回用カードは" + won(GIMPO.singleExtra) + "高く、保証金" + won(GIMPO.deposit) + "は降りた駅で戻ります。", "成人交通卡价格。直达列车不停金浦，要坐普通列车。一次性交通卡贵" + won(GIMPO.singleExtra) + "，押金" + won(GIMPO.deposit) + "在下车的站退还。")}</dd></div>
<div class="row"><dt>${X(L, "3. Line 4, two stops to Myeongdong", "3. 4号線で2駅、明洞", "3. 4号线坐两站到明洞")}</dt><dd>${X(L, "At Seoul Station change to Line 4 (light blue). Hoehyeon, then Myeongdong.", "ソウル駅で4号線（水色）に乗り換え。会賢の次が明洞。", "在首尔站换4号线（浅蓝色）。会贤的下一站就是明洞。")}</dd></div>
</dl>
<p class="fine">${X(L, "Fare source:", "運賃の出典：", "价格来源：")} <a href="${GIMPO.source}" target="_blank" rel="noopener">${X(L, "AREX official fare table", "空港鉄道 公式運賃表", "机场铁路官方票价表")}</a>, ${X(L, "checked", "確認日", "确认日期")} ${GIMPO.checked}. ${X(L, "The Line 4 part is a normal subway fare, added on the same card.", "4号線の分は、同じカードで普通の地下鉄運賃が足されます。", "4号线那段按普通地铁计费，用同一张卡。")}</p>
<h2>${X(L, "Then what?", "そのあとは", "然后呢")}</h2>
<ul class="links"><li><a href="../first-day-in-korea/">${X(L, "First day in Korea: money, T-money, eSIM, help", "韓国旅行の初日：お金・T-money・eSIM・困ったとき", "韩国旅行第一天：钱、T-money、eSIM、求助")}</a></li><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li><li><a href="../airport/myeongdong/">${X(L, "Landing at Incheon instead? Incheon to Myeongdong", "仁川に着くなら：仁川から明洞へ", "到的是仁川？仁川机场到明洞")}</a></li></ul>`);
}

/** 🎲 식당에서 직원 부르기 (12-24 회의 엉뚱한 칸, 2주 동안 방문만 봄) */
function callBellPage(L: PL): Page {
  const key = "korean-restaurant-call-bell/";
  return page(L, key,
    X(L, "How to call the staff in a Korean restaurant: the table bell and \"jeogiyo\"", "韓国の食堂で店員さんを呼ぶには：テーブルの呼び出しボタンと「チョギヨ」", "在韩国餐厅怎么叫服务员：桌上的呼叫铃和「저기요」"),
    X(L, "In many Korean restaurants staff will not come to your table on their own. Press the bell on the table, or say jeogiyo. How ordering and paying usually work.", "韓国の食堂の多くは、店員さんが自分からテーブルに来ません。テーブルのボタンを押すか「チョギヨ」と声をかけます。注文と会計のふつうの流れ。", "很多韩国餐厅的服务员不会主动过来。按桌上的呼叫铃，或者说「저기요」。点菜和结账的一般流程。"),
    `${crumb(L, "../")}
<h1>${X(L, "Calling the staff in a Korean restaurant", "韓国の食堂で店員さんを呼ぶ", "在韩国餐厅叫服务员")}</h1>
<p class="lead">${X(L, "Waiting politely for someone to notice you can take a long time. In Korea it is normal to call.", "気づいてもらうまで静かに待っていると、長くかかることがあります。韓国では呼ぶのがふつうです。", "安静地等服务员注意到你，可能要等很久。在韩国，主动叫人是很正常的。")}</p>
<h2>${X(L, "1. Look for the bell on the table", "1. テーブルの呼び出しボタンを探す", "1. 找桌上的呼叫铃")}</h2>
<p>${X(L, "Many restaurants have a small button on the table or on the wall next to it. Press it once; a number lights up at the counter and someone comes. No need to press again and again.", "テーブルの上や、すぐ横の壁に小さなボタンがあるお店が多いです。一度押せばカウンターに番号が出て、誰か来てくれます。何度も押さなくて大丈夫。", "很多餐厅的桌上或旁边墙上有一个小按钮。按一下，柜台就会亮出桌号，有人会过来。不用一直按。")}</p>
<h2>${X(L, "2. No bell? Say \"jeogiyo\"", "2. ボタンがない？「チョギヨ」と言う", "2. 没有铃？说「저기요」")}</h2>
<p>${X(L, "<b>저기요 (jeo-gi-yo)</b> means \"excuse me\". Raise your hand a little and say it clearly. It is polite, and everyone uses it.", "<b>저기요（チョギヨ）</b>は「すみません」という意味。少し手を上げて、はっきり言いましょう。失礼ではなく、みんな使います。", "<b>저기요（jeo-gi-yo）</b>就是「不好意思」的意思。稍微举一下手，清楚地说出来。很礼貌，大家都这么说。")}</p>
<h2>${X(L, "3. Ordering and paying", "3. 注文と会計", "3. 点菜和结账")}</h2>
<ul class="links">
<li>${X(L, "Some places take orders on a tablet at the table, or at a kiosk by the door. Look before you sit and wait.", "テーブルのタブレットや、入口のキオスクで注文するお店もあります。座って待つ前に見てみましょう。", "有些店用桌上的平板或门口的自助点餐机点菜。坐下等之前先看看。")}</li>
<li>${X(L, "Water is often self-service, from a jug on the table or a water station.", "お水はセルフのことが多いです（テーブルのポットや給水コーナー）。", "水常常是自助的，在桌上的水壶或饮水处。")}</li>
<li>${X(L, "In many restaurants you pay at the counter by the door when you leave, not at the table.", "多くのお店では、テーブルではなく、帰るときに入口のレジで払います。", "很多餐厅是走的时候在门口柜台结账，不在桌上结。")}</li>
</ul>
<p class="fine">${X(L, "Every restaurant is a little different. When in doubt, jeogiyo works everywhere.", "お店によって少しずつ違います。迷ったら「チョギヨ」でどこでも通じます。", "每家店都有点不一样。不确定的时候，说「저기요」到哪儿都行。")}</p>
<ul class="links"><li><a href="../first-day-in-korea/">${X(L, "First day in Korea: money, T-money, eSIM, help", "韓国旅行の初日：お金・T-money・eSIM・困ったとき", "韩国旅行第一天：钱、T-money、eSIM、求助")}</a></li><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li></ul>`);
}

/** 🧾 외국인 세금 환급 (12-27 「KIO 바로 할 것」③) — 한국관광공사 VISITKOREA 공식 페이지(2026-10-19 갱신)만, 2026-12-27 확인 */
const TAX_SRC = "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140736&menuSn=489";
function taxRefundPage(L: PL): Page {
  const key = "korea-tax-refund/";
  return page(L, key,
    X(L, "Korea tax refund for tourists: 15,000 won minimum, store or airport", "韓国の免税（タックスリファンド）：15,000ウォンから、お店か空港で", "韩国游客退税：15,000韩元起，在店里或机场办"),
    X(L, "How tourists get the VAT back in Korea: the 15,000 won minimum, instant refund at the store (under 1,000,000 won a payment, 5,000,000 won a trip), and what to do at Incheon Airport.", "韓国で観光客が付加価値税を取り戻す方法：15,000ウォン以上、お店での即時還付（1回100万ウォン未満・旅行全体で500万ウォンまで）、仁川空港での手順。", "游客在韩国怎么退增值税：15,000韩元起、店内即时退税（单笔不到100万韩元、整趟500万韩元以内）、仁川机场怎么办。"),
    `${crumb(L, "../")}
<h1>${X(L, "Tax refund in Korea, in order", "韓国の免税、順番どおりに", "韩国退税，按顺序来")}</h1>
<p class="lead">${X(L, "Shops with a <b>Tax Free</b> or <b>Tax Refund</b> sign give the tax back to tourists. Bring your passport when you shop.", "<b>Tax Free</b>・<b>Tax Refund</b>の表示があるお店では、観光客に税金が戻ります。買い物にはパスポートを持って行きましょう。", "挂着 <b>Tax Free</b> 或 <b>Tax Refund</b> 标志的店，会把税退给游客。购物时带上护照。")}</p>
<div class="box"><b>${X(L, "Who can", "対象", "谁可以")}</b>${X(L, "Non-Korean citizens staying in Korea for less than 6 months. Goods must be new and unused, and you must leave Korea within 3 months of buying them.", "韓国滞在6か月未満の外国籍の方。商品は未使用の新品で、購入から3か月以内に出国すること。", "在韩国停留不到6个月的外国人。商品必须是全新未使用的，并且要在购买后3个月内离开韩国。")}</div>
<h2>${X(L, "1. At the store", "1. お店で", "1. 在店里")}</h2>
<ul class="links">
<li>${X(L, "Each receipt must be <b>15,000 won or more</b>.", "1枚のレシートが<b>15,000ウォン以上</b>であること。", "每张收据要 <b>15,000韩元以上</b>。")}</li>
<li>${X(L, "<b>Instant refund</b>: many shops take the tax off right at the till. Each payment must be under 1,000,000 won, and up to 5,000,000 won for your whole trip.", "<b>即時還付</b>：多くのお店ではレジでその場で税金を引いてくれます。1回の支払いが100万ウォン未満、旅行全体で500万ウォンまで。", "<b>即时退税</b>：很多店在收银台直接扣掉税。单笔付款要不到100万韩元，整趟旅行最多500万韩元。")}</li>
<li>${X(L, "Otherwise the shop gives you a <b>refund receipt</b>. Keep it with the goods.", "それ以外はお店で<b>還付レシート</b>をもらいます。商品と一緒に保管を。", "否则店家会给你一张<b>退税单</b>。和商品放在一起。")}</li>
</ul>
<h2>${X(L, "2. Downtown refund booths (optional)", "2. 市内の還付カウンター（任意）", "2. 市区退税柜台（可选）")}</h2>
<p>${X(L, "Big shopping streets have refund booths. Bring the goods, the refund receipt, your passport and an international credit card. Each booth only refunds its own company's receipts, and you still show the receipt at the airport when you leave.", "大きな繁華街には還付カウンターがあります。商品・還付レシート・パスポート・国際クレジットカードを持って行きます。カウンターは自社のレシートだけ扱います。出国時に空港でレシートを見せるのは同じです。", "大型商圈有退税柜台。带上商品、退税单、护照和国际信用卡。每个柜台只退自家公司的单子，离境时在机场还是要出示退税单。")}</p>
<h2>${X(L, "3. At Incheon Airport, before you check your bag", "3. 仁川空港で、荷物を預ける前に", "3. 在仁川机场，托运行李之前")}</h2>
<ol class="steps">
<li><span class="n">1</span><div>${X(L, "Check in, but <b>do not drop your bag yet</b>. Have the receipts ready.", "チェックインしても、<b>荷物はまだ預けない</b>。レシートを用意。", "办值机，但<b>先别托运行李</b>。把单子准备好。")}</div></li>
<li><span class="n">2</span><div>${X(L, "Show the goods and receipts to customs to get the export approval stamp.", "商品とレシートを税関に見せて、輸出承認のスタンプをもらう。", "把商品和单子给海关看，盖出口确认章。")}</div></li>
<li><span class="n">3</span><div>${X(L, "Drop the bag at the oversized baggage counter.", "大型手荷物カウンターで荷物を預ける。", "在大件行李柜台托运。")}</div></li>
<li><span class="n">4</span><div>${X(L, "After security, get the money at a refund counter or kiosk in the duty free area (passport + receipt).", "保安検査のあと、免税エリアの還付カウンターかキオスクで受け取る（パスポート＋レシート）。", "过安检后，在免税区的退税柜台或自助机领钱（护照＋单子）。")}</div></li>
</ol>
<p class="fine">${X(L, "Counter locations change, so look for the Tax Refund signs on the day. If no counter is open, write your details on the receipt and drop it in the box; a card refund takes 1–2 months.", "カウンターの場所は変わることがあるので、当日Tax Refundの表示を探してください。開いていなければレシートに情報を書いて専用ボックスへ。カード還付は1〜2か月かかります。", "柜台位置会变，当天找 Tax Refund 的标志。如果没开门，在单子上写好信息投进专用箱，退到卡上要1到2个月。")}</p>
<p class="fine">${X(L, "Source: Korea Tourism Organization, VISITKOREA \"Duty Free &amp; Tax Refunds\" (updated 2026-10-19), checked 2026-12-27.", "出典：韓国観光公社 VISITKOREA「Duty Free &amp; Tax Refunds」（2026-10-19更新）、2026-12-27確認。", "来源：韩国观光公社 VISITKOREA「Duty Free &amp; Tax Refunds」（2026-10-19 更新），2026-12-27 核对。")} <a href="${TAX_SRC}" rel="noopener" target="_blank">VISITKOREA</a></p>
<ul class="links"><li><a href="../seoul-to-incheon-airport/">${X(L, "When to leave Seoul for Incheon Airport", "ソウルから仁川空港へ何時に出るか", "从首尔几点出发去仁川机场")}</a></li><li><a href="../first-day-in-korea/">${X(L, "First day in Korea: money, T-money, eSIM, help", "韓国旅行の初日：お金・T-money・eSIM・困ったとき", "韩国旅行第一天：钱、T-money、eSIM、求助")}</a></li></ul>`);
}

/** 🎬 케이팝 데몬 헌터스 서울 장소 (넷플릭스 공식 Tudum 2025-12-05 글만, 2026-12-24 확인) — 관심사 맞춤 일정 4단계 첫 페이지 */
const KPDH_SRC = "https://www.netflix.com/tudum/articles/kpop-demon-hunters-locations-guide";
function kpdhPage(L: PL): Page {
  const key = "kpop-demon-hunters-seoul-locations/";
  const P: [string, string, string, string, string][] = [
    ["북촌한옥마을", X(L, "Bukchon Hanok Village", "北村韓屋村", "北村韩屋村"), X(L, "Rumi and Jinu meet for the first time and sing “Free”, floating above the rooftops.", "ルミとジヌが初めて出会い、屋根の上を漂いながら「Free」を歌う。", "Rumi和Jinu第一次相遇，在屋顶上飘浮着唱《Free》。"), "../seoul-itinerary/day-2/", X(L, "Day 2 of our plan", "プランの2日目", "行程第2天")],
    ["명동예술극장", X(L, "Myeongdong (outside Myeongdong Theater)", "明洞（明洞芸術劇場の前）", "明洞（明洞艺术剧场前）"), X(L, "The round-patterned walkway outside the theater is where the Saja Boys perform “Soda Pop”.", "劇場前の丸い模様の歩道で、サジャ・ボーイズが「Soda Pop」を歌う。", "剧场前圆形花纹的人行道，就是Saja Boys唱《Soda Pop》的地方。"), "../where-to-stay-seoul-first-time/", X(L, "Our plan's base", "プランの拠点", "行程的住宿区")],
    ["경복궁", X(L, "Gyeongbokgung Palace", "景福宮", "景福宫"), X(L, "In Jinu's backstory, his family is invited to live on the palace grounds.", "ジヌの過去の物語で、家族が宮殿の中に招かれて暮らす。", "在Jinu的过去故事里，他的家人被邀请住进宫里。"), "../seoul-itinerary/day-2/", X(L, "Day 2 of our plan", "プランの2日目", "行程第2天")],
    ["N서울타워", X(L, "N Seoul Tower (Namsan)", "Nソウルタワー（南山）", "N首尔塔（南山）"), X(L, "The tower glows behind the Saja Boys' “Your Idol” concert. The stadium under it is fictional. Note: the observation deck is closed for renovation Jan–Mar 2027; the trail and plaza stay open.", "サジャ・ボーイズ「Your Idol」公演の後ろに光るタワー。その下の会場は架空。展望台は2027年1〜3月改修で休み（散策路と広場は開いています）。", "Saja Boys《Your Idol》演唱会背后发光的塔。塔下的会场是虚构的。2027年1至3月观景台装修关闭（步道和广场照常开放）。"), "../seoul-itinerary/day-5/", X(L, "Day 5 of our plan (sunset)", "プランの5日目（夕日）", "行程第5天（日落）")],
    ["코엑스 케이팝스퀘어", X(L, "COEX K-Pop Square", "COEX K-POPスクエア", "COEX K-POP广场"), X(L, "When Rumi drops the new single “Golden”, it plays on the big screen here.", "ルミが新曲「Golden」を発表すると、ここの大画面に映る。", "Rumi发布新单曲《Golden》时，就在这里的大屏幕上播放。"), "../seoul-in-winter/", X(L, "A good cold-day area", "寒い日に向くエリア", "适合冷天的地方")],
    ["롯데월드타워", X(L, "Lotte World Tower", "ロッテワールドタワー", "乐天世界塔"), X(L, "HUNTR/X's penthouse stands where the tower is on the map. The film's tower is taller than the real one.", "HUNTR/Xの家は、地図ではこのタワーの場所。映画のタワーは実物より高い。", "HUNTR/X的家在地图上就是这座塔的位置。电影里的塔比真的高。"), "", ""],
    ["청담대교", X(L, "Cheongdam Bridge", "清潭大橋", "清潭大桥"), X(L, "Rumi, Mira and Zoey fight demons on top of a speeding train and start singing “Takedown”.", "ルミ、ミラ、ゾーイが走る電車の上で悪魔と戦い、「Takedown」を歌い始める。", "Rumi、Mira和Zoey在飞驰的列车上和恶魔战斗，唱起《Takedown》。"), "", ""],
    ["낙산공원", X(L, "Naksan Park (Seoul City Wall)", "駱山公園（漢陽都城）", "骆山公园（汉阳都城）"), X(L, "Rumi and Jinu's second secret meeting. A real park with walking paths, observation decks and the old city wall.", "ルミとジヌの2回目の秘密の待ち合わせ。散歩道と展望台、城壁がある本物の公園。", "Rumi和Jinu第二次秘密见面。真实的公园，有步道、观景台和古城墙。"), "", ""],
    ["서울올림픽주경기장", X(L, "Seoul Olympic Stadium (Jamsil)", "ソウルオリンピック主競技場（蚕室）", "首尔奥林匹克主体育场（蚕室）"), X(L, "One of the first scenes: HUNTR/X skydive into the film's version of the stadium singing “How It's Done”.", "最初のシーンのひとつ。HUNTR/Xが「How It's Done」を歌いながら映画版のスタジアムに降りてくる。", "开头的场景之一：HUNTR/X唱着《How It's Done》跳伞进入电影版的体育场。"), "", ""]
  ];
  const rows = P.map(([ko, name, scene, href, hl]) => `<li><b>${name}</b><br>${scene}<br><small>${X(L, "Naver Map", "Naverマップ", "Naver地图")}: <a href="https://map.naver.com/p/search/${encodeURIComponent(ko)}" target="_blank" rel="noopener">${ko}</a>${href ? ` · <a href="${href}">${hl}</a>` : ""}</small></li>`).join("");
  return page(L, key,
    X(L, "KPop Demon Hunters in Seoul: 9 real places from the film", "KPop Demon Huntersのソウル：映画に出てくる本物の場所9か所", "《KPop猎魔女团》首尔取景地：电影里的9个真实地点"),
    X(L, "Bukchon, Myeongdong, N Seoul Tower, COEX and more: the real Seoul places in KPop Demon Hunters, with the scene for each, as listed by Netflix.", "北村、明洞、Nソウルタワー、COEXなど。KPop Demon Huntersに出てくるソウルの本物の場所と、それぞれのシーン（Netflix公式の紹介より）。", "北村、明洞、N首尔塔、COEX等：《KPop猎魔女团》里出现的首尔真实地点和对应场景（依据Netflix官方介绍）。"),
    `${crumb(L, "../")}
<h1>${X(L, "KPop Demon Hunters in Seoul", "KPop Demon Huntersのソウル", "《KPop猎魔女团》里的首尔")}</h1>
<p class="lead">${X(L, "These are the real places Netflix lists for the film, and the scene each one is in. Several are already on our 7-day plan.", "Netflixが紹介している映画の本物の場所と、それぞれのシーンです。いくつかは私たちの7日間プランにもう入っています。", "这些是Netflix介绍的电影真实地点和对应场景。其中几个已经在我们的7日行程里。")}</p>
<ol class="links">${rows}</ol>
<p class="fine">${X(L, "Source", "出典", "来源")}: <a href="${KPDH_SRC}" target="_blank" rel="noopener">Netflix Tudum, “KPop Demon Hunters Real Locations Guide” (Dec 5, 2025)</a>. ${X(L, "Checked 2026-12-24. Bukchon is a place where people live: please keep it quiet.", "2026-12-24確認。北村は人が暮らす町です。静かにお願いします。", "2026-12-24确认。北村是有人住的地方，请保持安静。")}</p>
<ul class="links"><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li><li><a href="../first-day-in-korea/">${X(L, "First day in Korea: money, T-money, eSIM, help", "韓国旅行の初日：お金・T-money・eSIM・困ったとき", "韩国旅行第一天：钱、T-money、eSIM、求助")}</a></li></ul>`);
}

/** 🎬 K-드라마 촬영지 (한국관광공사 VisitKorea 공식 글만, 2026-12-25 확인). 가게 영업시간은 글이 오래돼서 안 씀 */
function kdramaPage(L: PL): Page {
  const key = "k-drama-filming-locations-seoul/";
  const V1 = "https://english.visitkorea.or.kr/svc/sp/HallyuNew/contentsView.do?dataSetId=76&vcontsId=177276";
  const V2 = "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=224799";
  const V3 = "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=224503";
  const G: [string, string, [string, string, string][]][] = [
    ["Itaewon Class (2020)", V1, [
      ["녹사평역 육교", X(L, "Noksapyeong pedestrian overpass", "緑莎坪の歩道橋", "绿莎坪人行天桥"), X(L, "Saeroyi and Yi-seo meet here; many scenes were filmed on this bridge.", "セロイとイソが会う場所。多くの場面がこの橋で撮られました。", "男女主角在这里见面，很多场景在这座桥上拍摄。")],
      ["이태원 어린이공원", X(L, "Itaewon Children's Park", "梨泰院子ども公園", "梨泰院儿童公园"), X(L, "Where Jang Geun-soo apologizes to Saeroyi.", "チャン・グンスがセロイに謝る場所。", "剧中反派之子向男主角道歉的地方。")],
      ["백범광장", X(L, "Namsan Park, road to Baekbeom Plaza", "南山公園・白凡広場への道", "南山公园，通往白凡广场的路"), X(L, "The kiss scene was filmed on the road between the park entrance and Baekbeom Plaza.", "キスシーンは公園の入口と白凡広場の間の道で撮影。", "吻戏在公园入口和白凡广场之间的路上拍摄。")]]],
    ["Vincenzo (2021)", V2, [
      ["세운상가", X(L, "Sewoon Arcade", "世運商街", "世运商街"), X(L, "The drama's main stage: Geumga Plaza, where the people of Geumga live.", "ドラマのメイン舞台「クムガプラザ」。", "剧中的主要舞台「金家广场」。")],
      ["서울로7017", X(L, "Seoullo 7017", "ソウル路7017", "首尔路7017"), X(L, "The night view on Vincenzo's walk. Next to Seoul Station.", "ヴィンチェンツォが歩く夜景。ソウル駅のすぐ横。", "男主角夜里散步的风景，就在首尔站旁边。")],
      ["한국은행 화폐박물관", X(L, "Bank of Korea Money Museum", "韓国銀行貨幣博物館", "韩国银行货币博物馆"), X(L, "Plays the headquarters of Wusang Law Firm.", "劇中のウサン法律事務所の本社。", "剧中扮演反派律师事务所的总部。")]]],
    ["Our Beloved Summer (2021)", V3, [
      ["수원 행궁동", X(L, "Haenggung-dong, Suwon", "水原・行宮洞", "水原行宫洞"), X(L, "Choi Ung's house, the park, the mural house and the walled street. Right by Hwaseong Fortress, so it fits our Day 5.", "チェ・ウンの家、公園、壁画の家、城壁の道。水原華城のすぐそばで、プランの5日目に合います。", "男主角的家、公园、壁画屋和城墙边的街道。就在水原华城旁边，正好配我们的第5天。")]]]
  ];
  const day5 = (ko: string) => ko === "수원 행궁동" ? ` · <a href="../seoul-itinerary/day-5/">${X(L, "Day 5 of our plan", "プランの5日目", "行程第5天")}</a>` : ko === "서울로7017" || ko === "한국은행 화폐박물관" ? ` · <a href="../where-to-stay-seoul-first-time/">${X(L, "Near our Myeongdong base", "明洞の拠点から近い", "离明洞住宿区很近")}</a>` : "";
  const body = G.map(([title, src, rows]) => `<h2>${title}</h2><ul class="links">${rows.map(([ko, name, scene]) => `<li><b>${name}</b><br>${scene}<br><small>${X(L, "Naver Map", "Naverマップ", "Naver地图")}: <a href="https://map.naver.com/p/search/${encodeURIComponent(ko)}" target="_blank" rel="noopener">${ko}</a>${day5(ko)}</small></li>`).join("")}</ul><p class="fine">${X(L, "Source", "出典", "来源")}: <a href="${src}" target="_blank" rel="noopener">VISITKOREA (Korea Tourism Organization)</a></p>`).join("");
  return page(L, key,
    X(L, "K-drama filming locations in Seoul: Itaewon Class, Vincenzo, Our Beloved Summer", "ソウルの韓国ドラマのロケ地：梨泰院クラス、ヴィンチェンツォ、その年、私たちは", "首尔韩剧取景地：《梨泰院Class》《黑道律师文森佐》《那年，我们的夏天》"),
    X(L, "Real places from popular K-dramas, as listed by the Korea Tourism Organization: Noksapyeong overpass, Namsan, Sewoon Arcade, Seoullo 7017 and Suwon's Haenggung-dong.", "韓国観光公社が紹介する人気ドラマの本物の場所：緑莎坪の歩道橋、南山、世運商街、ソウル路7017、水原の行宮洞。", "韩国观光公社介绍的人气韩剧真实取景地：绿莎坪人行天桥、南山、世运商街、首尔路7017、水原行宫洞。"),
    `${crumb(L, "../")}
<h1>${X(L, "K-drama filming locations in Seoul", "ソウルの韓国ドラマのロケ地", "首尔的韩剧取景地")}</h1>
<p class="lead">${X(L, "Only places the Korea Tourism Organization lists, and only public places. Shops and cafés from the shows change often, so check them before you go.", "韓国観光公社が紹介している場所、それも誰でも行ける公共の場所だけ。ドラマに出たお店やカフェはよく変わるので、行く前に確認を。", "只收录韩国观光公社介绍过的公共场所。剧里的店和咖啡馆常有变化，去之前请确认。")}</p>
${body}
<p class="fine">${X(L, "Checked 2026-12-25. The source articles are from 2022–2023.", "2026-12-25確認。出典の記事は2022〜2023年のものです。", "2026-12-25确认。来源文章发表于2022至2023年。")}</p>
<ul class="links"><li><a href="../kpop-demon-hunters-seoul-locations/">${X(L, "KPop Demon Hunters in Seoul: 9 real places", "KPop Demon Huntersのソウル：本物の場所9か所", "《KPop猎魔女团》首尔9个真实地点")}</a></li><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li></ul>`);
}

/** 🎤 K-팝 소속사 건물 (주소: JYP 공식 홈 · DART 기업개황, 확인일은 자료에). 들어갈 수 없는 일하는 건물 — 밖에서만 */
function kpopAgencyPage(L: PL): Page {
  const key = "kpop-agency-buildings-seoul/";
  const ADDR: Record<string, string> = {
    "jyp-center": "205, Gangdong-daero, Gangdong-gu",
    "hybe-hq": "42, Hangang-daero, Yongsan-gu (Yongsan Trade Center)",
    "sm-hq": "83-21, Wangsimni-ro, Seongdong-gu (Acro Seoul Forest D Tower)",
    "yg-hq": "7, Huiujeong-ro 1-gil, Mapo-gu"
  };
  const AKO: Record<string, string> = { "jyp-center": "서울 강동구 강동대로 205", "hybe-hq": "서울 용산구 한강대로 42 용산트레이드센터", "sm-hq": "서울 성동구 왕십리로 83-21 아크로 서울포레스트 D타워", "yg-hq": "서울 마포구 희우정로1길 7" };
  const list = INTEREST_SPOTS.filter(x => x.interest === "kpop" && ADDR[x.id]);
  const rows = list.map(x => `<li><b>${esc(x.name.en.replace(/ (.*)$/, ""))}</b> — ${esc(x.tags.slice(1).join(", "))}<br>${X(L, "Address", "住所", "地址")}: ${esc(ADDR[x.id])} · ${AKO[x.id]}<br><small>${X(L, "Naver Map", "Naverマップ", "Naver地图")}: <a href="https://map.naver.com/p/search/${encodeURIComponent(AKO[x.id])}" target="_blank" rel="noopener">${AKO[x.id]}</a> · ${X(L, "Source", "出典", "来源")}: <a href="${x.source.url}" target="_blank" rel="noopener">${esc(x.source.name)}</a></small></li>`).join("");
  return page(L, key,
    X(L, "K-pop agency buildings in Seoul: HYBE, SM, YG and JYP addresses", "ソウルのK-POP事務所の建物：HYBE・SM・YG・JYPの住所", "首尔K-pop经纪公司大楼：HYBE、SM、YG、JYP地址"),
    X(L, "Where the HYBE, SM, YG and JYP headquarters are, from official records, and what fans can and cannot do there.", "HYBE・SM・YG・JYPの本社の場所（公式記録より）と、ファンができること・できないこと。", "HYBE、SM、YG、JYP总部在哪里（依据官方记录），以及粉丝能做和不能做的事。"),
    `${crumb(L, "../")}
<h1>${X(L, "K-pop agency buildings in Seoul", "ソウルのK-POP事務所の建物", "首尔的K-pop经纪公司大楼")}</h1>
<p class="lead">${X(L, "These are offices where people work. You cannot go inside. A photo from the street is fine; please do not wait at the doors or follow anyone.", "ここは人が働く事務所です。中には入れません。道からの写真はOK。入口で待ったり、人について行ったりはしないでください。", "这些是办公楼，不能进去。在路边拍照可以，请不要在门口守候或跟随任何人。")}</p>
<ul class="links">${rows}</ul>
<p class="fine">${X(L, "Addresses: JYP's official contact page and the Financial Supervisory Service's DART company records (head office address). Checked 2026-12-24/25. Pop-up stores and fan events change often: check each agency's official social media.", "住所：JYP公式サイトと金融監督院DARTの企業情報（本店所在地）。2026-12-24/25確認。ポップアップや展示はよく変わるので、各事務所の公式SNSで確認を。", "地址来源：JYP官网与韩国金融监督院DART企业信息（总部地址）。2026-12-24/25确认。快闪店和活动常有变化，请看各公司官方社交媒体。")}</p>
<ul class="links"><li><a href="../kpop-demon-hunters-seoul-locations/">${X(L, "KPop Demon Hunters in Seoul: 9 real places", "KPop Demon Huntersのソウル：本物の場所9か所", "《KPop猎魔女团》首尔9个真实地点")}</a></li><li><a href="../k-drama-filming-locations-seoul/">${X(L, "K-drama filming locations in Seoul", "ソウルの韓国ドラマのロケ地", "首尔的韩剧取景地")}</a></li><li><a href="../seoul-itinerary/">${X(L, "7-day Seoul itinerary", "ソウル7日間プラン", "首尔7日游")}</a></li></ul>`);
}

/** ✈ 인천공항 환승 투어 (인천공항공사 공식 영문 안내 ap_en/1470·1471, 2026-12-25 확인). 시간·요일은 자주 바뀜 → 공식 예약 페이지로 */
function transitTourPage(L: PL): Page {
  const key = "incheon-airport-transit-tour/";
  const GUIDE = "https://www.airport.kr/ap_en/1470/subview.do", COURSES = "https://www.airport.kr/ap_en/1471/subview.do", BOOK = "https://www.airport.kr/ap_en/1472/subview.do";
  const C: [string, string, string][] = [
    [X(L, "Royal Heritage and Charm: Gyeongbokgung, Insadong", "王宮と伝統：景福宮・仁寺洞", "王宫与传统：景福宫、仁寺洞"), X(L, "5 hours", "5時間", "5小时"), "$3"],
    [X(L, "Trendy Hub of Youth: Hongdae", "若者の街：弘大", "年轻人的街：弘大"), X(L, "4 hours", "4時間", "4小时"), X(L, "Free", "無料", "免费")],
    [X(L, "Fun with the Seagulls: Wolmi Park", "カモメと遊ぶ：月尾公園", "和海鸥一起：月尾公园"), X(L, "4 hours", "4時間", "4小时"), X(L, "Free", "無料", "免费")],
    [X(L, "DMZ Tour: 3rd Tunnel, Dora Observatory", "DMZツアー：第3トンネル・都羅展望台", "DMZ之旅：第三地道、都罗展望台"), X(L, "5 hours", "5時間", "5小时"), "$4"],
    [X(L, "K-Culture Zone inside the airport: hanbok, crafts", "空港内K-カルチャーゾーン：韓服・工芸", "机场内K文化区：韩服、手工艺"), X(L, "30 minutes", "30分", "30分钟"), X(L, "Free", "無料", "免费")]
  ];
  const rows = C.map(([n, t, f]) => `<li><b>${n}</b> · ${t} · ${f}</li>`).join("");
  return page(L, key,
    X(L, "Incheon Airport transit tour: who can join, what to bring, where to register", "仁川空港トランジットツアー：参加条件・持ち物・受付場所", "仁川机场转机旅游：谁能参加、带什么、在哪登记"),
    X(L, "Layover at Incheon of 24 hours or less? The airport runs transit tours, many free. The rules from the official page, and where to book.", "仁川で24時間以内の乗り継ぎなら、空港のトランジットツアー（多くは無料）に参加できます。公式ページの条件と予約先。", "在仁川转机24小时以内？机场有转机旅游，很多是免费的。官方规定和预约方式。"),
    `${crumb(L, "../")}
<h1>${X(L, "Incheon Airport transit tour", "仁川空港トランジットツアー", "仁川机场转机旅游")}</h1>
<p class="lead">${X(L, "A long layover at Incheon can become a short trip into Korea. These are the rules on Incheon Airport's official page.", "仁川での長い乗り継ぎ時間が、韓国ミニ旅行になります。仁川空港公式ページのルールです。", "在仁川的长时间转机，可以变成一次韩国小旅行。以下是仁川机场官方页面的规定。")}</p>
<h2>${X(L, "Can I join?", "参加できる？", "我能参加吗？")}</h2>
<ul class="links">
<li>${X(L, "Your layover must be <b>24 hours or less</b>.", "乗り継ぎ時間が<b>24時間以内</b>であること。", "转机时间须在<b>24小时以内</b>。")}</li>
<li>${X(L, "Even visa-free travelers may need a <b>K-ETA</b> unless their country is temporarily exempt. Check k-eta.go.kr.", "ビザ免除国でも、K-ETA一時免除の対象でなければ<b>K-ETA</b>が必要。k-eta.go.krで確認。", "即使免签，如不在K-ETA临时免除名单内，也需要<b>K-ETA</b>。请在k-eta.go.kr确认。")}</li>
<li>${X(L, "Korea does not allow two entries in a single visit.", "1回の訪問で2回入国することはできません。", "一次访问中不能入境两次。")}</li>
</ul>
<h2>${X(L, "What to bring and where to go", "持ち物と受付", "带什么、去哪里")}</h2>
<ul class="links">
<li>${X(L, "Your <b>passport</b> and the <b>boarding passes for both flights</b> (arrival and departure).", "<b>パスポート</b>と、到着・出発<b>両方の搭乗券</b>。", "<b>护照</b>和到达、出发<b>两段航班的登机牌</b>。")}</li>
<li>${X(L, "Go to the Transit Tour Registration Desk on the 1st floor, <b>at least 30 minutes before</b> the tour. Terminal 1: after immigration, near Gates 1 and 2. Terminal 2: 1st floor, across from Exit 4.", "ツアー開始の<b>30分前まで</b>に1階のトランジットツアー受付へ。第1ターミナル：入国審査の後、1・2番ゲート付近。第2ターミナル：1階、4番出口の向かい。", "请在出发前<b>至少30分钟</b>到1楼转机旅游登记台。第一航站楼：入境后，1、2号门附近。第二航站楼：1楼4号出口对面。")}</li>
<li>${X(L, "Seats are first come, first served, online and at the desk. Book online to be safer.", "席は先着順（オンライン・現地とも）。オンライン予約が安心。", "座位先到先得（线上和现场）。建议线上预约。")}</li>
</ul>
<h2>${X(L, "Some courses on the official page", "公式ページのコース例", "官方页面上的部分路线")}</h2>
<ul class="links">${rows}</ul>
<p class="fine">${X(L, "Days and times change often and are not listed here. Check the official course page and book on the reservation page.", "曜日と時間はよく変わるのでここには書いていません。公式コースページで確認し、予約ページで申し込んでください。", "日期和时间经常变化，这里不列出。请看官方路线页面，并在预约页面预订。")} <a href="${COURSES}" target="_blank" rel="noopener">${X(L, "Courses", "コース", "路线")}</a> · <a href="${BOOK}" target="_blank" rel="noopener">${X(L, "Reservation", "予約", "预约")}</a> · <a href="${GUIDE}" target="_blank" rel="noopener">${X(L, "Rules", "ルール", "规定")}</a> (Incheon International Airport). ${X(L, "Checked 2026-12-25.", "2026-12-25確認。", "2026-12-25确认。")}</p>
<ul class="links"><li><a href="../before-you-fly-korea/">${X(L, "Before you fly: e-Arrival Card, K-ETA, apps", "出発前に：e-Arrival Card・K-ETA・アプリ", "出发前：e-Arrival Card、K-ETA、应用")}</a></li><li><a href="../guide/">${X(L, "All Seoul guides", "ソウルガイド一覧", "全部首尔指南")}</a></li></ul>`);
}

/** 🏯 서울 궁궐 한눈에: 요금·쉬는 날·겨울 시간 (facts.ts PALACE 그대로 — 경복궁·덕수궁 12-17, 창덕궁 12-22 공식 확인) */
function palacesPage(L: PL): Page {
  const key = "seoul-palaces-tickets-closing-days/";
  const P = PALACE;
  const $ = (k: number) => `${won(k)} (${X(L, "about", "約", "约")} $${usd(k)})`;
  const day = (d: string) => ({ Mon: X(L, "Mondays", "月曜日", "周一"), Tue: X(L, "Tuesdays", "火曜日", "周二") } as Record<string, string>)[d] ?? d;
  return page(L, key,
    X(L, "Seoul palaces: tickets, closing days and winter hours", "ソウルの王宮：料金・休館日・冬の時間（景福宮・昌徳宮・徳寿宮）", "首尔古宫：门票、休息日和冬季开放时间（景福宫、昌德宫、德寿宫）"),
    X(L, "Gyeongbokgung closes on Tuesdays; Changdeokgung and Deoksugung on Mondays. Adult tickets and winter last entry for each palace.", "景福宮は火曜休み、昌徳宮と徳寿宮は月曜休み。各王宮の大人料金と冬の最終入場。", "景福宫周二休息，昌德宫和德寿宫周一休息。各古宫成人门票和冬季最后入场时间。"),
    `${crumb(L, "../")}
<h1>${X(L, "Seoul palaces: tickets and closing days", "ソウルの王宮：料金と休館日", "首尔古宫：门票和休息日")}</h1>
<p class="lead">${X(L, "The one thing to watch: each palace closes on a different day. Plan your palace morning around it.", "注意点はひとつ：王宮ごとに休館日が違うこと。それに合わせて王宮の日を決めましょう。", "只需注意一点：每座古宫的休息日不同。按这个安排参观古宫的日子。")}</p>
<h2>${X(L, "Gyeongbokgung", "景福宮", "景福宫")}</h2><ul class="links"><li>${X(L, "Adult", "大人", "成人")} ${$(P.gyeongbokgung.fee)}</li><li>${X(L, "Closed", "休館", "休息")}: ${day(P.gyeongbokgung.closed)}</li><li>${X(L, "Winter last entry", "冬の最終入場", "冬季最后入场")} ${P.gyeongbokgung.lastEntryWinter}</li></ul>
<h2>${X(L, "Changdeokgung", "昌徳宮", "昌德宫")}</h2><ul class="links"><li>${X(L, "Adult", "大人", "成人")} ${$(P.changdeokgung.fee)} · ${X(L, "Secret Garden extra", "後苑は別料金", "后苑另收")} ${$(P.changdeokgung.gardenFee)}</li><li>${X(L, "Closed", "休館", "休息")}: ${day(P.changdeokgung.closed)}</li><li>${X(L, "November–January: 09:00–17:30, last entry", "11〜1月：09:00〜17:30、最終入場", "11月至1月：09:00–17:30，最后入场")} ${P.changdeokgung.lastEntryWinter}</li></ul>
<h2>${X(L, "Deoksugung", "徳寿宮", "德寿宫")}</h2><ul class="links"><li>${X(L, "Adult", "大人", "成人")} ${$(P.deoksugung.fee)}</li><li>${X(L, "Closed", "休館", "休息")}: ${day(P.deoksugung.closed)}</li><li>${P.deoksugung.hours} — ${X(L, "open in the evening, nice after dinner", "夜も開いていて、夕食後にも", "晚上也开，晚饭后也可以去")}</li></ul>
${offerBox(L, "hanbok")}
<h2>${X(L, "Online tickets (open since January 1, 2027)", "ネットのチケット（2027年1月1日から）", "网上购票（2027年1月1日起）")}</h2>
<p>${X(L, "The official ticket site for the palaces and royal tombs is open and has an English screen:", "王宮と王陵の公式チケットサイトが開いていて、英語の画面もあります：", "古宫和王陵的官方购票网站已开通，有英文界面：")} <a href="https://ticket.khs.go.kr" target="_blank" rel="noopener">ticket.khs.go.kr</a>. ${X(L, "Prices did not go up: Gyeongbokgung is still", "料金は上がっていません：景福宮は今も", "票价没有涨：景福宫仍是")} ${$(P.gyeongbokgung.fee)}.</p>
<ul class="links"><li>${X(L, "Booking opens 6 days before your visit, at 10:00 Korea time.", "予約は訪問日の6日前、韓国時間10:00から。", "提前6天（韩国时间10:00）开始预订。")}</li><li>${X(L, "You sign up with a phone number, and text messages are not sent to foreign numbers.", "電話番号で登録します。海外の番号にはSMSが届きません。", "用手机号注册，短信不发往境外号码。")}</li><li>${X(L, "Credit or debit card only. We could not confirm that foreign cards work.", "クレジットカード・デビットカードのみ。海外カードが使えるかは確認できませんでした。", "只能用信用卡或借记卡。境外卡能否使用，我们未能确认。")}</li><li>${X(L, "The ticket booth still sells tickets on the day, with no limit. That is the easy choice for most visitors.", "当日は窓口でも買えます（人数制限なし）。多くの人にはこれが簡単です。", "当天售票处照常卖票，不限人数。对多数游客来说这样最省事。")}</li><li>${X(L, "Free entry (no booking needed): age 18 and under, 65 and over, or wearing hanbok. Bring your passport.", "無料（予約不要）：18歳以下・65歳以上・韓服を着た人。パスポートを持参。", "免费（无需预订）：18岁及以下、65岁及以上、穿韩服的人。请带护照。")}</li></ul>
<h2>${X(L, "Which palace on which day?", "どの日にどの王宮？", "哪天去哪座宫？")}</h2>
<ul class="links"><li>${X(L, "Monday: Gyeongbokgung", "月曜：景福宮", "周一：景福宫")}</li><li>${X(L, "Tuesday: Changdeokgung or Deoksugung", "火曜：昌徳宮か徳寿宮", "周二：昌德宫或德寿宫")}</li><li>${X(L, "Other days: Gyeongbokgung in the morning, then Bukchon", "ほかの日：午前に景福宮、そのあと北村", "其他日子：上午景福宫，然后北村")}</li></ul>
<p class="fine">${X(L, "Gyeongbokgung and Deoksugung checked 2026-12-17, Changdeokgung 2026-12-22 (Royal Palaces and Tombs Center); online tickets and prices 2027-01-02 (ticket.khs.go.kr). Holiday rules can differ: see our Lunar New Year 2027 page.", "景福宮・徳寿宮は2026-12-17、昌徳宮は2026-12-22に確認（宮陵遺跡本部）。ネット購入と料金は2027-01-02に確認（ticket.khs.go.kr）。祝日は別ルールのことも：2027年旧正月のページへ。", "景福宫、德寿宫于2026-12-17确认，昌德宫于2026-12-22确认（宫陵遗迹本部）；网上购票和票价于2027-01-02确认（ticket.khs.go.kr）。节假日可能不同：见2027年春节页面。")}</p>
<ul class="links"><li><a href="../seoul-itinerary/day-2/">${X(L, "Day 2: Old Seoul (palace morning)", "2日目：古いソウル（午前は王宮）", "第2天：老首尔（上午古宫）")}</a></li><li><a href="../gyeongbokgung-royal-guard-changing-ceremony/">${X(L, "Royal guard ceremony at the gate (free)", "正門の守門将交代儀式（無料）", "正门守门将换岗仪式（免费）")}</a></li><li><a href="../lunar-new-year-seoul-2027/">${X(L, "Lunar New Year 2027: what is open", "2027年の旧正月：開いているもの", "2027年春节：什么开门")}</a></li><li><a href="../kpop-demon-hunters-seoul-locations/">${X(L, "Gyeongbokgung in KPop Demon Hunters", "KPop Demon Huntersの景福宮", "《KPop猎魔女团》里的景福宫")}</a></li></ul>`);
}

/** 🏙 롯데월드타워 서울스카이 (facts.ts SEOUL_SKY — 공식 12-22 확인) + 3일차 바꾸기 코스 + 케데헌 */
function seoulSkyPage(L: PL): Page {
  const key = "lotte-world-tower-seoul-sky/";
  const fee = won(SEOUL_SKY.fee) + " (" + X(L, "about", "約", "约") + " $" + usd(SEOUL_SKY.fee) + ")";
  return page(L, key,
    X(L, "Lotte World Tower Seoul Sky: ticket price, hours and the best time to go", "ロッテワールドタワー「ソウルスカイ」：料金・時間・行くならいつ", "乐天世界塔首尔天空观景台：票价、时间和最佳时段"),
    X(L, "Seoul Sky at Lotte World Tower: adult ticket, opening hours, last ticket an hour before closing, and how to fit it into a day with Seokchon Lake.", "ロッテワールドタワーのソウルスカイ：大人料金、営業時間、最終チケットは閉館1時間前、石村湖と合わせた1日の回り方。", "乐天世界塔首尔天空：成人票价、开放时间、闭馆前1小时停止售票，以及和石村湖一起安排的一天。"),
    `${crumb(L, "../")}
<h1>${X(L, "Lotte World Tower Seoul Sky", "ロッテワールドタワー ソウルスカイ", "乐天世界塔 首尔天空")}</h1>
<p class="lead">${X(L, "The observatory near the top of Seoul's tallest building. On a clear evening you see the city by day and by night.", "ソウルでいちばん高いビルの上の展望台。晴れた夕方なら、昼と夜の景色を一度に。", "首尔最高建筑顶部的观景台。晴天傍晚上去，白天和夜景一次看到。")}</p>
<ul class="links"><li>${X(L, "Adult (13+)", "大人（13歳以上）", "成人（13岁以上）")}: <b>${fee}</b></li><li>${X(L, "Usually", "通常", "通常")} ${SEOUL_SKY.hours} · ${X(L, "tickets and entry until 1 hour before closing", "チケット販売・入場は閉館1時間前まで", "售票和入场截至闭馆前1小时")}</li><li>${X(L, "Cloudy day? You may see very little. Look at the sky before you buy.", "曇りの日はほとんど見えないことも。買う前に空を見て。", "阴天可能什么都看不清。买票前先看看天空。")}</li></ul>
<h2>${X(L, "A half day around it", "まわりと合わせて半日", "围绕它的半天")}</h2>
<ul class="links"><li>11:00 ${X(L, "Walk around Seokchon Lake (free)", "石村湖を一周（無料）", "绕石村湖散步（免费）")}</li><li>13:00 ${X(L, "Lunch at Lotte World Mall", "ロッテワールドモールで昼食", "在乐天世界购物中心吃午饭")}</li><li>15:00 ${X(L, "Seoul Sky — or go near sunset", "ソウルスカイ（夕暮れどきもおすすめ）", "首尔天空（也推荐日落时）")}</li></ul>
<p class="box">🎬 ${X(L, "In KPop Demon Hunters, HUNTR/X's penthouse sits where this tower is on the map.", "KPop Demon Huntersでは、HUNTR/Xの家が地図上でこのタワーの場所にあります。", "在《KPop猎魔女团》里，HUNTR/X的家在地图上就是这座塔的位置。")} <a href="../kpop-demon-hunters-seoul-locations/">${X(L, "9 real places", "本物の場所9か所", "9个真实地点")} →</a></p>
<p class="fine">${X(L, "Price and hours: Seoul Sky official site, checked 2026-12-22. Hours can change by day, so check the official site.", "料金・時間：ソウルスカイ公式サイト、2026-12-22確認。日によって変わることがあるので公式サイトで確認を。", "票价和时间：首尔天空官网，2026-12-22确认。每天可能不同，请看官网。")} <a href="https://seoulsky.lotteworld.com/" target="_blank" rel="noopener">seoulsky.lotteworld.com</a></p>
<ul class="links"><li><a href="../seoul-itinerary/day-3/swap/">${X(L, "Our plan's \"Seoul from the top\" day", "プランの「上から見るソウル」の日", "行程里的「从高处看首尔」一天")}</a></li><li><a href="../guide/">${X(L, "All Seoul guides", "ソウルガイド一覧", "全部首尔指南")}</a></li></ul>`);
}

/** 💂 광화문 수문장 교대의식 (facts.ts GUARD — 서울시 포털 2026-04 기사, 12-25 확인) */
function guardPage(L: PL): Page {
  const key = "gyeongbokgung-royal-guard-changing-ceremony/";
  const m = X(L, "min", "分", "分钟");
  return page(L, key,
    X(L, "Gyeongbokgung royal guard changing ceremony: times, where to stand, free", "景福宮 守門将交代儀式：時間・見る場所・無料", "景福宫守门将换岗仪式：时间、站哪里看、免费"),
    X(L, "The Joseon-era guard ceremony at Gwanghwamun Gate: daily times, how long it takes, the Tuesday closure, and how to fit it with a palace visit.", "光化門の朝鮮時代の守門将交代儀式：毎日の時間、所要時間、火曜休み、王宮見学との組み合わせ方。", "光化门前的朝鲜时代守门将换岗仪式：每天的时间、多长、周二休息，以及怎么和游览古宫一起安排。"),
    `${crumb(L, "../")}
<h1>${X(L, "Royal guard changing ceremony at Gwanghwamun", "光化門の守門将交代儀式", "光化门守门将换岗仪式")}</h1>
<p class="lead">${X(L, "Guards in Joseon-era uniforms, drums and horns, right in front of Gyeongbokgung's main gate. It is free, and you do not need a palace ticket to watch.", "朝鮮時代の衣装の守門将、太鼓とラッパ。景福宮の正門の前で、無料・王宮のチケットなしで見られます。", "穿朝鲜时代服装的守门将、鼓和号角，就在景福宫正门前。免费，不用买古宫门票。")}</p>
<ul class="links"><li><b>${X(L, "Guard changing ceremony", "守門将交代儀式", "守门将换岗仪式")}</b>: ${GUARD.change.join(" · ")} (${GUARD.changeMin} ${m})</li><li>${X(L, "Gate watch ceremony", "光化門把守儀式", "光化门把守仪式")}: ${GUARD.watch.join(" · ")} (${GUARD.watchMin} ${m})</li><li>${X(L, "Open guard training", "守門軍の公開訓練", "守门军公开训练")}: ${GUARD.drill.join(" · ")} (${GUARD.drillMin} ${m})</li><li>${X(L, "Where", "場所", "地点")}: ${X(L, "in front of Gwanghwamun Gate and its stone terrace (Woldae)", "光化門の前と月台", "光化门前和月台")}</li><li>${X(L, "Free", "無料", "免费")} · <b>${X(L, "No ceremony on Tuesdays", "火曜は休み", "周二没有")}</b> (${X(L, "the palace is closed", "王宮の休み", "古宫休息")})</li></ul>
<p class="box warn">${X(L, "It can be cancelled or changed because of the weather — rain, or a heat wave in summer.", "雨や夏の猛暑など、天気で中止・変更になることがあります。", "下雨或夏天高温时可能取消或改时间。")}</p>
<h2>${X(L, "How to fit it in", "回り方", "怎么安排")}</h2>
<ul class="links"><li>${X(L, "Come 10–15 minutes early for the 10:00 ceremony and stand at the front of the terrace. There is a front area for wheelchair users and small children.", "10時の儀式には10〜15分前に着いて月台の前のほうへ。車いす・小さな子ども用の最前列エリアもあります。", "10点的仪式提前10~15分钟到，站在月台前面。最前排有轮椅和小孩专用区。")}</li><li>${X(L, "Then walk through the gate into Gyeongbokgung (ticket needed inside).", "そのあと門をくぐって景福宮へ（中はチケットが必要）。", "然后穿过大门进景福宫（里面要门票）。")} <a href="../seoul-palaces-tickets-closing-days/">${X(L, "Palace tickets and closed days", "王宮の料金と休み", "古宫门票和休息日")} →</a></li></ul>
<p class="fine">${X(L, "Times, free entry and the Tuesday closure: Seoul Metropolitan Government portal (article of 2026-04-17, from the on-site sign), checked ", "時間・無料・火曜休み：ソウル市公式ポータル（2026-04-17の記事、現地の案内板より）、確認 ", "时间、免费、周二休息：首尔市官方门户（2026-04-17文章，来自现场告示牌），确认于 ")}${GUARD.checked}. ${X(L, "Check before you go.", "行く前に確認を。", "出发前请再确认。")} <a href="${GUARD.source}" target="_blank" rel="noopener">mediahub.seoul.go.kr</a></p>
<ul class="links"><li><a href="../seoul-itinerary/day-2/">${X(L, "Day 2: Old Seoul (palace morning)", "2日目：古いソウル（午前は王宮）", "第2天：老首尔（上午古宫）")}</a></li><li><a href="../guide/">${X(L, "All Seoul guides", "ソウルガイド一覧", "全部首尔指南")}</a></li></ul>`);
}

export function seoPages(): Page[] {
  return PAGE_LANGS.flatMap(L => [guidePage(L), faqPage(L), beforePage(L), firstStepsPage(L), ...AREAS.map(a => airportPage(L, a)), itineraryPage(L), shortTripPage(L, 5), shortTripPage(L, 3), stayPage(L), winterPage(L), nyePage(L), grandSalePage(L), payPage(L), menuPage(L), trainsPage(L), naverPage(L), lunarNewYearPage(L), callBellPage(L), taxRefundPage(L), kpdhPage(L), kdramaPage(L), kpopAgencyPage(L), transitTourPage(L), palacesPage(L), seoulSkyPage(L), guardPage(L), gimpoPage(L), ...DAYS.map(d => dayPage(L, d)), ...Object.keys(ALT_DAYS).map(n => altDayPage(L, Number(n))), departPage(L)]);
}

const CSS = `.snav .ic{flex:none;color:#4d646b;margin-right:0}.snav a:hover .ic{color:#0064b0}.snav,.sbox{display:none}@media(min-width:1240px){.shell{display:grid;grid-template-columns:230px minmax(0,1fr) 312px;gap:24px;max-width:1290px;margin:0 auto;padding:20px 24px 40px;align-items:start}.shell main{margin:0;max-width:none}.snav,.sbox{display:block;position:sticky;top:72px}.snav{background:#fff;border:1px solid #ccc;border-radius:6px;padding:8px}.snav a{display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:8px;color:#1c1c1c;text-decoration:none;font-size:14.5px}.snav a:hover{background:#f2f4f5}.snav .h{margin:14px 12px 4px;font-size:11px;font-weight:700;letter-spacing:.08em;color:#64676a;text-transform:uppercase;border-top:1px solid #edeff1;padding-top:12px}.snav i{width:10px;height:10px;border-radius:50%;background:#0064b0;flex:none}.card{background:#fff;border:1px solid #ccc;border-radius:6px;overflow:hidden;margin-bottom:12px}.card .ch{background:#1f3a8a;color:#fff;font-weight:700;font-size:14px;padding:9px 12px}.card p,.card ol{margin:10px 12px;font-size:14px;line-height:1.5}.card ol{padding-left:30px}.card .b{display:block;margin:8px 12px;text-align:center;background:#0064b0;color:#fff;border-radius:20px;padding:10px;font-weight:700;text-decoration:none}.card .b.o{background:#fff;color:#0064b0;border:1px solid #0064b0}}
:root{--bg:#dae0e6;--card:#fff;--line:#ccc;--ink:#1c1c1c;--soft:#4d646b;--accent:#0064b0;--red:#b3261e}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 -apple-system,"Segoe UI",Roboto,"Hiragino Sans","Yu Gothic","Noto Sans KR",sans-serif}
.topbar{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:10px;background:#fff;border-bottom:1px solid var(--line);padding:8px 16px;min-height:52px}
.top{display:flex;align-items:center;gap:8px;font-weight:700;text-decoration:none;color:var(--ink);white-space:nowrap}.logo-mark{width:32px;height:32px;flex:none;display:block}
.tr{display:flex;align-items:center;gap:10px;min-width:0}.lang{font-size:13px;color:var(--soft)}.lang a{color:var(--soft)}.plan{background:var(--accent);color:#fff!important;border-radius:20px;padding:7px 14px;font-weight:700;font-size:14px;text-decoration:none;white-space:nowrap}
.promise{background:#fff;border-bottom:1px solid var(--line);padding:8px 16px;font-size:13.5px;color:var(--soft);text-align:center}.promise b{color:var(--ink)}
main{max-width:760px;margin:16px auto 40px;padding:20px 22px 28px;background:var(--card);border:1px solid var(--line);border-radius:8px}
@media(max-width:800px){main{margin:10px 8px 28px;padding:16px 14px 22px}.lang{display:none}}
a{color:var(--accent)}h1{font-size:27px;line-height:1.25;margin:8px 0 6px}h2{font-size:19px;margin:28px 0 8px}
.hero{margin:10px 0 14px}.hero img{display:block;width:100%;height:300px;object-fit:cover;border-radius:10px;background:#edeff1}.hero small{display:block;text-align:right;font-size:10.5px;color:#64676a;margin-top:3px}.hero small a{color:#64676a}@media(max-width:800px){.hero img{height:190px}}
.crumb,.meta,.fine{color:var(--soft);font-size:14px}.lead{color:var(--soft)}
.steps,.days{list-style:none;padding:0;margin:0}.steps li{display:flex;gap:12px;padding:12px;border:1px solid #e1e4e6;border-radius:8px;background:#f8f9fa;margin:8px 0}
.steps .n,.steps .t{flex:none;min-width:28px;font-weight:700;color:var(--accent)}.steps p{margin:4px 0 0;color:var(--soft)}
.rows{margin:0}.row{padding:10px 0;border-bottom:1px solid #edeff1}.row dt{font-weight:700}.row dd{margin:2px 0 0;color:var(--soft)}.row.warn dt{color:var(--red)}
.box{padding:12px;border-left:3px solid var(--accent);background:#f0f7fd;border-radius:4px}.box.warn{border-color:var(--red);background:#fdf1f0}.box b{margin-right:6px}
.driver{margin:14px 0;padding:12px;border:1px dashed var(--line);border-radius:8px;text-align:center}.driver small{display:block;color:var(--soft)}.driver b{font-size:30px}
.btn{display:inline-block;margin:14px 0 0;padding:12px 18px;border-radius:24px;background:var(--accent);color:#fff;font-weight:700;text-decoration:none}.btn.ghost{background:#fff;color:var(--accent);border:1px solid var(--accent)}.btn.wide{display:block;text-align:center}
.links{padding-left:18px}.links li{margin:6px 0}.days li a{display:block;padding:12px 14px;border:1px solid #e1e4e6;border-radius:8px;background:#fff;margin:8px 0;text-decoration:none;color:var(--ink)}.days li a:hover{border-color:#898989}.days span{display:block;color:var(--soft);font-size:14px}
.tbl{width:100%;border-collapse:collapse;font-size:14px}.tbl th,.tbl td{padding:8px 6px;border-bottom:1px solid #edeff1;text-align:left}.tbl th{color:var(--soft);font-weight:600}
.spot{margin:14px 0;border:1px solid #e1e4e6;border-radius:8px;overflow:hidden;background:#fff}.spot img{width:100%;height:auto;display:block}.spot figcaption{padding:10px 12px;color:var(--soft)}.spot figcaption b{color:var(--ink);display:block}.spot small{display:block;margin-top:4px;font-size:11px}.spot small a{color:var(--soft)}
.pager{display:flex;justify-content:space-between;margin-top:20px}
.offer{display:block;margin:16px 0;padding:14px;border:1px solid #e1e4e6;border-radius:8px;background:#f8f9fa}.offer>*{display:block}.offer-label{margin:0;font-size:12px;color:var(--soft);text-transform:uppercase;letter-spacing:.06em}.offer span{color:var(--soft);margin:4px 0}.offer small{color:var(--soft);margin-top:8px}`;

/** 12-26 유진님: 서브 화면에도 사진 — 페이지마다 맞는 자유 라이선스 사진 1장 (spot-credits.json 출처 표기) */
const HERO_BY_DAY: Record<string, string> = { "1": "myeongdong", "2": "gyeongbokgung", "3": "seongsu", "4": "hongdae", "5": "hwaseong", "6": "cheonggyecheon", "7": "airport" };
function heroOf(key: string): string {
  if (key.includes("grand-sale")) return "myeongdong"; // 웰컴센터가 있는 명동
  const d = key.match(/seoul-itinerary\/day-(\d+)/); if (d) return HERO_BY_DAY[d[1]] ?? "gyeongbokgung";
  const rules: [RegExp, string][] = [[/airport|gimpo|transit/, "airport"], [/before-you-fly|first-time-korea-faq/, "namsan"], [/palaces/, "deoksugung"], [/guard/, "guard"], [/winter|lunar/, "bukchon"], [/kpop|k-drama/, "hongdae"], [/where-to-stay|first-day/, "myeongdong"], [/call-bell|menu-names/, "gwangjang"], [/new-years-eve/, "cheonggyecheon"], [/ktx/, "hwaseong"], [/naver-map/, "seongsu"], [/paying/, "myeongdong"], [/tax-refund/, "myeongdong"], [/lotte|sky/, "banpo"], [/3-days|5-days/, "hwaseong"]];
  for (const [re, id] of rules) if (re.test(key)) return id;
  return "gyeongbokgung";
}
const PROMISE: Record<PL, string> = {
  en: "<b>The classic first-trip route, in order.</b> The places most first-timers go, with fares and times we checked. Just follow it.",
  ja: "<b>はじめての定番コースを、順番どおりに。</b>多くの人が行く場所を、確認済みの料金・時間で。そのまま辿るだけ。",
  zh: "<b>第一次的经典路线，按顺序走。</b>大多数人第一次都会去的地方，票价和时间都核实过。照着走就行。",
  tw: "<b>第一次的經典路線，按順序走。</b>大多數人第一次都會去的地方，票價和時間都核實過。照著走就行。"
};
const PLAN_TXT: Record<PL, string> = { en: "Plan my trip", ja: "旅のプランを作る", zh: "制定行程", tw: "規劃行程" };

export function renderPage(p: Page): string {
  const root = up(p.path);
  const url = SITE + p.path;
  const alt = PAGE_LANGS.map(L => `<link rel="alternate" hreflang="${HL[L]}" href="${SITE}${pre(L)}${p.key}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}${p.key}">`;
  const NAMES: Record<PL, string> = { en: "English", ja: "日本語", zh: "简体中文", tw: "繁體中文" };
  const other = `<span class="lang">${PAGE_LANGS.filter(L => L !== p.lang).map(L => `<a href="${root}${pre(L)}${p.key}">${NAMES[L]}</a>`).join(" · ")}</span>`;
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: p.title.replace(BRAND, ""), description: p.description, dateModified: CHECKED, inLanguage: p.lang, mainEntityOfPage: url, publisher: { "@type": "Organization", name: "Korea in Order" } };
  return `<!doctype html>
<html lang="${HL[p.lang]}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">${alt}
<meta property="og:type" content="article"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff"><link rel="icon" href="${root}logo-tri3-tab.svg" type="image/svg+xml">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>${FAQ_LD.has(p.path) ? `<script type="application/ld+json">${JSON.stringify(FAQ_LD.get(p.path)).replace(/</g, "\\u003c")}</script>` : ""}
<style>${CSS}</style>
</head><body>
<header class="topbar"><a class="top" href="${root}${p.lang === "en" ? "" : "?l=" + p.lang}"><img class="logo-mark" src="${root}logo-tri3.svg" alt="" width="32" height="32">KOREA IN ORDER</a><div class="tr">${other}<a class="plan" href="${root}#/${p.lang}">${PLAN_TXT[p.lang]}</a></div></header>
<div class="promise">${PROMISE[p.lang]}</div>
<div class="shell">${sideNav(root, p.lang)}<main>
${heroFig(root, heroOf(p.key))}
${p.body}
</main>${sideBox(root, p.lang)}</div>
<script data-goatcounter="https://koreainorder.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body></html>
`;
}

export function sitemap(pages: Page[]): string {
  const urls = ["", "plan-route/", ...pages.map(p => p.path)].map(p => `  <url><loc>${SITE}${p}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const robots = () => `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`;

function heroFig(root: string, id: string): string {
  const c = creditOf(id);
  return `<figure class="hero"><img src="${root}${spotImg(id)}" alt="" loading="eager">${c ? `<small><a href="${c.page}" target="_blank" rel="noopener">Photo: ${esc((c.artist || "Wikimedia Commons").split("\n")[0])} · ${esc(c.license)}</a></small>` : ""}</figure>`;
}

const NAVT: Record<string, Record<PL, string>> = {
  home: { en: "Home", ja: "ホーム", zh: "首页", tw: "首頁" }, plan: { en: "Plan my trip", ja: "旅のプランを作る", zh: "制定行程", tw: "規劃行程" },
  week: { en: "The 7-day plan", ja: "7日間のプラン", zh: "7天行程", tw: "7天行程" }, airport: { en: "Airport → hotel", ja: "空港 → ホテル", zh: "机场 → 酒店", tw: "機場 → 飯店" },
  topics: { en: "Topics", ja: "トピック", zh: "话题", tw: "話題" }, guides: { en: "Guides", ja: "ガイド", zh: "指南", tw: "指南" }
};
/** 12-26 유진님: 안내 페이지에도 첫 화면과 같은 왼쪽 메뉴·오른쪽 안내 칸 (PC 1240px 이상) */
function sideNav(root: string, L: PL): string {
  const home = root + (L === "en" ? "" : "?l=" + L);
  const top = (href: string) => href.startsWith("/") ? root + href.slice(1) + (L === "en" ? "" : "?l=" + L) : root + pre(L) + href;
  return `<nav class="snav" aria-label="Menu"><a href="${home}">${iconSvg("home")}${NAVT.home[L]}</a><a href="${root}#/${L}">${iconSvg("plan")}${NAVT.plan[L]}</a><a href="${root}#/${L}/first/7">${iconSvg("week")}${NAVT.week[L]}</a><a href="${root}#/${L}/airport">${iconSvg("plane")}${NAVT.airport[L]}</a><a href="${root}#/${L}/ask">${iconSvg("chat")}${esc(HOME_TEXT.ask[L])}</a><div class="h">${NAVT.topics[L]}</div>${HOME_CARDS.map(c => `<a href="${top(c.links[0].href)}"><i></i>${esc(c.flair[L])}</a>`).join("")}<div class="h">${NAVT.guides[L]}</div><a href="${root}guide/">${iconSvg("book")}Guides (EN)</a><a href="${root}ja/guide/">${iconSvg("book")}日本語ガイド</a><a href="${root}zh/guide/">${iconSvg("book")}简体指南</a><a href="${root}tw/guide/">${iconSvg("book")}繁體指南</a></nav>`;
}
function sideBox(root: string, L: PL): string {
  return `<aside class="sbox"><div class="card"><div class="ch">${esc(HOME_TEXT.about[L])}</div><p>${esc(HOME_TEXT.aboutBody[L])}</p><a class="b" href="${root}#/${L}">${esc(HOME_TEXT.plan[L])} →</a><a class="b o" href="${root}#/${L}/ask">${esc(HOME_TEXT.ask[L])}</a></div><div class="card"><div class="ch">${esc(HOME_TEXT.rules[L])}</div><ol><li>${esc(HOME_TEXT.r1[L])}</li><li>${esc(HOME_TEXT.r2[L])}</li><li>${esc(HOME_TEXT.r3[L])}</li><li>${esc(HOME_TEXT.r4[L])}</li></ol></div></aside>`;
}
