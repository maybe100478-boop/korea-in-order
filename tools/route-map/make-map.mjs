// 한국 지도 + 도시 점 (통계청 KOSTAT 2013 경계, southkorea-maps 가공 — KOSTAT: Free to share or remix) → map.json
import { readFileSync, writeFileSync } from "node:fs";
const prov = JSON.parse(readFileSync(new URL("./dl/prov.json", import.meta.url), "utf8"));
const W = 420, pad = 6, tol = 0.9, minArea = 2;
const rings = f => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).flatMap(p => p);
// 울릉도·독도 같은 먼 섬 때문에 지도가 작아지지 않게 경도 130.6 동쪽은 뺌
const pts = prov.features.flatMap(rings).flat().filter(p => p[0] < 130.6);
const lat0 = (Math.min(...pts.map(p => p[1])) + Math.max(...pts.map(p => p[1]))) / 2, kx = Math.cos(lat0 * Math.PI / 180);
const minX = Math.min(...pts.map(p => p[0] * kx)), maxX = Math.max(...pts.map(p => p[0] * kx)), minY = Math.min(...pts.map(p => -p[1])), maxY = Math.max(...pts.map(p => -p[1]));
const s = W / (maxX - minX);
const proj = ([lng, lat]) => [+((lng * kx - minX) * s + pad).toFixed(1), +((-lat - minY) * s + pad).toFixed(1)];
const KEY = { 11: "seoul", 21: "busan", 22: "daegu", 23: "incheon", 24: "gwangju", 25: "daejeon", 26: "ulsan", 29: "sejong", 31: "gyeonggi", 32: "gangwon", 33: "chungbuk", 34: "chungnam", 35: "jeonbuk", 36: "jeonnam", 37: "gyeongbuk", 38: "gyeongnam", 39: "jeju" };
const paths = {};
for (const f of prov.features) {
  const k = KEY[f.properties.code]; if (!k) continue;
  for (const ring of rings(f)) {
    if (ring.some(p => p[0] >= 130.6)) continue;
    const ps = []; for (const p of ring.map(proj)) { const l = ps[ps.length - 1]; if (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) >= tol) ps.push(p); }
    if (ps.length < 4) continue; let a = 0; for (let i = 0; i < ps.length; i++) { const [x1, y1] = ps[i], [x2, y2] = ps[(i + 1) % ps.length]; a += x1 * y2 - x2 * y1; }
    if (Math.abs(a / 2) < minArea) continue;
    paths[k] = (paths[k] || "") + "M" + ps.map(p => p.join(" ")).join("L") + "Z";
  }
}
// 도시 가운데 위경도 (대략, 지도 점 찍기용)
const C = { seoul: [126.978, 37.5665], incheon: [126.7052, 37.4563], suwon: [127.0286, 37.2636], paju: [126.7802, 37.7599], gapyeong: [127.5105, 37.8315],
  gangneung: [128.8761, 37.7519], sokcho: [128.5918, 38.207], jeonju: [127.148, 35.8242], yeosu: [127.6622, 34.7604], gyeongju: [129.2247, 35.8562], daegu: [128.6014, 35.8714], busan: [129.0756, 35.1796], jeju: [126.5312, 33.4996], andong: [128.7294, 36.5684], tongyeong: [128.4331, 34.8544] };
const cities = {}; for (const [k, ll] of Object.entries(C)) cities[k] = { xy: proj(ll), ll };
const height = Math.ceil((maxY - minY) * s + pad * 2);
writeFileSync(new URL("./map.json", import.meta.url), JSON.stringify({ viewBox: `0 0 ${W + pad * 2} ${height}`, paths, cities, source: "통계청(KOSTAT) 2013 행정구역경계 · southkorea/southkorea-maps 가공" }));
console.log("ok", Object.keys(paths).length, height);
