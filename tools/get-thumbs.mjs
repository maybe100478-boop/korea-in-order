import { readFileSync, writeFileSync, existsSync } from "node:fs";
const j = JSON.parse(readFileSync(new URL("./photo-candidates.json", import.meta.url)));
const UA = { "User-Agent": "KoreaInOrderPhotoPicker/1.0 (static travel site)" };
for (const [k, v] of Object.entries(j)) for (let i = 0; i < v.length; i++) {
  const f = new URL(`./cand/${k}-${i}.jpg`, import.meta.url);
  if (existsSync(f)) continue;
  for (let t = 0; t < 5; t++) { const r = await fetch(v[i].thumb, { headers: UA }); if (r.ok) { writeFileSync(f, Buffer.from(await r.arrayBuffer())); break; } await new Promise(r => setTimeout(r, 5000)); }
  await new Promise(r => setTimeout(r, 1200));
}
console.log("done");
