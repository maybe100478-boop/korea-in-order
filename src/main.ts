// 화면 그리기. 화면은 # 주소 하나로 정해지고, 주소가 바뀔 때마다 다시 그린다.
import "./style.css";
import { DEPART_TABLE } from "./data/facts";
import { dayFor, PLAN } from "./data/course";
import { AREAS, areaById, naverUrl } from "./data/areas";
import { codeOf, dowNames, enabledLangs, INTRO_IMAGE, pick, t, type Key, type Lang } from "./i18n";
import { browserStore, makeMemory, todayStr, type Side } from "./memory";
import { parse, sideOf, tabTarget, toHash, type Route } from "./routes";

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

const homeBtn = (lang: Lang) => link(toHash({ screen: "split", lang }), "home", "⌂");

/* ---------- S1 언어 고르기 ---------- */

let autoSkipDone = false;

function intro(): HTMLElement {
  const langs = enabledLangs();
  const buttons = h("div", { class: langs.length === 1 ? "langs one" : "langs" });
  for (const l of langs) {
    const b = h("button", { type: "button", class: "lang" }, l.label, h("small", {}, l.code));
    b.addEventListener("click", () => { mem.setLang(l.id); go(toHash({ screen: "split", lang: l.id })); });
    buttons.append(b);
  }
  const en: Lang = "en";
  const page = h("main", { class: "s1" },
    h("img", { class: "s1-bg", src: INTRO_IMAGE.src, alt: "Gwanghwamun Square at night, Seoul" }),
    h("div", { class: "s1-top" },
      h("h1", { class: "brand" }, t(en, "brand.name")),
      h("p", { class: "tagline" }, t(en, "brand.tagline")),
      h("p", { class: "subcopy" }, t(en, "s1.subcopy"))),
    h("div", { class: "s1-bottom" },
      h("p", { class: "prompt" }, t(en, "s1.lang_prompt")),
      buttons,
      h("p", { class: "fine" }, INTRO_IMAGE.credit),
      h("p", { class: "fine" }, t(en, "s1.fares_note"))));
  // 언어를 이미 골랐던 사람은 잠깐 보여 주고 분할 화면으로 (처음 열었을 때만)
  const saved = mem.lang();
  if (!autoSkipDone && saved && langs.some(l => l.id === saved)) {
    autoSkipDone = true;
    setTimeout(() => { if (parse(location.hash).screen === "intro") location.replace(toHash({ screen: "split", lang: saved })); }, 800);
  }
  autoSkipDone = true;
  return page;
}

/* ---------- S2 분할 화면 ---------- */

function split(lang: Lang): HTMLElement {
  const L = (k: Key) => t(lang, k);
  const back = mem.isReturning();
  const days = h("div", { class: "days" });
  for (const d of [3, 5, 7] as const) days.append(link(toHash({ screen: "course", lang, days: d }), "day", L(`s2.first.day${d}` as Key)));

  const first = h("section", { class: back ? "panel dim" : "panel lead", "aria-labelledby": "p-first" },
    h("p", { class: "eyebrow" }, h("b", {}, "01"), L("tab.first")),
    h("div", { class: "grow" }),
    h("h2", { id: "p-first" }, L("s2.first.title")),
    h("p", { class: "body" }, L("s2.first.body")),
    h("p", { class: "label" }, L("s2.first.plans")),
    days,
    h("nav", { class: "more" },
      link(toHash({ screen: "airport", lang }), "sub", L("s2.first.airport")),
      link(toHash({ screen: "start", lang }), "sub", L("s2.first.steps_short"), h("small", {}, ` — ${L("s2.first.steps_full")}`))));
  // 위 패널에서 공용 화면으로 가면 「First visit ›」 로 표시
  first.addEventListener("click", () => mem.setSide("first"), { capture: true });

  const ret = h("section", { class: back ? "panel lead" : "panel dim", "aria-labelledby": "p-return" },
    h("p", { class: "eyebrow" }, h("b", {}, "02"), L("tab.return")),
    h("div", { class: "grow" }),
    h("h2", { id: "p-return" }, L("s2.return.title")),
    h("p", { class: "body" }, L("s2.return.body")),
    link(toHash({ screen: "route", lang }), "cta", L("s2.return.cta"), h("span", { "aria-hidden": "true" }, "→")),
    h("nav", { class: "more" },
      link(toHash({ screen: "saved", lang }), "sub", L("s2.return.saved")),
      link(toHash({ screen: "deeper", lang }), "sub", L("s2.return.deeper_short"), h("small", {}, ` — ${L("s2.return.deeper_full")}`))));

  const welcome = back ? h("div", { class: "welcome" }, h("span", {}, L("s2.welcome_back")),
    mem.trips().length ? link(toHash({ screen: "saved", lang }), "sub", `${L("s2.continue_trip")} →`) : null) : null;

  return h("main", { class: "s2" },
    h("header", { class: "bar" }, langChip(lang), h("span", { class: "grow" }), h("span", { class: "home here", "aria-current": "page" }, "⌂")),
    welcome,
    first,
    h("div", { class: "divider", "aria-hidden": "true" }, h("span", { class: "pill" }, L("s2.pill"))),
    ret);
}

/* ---------- 탭 바 (S3 이후 공통) ---------- */

function tabBar(r: Route & { lang: Lang }) {
  const side = sideOf(r.screen);
  const shared = side === null;
  const tab = (s: Side, key: Key) => {
    // 공용 화면에서는 그 쪽의 첫 화면으로, 아니면 그 쪽에서 마지막으로 보던 화면으로
    const href = shared ? toHash({ screen: s === "first" ? "length" : "route", lang: r.lang }) : tabTarget(s, r.lang, mem.lastPos());
    const a = link(href, side === s ? "tab on" : "tab", t(r.lang, key));
    if (side === s) a.setAttribute("aria-current", "page");
    a.addEventListener("click", () => {
      if (side && side !== s) toast(t(r.lang, s === "first" ? "toast.to_first" : "toast.to_return"));
    });
    return a;
  };
  const home = homeBtn(r.lang);
  home.setAttribute("aria-label", t(r.lang, "tab.home_a11y"));
  return h("header", { class: "bar tabs" }, tab("first", "tab.first"), tab("return", "tab.return"), h("span", { class: "grow" }), home, langChip(r.lang));
}

/** 공용 화면 위에 「어느 쪽에서 왔는지」 */
function crumb(lang: Lang, title: string) {
  const from = mem.lastSide();
  return from ? h("p", { class: "crumb" }, `${t(lang, from === "first" ? "tab.first" : "tab.return")} › ${title}`) : null;
}

/* ---------- S3 기간 고르기 ---------- */

function length(lang: Lang): HTMLElement {
  const list = h("div", { class: "choices" });
  for (const d of [3, 5, 7] as const) {
    list.append(link(toHash({ screen: "course", lang, days: d }), "choice",
      h("span", { class: "choice-text" }, t(lang, `s2.first.day${d}` as Key), h("small", {}, t(lang, `s3.day${d}_note` as Key))),
      h("span", { class: "arrow", "aria-hidden": "true" }, "→")));
  }
  return h("main", { class: "page" },
    h("div", { class: "page-top" }, h("h1", {}, t(lang, "s3.title")), h("p", { class: "body" }, t(lang, "s3.body"))),
    h("div", { class: "page-foot" }, list, h("p", { class: "hint" }, t(lang, "s3.hint"))));
}

/* ---------- S4 코스 일별 목록 ---------- */

/** n번째 날의 요일 이름 (도착 요일을 모르면 빈 값) */
const dowOf = (lang: Lang, n: number, arrival: number | null) => (arrival === null ? "" : dowNames(lang)[(arrival + n - 1) % 7]);

function course(lang: Lang, days: 3 | 5 | 7): HTMLElement {
  const arrival = mem.arrivalDow();
  const ids = PLAN[days];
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
    const { day, swapped } = dayFor(id, arrival);
    const dow = dowOf(lang, n, arrival);
    list.append(h("li", {}, link(toHash({ screen: "day", lang, days, day: n }), "day-row",
      h("span", { class: "day-n" }, t(lang, "s4.day", { n }), dow ? h("small", {}, dow) : null),
      h("span", { class: "day-main" },
        h("b", {}, pick(lang, day.title)),
        h("span", { class: "day-tag" }, pick(lang, day.tagline)),
        h("span", { class: "day-meta" }, t(lang, "s4.day_meta", { stops: day.stops, walk: day.walk })),
        swapped ? h("span", { class: "badge" }, t(lang, "s4.swapped")) : null),
      h("span", { class: "arrow", "aria-hidden": "true" }, "→"))));
  });
  const save = h("button", { type: "button", class: "secondary" }, t(lang, "ui.save_route"));
  save.addEventListener("click", () => { mem.saveTrip({ days, arrivalDow: arrival, saved: todayStr() }); toast(t(lang, "ui.saved")); });
  return h("main", { class: "page course" },
    h("div", { class: "page-top" },
      h("h1", {}, t(lang, "s4.title", { n: days })),
      h("div", { class: "assumes" },
        h("p", { class: "label" }, t(lang, "s4.assumes_title")),
        h("p", {}, t(lang, "s4.assumes_1")),
        h("p", {}, t(lang, "s4.assumes_2")),
        h("p", { class: arrival === 1 ? "rule on" : "rule" }, t(lang, arrival === 1 ? "s4.rule_on" : "s4.rule_mon"))),
      h("p", { class: "label" }, t(lang, "s4.arrival")),
      chips),
    list,
    h("div", { class: "page-foot" },
      link(toHash({ screen: "route", lang }), "cta wide", t(lang, "ui.start_from_hotel")),
      save));
}

/* ---------- S5 하루 상세 ---------- */

function dayPage(lang: Lang, days: 3 | 5 | 7, n: number): HTMLElement {
  const arrival = mem.arrivalDow();
  const ids = PLAN[days];
  const { day, swapped } = dayFor(ids[n - 1], arrival);
  const dow = dowOf(lang, n, arrival);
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
    h("ul", {}, ...(lang === "ko" ? day.tips.ko : day.tips.en).map(x => h("li", {}, x))));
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
      h("p", { class: "meta" }, t(lang, "s5.meta", { n, total: days }) + (dow ? ` · ${dow}` : "")),
      h("h1", {}, pick(lang, day.title)),
      h("p", { class: "body" }, pick(lang, day.tagline)),
      swapped ? h("p", { class: "badge" }, t(lang, "s4.swapped")) : null,
      blocks,
      box("next", t(lang, "s5.next"), pick(lang, day.next)),
      day.caution ? box("caution", t(lang, "s5.caution"), pick(lang, day.caution)) : null,
      table ? h("div", {}, h("p", { class: "label" }, t(lang, "s5.depart_title")), table) : null,
      day.rain ? h("p", { class: "rain" }, "☂ " + t(lang, "s5.rain", { alt: pick(lang, day.rain) })) : null,
      more),
    nav);
}

/* ---------- 저장한 일정 ---------- */

function saved(lang: Lang): HTMLElement {
  const trips = mem.trips();
  const list = h("div", { class: "choices" });
  for (const tr of trips) list.append(link(toHash({ screen: "course", lang, days: tr.days }), "choice",
    h("span", { class: "choice-text" }, t(lang, "saved.item", { n: tr.days, date: tr.saved })), h("span", { class: "arrow", "aria-hidden": "true" }, "→")));
  return h("main", { class: "page" },
    h("div", { class: "page-top" }, h("h1", {}, t(lang, "page.saved")), trips.length ? null : h("p", { class: "body" }, t(lang, "saved.none"))),
    list);
}

/* ---------- 아직 안 쓴 화면 ---------- */

function soon(lang: Lang, title: string, extra?: Node): HTMLElement {
  return h("main", { class: "page" },
    h("div", { class: "page-top" },
      crumb(lang, title),
      h("h1", {}, title),
      h("p", { class: "soon" }, t(lang, "soon.title")),
      h("p", { class: "body" }, t(lang, "soon.body"))),
    extra ?? null);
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
    crumb(lang, t(lang, "page.airport")),
    h("h1", {}, t(lang, "s6.title")),
    h("p", { class: "label" }, t(lang, "s6.terminal_q")), chips, termNote);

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
      h("div", { class: "box next" }, h("b", {}, t(lang, "s5.next")), h("span", {}, pick(lang, area.next))),
      h("a", { class: "cta wide", href: naverUrl(area.naver), target: "_blank", rel: "noopener" }, t(lang, "s6.open_map")),
      h("p", { class: "hint left" }, t(lang, "s6.map_keyword", { kw: area.naver })),
      h("p", { class: "fine dark" }, t(lang, "s6.planned")),
      h("p", { class: "fine dark" }, t(lang, "s1.fares_note"))),
    link(toHash({ screen: "airport", lang }), "sub-btn center", t(lang, "s6.other_area")));
}

/* ---------- S7 첫걸음 ---------- */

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
    h("div", { class: "page-top" }, crumb(lang, t(lang, "page.start")), h("h1", {}, t(lang, "s7.title")), h("p", { class: "body" }, t(lang, "s7.sub"))),
    block("s7.money_title", "s7.money_1", "s7.money_2"),
    block("s7.card_title", "s7.card_1", "s7.card_2"),
    block("s7.net_title", "s7.net_1", "s7.net_2"),
    block("s7.hotel_title", "s7.hotel_1", "s7.hotel_2"),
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
    app.replaceChildren(intro());
    document.documentElement.lang = "en";
    return;
  }
  const lang = r.lang;
  document.documentElement.lang = lang;
  const side = sideOf(r.screen);
  if (side) mem.remember(side, toHash(r));
  let view: HTMLElement;
  switch (r.screen) {
    case "split": view = split(lang); break;
    case "length": view = length(lang); break;
    case "course": view = course(lang, r.days ?? 7); break;
    case "day": view = dayPage(lang, r.days ?? 7, r.day ?? 1); break;
    case "saved": view = saved(lang); break;
    case "start": view = start(lang); break;
    case "route": view = soon(lang, t(lang, "page.route")); break;
    case "deeper": view = soon(lang, t(lang, "page.deeper")); break;
    default: view = airport(lang, r.area);
  }
  if (r.screen === "split") app.replaceChildren(view);
  else app.replaceChildren(tabBar({ ...r, lang }), view);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
