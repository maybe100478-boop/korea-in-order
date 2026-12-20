// 화면 그리기. 화면은 # 주소 하나로 정해지고, 주소가 바뀔 때마다 다시 그린다.
import "./style.css";
import { DEPART_TABLE } from "./data/facts";
import { dayFor, MAX_TRIP, MIN_TRIP, planIds } from "./data/course";
import { VOICES } from "./data/voices";
import { AREAS, areaById, naverUrl } from "./data/areas";
import { SOMAEK } from "./data/deeper";
import { buildPlan, fromQuery, MAX_TAGS, stayDays, swapDay, swapOptions, TAGS, toQuery, type PlanInput } from "./planner";
import { codeOf, dowNames, enabledLangs, INTRO_IMAGE, pick, t, type Key, type Lang } from "./i18n";
import { hotelHref, HOTEL, offer } from "./data/affiliates";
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


// 처음 온 사람: 언어 버튼들. 다시 온 사람: 전에 고른 언어로 「○○로 시작하기」 큰 버튼 하나 + 아래 「다른 언어」.
// 저절로 넘어가지 않는다 — 버튼을 눌러야 다음 화면.
function intro(): HTMLElement {
  const langs = enabledLangs();
  const saved = mem.lang();
  const back = saved && langs.some(l => l.id === saved) ? saved : null;
  const choose = (id: Lang) => { mem.setLang(id); go(toHash({ screen: "split", lang: id })); };
  const buttons = h("div", { class: langs.length === 1 ? "langs one" : "langs" });
  for (const l of langs) {
    const b = h("button", { type: "button", class: "lang" }, l.label, h("small", {}, l.code));
    b.addEventListener("click", () => choose(l.id));
    buttons.append(b);
  }
  const L: Lang = back ?? "en";
  let choice: HTMLElement;
  if (back) {
    const start = h("button", { type: "button", class: "lang start" }, `${t(back, "s1.continue")} →`);
    start.addEventListener("click", () => choose(back));
    const more = h("details", { class: "more-langs" }, h("summary", {}, t(back, "s1.other_lang")), buttons);
    choice = h("div", {}, start, more);
  } else {
    choice = h("div", {}, h("p", { class: "prompt" }, t(L, "s1.lang_prompt")), buttons);
  }
  return h("main", { class: "s1" },
    h("img", { class: "s1-bg", src: INTRO_IMAGE.src, alt: "Gwanghwamun Square at night, Seoul" }),
    h("div", { class: "s1-top" },
      h("h1", { class: "brand" }, t(L, "brand.name")),
      h("p", { class: "tagline" }, t(L, "brand.tagline")),
      h("p", { class: "subcopy" }, t(L, "s1.subcopy"))),
    h("div", { class: "s1-bottom" },
      choice,
      h("p", { class: "fine" }, INTRO_IMAGE.credit),
      h("p", { class: "fine" }, t(L, "s1.fares_note"))));
}

/* ---------- S2 분할 화면 ---------- */

/** 태극 무늬 (빨강·파랑 두 물결). 아주 연하게 깔기만 한다 */
const TAEGEUK_SVG = `<svg class="taegeuk" viewBox="-100 -100 200 200"><circle r="100" fill="#cd2e3a"/><path d="M0-100A100 100 0 0 0 0 100A50 50 0 0 0 0 0A50 50 0 0 1 0-100" fill="#0047a0" transform="rotate(-56.3)"/></svg>`;

/** 며칠 여행인지: 큰 숫자를 손가락으로 위로 밀면 늘고, 아래로 밀면 준다 (휠·화살표 키·위아래 버튼도 된다) */
let pickedDays = 5;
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
  const back = mem.isReturning();
  const see = link(toHash({ screen: "course", lang, days: pickedDays }), "cta", L("s2.first.see"), h("span", { "aria-hidden": "true" }, "→"));
  const picker = dayPicker(lang, n => see.setAttribute("href", toHash({ screen: "course", lang, days: n })));

  // 2026-12-20: 첫 방문자 전용으로 집중 (수익 전환이 가장 높은 쪽). 첫 방문 패널이 늘 주인공.
  const first = h("section", { class: "panel lead", "aria-labelledby": "p-first" },
    h("div", { class: "grow" }),
    h("h2", { id: "p-first" }, L("s2.first.title")),
    picker,
    see,
    h("nav", { class: "more more-row" },
      link(toHash({ screen: "airport", lang }), "sub", L("s2.first.airport")),
      link(toHash({ screen: "start", lang }), "sub", L("s2.first.steps_short"))));
  // 위 패널에서 공용 화면으로 가면 「First visit ›」 로 표시
  first.addEventListener("click", () => mem.setSide("first"), { capture: true });

  // 재방문자 기능은 지우지 않고 맨 아래 작은 링크로만 (이미 만든 「내 동선 짜기」 · 저장한 일정)
  const ret = h("nav", { class: "return-link" },
    link(toHash({ screen: "route", lang }), "sub", `${L("s2.return.title")} · ${L("s2.return.cta")} →`),
    mem.trips().length ? link(toHash({ screen: "saved", lang }), "sub", L("s2.return.saved")) : null);

  const welcome = back && mem.trips().length ? h("div", { class: "welcome" }, h("span", {}, L("s2.welcome_back")),
    link(toHash({ screen: "saved", lang }), "sub", `${L("s2.continue_trip")} →`)) : null;

  // 뒤에 연하게: 광화문 사진 + 태극 무늬 (꾸밈이라 화면 읽기에서는 숨김)
  const bg = h("div", { class: "s2-bg", "aria-hidden": "true" }, h("img", { src: INTRO_IMAGE.src, alt: "" }));
  bg.insertAdjacentHTML("beforeend", TAEGEUK_SVG);
  return h("main", { class: "s2 dark" },
    bg,
    h("header", { class: "bar" }, langChip(lang), h("span", { class: "grow" }), h("span", { class: "home here", "aria-current": "page" }, "⌂")),
    welcome,
    first,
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
    VOICES[lang]?.general.length ? h("div", { class: "voices" },
      h("p", { class: "label" }, "💬 " + t(lang, "s5.voices")),
      h("ul", {}, ...VOICES[lang]!.general.map(x => h("li", {}, x))),
      h("p", { class: "fine" }, t(lang, "s5.voices_src", { src: VOICES[lang]!.source, date: VOICES[lang]!.checked }))) : null,
    h("div", { class: "page-foot" },
      link(toHash({ screen: "route", lang }), "cta wide", t(lang, "ui.start_from_hotel")),
      save));
}

/* ---------- S5 하루 상세 ---------- */

function dayPage(lang: Lang, days: number, n: number): HTMLElement {
  const arrival = mem.arrivalDow();
  const ids = planIds(days);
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
      voicesBox(lang, day.id),
      ...dayOffers(lang, day.id),
      more),
    nav);
}

/** 그날 실제로 필요한 것만 제휴 카드로 (링크가 없으면 안 보인다).
 *  1일차: 도착 — eSIM · 공항철도 표 · 교통카드 · 명동 숙소 (코스가 명동 숙소 기준). 2일차: 궁궐(한복 투어). */
function dayOffers(lang: Lang, dayId: number): (HTMLElement | null)[] {
  if (dayId === 1) return [offerCard(lang, "esim"), offerCard(lang, "arex"), offerCard(lang, "card"), hotelCard(lang, AREAS[0])];
  if (dayId === 2) return [offerCard(lang, "tour")];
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

/* ---------- R3 내 동선 짜기 ---------- */

const draft: PlanInput = { land: "", out: "", area: "", tags: [], walk: "normal" };

/** 날짜 보여 주기: 4월 3일 (목) / Apr 3 (Thu) */
function dateLabel(lang: Lang, isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dow = dowNames(lang)[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  if (lang === "ko") return `${m}월 ${d}일 (${dow})`;
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${d} (${dow})`;
}

function routeBuilder(lang: Lang): HTMLElement {
  const stepLabel = (n: number) => h("p", { class: "step-no" }, t(lang, "r3.step", { n }));
  // 1) 날짜
  const calc = h("p", { class: "hint left" });
  const showCalc = () => { const n = stayDays(draft.land, draft.out); calc.textContent = n ? t(lang, "r3.days_calc", { n }) : ""; };
  const dateInput = (key: "land" | "out") => {
    const inp = h("input", { type: "date", class: "date", value: draft[key] });
    inp.addEventListener("change", () => { draft[key] = inp.value; showCalc(); });
    return inp;
  };
  showCalc();
  // 2) 지역
  const grid = h("div", { class: "areas" });
  for (const a of AREAS) {
    const b = h("button", { type: "button", class: draft.area === a.id ? "area-btn on" : "area-btn", "aria-pressed": draft.area === a.id ? "true" : "false" }, pick(lang, a.name));
    b.addEventListener("click", () => { draft.area = a.id; render(); });
    grid.append(b);
  }
  // 3) 관심사 (3개까지) · 걷기
  const tags = h("div", { class: "dows" });
  for (const tg of TAGS) {
    const on = draft.tags.includes(tg);
    const full = !on && draft.tags.length >= MAX_TAGS;
    const b = h("button", { type: "button", class: on ? "dow on" : full ? "dow faded" : "dow", "aria-pressed": on ? "true" : "false" }, t(lang, `r3.tag_${tg}` as Key));
    b.addEventListener("click", () => {
      if (on) draft.tags = draft.tags.filter(x => x !== tg);
      else if (draft.tags.length < MAX_TAGS) draft.tags = [...draft.tags, tg];
      render();
    });
    tags.append(b);
  }
  const walks = h("div", { class: "dows" });
  for (const w of ["less", "normal", "more"] as const) {
    const b = h("button", { type: "button", class: draft.walk === w ? "dow on" : "dow" }, t(lang, `r3.walk_${w}` as Key));
    b.addEventListener("click", () => { draft.walk = w; render(); });
    walks.append(b);
  }
  const err = h("p", { class: "err", role: "alert" });
  const cta = h("button", { type: "button", class: "cta wide" }, t(lang, "r3.cta"));
  cta.addEventListener("click", () => {
    if (!stayDays(draft.land, draft.out) || stayDays(draft.land, draft.out) < 2) { err.textContent = t(lang, "r3.need_dates"); return; }
    if (!draft.area) { err.textContent = t(lang, "r3.need_area"); return; }
    go(toHash({ screen: "plan", lang, query: toQuery({ ...draft, picks: undefined }) }));
  });
  return h("main", { class: "page tight builder" },
    h("div", { class: "page-top" }, h("h1", {}, t(lang, "r3.title"))),
    h("section", { class: "q" }, stepLabel(1), h("h2", {}, t(lang, "r3.date_q")),
      h("div", { class: "dates" }, h("label", {}, h("span", {}, t(lang, "r3.land")), dateInput("land")), h("label", {}, h("span", {}, t(lang, "r3.out")), dateInput("out"))), calc),
    h("section", { class: "q" }, stepLabel(2), h("h2", {}, t(lang, "r3.hotel_q")), h("p", { class: "hint left" }, t(lang, "r3.hotel_note")), grid),
    h("section", { class: "q" }, stepLabel(3), h("h2", {}, t(lang, "r3.tags_q")), tags, h("p", { class: "label" }, t(lang, "r3.walk_q")), walks),
    h("div", { class: "page-foot" }, err, cta));
}

/* ---------- R4 내 일정 결과 ---------- */

function planPage(lang: Lang, query: string): HTMLElement {
  const inp = fromQuery(query);
  const plan = inp ? buildPlan(inp) : null;
  const area = inp ? areaById(inp.area) : null;
  if (!inp || !plan || !area) {
    return h("main", { class: "page" }, h("div", { class: "page-top" }, h("h1", {}, t(lang, "r4.title")), h("p", { class: "body" }, t(lang, "r4.bad_link"))),
      link(toHash({ screen: "route", lang }), "cta wide", t(lang, "r3.title")));
  }
  // 다음에 「내 동선 짜기」를 열면 이 값으로 채워 둔다
  Object.assign(draft, { land: inp.land, out: inp.out, area: inp.area, tags: [...inp.tags], walk: inp.walk });
  const list = h("div", { class: "plan-days" });
  plan.days.forEach(pd => {
    const d = pd.day;
    const head = h("summary", {},
      h("span", { class: "day-n" }, t(lang, "s4.day", { n: pd.n }), h("small", {}, dateLabel(lang, pd.date))),
      h("span", { class: "day-main" },
        h("b", {}, pd.kind === "arrive" ? t(lang, "r4.arrive") : pd.kind === "leave" ? t(lang, "r4.leave") : pick(lang, d.title)),
        h("span", { class: "day-tag" }, pick(lang, d.tagline)),
        pd.swapped ? h("span", { class: "badge" }, t(lang, "s4.swapped")) : null));
    const body = h("div", { class: "plan-body" });
    // 도착하는 날은 명동 기준 시간표 대신 내 숙소 지역 카드로
    if (pd.kind === "arrive") body.append(link(toHash({ screen: "airport", lang, area: area.id }), "sub-btn", `${t(lang, "r4.airport_card")}: ${pick(lang, area.name)} →`));
    else if (d.blocks.length) {
      const ol = h("ol", { class: "blocks" });
      for (const bl of d.blocks) ol.append(h("li", {}, h("span", { class: "time" }, bl.t),
        h("span", { class: "what" }, h("b", {}, pick(lang, bl.title)), lang !== "ko" ? h("span", { class: "ko-name" }, bl.title.ko) : null)));
      body.append(ol);
    }
    body.append(h("div", { class: "box next" }, h("b", {}, t(lang, "s5.next")), h("span", {}, pick(lang, d.next))));
    if (d.caution) body.append(h("div", { class: "box caution" }, h("b", {}, t(lang, "s5.caution")), h("span", {}, pick(lang, d.caution))));
    if (pd.kind === "main") {
      const idx = plan.middle.indexOf(pd.dayId);
      if (idx >= 0 && swapOptions(plan.middle).length) {
        const sw = h("button", { type: "button", class: "secondary" }, t(lang, "r4.swap_btn"));
        sw.addEventListener("click", () => go(toHash({ screen: "plan", lang, query: toQuery({ ...inp, picks: swapDay(plan.middle, idx) }) })));
        body.append(sw);
      }
    }
    if (pd.kind === "leave") body.append(link(toHash({ screen: "day", lang, days: 7, day: 7 }), "sub-btn", t(lang, "s5.depart_title") + " →"));
    list.append(h("details", { class: "plan-day" }, head, body));
  });
  const here = location.href;
  const save = h("button", { type: "button", class: "secondary" }, t(lang, "r4.save"));
  save.addEventListener("click", () => { mem.saveTrip({ days: 7, arrivalDow: null, saved: todayStr(), plan: toQuery(inp) }); toast(t(lang, "r4.saved")); });
  const share = h("button", { type: "button", class: "secondary" }, t(lang, "r4.share"));
  share.addEventListener("click", async () => {
    try {
      if (navigator.share) { await navigator.share({ title: t(lang, "r4.title"), url: here }); return; }
      await navigator.clipboard.writeText(here);
      toast(t(lang, "r4.copied"));
    } catch { /* 취소했거나 막혔다 */ }
  });
  const print = h("button", { type: "button", class: "secondary" }, t(lang, "r4.print"));
  print.addEventListener("click", () => { document.querySelectorAll("details").forEach(d => d.setAttribute("open", "")); window.print(); });
  return h("main", { class: "page tight plan" },
    h("div", { class: "page-top" },
      h("p", { class: "crumb" }, `${t(lang, "tab.return")} › ${t(lang, "r3.title")}`),
      h("h1", {}, t(lang, "r4.title")),
      h("p", { class: "body" }, `${dateLabel(lang, inp.land)} → ${dateLabel(lang, inp.out)} · ${t(lang, "r3.days_calc", { n: plan.total })}`),
      link(toHash({ screen: "airport", lang, area: area.id }), "airport-link", h("b", {}, t(lang, "r4.airport_card")), h("span", {}, pick(lang, area.name)), h("span", { class: "arrow" }, "→")),
      inp.walk === "less" ? h("p", { class: "box next small" }, t(lang, "r4.walk_less")) : null,
      hotelCard(lang, area),
      h("p", { class: "hint left" }, t(lang, "r4.swap"))),
    list,
    h("div", { class: "actions" }, save, share, print),
    h("p", { class: "fine dark" }, t(lang, "r4.print_note")),
    h("p", { class: "fine dark" }, t(lang, "s6.planned")));
}

/* ---------- 더 깊이 (소맥) ---------- */

function deeper(lang: Lang): HTMLElement {
  const steps = h("ol", { class: "steps" });
  SOMAEK.steps.forEach((s, i) => steps.append(h("li", {}, h("span", { class: "num" }, String(i + 1)),
    h("span", { class: "what" }, h("b", {}, pick(lang, s.title)), h("span", {}, pick(lang, s.body))))));
  const day = (n: number, key: Key) => link(toHash({ screen: "day", lang, days: 7, day: n }), "choice", h("span", { class: "choice-text" }, t(lang, key)), h("span", { class: "arrow", "aria-hidden": "true" }, "→"));
  return h("main", { class: "page tight" },
    h("div", { class: "page-top" }, h("p", { class: "crumb" }, `${t(lang, "tab.return")} › ${t(lang, "page.deeper")}`), h("h1", {}, pick(lang, SOMAEK.title)), h("p", { class: "body" }, pick(lang, SOMAEK.sub))),
    h("section", { class: "area-card" }, steps, h("p", { class: "hint left" }, pick(lang, SOMAEK.note))),
    h("div", { class: "choices" }, day(2, "deeper.go_d2"), day(3, "deeper.go_d3"), day(6, "deeper.markets"), day(5, "deeper.daytrip")));
}

/* ---------- 저장한 일정 ---------- */

function saved(lang: Lang): HTMLElement {
  const trips = mem.trips();
  const list = h("div", { class: "choices" });
  for (const tr of trips) {
    const inp = tr.plan ? fromQuery(tr.plan) : null;
    const href = tr.plan ? toHash({ screen: "plan", lang, query: tr.plan }) : toHash({ screen: "course", lang, days: tr.days });
    const label = inp ? t(lang, "r4.saved_item", { in: dateLabel(lang, inp.land), out: dateLabel(lang, inp.out) }) : t(lang, "saved.item", { n: tr.days, date: tr.saved });
    list.append(link(href, "choice", h("span", { class: "choice-text" }, label), h("span", { class: "arrow", "aria-hidden": "true" }, "→")));
  }
  return h("main", { class: "page" },
    h("div", { class: "page-top" }, h("h1", {}, t(lang, "page.saved")), trips.length ? null : h("p", { class: "body" }, t(lang, "r4.saved_empty"))),
    list);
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
      offerCard(lang, "arex"),
      h("div", { class: "box next" }, h("b", {}, t(lang, "s5.next")), h("span", {}, pick(lang, area.next))),
      hotelCard(lang, area),
      h("a", { class: "cta wide", href: naverUrl(area.naver), target: "_blank", rel: "noopener" }, t(lang, "s6.open_map")),
      h("p", { class: "hint left" }, t(lang, "s6.map_keyword", { kw: area.naver })),
      h("p", { class: "fine dark" }, t(lang, "s6.planned")),
      h("p", { class: "fine dark" }, t(lang, "s1.fares_note"))),
    link(toHash({ screen: "airport", lang }), "sub-btn center", t(lang, "s6.other_area")));
}

/* ---------- S7 첫걸음 ---------- */

/** 숙소 제휴 카드: 고른 지역 근처 숙소 검색 (cid 가 있을 때만) */
function hotelCard(lang: Lang, area: { name: { ko: string; en: string } }): HTMLElement | null {
  const href = hotelHref(area.name.en, lang === "ko" ? "ko" : "en");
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
    offerCard(lang, "card"),
    block("s7.net_title", "s7.net_1", "s7.net_2"),
    offerCard(lang, "esim"),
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
    app.classList.remove("dark-app"); document.body.classList.remove("dark-body");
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
    case "route": view = routeBuilder(lang); break;
    case "plan": view = planPage(lang, r.query ?? ""); break;
    case "deeper": view = deeper(lang); break;
    default: view = airport(lang, r.area);
  }
  app.classList.add("dark-app");
  document.body.classList.add("dark-body");
  if (r.screen === "split") app.replaceChildren(view);
  else app.replaceChildren(darkBg(), tabBar({ ...r, lang }), view);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
