// 사용: node tools/fetch-titles.mjs out_dir id=File:제목 ... → 썸네일(1600) 저장 + 출처 정보 JSON 출력
import { writeFileSync, mkdirSync } from "node:fs";
const [dir, ...pairs] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const UA = { "User-Agent": "KoreaInOrderPhotoPicker/1.0 (static travel site)" };
const info = {};
for (const pr of pairs) {
  const [id, title] = [pr.slice(0, pr.indexOf("=")), pr.slice(pr.indexOf("=") + 1)];
  const u = new URL("https://commons.wikimedia.org/w/api.php");
  Object.entries({ action: "query", format: "json", titles: title, prop: "imageinfo", iiprop: "url|size|extmetadata", iiurlwidth: "1600" }).forEach(([k, v]) => u.searchParams.set(k, v));
  let j = null; for (let t = 0; t < 6 && !j; t++) { try { j = JSON.parse(await (await fetch(u, { headers: UA })).text()); } catch { await new Promise(r => setTimeout(r, 15000)); } }
  const p = Object.values(j.query.pages)[0], ii = p.imageinfo[0], m = ii.extmetadata;
  const clean = s => (s ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  info[id] = { title: p.title, page: ii.descriptionurl, license: clean(m.LicenseShortName?.value), licenseUrl: clean(m.LicenseUrl?.value), artist: clean(m.Artist?.value) };
  for (let t = 0; t < 6; t++) { const r = await fetch(ii.thumburl, { headers: UA }); if (r.ok) { writeFileSync(`${dir}/${id}.jpg`, Buffer.from(await r.arrayBuffer())); break; } await new Promise(r => setTimeout(r, 8000)); }
  await new Promise(r => setTimeout(r, 2500));
}
console.log(JSON.stringify(info, null, 1));
