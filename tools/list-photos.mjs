// 사용: node tools/list-photos.mjs "검색어" → 가로 사진·자유 라이선스만 제목 목록
const q = process.argv[2];
const u = new URL("https://commons.wikimedia.org/w/api.php");
Object.entries({ action: "query", format: "json", generator: "search", gsrnamespace: "6", gsrsearch: q, gsrlimit: "50", prop: "imageinfo", iiprop: "size|extmetadata" }).forEach(([k, v]) => u.searchParams.set(k, v));
const t = await (await fetch(u, { headers: { "User-Agent": "KoreaInOrderPhotoPicker/1.0" } })).text();
const j = JSON.parse(t);
for (const p of Object.values(j.query?.pages ?? {})) { const i = p.imageinfo[0], L = i.extmetadata.LicenseShortName?.value ?? "";
  if (i.width >= 1600 && i.width > i.height * 1.2 && /^(CC BY|CC0|Public domain)/.test(L)) console.log(i.width + "x" + i.height, L, "|", p.title); }
