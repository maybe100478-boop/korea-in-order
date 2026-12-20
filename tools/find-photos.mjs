// 위키미디어 공용에서 자유 라이선스 사진 후보 찾기 (CC BY / CC BY-SA / CC0 / 퍼블릭 도메인).
// 결과: tools/photo-candidates.json — 사람이 보고 고른 뒤 public/img/spots/ 로 내려받는다.
import { writeFileSync } from "node:fs";
const SPOTS = {
  myeongdong: "Myeongdong",
  cheonggyecheon: "Cheonggyecheon",
  gyeongbokgung: "Gyeongbokgung Geunjeongjeon",
  guard: "Gwanghwamun royal guard changing ceremony",
  bukchon: "Bukchon",
  gwangjang: "Gwangjang Market",
  ddp: "Dongdaemun Design Plaza",
  seongsu: "Seongsu-dong",
  hongdae: "Hongdae",
  yeonnam: "Gyeongui Line Forest Park",
  hwaseong: "Hwaseong Fortress",
  namsan: "N Seoul Tower",
  banpo: "Banpo Bridge",
  deoksugung: "Deoksugung",
  hangang: "Hangang Park"
};
const OK = /^(CC BY(-SA)? [0-9.]+|CC0|Public domain|PD)/i;
const UA = { "User-Agent": "KoreaInOrderPhotoPicker/1.0 (static travel site)" };
const out = {};
for (const [id, q] of Object.entries(SPOTS)) {
  const u = new URL("https://commons.wikimedia.org/w/api.php");
  Object.entries({ action: "query", format: "json", generator: "search", gsrnamespace: "6", gsrsearch: q, gsrlimit: "40", prop: "imageinfo", iiprop: "url|size|extmetadata", iiurlwidth: "1280" }).forEach(([k, v]) => u.searchParams.set(k, v));
  let j = null;
  for (let t = 0; t < 8 && !j; t++) { const r = await fetch(u, { headers: UA }); const txt = await r.text(); try { j = JSON.parse(txt); } catch { await new Promise(r => setTimeout(r, 30000)); } }
  if (!j) { console.log(id, "skip"); continue; }
  const pages = Object.values(j.query?.pages ?? {});
  out[id] = pages.map(p => { const ii = p.imageinfo?.[0]; const m = ii?.extmetadata ?? {}; return {
    title: p.title, w: ii?.width, h: ii?.height, thumb: ii?.thumburl, page: ii?.descriptionurl,
    license: m.LicenseShortName?.value, artist: (m.Artist?.value ?? "").replace(/<[^>]+>/g, "").trim(), credit: (m.Credit?.value ?? "").replace(/<[^>]+>/g, "").trim() };
  }).filter(c => c.w >= 1200 && c.w > c.h && OK.test(c.license ?? "")).slice(0, 6);
  console.log(id, out[id].length);
  await new Promise(r => setTimeout(r, 6000));
}
writeFileSync(new URL("./photo-candidates.json", import.meta.url), JSON.stringify(out, null, 1));
