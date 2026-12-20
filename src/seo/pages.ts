// 구글 검색용 정적 페이지. 빌드할 때 dist/ 에 실제 HTML 파일로 쓴다 (vite.config.ts 의 seoPages 플러그인).
// 왜: 앱 화면은 # 주소라 구글이 안쪽 내용을 거의 못 읽는다. 「Incheon Airport to Hongdae」 같은 검색에 걸리려면
//     주제마다 글이 들어 있는 진짜 페이지가 있어야 한다. 내용은 앱과 같은 데이터(areas.ts · course.ts)에서 만든다.
// 수익: 검색으로 들어온 여행자 → 앱 · 제휴 카드(숙소 등)로 이어진다.
import { AREAS, naverUrl, type Area } from "../data/areas";
import { DAYS, type Day } from "../data/course";
import { CHECKED } from "../data/facts";
import { hotelHref, HOTEL } from "../data/affiliates";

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

function guidePage(): Page {
  const areas = AREAS.map(a => `<li><a href="../airport/${a.id}/">Incheon Airport to ${esc(short(a))}</a></li>`).join("");
  return {
    path: "guide/",
    title: "Seoul travel guides: airport to hotel, 7-day itinerary | Korea in Order",
    description: "Practical Seoul guides for first-time visitors: how to get from Incheon Airport to 10 hotel areas, and a 7-day itinerary with times and costs.",
    body: `<h1>Seoul guides</h1>
<p class="lead">For a first trip to Korea. Everything in the order you will need it.</p>
<h2>Incheon Airport to your hotel</h2><ul class="links">${areas}</ul>
<h2>What to do each day</h2><ul class="links"><li><a href="../seoul-itinerary/">7-day Seoul itinerary for first-timers</a></li></ul>
<a class="btn wide" href="../#/en">Open Korea in Order →</a>`
  };
}

export function seoPages(): Page[] {
  return [guidePage(), ...AREAS.map(airportPage), itineraryPage(), ...DAYS.map(dayPage)];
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
</main></body></html>
`;
}

export function sitemap(pages: Page[]): string {
  const urls = ["", ...pages.map(p => p.path)].map(p => `  <url><loc>${SITE}${p}</loc><lastmod>${CHECKED}</lastmod></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const robots = () => `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`;
