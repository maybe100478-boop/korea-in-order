import { defineConfig, type Plugin } from "vite";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { renderPage, robots, seoPages, sitemap } from "./src/seo/pages";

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
    }
  };
}

// base: "./" 는 GitHub Pages처럼 주소 뒤에 저장소 이름이 붙어도 파일을 찾게 해요.
export default defineConfig({
  base: "./",
  server: { host: true },
  plugins: [seo()]
});
