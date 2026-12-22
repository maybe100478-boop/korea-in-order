import { describe, expect, it } from "vitest";
import { ALT_DAYS, DAYS, DAY2_SWAP, FREE_DAY } from "../src/data/course";
import { AREAS } from "../src/data/areas";
import { SPOTS } from "../src/data/spots";
import { STAYS } from "../src/data/stay";
import { JA } from "../src/data/ja-content";
import { ja } from "../src/i18n-ja";
import { zh } from "../src/i18n-zh";
import { ZH } from "../src/data/zh-content";
import { t } from "../src/i18n";

const ens = (o: unknown, out: string[] = []): string[] => {
  if (!o || typeof o !== "object") return out;
  if (Array.isArray(o)) { o.forEach(x => ens(x, out)); return out; }
  const r = o as Record<string, unknown>;
  if (typeof r.en === "string" && typeof r.ko === "string" && r.en) out.push(r.en);
  if (Array.isArray(r.en)) out.push(...(r.en as string[]));
  Object.values(r).forEach(v => ens(v, out));
  return out;
};

describe("일본어판", () => {
  it("코스·공항 카드·꼭 볼 곳·숙소 문장이 모두 일본어로 있다 (요금이 바뀌면 여기서 알려 줌)", () => {
    const missing = [...new Set(ens([DAYS, DAY2_SWAP, FREE_DAY, Object.values(ALT_DAYS), AREAS, SPOTS, STAYS]))].filter(s => !JA[s]);
    expect(missing).toEqual([]);
  });
  it("화면 문구: 쓰는 키는 일본어가 있고, {자리}가 영어와 같다", () => {
    for (const [k, v] of Object.entries(ja)) {
      const en = t("en", k as never);
      const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
      expect(slots(v!), k).toBe(slots(en));
    }
    expect(t("ja", "s2.first.title")).toBe("はじめての韓国ですか？");
  });
  it("중국어판도 문장이 모두 있고 {자리}가 같다", () => {
    const missing = [...new Set(ens([DAYS, DAY2_SWAP, FREE_DAY, Object.values(ALT_DAYS), AREAS, SPOTS, STAYS]))].filter(s => !ZH[s]);
    expect(missing).toEqual([]);
    for (const [k, v] of Object.entries(zh)) {
      const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
      expect(slots(v!), k).toBe(slots(t("en", k as never)));
    }
  });
});
