// 코스의 「꼭 볼 곳」 사진. 진짜 사진만 (AI 가짜 풍경 금지 — 믿음이 이 사이트의 무기).
// 사진: 위키미디어 공용 자유 라이선스(CC BY / CC BY-SA / CC0 / 퍼블릭 도메인). 출처는 spot-credits.json, 화면에 표기.
// 나중에 유진님이 직접 찍은 사진으로 바꾸면 더 좋다 (같은 이름의 파일만 갈아 끼우면 됨).
import credits from "./spot-credits.json";
import type { Day, Tx } from "./course";

/** 영화·드라마·뮤비에 나온 곳: 제작·배급사 공식 자료로 확인된 것만 (유진님 12-24) */
export type Screen = { text: Tx; src: string; srcName: string; checked: string };
export type Spot = { id: string; name: Tx; line: Tx; screen?: Screen };

/** 넷플릭스 공식 Tudum 「KPop Demon Hunters Real Locations Guide」 (Olivia Harrison, 2025-12-05) — 2026-12-24 확인 */
const KPDH = { src: "https://www.netflix.com/tudum/articles/kpop-demon-hunters-locations-guide", srcName: "Netflix Tudum", checked: "2026-12-24" };
export type Credit = { title: string; page: string; license: string; artist: string };

export const SPOTS: Record<string, Spot> = {
  myeongdong: { id: "myeongdong", name: { ko: "명동의 밤", en: "Myeongdong at night" }, line: { ko: "도착한 날 저녁, 문만 나서면 이 거리예요.", en: "Your first night. This street is outside your hotel door." }, screen: { ...KPDH, text: { ko: "🎬 케이팝 데몬 헌터스: 명동예술극장 앞 둥근 무늬 보도 — 사자 보이즈가 「Soda Pop」을 부르는 장면이에요.", en: "🎬 KPop Demon Hunters: the round-patterned walkway outside Myeongdong Theater is where the Saja Boys perform “Soda Pop”." } } },
  cheonggyecheon: { id: "cheonggyecheon", name: { ko: "청계천", en: "Cheonggyecheon stream" }, line: { ko: "빌딩 사이로 흐르는 물길. 첫날 산책은 여기.", en: "A stream between skyscrapers. Your first evening walk." } },
  gyeongbokgung: { id: "gyeongbokgung", name: { ko: "경복궁 근정전", en: "Gyeongbokgung Palace" }, line: { ko: "산을 등진 왕의 궁. 서울에 왔다면 여기는 무조건.", en: "The king's palace with the mountain behind it. Non-negotiable." }, screen: { ...KPDH, text: { ko: "🎬 케이팝 데몬 헌터스: 진우의 옛이야기에서 가족이 이 궁 안으로 들어와 살게 돼요.", en: "🎬 KPop Demon Hunters: in Jinu's backstory, his family is invited to live on these palace grounds." } } },
  guard: { id: "guard", name: { ko: "광화문 수문장 교대식", en: "Royal guard ceremony" }, line: { ko: "오전 10시, 북소리와 함께. 공짜예요.", en: "10 a.m., with drums. Free." } },
  bukchon: { id: "bukchon", name: { ko: "북촌 한옥마을", en: "Bukchon Hanok Village" }, line: { ko: "기와 골목 끝에 남산의 서울타워. 사람이 사는 곳이니 조용히.", en: "Tiled alleys, Seoul Tower at the end. People live here: keep it quiet." }, screen: { ...KPDH, text: { ko: "🎬 케이팝 데몬 헌터스: 루미와 진우가 처음 만나 지붕 위를 떠다니며 「Free」를 부르는 곳이에요.", en: "🎬 KPop Demon Hunters: Rumi and Jinu first meet here and sing “Free” floating above the rooftops." } } },
  gwangjang: { id: "gwangjang", name: { ko: "광장시장", en: "Gwangjang Market" }, line: { ko: "빈대떡 한 장과 막걸리. 서울의 저녁은 이거예요.", en: "One mung-bean pancake and a bowl of makgeolli. That is a Seoul evening." } },
  deoksugung: { id: "deoksugung", name: { ko: "덕수궁", en: "Deoksugung Palace" }, line: { ko: "경복궁이 쉬는 화요일엔 여기. 빌딩 숲 속의 궁.", en: "When Gyeongbokgung rests, come here. A palace among towers." } },
  hongdae: { id: "hongdae", name: { ko: "홍대의 밤", en: "Hongdae at night" }, line: { ko: "버스킹, 노래, 젊은 서울. K-컬처의 날은 여기서.", en: "Busking, music, young Seoul. K-culture day happens here." } },
  hwaseong: { id: "hwaseong", name: { ko: "수원 화성", en: "Suwon Hwaseong Fortress" }, line: { ko: "KTX 30분. 성벽 위를 걷는 세계유산.", en: "30 minutes by KTX. A World Heritage wall you can walk on." } },
  namsan: { id: "namsan", name: { ko: "YTN서울타워(남산) 노을", en: "YTN Seoul Tower at sunset" }, line: { ko: "해 질 무렵 올라가면 서울 전체가 불을 켜요.", en: "Go up at sunset and watch the whole city switch on." }, screen: { ...KPDH, text: { ko: "🎬 케이팝 데몬 헌터스: 사자 보이즈 「Your Idol」 공연 뒤에 빛나는 그 탑이에요 (공연장은 영화 속 가상).", en: "🎬 KPop Demon Hunters: the tower glowing behind the Saja Boys' “Your Idol” concert (the stadium itself is fictional)." } } },
  banpo: { id: "banpo", name: { ko: "반포대교 달빛무지개분수", en: "Banpo Bridge rainbow fountain" }, line: { ko: "한강에 쏟아지는 무지개 물줄기 (4~10월 저녁). 치킨과 맥주를 들고.", en: "Rainbow water over the Han River (April to October evenings). Bring chicken and beer." } },
  seongsu: { id: "seongsu", name: { ko: "성수동 카페 골목", en: "Seongsu cafe streets" }, line: { ko: "옛 공장과 창고가 커피집이 된 동네. 간판보다 줄을 보고 고르세요.", en: "Old factories turned into coffee shops. Pick one by the line, not the sign." } },
  airport: { id: "airport", name: { ko: "인천공항 출국장", en: "Incheon Airport departures" }, line: { ko: "비행 3시간 전엔 여기. 남은 원화는 면세점에서 쓰고 가세요.", en: "Be here three hours before your flight. Spend your last won at duty free." } }
};

/** 그날의 꼭 볼 곳 (첫 번째가 대표 사진). 2일차는 경복궁 쉬는 날이면 덕수궁 */
export function spotsFor(day: Day, swapped: boolean): Spot[] {
  const ids: Record<number, string[]> = {
    1: ["myeongdong", "cheonggyecheon"],
    2: swapped ? ["deoksugung", "gwangjang"] : ["gyeongbokgung", "guard", "bukchon", "gwangjang"],
    3: ["seongsu"],
    4: ["hongdae"],
    5: ["hwaseong", "namsan"],
    6: ["banpo"],
    7: ["airport"]
  };
  return (ids[day.id] ?? []).map(id => SPOTS[id]).filter(Boolean);
}

export const creditOf = (id: string): Credit | null => (credits as Record<string, Credit>)[id] ?? null;
export const spotImg = (id: string) => `img/spots/${id}.webp`;
