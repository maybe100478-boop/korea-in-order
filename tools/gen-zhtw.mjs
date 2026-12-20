// 번체 중국어(대만식) 만들기: 간체판(i18n-zh.ts · data/zh-content.ts)을 OpenCC(cn → twp)로 바꿔 파일로 쓴다.
// 간체판을 고치면 다시 실행: node tools/gen-zhtw.mjs  (Node 24 의 타입 지우기로 .ts 를 바로 읽음)
import { writeFileSync } from "node:fs";
import OpenCC from "opencc-js";
const { zh } = await import("../src/i18n-zh.ts");
const { ZH } = await import("../src/data/zh-content.ts");
const cv = OpenCC.Converter({ from: "cn", to: "twp" });
// 대만에서 더 자연스러운 말로 몇 개만 손보기
const fix = s => cv(s).replace(/應用程式中/g, "App 中").replace(/應用/g, "App").replace(/谷歌地圖/g, "Google 地圖").replace(/二維碼/g, "QR 碼");
const head = "// 자동 생성 (tools/gen-zhtw.mjs) — 손으로 고치지 말고 간체판을 고친 뒤 다시 실행.\n";
const ui = Object.fromEntries(Object.entries(zh).map(([k, v]) => [k, fix(v)]));
ui["brand.name"] = "KOREA IN ORDER";
writeFileSync("src/i18n-tw.ts", head + 'import type { Key } from "./i18n";\n\nexport const tw: Partial<Record<Key, string>> = ' + JSON.stringify(ui, null, 1) + ";\n");
const content = Object.fromEntries(Object.entries(ZH).map(([k, v]) => [k, fix(v)]));
writeFileSync("src/data/tw-content.ts", head + "export const TW: Record<string, string> = " + JSON.stringify(content, null, 1) + ";\n");
console.log("ok", Object.keys(ui).length, Object.keys(content).length);
