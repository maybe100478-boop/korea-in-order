import { describe, expect, it } from "vitest";
import { HOTEL, hotelHref } from "../src/data/affiliates";

describe("숙소 제휴 링크 (CJ → 아고다)", () => {
  it("광고 번호(aid)가 없으면 링크도 없다 (버튼 안 보임)", () => {
    const old = HOTEL.aid; HOTEL.aid = "";
    expect(hotelHref("Myeongdong", "en")).toBe("");
    HOTEL.aid = old;
  });
  it("aid 가 있으면 CJ 링크로 지역 이름 아고다 검색", () => {
    const old = HOTEL.aid; HOTEL.aid = "999";
    const u = new URL(hotelHref("Hongdae / Hapjeong", "ko"));
    HOTEL.aid = old;
    expect(u.hostname).toBe("www.anrdoezrs.net");
    expect(u.pathname).toBe(`/click-${HOTEL.pid}-999`);
    const dest = new URL(u.searchParams.get("url")!);
    expect(dest.hostname).toBe("www.agoda.com");
    expect(dest.searchParams.get("textToSearch")).toBe("Hongdae, Seoul");
    expect(dest.searchParams.get("locale")).toBe("ko-kr");
  });
});
