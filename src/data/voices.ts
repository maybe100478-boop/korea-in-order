// 「여행자들은 이렇게 말해요」 — 언어마다 그 나라 사람들이 많이 보는 커뮤니티의 인기 후기를 읽고,
// 많은 사람이 공통으로 말한 것만 우리 말로 새로 쓴다 (문장을 베끼지 않는다). 날마다 1~3줄.
// 영어: Reddit r/koreatravel 인기 후기·팁 글 26개 (추천 수 500~2,700, 2026-12-18 읽음).
// 다른 언어(일본어 4travel·note, 중국어 小红书 등)는 그 언어를 켤 때 같은 방식으로 채운다.
import type { Lang } from "../i18n";

export type Voices = { source: string; checked: string; days: Record<number, string[]>; general: string[] };

export const VOICES: Partial<Record<Lang, Voices>> = {
  en: {
    source: "popular trip reports and tips on Reddit r/koreatravel",
    checked: "2026-12-18",
    general: [
      "Pack walking shoes. Almost every report counts tens of thousands of steps a day, and lots of subway stairs.",
      "Locals can seem reserved, not rude. A few words of Korean get real smiles.",
      "Check the air-quality index on hazy days, especially in spring. Some travelers wished they had packed masks.",
      "Booking a cheap \"hotel\"? Big mirrors by the bed or two gaming PCs side by side in the photos often mean a love motel. Fine for couples, awkward with family."
    ],
    days: {
      1: [
        "Install Naver Map or KakaoMap before you land. Travelers keep saying Google Maps is weak for walking and transit here.",
        "Myeong-dong street stalls are the priciest food of the trip. The food hall in the Lotte department store basement is a safer first dinner."
      ],
      2: [
        "Many repeat visitors like Changdeokgung and its Secret Garden (Huwon) even more than Gyeongbokgung. Garden entry is by guided tour, so book ahead.",
        "Gwangjang Market is worth it for the atmosphere. Several locals warn the food is small and overpriced, so keep it to a plate or two.",
        "Seochon, just west of the palace, is a quieter alternative to Bukchon."
      ],
      3: [
        "Seongsu is where Seoulites themselves go right now. Pop-up stores change every few weeks.",
        "For a sunset view without the Namsan crowds, walk the city wall at Naksan Park."
      ],
      4: [
        "Fried chicken and convenience-store ramyeon by the Han River comes up again and again as a favorite night.",
        "A street tent bar (pocha) was the best local experience for many. Order, point, smile."
      ],
      5: [
        "Suwon gets good reviews as a first day trip. With more time, travelers rave about Gyeongju, Busan and Gangneung."
      ],
      6: [
        "Department store food halls (The Hyundai Seoul, Shinsegae Gangnam, Lotte) are a local tip for good food at fair prices.",
        "Olive Young and the eyewear and perfume shops empty wallets fast. Many set a shopping budget first."
      ],
      7: [
        "Flying out of Incheon? You can check in, drop bags and clear immigration at the City Airport Terminal under Seoul Station, then ride the express train hands-free. It needs an express ticket, a same-day flight and a participating airline, and it closes about 3h20m before departure."
      ]
    }
  }
};
