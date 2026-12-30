import { defineConfig, type Plugin } from "vite";
import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { renderPage, robots, seoPages, sitemap } from "./src/seo/pages";

function swSource(files: string[], version: string): string {
  return `// 자동 생성 (vite.config.ts). 첫 방문 때 사이트 전체를 저장해 두고, 인터넷이 없으면 저장본을 보여 준다.
const CACHE = "kio-${version}";
const FILES = ${JSON.stringify(files)};
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  // 페이지는 인터넷 먼저(최신), 안 되면 저장본. 나머지(그림·스크립트)는 저장본 먼저.
  if (r.mode === "navigate") { e.respondWith(fetch(r).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match("./")))); return; }
  // 이름에 지문이 붙은 파일(assets/)은 저장본 그대로. 그림·아이콘은 저장본을 먼저 보여 주고 뒤에서 새것으로 바꿔 둔다 (12-30 옛 로고가 남던 문제)
  if (r.url.includes("/assets/")) { e.respondWith(caches.match(r).then(x => x || fetch(r))); return; }
  const fresh = fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(r).then(x => x || fresh));
});
`;
}

// 빌드가 끝나면 구글 검색용 정적 페이지(guide/, airport/<지역>/, seoul-itinerary/…)와 sitemap.xml 을 dist/ 에 쓴다.
function seo(): Plugin {
  let outDir = "dist";
  return {
    name: "seo-pages",
    apply: "build",
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      const pages = seoPages();
      const write = (rel: string, text: string) => { const f = join(outDir, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); };
      for (const p of pages) write(p.path + "index.html", renderPage(p));
      write("sitemap.xml", sitemap(pages));
      write("robots.txt", robots());
      // 오프라인: 공항에서 데이터가 없어도 한 번 열어 본 사이트가 그대로 열리게 (서비스 워커가 전부 미리 저장)
      const files: string[] = [];
      const walk = (d: string) => { for (const n of readdirSync(d)) { const f = join(d, n); if (statSync(f).isDirectory()) walk(f); else files.push(relative(outDir, f).split("\\").join("/")); } };
      walk(outDir);
      const list = files.filter(f => f !== "sw.js" && !f.endsWith(".map")).map(f => (f === "index.html" ? "./" : f.endsWith("/index.html") ? f.slice(0, -10) : f));
      write("sw.js", swSource(list, Date.now().toString(36)));
    }
  };
}

// base: "./" 는 GitHub Pages처럼 주소 뒤에 저장소 이름이 붙어도 파일을 찾게 해요.
export default defineConfig({
  base: "./",
  server: { host: true },
  plugins: [seo()]
});
