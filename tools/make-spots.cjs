// 고른 사진을 public/img/spots/<id>.webp 로 줄이고, 출처를 src/data/spot-credits.json 에 적는다.
const sharp = require("sharp"), fs = require("fs"), path = require("path");
const T = __dirname, cand = JSON.parse(fs.readFileSync(path.join(T, "photo-candidates.json"))), cand2 = JSON.parse(fs.readFileSync(path.join(T, "cand2.json"))), cand3 = JSON.parse(fs.readFileSync(path.join(T, "cand3.json")));
const PICK = { myeongdong: ["c2", "md3"], cheonggyecheon: ["c", "cheonggyecheon", 2], gyeongbokgung: ["c", "gyeongbokgung", 4], guard: ["c", "guard", 0],
  bukchon: ["c", "bukchon", 2], gwangjang: ["c", "gwangjang", 1], hongdae: ["c", "hongdae", 1], hwaseong: ["c", "hwaseong", 0],
  namsan: ["c2", "ns2"], banpo: ["c", "banpo", 3], deoksugung: ["c", "deoksugung", 3],
  seongsu: ["c3", "ss2"], airport: ["c3", "ap1"] };
(async () => {
  const credits = {};
  for (const [id, [src, k, i]] of Object.entries(PICK)) {
    const file = src === "c" ? path.join(T, "cand", `${k}-${i}.jpg`) : path.join(T, src === "c3" ? "cand3" : "cand2", `${k}.jpg`);
    const m = src === "c" ? cand[k][i] : src === "c3" ? cand3[k] : cand2[k];
    await sharp(file).resize(1200, 700, { fit: "cover", position: "attention" }).webp({ quality: 74 }).toFile(path.join(T, "..", "public", "img", "spots", `${id}.webp`));
    credits[id] = { title: m.title.replace(/^File:/, ""), page: m.page, license: m.license, artist: (m.artist || "").split(" This photo")[0].trim() };
  }
  fs.writeFileSync(path.join(T, "..", "src", "data", "spot-credits.json"), JSON.stringify(credits, null, 1));
  console.log(Object.keys(credits).length);
})();
