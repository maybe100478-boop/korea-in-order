// 도메인 구매 뒤 한 번만: node tools/switch-domain.cjs koreainorder.com
// 사이트 주소(canonical·og·사이트맵·/day1)를 새 도메인으로 바꾼다. 실행 뒤 npm test · build · 커밋 · 푸시.
// 순서: ① Cloudflare DNS 에 GitHub Pages 연결(아래 plan/도메인-연결-순서.md) ② 이 스크립트 ③ GitHub 저장소 Settings → Pages → Custom domain
const fs = require("fs");
const domain = process.argv[2];
if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain || "")) { console.error("사용: node tools/switch-domain.cjs koreainorder.com"); process.exit(1); }
const OLD = "https://maybe100478-boop.github.io/korea-in-order/", NEW = `https://${domain}/`;
for (const f of ["index.html", "public/day1/index.html", "src/seo/pages.ts"]) {
  const s = fs.readFileSync(f, "utf8"); const n = s.split(OLD).length - 1;
  fs.writeFileSync(f, s.split(OLD).join(NEW)); console.log(f, n + "곳");
}
fs.writeFileSync("public/CNAME", domain + "\n"); console.log("public/CNAME 만듦");
