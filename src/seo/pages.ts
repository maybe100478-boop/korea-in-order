// 구글 검색용 정적 페이지. 빌드할 때 dist/ 에 실제 HTML 파일로 쓴다 (vite.config.ts 의 seoPages 플러그인).
// 왜: 앱 화면은 # 주소라 구글이 안쪽 내용을 거의 못 읽는다. 「Incheon Airport to Hongdae」 같은 검색에 걸리려면
//     주제마다 글이 들어 있는 진짜 페이지가 있어야 한다. 내용은 앱과 같은 데이터(areas.ts · course.ts)에서 만든다.
// 수익: 검색으로 들어온 여행자 → 앱 · 제휴 카드(숙소 등)로 이어진다.
import { AREAS, naverUrl, type Area } from "../data/areas";
import { DAYS, type Day } from "../data/course";
import { CHECKED, DEPART_TABLE } from "../data/facts";
import { t } from "../i18n";
import { hotelHref, HOTEL, offer } from "../data/affiliates";
import { creditOf, spotImg, spotsFor } from "../data/spots";

export const SITE = "https://maybe100478-boop.github.io/korea-in-order/";
export type Page = { path: string; title: string; description: string; body: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const short = (a: Area) => a.name.en.split("/")[0].trim();
const ROW_LABEL: Record<string, string> = { fastest: "Fastest", cheapest: "Cheapest", door: "Door to door", taxi: "Taxi", late: "Landed late?", note: "Note" };

/** 페이지 깊이만큼 ../ (앱·다른 페이지로 가는 상대 주소) */
const up = (path: string) => "../".repeat(path.split("/").filter(Boolean).length);

function hotelBox(a: Area): string {
  const href = hotelHref(a.name.en, "en");
  if (!href) return "";
  return `<aside class="offer"><p class="offer-label">Book ahead</p><b>Hotels near ${esc(short(a))}</b>
<span>Staying near your area keeps every day's travel short. Compare prices and free cancellation.</span>
<a class="btn" href="${esc(href)}" target="_blank" rel="sponsored noopener">See on ${HOTEL.partner} →</a>
<small>Affiliate link: we may earn a small commission at no extra cost to you.</small></aside>`;
}

function airportPage(a: Area): Page {
  const path = `airport/${a.id}/`;
  const name = short(a);
  const steps = a.steps.map((s, i) => `<li><span class="n">${i + 1}</span><div><b>${esc(s.title.en)}</b>${s.detail ? `<p>${esc(s.detail.en)}</p>` : ""}</div></li>`).join("");
  const rows = a.rows.map(r => `<div class="row${r.warn ? " warn" : ""}"><dt>${esc(r.label ? r.label.en : ROW_LABEL[r.kind])}</dt><dd>${esc(r.text.en)}</dd></div>`).join("");
  const others = AREAS.filter(x => x.id !== a.id).map(x => `<li><a href="../${x.id}/">Incheon Airport to ${esc(short(x))}</a></li>`).join("");
  return {
    path,
    title: `Incheon Airport to ${name}: fastest, cheapest and late-night options | Korea in Order`,
    description: `How to get from Incheon Airport (ICN) to ${a.name.en} in Seoul: the fastest train, the cheapest way, the bus to your door, taxi fares and what to do if you land late. Fares checked ${CHECKED}.`,
    body: `<p class="crumb"><a href="../../guide/">Seoul guides</a> › Airport to hotel</p>
<h1>Incheon Airport to ${esc(a.name.en)}</h1>
<p class="lead">Staying in ${esc(name)}? Here is the whole ride from the arrival gate to your hotel, in order.</p>
<h2>Fastest way</h2><ol class="steps">${steps}</ol>
<h2>Other ways</h2><dl class="rows">${rows}</dl>
<p class="box"><b>Next</b> ${esc(a.next.en)}</p>
${hotelBox(a)}
<a class="btn wide" href="${up(path)}#/en/airport/${a.id}">Open the step-by-step card →</a>
<a class="btn ghost wide" href="${esc(naverUrl(a.naver))}" target="_blank" rel="noopener">Open Naver Map (search: ${esc(a.naver)})</a>
<p class="fine">Planned route. Check Naver Map on the day. Fares checked ${CHECKED}.</p>
<h2>Staying somewhere else?</h2><ul class="links">${others}</ul>`
  };
}

function dayBody(d: Day, path: string): string {
  const blocks = d.blocks.map(b => `<li><span class="t">${esc(b.t)}</span><div><b>${esc(b.title.en)}</b>${b.detail ? `<p>${esc(b.detail.en)}</p>` : ""}</div></li>`).join("");
  const tips = d.tips.en.length ? `<h2>Tips</h2><ul>${d.tips.en.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : "";
  const prev = d.id > 1 ? `<a href="../day-${d.id - 1}/">← Day ${d.id - 1}</a>` : `<a href="../">All 7 days</a>`;
  const next = d.id < DAYS.length ? `<a href="../day-${d.id + 1}/">Day ${d.id + 1} →</a>` : `<a href="../">All 7 days</a>`;
  return `<p class="crumb"><a href="../../guide/">Seoul guides</a> › <a href="../">7-day Seoul itinerary</a></p>
<h1>Day ${d.id}: ${esc(d.title.en)}</h1>
<p class="lead">${esc(d.tagline.en)}</p>
<p class="meta">${d.stops} stops · about ${d.walk} min of walking · ${esc(d.cost.en)}</p>
${spotsFor(d, false).map(x => { const c = creditOf(x.id); return `<figure class="spot"><img src="${up(path)}${spotImg(x.id)}" alt="${esc(x.name.en)}" loading="lazy" width="1200" height="700"><figcaption><b>${esc(x.name.en)}</b> ${esc(x.line.en)}${c ? `<small><a href="${esc(c.page)}" rel="noopener">Photo: ${esc(c.artist || "Wikimedia Commons")} · ${esc(c.license)}</a></small>` : ""}</figcaption></figure>`; }).join("")}
<ol class="steps time">${blocks}</ol>
<p class="box"><b>Next</b> ${esc(d.next.en)}</p>
${d.caution ? `<p class="box warn"><b>Careful</b> ${esc(d.caution.en)}</p>` : ""}
${d.rain ? `<p class="box"><b>If it rains</b> ${esc(d.rain.en)}</p>` : ""}
${tips}
<a class="btn wide" href="${up(path)}#/en/first/7/${d.id}">Open this day in the app →</a>
<nav class="pager">${prev}${next}</nav>`;
}

function dayPage(d: Day): Page {
  const path = `seoul-itinerary/day-${d.id}/`;
  return {
    path,
    title: `Seoul itinerary Day ${d.id}: ${d.title.en} | Korea in Order`,
    description: `Day ${d.id} of a 7-day first-time Seoul itinerary: ${d.tagline.en} Times, transit and costs in order.`,
    body: dayBody(d, path)
  };
}

function itineraryPage(): Page {
  const list = DAYS.map(d => `<li><a href="day-${d.id}/"><b>Day ${d.id}: ${esc(d.title.en)}</b><span>${esc(d.tagline.en)}</span></a></li>`).join("");
  return {
    path: "seoul-itinerary/",
    title: "7-day Seoul itinerary for first-timers, written in order | Korea in Order",
    description: "A first-time Seoul trip in 7 days: from Incheon Airport to palaces, markets and neighborhoods, with times, transit and costs for each day. Fits 3 to 14 days.",
    body: `<p class="crumb"><a href="../guide/">Seoul guides</a></p>
<h1>7-day Seoul itinerary for first-timers</h1>
<p class="lead">One week, written as a to-do list. Each day has times, transit and what it costs. It assumes a hotel in central Seoul and an afternoon arrival.</p>
<ol class="days">${list}</ol>
<a class="btn wide" href="../#/en/first">Make it fit your dates (3–14 days) →</a>
<p class="fine">Fares checked ${CHECKED}.</p>`
  };
}

/** 제휴 카드 (링크가 있을 때만) */
function offerBox(id: string): string {
  const o = offer(id, "en");
  if (!o) return "";
  return `<aside class="offer"><p class="offer-label">Book ahead</p><b>${esc(o.title.en)}</b><span>${esc(o.note.en)}</span>
<a class="btn" href="${esc(o.href)}" target="_blank" rel="sponsored noopener">See on ${esc(o.partner)} →</a>
<small>Affiliate link: we may earn a small commission at no extra cost to you.</small></aside>`;
}

function departPage(): Page {
  const rows = DEPART_TABLE.map(r => `<tr><td>${r.flight}</td><td><b>${r.leave}</b></td><td>${r.train ?? "Taxi"}</td><td>${r.arrive}</td></tr>`).join("");
  const last = DAYS[DAYS.length - 1];
  return {
    path: "seoul-to-incheon-airport/",
    title: "When to leave Seoul for Incheon Airport, by flight time | Korea in Order",
    description: "Find your flight time and see when to leave your Seoul hotel, which AREX express train to take from Seoul Station, and when you reach Terminal 1 or 2.",
    body: `<p class="crumb"><a href="../guide/">Seoul guides</a></p>
<h1>When to leave Seoul for Incheon Airport</h1>
<p class="lead">For international flights, be at the airport 3 hours before departure. This table works backwards from your flight, assuming a hotel in central Seoul (Myeongdong, about 35 minutes to Seoul Station) and the AREX express train.</p>
<table class="tbl"><thead><tr><th>Flight</th><th>Leave hotel</th><th>Express from Seoul Station</th><th>Arrive T1 / T2</th></tr></thead><tbody>${rows}</tbody></table>
<p class="box"><b>Early flight?</b> The first express train is too late for a 9:00 flight. Take a taxi, or stay near the airport the night before.</p>
${last.caution ? `<p class="box warn"><b>Careful</b> ${esc(last.caution.en)}</p>` : ""}
<a class="btn wide" href="../#/en/first/7/${last.id}">Open your last day in the app →</a>
<p class="fine">Planned times. Check the AREX timetable on the day. Checked ${CHECKED}.</p>
<h2>Arriving instead?</h2><ul class="links">${AREAS.slice(0, 5).map(a => `<li><a href="../airport/${a.id}/">Incheon Airport to ${esc(short(a))}</a></li>`).join("")}<li><a href="../guide/">All 10 hotel areas</a></li></ul>`
  };
}

function firstStepsPage(): Page {
  const en = (k: Parameters<typeof t>[1]) => esc(t("en", k));
  const sec = (title: Parameters<typeof t>[1], ...lines: Parameters<typeof t>[1][]) => `<h2>${en(title)}</h2>${lines.map(l => `<p>${en(l)}</p>`).join("")}`;
  return {
    path: "first-day-in-korea/",
    title: "First day in Korea: money, T-money card, eSIM and help numbers | Korea in Order",
    description: "What to sort out on your first day in Korea: cards vs cash, buying a T-money transit card, getting online with an eSIM, hotel check-in, and the numbers to call for help.",
    body: `<p class="crumb"><a href="../guide/">Seoul guides</a></p>
<h1>First day in Korea: the short list</h1>
<p class="lead">${en("s7.sub")}</p>
${sec("s7.money_title", "s7.money_1", "s7.money_2")}
${sec("s7.card_title", "s7.card_1", "s7.card_2")}${offerBox("card")}
${sec("s7.net_title", "s7.net_1", "s7.net_2")}${offerBox("esim")}
${sec("s7.hotel_title", "s7.hotel_1", "s7.hotel_2")}
${sec("s7.taxi_title", "s7.taxi_1", "s7.taxi_2")}
<h2>${en("s7.help_title")}</h2>
<ul class="links"><li><a href="tel:1330"><b>1330</b></a> ${en("s7.help_1330")}</li><li><a href="tel:1345"><b>1345</b></a> ${en("s7.help_1345")}</li><li><a href="tel:112"><b>112</b></a> ${en("s7.help_112")}</li><li><a href="tel:119"><b>119</b></a> ${en("s7.help_119")}</li></ul>
<p>${en("s7.pharmacy")}</p>
<a class="btn wide" href="../#/en/start">Open First steps in the app →</a>
<h2>Next</h2><ul class="links"><li><a href="../before-you-fly-korea/">Before you fly: e-Arrival Card, K-ETA, apps</a></li><li><a href="../airport/myeongdong/">Incheon Airport to your hotel</a></li><li><a href="../seoul-itinerary/">7-day Seoul itinerary</a></li></ul>`
  };
}

function beforePage(): Page {
  const en = (k: Parameters<typeof t>[1]) => esc(t("en", k));
  return {
    path: "before-you-fly-korea/",
    title: "Before you fly to Korea: e-Arrival Card, K-ETA, eSIM and apps | Korea in Order",
    description: "The short checklist before a first trip to Korea: submit the free e-Arrival Card in the 3 days before landing, check K-ETA, get an eSIM, and install Naver Map, Papago and Kakao T.",
    body: `<p class="crumb"><a href="../guide/">Seoul guides</a></p>
<h1>Before you fly to Korea</h1>
<p class="lead">Four things to do at home. Each takes a few minutes.</p>
<h2>1. e-Arrival Card</h2><p>${en("s7.before_arrival")}</p>
<p><a href="https://www.e-arrivalcard.go.kr" target="_blank" rel="noopener">${en("s7.before_arrival_link")}</a></p>
<h2>2. K-ETA</h2><p>${en("s7.before_keta")}</p>
<p><a href="https://www.k-eta.go.kr" target="_blank" rel="noopener">${en("s7.before_keta_link")}</a></p>
<h2>3. Internet</h2><p>${en("s7.net_1")} ${en("s7.net_2")}</p>${offerBox("esim")}
<h2>4. ${en("s7.apps_title")}</h2><ul><li>${en("s7.app_naver")}</li><li>${en("s7.app_papago")}</li><li>${en("s7.app_kakaot")}</li></ul>
<a class="btn wide" href="../#/en/start">Open Essentials in the app →</a>
<p class="fine">Entry rules change. Always check the official sites above before you travel. Checked 2026-12-20.</p>
<h2>Next</h2><ul class="links"><li><a href="../first-day-in-korea/">First day in Korea</a></li><li><a href="../airport/myeongdong/">Incheon Airport to your hotel</a></li><li><a href="../seoul-itinerary/">7-day Seoul itinerary</a></li></ul>`
  };
}

function guidePage(): Page {
  const areas = AREAS.map(a => `<li><a href="../airport/${a.id}/">Incheon Airport to ${esc(short(a))}</a></li>`).join("");
  return {
    path: "guide/",
    title: "Seoul travel guides: airport to hotel, 7-day itinerary | Korea in Order",
    description: "Practical Seoul guides for first-time visitors: how to get from Incheon Airport to 10 hotel areas, and a 7-day itinerary with times and costs.",
    body: `<h1>Seoul guides</h1>
<p class="lead">For a first trip to Korea. Everything in the order you will need it.</p>
<h2>Incheon Airport to your hotel</h2><ul class="links">${areas}</ul>
<h2>Before you fly</h2><ul class="links"><li><a href="../before-you-fly-korea/">e-Arrival Card, K-ETA, eSIM, apps</a></li></ul>
<h2>Your first day</h2><ul class="links"><li><a href="../first-day-in-korea/">First day in Korea: money, T-money, eSIM, help</a></li></ul>
<h2>What to do each day</h2><ul class="links"><li><a href="../seoul-itinerary/">7-day Seoul itinerary for first-timers</a></li></ul>
<h2>Going home</h2><ul class="links"><li><a href="../seoul-to-incheon-airport/">When to leave Seoul for Incheon Airport</a></li></ul>
<a class="btn wide" href="../#/en">Open Korea in Order →</a>`
  };
}

export function seoPages(): Page[] {
  return [guidePage(), beforePage(), firstStepsPage(), ...AREAS.map(airportPage), itineraryPage(), ...DAYS.map(dayPage), departPage()];
}

const CSS = `:root{--bg:#0e1320;--card:rgba(255,255,255,.06);--line:rgba(255,255,255,.14);--ink:#f3efe7;--soft:rgba(243,239,231,.66);--accent:#8fb7ff;--red:#cd2e3a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:680px;margin:0 auto;padding:20px 16px 56px}a{color:var(--accent)}h1{font-size:26px;line-height:1.25;margin:8px 0 6px}h2{font-size:18px;margin:28px 0 8px}
.top{display:flex;align-items:center;gap:8px;font-weight:700;text-decoration:none;color:var(--ink)}.top img{width:22px;height:22px}
.crumb,.meta,.fine{color:var(--soft);font-size:14px}.lead{color:var(--soft)}
.steps,.days{list-style:none;padding:0;margin:0}.steps li{display:flex;gap:12px;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--card);margin:8px 0}
.steps .n,.steps .t{flex:none;min-width:28px;font-weight:700;color:var(--accent)}.steps p{margin:4px 0 0;color:var(--soft)}
.rows{margin:0}.row{padding:10px 0;border-bottom:1px solid var(--line)}.row dt{font-weight:700}.row dd{margin:2px 0 0;color:var(--soft)}.row.warn dt{color:var(--red)}
.box{padding:12px;border-left:3px solid var(--accent);background:var(--card);border-radius:4px}.box.warn{border-color:var(--red)}.box b{margin-right:6px}
.btn{display:inline-block;margin:14px 0 0;padding:12px 16px;border-radius:8px;background:var(--ink);color:var(--bg);font-weight:700;text-decoration:none}.btn.ghost{background:none;color:var(--ink);border:1px solid var(--line)}.btn.wide{display:block;text-align:center}
.links{padding-left:18px}.links li{margin:6px 0}.days li a{display:block;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--card);margin:8px 0;text-decoration:none;color:var(--ink)}.days span{display:block;color:var(--soft);font-size:14px}
.tbl{width:100%;border-collapse:collapse;font-size:14px}.tbl th,.tbl td{padding:8px 6px;border-bottom:1px solid var(--line);text-align:left}.tbl th{color:var(--soft);font-weight:600}
.spot{margin:14px 0;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--card)}.spot img{width:100%;height:auto;display:block}.spot figcaption{padding:10px 12px;color:var(--soft)}.spot figcaption b{color:var(--ink);display:block}.spot small{display:block;margin-top:4px;font-size:11px}.spot small a{color:var(--soft)}
.pager{display:flex;justify-content:space-between;margin-top:20px}
.offer{display:block;margin:16px 0;padding:14px;border:1px solid var(--line);border-radius:8px;background:var(--card)}.offer>*{display:block}.offer-label{margin:0;font-size:12px;color:var(--soft);text-transform:uppercase;letter-spacing:.06em}.offer span{color:var(--soft);margin:4px 0}.offer small{color:var(--soft);margin-top:8px}`;

export function renderPage(p: Page): string {
  const root = up(p.path);
  const url = SITE + p.path;
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: p.title.replace(/ \| Korea in Order$/, ""), description: p.description, dateModified: CHECKED, inLanguage: "en", mainEntityOfPage: url, publisher: { "@type": "Organization", name: "Korea in Order" } };
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:url" content="${url}">
<meta name="theme-color" content="#0e1320"><link rel="icon" href="${root}icon.svg" type="image/svg+xml">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<style>${CSS}</style>
</head><body><main>
<a class="top" href="${root}#/en"><img src="${root}icon.svg" alt="">Korea in Order</a>
${p.body}
</main>
<script data-goatcounter="https://koreainorder.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body></html>
`;
}

export function sitemap(pages: Page[]): string {
  const urls = ["", ...pages.map(p => p.path)].map(p => `  <url><loc>${SITE}${p}</loc><lastmod>${CHECKED}</lastmod></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const robots = () => `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`;
