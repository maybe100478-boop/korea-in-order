// 화면 그리기. 화면은 # 주소 하나로 정해지고, 주소가 바뀔 때마다 다시 그린다.
import "./style.css";
import { codeOf, enabledLangs, FARES_CHECKED, INTRO_IMAGE, t, type Key, type Lang } from "./i18n";
import { browserStore, makeMemory, todayStr, type Side } from "./memory";
import { parse, sideOf, tabTarget, toHash, type Route, type Screen } from "./routes";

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

const SCREEN_TITLE: Record<Screen, string> = {
  intro: "", split: "", length: "", course: "", route: "Build my route", saved: "My saved trips",
  deeper: "Go deeper", airport: "Airport → your hotel", start: "First steps"
};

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
  for (const d of [3, 5, 7] as const) list.append(link(toHash({ screen: "course", lang, days: d }), "choice", t(lang, `s2.first.day${d}` as Key), h("span", { "aria-hidden": "true" }, "→")));
  return h("main", { class: "page" },
    h("div", { class: "page-top" }, h("h1", {}, t(lang, "s3.title")), h("p", { class: "body" }, t(lang, "s3.body"))),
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

/** S7 첫걸음: 내용은 다음 단계, 「Forget me」는 지금부터 된다 */
function start(lang: Lang): HTMLElement {
  const forget = h("button", { type: "button", class: "forget" }, t(lang, "s7.forget"));
  forget.addEventListener("click", () => { mem.forget(); toast(t(lang, "s7.forgotten")); });
  return soon(lang, SCREEN_TITLE.start, h("div", { class: "page-foot" }, h("p", { class: "fine dark" }, t(lang, "s7.privacy")), forget,
    h("p", { class: "fine dark" }, INTRO_IMAGE.credit), h("p", { class: "fine dark" }, `Fares checked ${FARES_CHECKED}`)));
}

/* ---------- 그리기 ---------- */

function render() {
  document.querySelectorAll(".sheet-wrap").forEach(n => n.remove());
  const r = parse(location.hash);
  // 주소에 언어가 없는데 S1 이 아닌 곳이면 S1 로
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
    case "course": view = soon(lang, `${r.days}-day plan`); break;
    case "start": view = start(lang); break;
    default: view = soon(lang, SCREEN_TITLE[r.screen]);
  }
  if (r.screen === "split") app.replaceChildren(view);
  else app.replaceChildren(tabBar({ ...r, lang }), view);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
