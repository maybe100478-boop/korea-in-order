import { describe, expect, it } from "vitest";
import { renderPage, seoPages, sitemap, SITE } from "../src/seo/pages";
import { AREAS } from "../src/data/areas";
import { DAYS } from "../src/data/course";

describe("구글 검색용 정적 페이지", () => {
  const pages = seoPages();
  it("안내 1 + 출발 전 1 + 첫날 1 + 공항→지역 10 + 일정 1 + 날짜별 7 + 공항 가는 시간 1", () => {
    expect(pages.length).toBe(4 * (1 + 1 + 1 + 1 + 1 + AREAS.length + 1 + 3 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + DAYS.length + 4 + 1 + 1 + 1 + 1 + 1 + 1)); // +코리아그랜드세일, +네이버 지도, +KTX 지방 가기, +메뉴판, +돈 내기, +제야의 종, +세금 환급, +수문장, +5일·3일·숙소, +겨울, +설 연휴, +식당 호출벨, +김포공항, +케이팝 데몬 헌터스, +K-드라마 촬영지, +K-팝 소속사, +환승 투어, +궁궐, +서울스카이, +이날 바꾸기 4 // 영어 + 일본어 + 간체 + 번체
    expect(new Set(pages.map(p => p.path)).size).toBe(pages.length);
  });
  it("모든 페이지에 제목·설명·canonical·h1, 설명은 160자 안팎", () => {
    for (const p of pages) {
      const html = renderPage(p);
      expect(html).toContain(`<link rel="canonical" href="${SITE}${p.path}">`);
      expect(html).toMatch(/<h1>[^<]+<\/h1>/);
      expect(p.title.length).toBeLessThan(100);
      expect(p.description.length).toBeLessThan(230);
      expect(html).not.toContain("undefined");
    }
  });
  it("홍대 페이지는 영어 길 안내와 앱 링크", () => {
    const h = renderPage(pages.find(p => p.path === "airport/hongdae/")!);
    expect(h).toContain("Incheon Airport to Hongdae");
    expect(h).toContain('href="../../#/en/airport/hongdae"');
  });
  it("일본어 페이지: ja/ 아래, lang=ja, 영어와 hreflang 으로 짝", () => {
    const h = renderPage(pages.find(p => p.path === "ja/airport/hongdae/")!);
    expect(h).toContain('<html lang="ja">');
    expect(h).toContain("仁川空港 → 弘大・合井");
    expect(h).toContain(`hreflang="en" href="${SITE}airport/hongdae/"`);
    expect(h).toContain('href="../../../#/ja/airport/hongdae"');
  });
  it("중국어 페이지: zh/ 아래, lang=zh-Hans", () => {
    const h = renderPage(pages.find(p => p.path === "zh/airport/myeongdong/")!);
    expect(h).toContain('<html lang="zh-Hans">');
    expect(h).toContain("仁川机场 → 明洞");
    expect(h).toContain(`hreflang="ja" href="${SITE}ja/airport/myeongdong/"`);
  });
  it("사이트맵에 모든 페이지", () => {
    const s = sitemap(pages);
    for (const p of pages) expect(s).toContain(`<loc>${SITE}${p.path}</loc>`);
  });
});
