import { describe, expect, it } from "vitest";
import { HOTEL, hotelHref } from "../src/data/affiliates";

describe("숙소 제휴 링크", () => {
  it("cid 가 없으면 링크도 없다 (버튼 안 보임)", () => {
    expect(HOTEL.cid === "" ? hotelHref("Myeongdong", "en") : "").toBe("");
  });
  it("cid 가 있으면 지역 이름으로 아고다 검색", () => {
    const old = HOTEL.cid; HOTEL.cid = "123";
    const u = new URL(hotelHref("Hongdae / Hapjeong", "ko"));
    HOTEL.cid = old;
    expect(u.hostname).toBe("www.agoda.com");
    expect(u.searchParams.get("textToSearch")).toBe("Hongdae, Seoul");
    expect(u.searchParams.get("cid")).toBe("123");
    expect(u.searchParams.get("locale")).toBe("ko-kr");
  });
});
