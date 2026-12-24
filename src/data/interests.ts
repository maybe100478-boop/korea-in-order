// 관심사 맞춤 일정 1단계: 장소 자료 틀 (plan/관심사-맞춤-일정-기획.md).
// 규칙: 장소마다 공식 출처 URL · 확인일이 있어야 한다. 팬 추측·블로그 글은 넣지 않는다 (plan/관심사-장소-확인표.md).
// 아직 화면에는 안 씀 — 지도·동선 시안을 유진님이 보고 나서 일정 엔진이 이 자료를 쓴다.
import type { Tx } from "./course";

export type InterestId = "kpop" | "food" | "screen" | "history" | "nature" | "shop";
/** 지역: 지도 시안(route-map)의 도시 키와 같게 */
export type CityId = "seoul" | "suwon" | "incheon" | "busan" | "gyeongju" | "jeju" | "chungju";
export type Source = { url: string; name: string; checked: string };
export type InterestSpot = {
  id: string;
  interest: InterestId;
  /** 하위 태그: 그룹명·작품명·음식 종류 (검색·고르기용) */
  tags: string[];
  /** 검색에 걸릴 다른 이름 (한국어 지명 포함) */
  alias: string[];
  city: CityId;
  name: Tx;
  /** 이 사람에게 왜 의미 있나 — 한 줄 */
  why: Tx;
  /** 네이버 지도 검색어 */
  naver: string;
  /** 공공장소인가 (가게·카페는 자주 바뀜 → false 면 「가기 전에 확인」) */
  publicPlace: boolean;
  /** 코스에 이미 있는 날 (있으면 링크) */
  day?: number;
  /** 소속사 건물처럼 들어갈 수 없는 곳 */
  outsideOnly?: boolean;
  source: Source;
};

const KPDH: Source = { url: "https://www.netflix.com/tudum/articles/kpop-demon-hunters-locations-guide", name: "Netflix Tudum (2025-12-05)", checked: "2026-12-24" };
const V_ITAEWON: Source = { url: "https://english.visitkorea.or.kr/svc/sp/HallyuNew/contentsView.do?dataSetId=76&vcontsId=177276", name: "VISITKOREA (2023-10-13)", checked: "2026-12-25" };
const V_VINCENZO: Source = { url: "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=224799", name: "VISITKOREA (2022-02-11)", checked: "2026-12-25" };
const V_SUMMER: Source = { url: "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=224503", name: "VISITKOREA (2022-05-02)", checked: "2026-12-25" };
const JYP: Source = { url: "https://www.jype.com/en/JYP/Contact", name: "JYP Entertainment (official)", checked: "2026-12-24" };

/** 금융감독원 전자공시 DART 「기업개황」 본점 주소 */
const DART: Source = { url: "https://dart.fss.or.kr/dsae001/main.do", name: "DART 기업개황 (금융감독원)", checked: "2026-12-25" };

const t = (ko: string, en: string): Tx => ({ ko, en });
const KD = "KPop Demon Hunters";

export const INTEREST_SPOTS: InterestSpot[] = [
  // 🎬 KPop Demon Hunters (넷플릭스 공식)
  { id: "kpdh-bukchon", interest: "screen", tags: [KD], alias: ["북촌", "Bukchon", "케데헌"], city: "seoul", name: t("북촌 한옥마을", "Bukchon Hanok Village"), why: t("루미와 진우가 처음 만나 「Free」를 부르는 곳", "Rumi and Jinu first meet here and sing “Free”"), naver: "북촌한옥마을", publicPlace: true, day: 2, source: KPDH },
  { id: "kpdh-myeongdong", interest: "screen", tags: [KD], alias: ["명동", "Myeongdong", "Soda Pop"], city: "seoul", name: t("명동예술극장 앞", "Outside Myeongdong Theater"), why: t("사자 보이즈 「Soda Pop」 장면의 둥근 무늬 보도", "The round-patterned walkway of the Saja Boys' “Soda Pop”"), naver: "명동예술극장", publicPlace: true, day: 1, source: KPDH },
  { id: "kpdh-gyeongbokgung", interest: "screen", tags: [KD], alias: ["경복궁", "Gyeongbokgung"], city: "seoul", name: t("경복궁", "Gyeongbokgung Palace"), why: t("진우의 옛이야기 속, 가족이 궁에 들어와 사는 곳", "In Jinu's backstory, his family lives on these grounds"), naver: "경복궁", publicPlace: true, day: 2, source: KPDH },
  { id: "kpdh-namsan", interest: "screen", tags: [KD], alias: ["남산타워", "N Seoul Tower", "Namsan"], city: "seoul", name: t("N서울타워", "N Seoul Tower"), why: t("사자 보이즈 「Your Idol」 공연 뒤에 빛나는 탑", "Glowing behind the Saja Boys' “Your Idol” concert"), naver: "N서울타워", publicPlace: true, day: 5, source: KPDH },
  { id: "kpdh-coex", interest: "screen", tags: [KD], alias: ["코엑스", "COEX", "Golden"], city: "seoul", name: t("코엑스 K-POP 스퀘어", "COEX K-Pop Square"), why: t("「Golden」이 처음 나오는 큰 화면", "The big screen where “Golden” drops"), naver: "코엑스 케이팝스퀘어", publicPlace: true, source: KPDH },
  { id: "kpdh-lotte", interest: "screen", tags: [KD], alias: ["롯데월드타워", "Lotte World Tower"], city: "seoul", name: t("롯데월드타워", "Lotte World Tower"), why: t("HUNTR/X 집이 있는 자리 (영화 속 탑이 더 높아요)", "Where HUNTR/X's penthouse sits (the film's tower is taller)"), naver: "롯데월드타워", publicPlace: true, source: KPDH },
  { id: "kpdh-cheongdam", interest: "screen", tags: [KD], alias: ["청담대교", "Cheongdam Bridge", "Takedown"], city: "seoul", name: t("청담대교", "Cheongdam Bridge"), why: t("달리는 열차 위 싸움과 「Takedown」", "The fight on a speeding train and “Takedown”"), naver: "청담대교", publicPlace: true, source: KPDH },
  { id: "kpdh-naksan", interest: "screen", tags: [KD], alias: ["낙산공원", "Naksan Park", "한양도성"], city: "seoul", name: t("낙산공원", "Naksan Park"), why: t("루미와 진우의 두 번째 비밀 만남, 옛 성곽 옆", "Rumi and Jinu's second secret meeting, by the old city wall"), naver: "낙산공원", publicPlace: true, source: KPDH },
  { id: "kpdh-olympic", interest: "screen", tags: [KD], alias: ["잠실 주경기장", "Olympic Stadium"], city: "seoul", name: t("서울올림픽주경기장", "Seoul Olympic Stadium"), why: t("첫 장면 「How It's Done」", "One of the first scenes, “How It's Done”"), naver: "서울올림픽주경기장", publicPlace: true, source: KPDH },
  // 🎬 K-드라마 (한국관광공사 공식)
  { id: "itaewon-overpass", interest: "screen", tags: ["Itaewon Class", "이태원 클라쓰"], alias: ["녹사평 육교", "Noksapyeong"], city: "seoul", name: t("녹사평역 육교", "Noksapyeong pedestrian overpass"), why: t("새로이와 이서가 만나는 다리", "Where Saeroyi and Yi-seo meet"), naver: "녹사평역 육교", publicPlace: true, source: V_ITAEWON },
  { id: "itaewon-park", interest: "screen", tags: ["Itaewon Class", "이태원 클라쓰"], alias: ["이태원 어린이공원"], city: "seoul", name: t("이태원 어린이공원", "Itaewon Children's Park"), why: t("장근수가 새로이에게 사과하는 곳", "Where Jang Geun-soo apologizes to Saeroyi"), naver: "이태원 어린이공원", publicPlace: true, source: V_ITAEWON },
  { id: "itaewon-baekbeom", interest: "screen", tags: ["Itaewon Class", "이태원 클라쓰"], alias: ["백범광장", "남산공원"], city: "seoul", name: t("남산공원 백범광장 길", "Namsan Park, road to Baekbeom Plaza"), why: t("키스 장면을 찍은 길", "The kiss-scene road"), naver: "백범광장", publicPlace: true, source: V_ITAEWON },
  { id: "vincenzo-sewoon", interest: "screen", tags: ["Vincenzo", "빈센조"], alias: ["세운상가", "Sewoon"], city: "seoul", name: t("세운상가", "Sewoon Arcade"), why: t("드라마의 금가프라자", "The show's Geumga Plaza"), naver: "세운상가", publicPlace: true, source: V_VINCENZO },
  { id: "vincenzo-seoullo", interest: "screen", tags: ["Vincenzo", "빈센조"], alias: ["서울로7017", "Seoullo"], city: "seoul", name: t("서울로7017", "Seoullo 7017"), why: t("빈센조의 밤 산책, 서울역 바로 옆", "Vincenzo's night walk, next to Seoul Station"), naver: "서울로7017", publicPlace: true, source: V_VINCENZO },
  { id: "vincenzo-museum", interest: "screen", tags: ["Vincenzo", "빈센조"], alias: ["화폐박물관"], city: "seoul", name: t("한국은행 화폐박물관", "Bank of Korea Money Museum"), why: t("우상 로펌 본사로 나온 건물", "Plays the Wusang Law Firm headquarters"), naver: "한국은행 화폐박물관", publicPlace: true, source: V_VINCENZO },
  { id: "vincenzo-chungju", interest: "screen", tags: ["Vincenzo", "빈센조"], alias: ["중앙탑사적공원", "충주"], city: "chungju", name: t("충주 중앙탑사적공원", "Jungangtap Historic Park, Chungju"), why: t("홍차영이 빈센조를 보내는 곳", "Where Hong Cha-young sends off Vincenzo"), naver: "중앙탑사적공원", publicPlace: true, source: V_VINCENZO },
  { id: "summer-haenggung", interest: "screen", tags: ["Our Beloved Summer", "그 해 우리는"], alias: ["행궁동", "Haenggung-dong"], city: "suwon", name: t("수원 행궁동", "Haenggung-dong, Suwon"), why: t("최웅의 집·벽화 골목, 수원 화성 바로 옆", "Choi Ung's house and the mural streets, by Hwaseong Fortress"), naver: "수원 행궁동", publicPlace: true, day: 5, source: V_SUMMER },
  // 🎤 K-팝 (소속사 공식 주소만)
  { id: "jyp-center", interest: "kpop", tags: ["JYP", "TWICE", "Stray Kids", "ITZY", "NMIXX"], alias: ["JYP 센터", "JYP Center"], city: "seoul", name: t("JYP 센터 (강동구)", "JYP Center (Gangdong-gu)"), why: t("JYP 엔터테인먼트 본사. 일하는 건물이라 밖에서 사진만", "JYP Entertainment's headquarters. A working building: photos from outside only"), naver: "JYP엔터테인먼트", publicPlace: false, outsideOnly: true, source: JYP },
  { id: "hybe-hq", interest: "kpop", tags: ["HYBE", "BTS", "TXT", "SEVENTEEN", "ENHYPEN", "LE SSERAFIM"], alias: ["하이브", "HYBE", "용산"], city: "seoul", name: t("하이브 본사 (용산)", "HYBE headquarters (Yongsan)"), why: t("용산트레이드센터. 일하는 건물이라 밖에서 사진만", "Yongsan Trade Center. A working building: photos from outside only"), naver: "하이브 용산", publicPlace: false, outsideOnly: true, source: DART },
  { id: "sm-hq", interest: "kpop", tags: ["SM", "aespa", "NCT", "EXO", "Red Velvet", "RIIZE"], alias: ["에스엠", "SM Entertainment", "성수"], city: "seoul", name: t("SM엔터테인먼트 본사 (성수)", "SM Entertainment headquarters (Seongsu)"), why: t("아크로 서울포레스트 D타워, 서울숲 옆. 일하는 건물이라 밖에서 사진만", "Acro Seoul Forest D Tower, by Seoul Forest. Photos from outside only"), naver: "SM엔터테인먼트", publicPlace: false, outsideOnly: true, source: DART },
  { id: "yg-hq", interest: "kpop", tags: ["YG", "BLACKPINK", "BABYMONSTER", "TREASURE"], alias: ["와이지", "YG Entertainment", "합정"], city: "seoul", name: t("YG엔터테인먼트 본사 (마포)", "YG Entertainment headquarters (Mapo)"), why: t("희우정로 1길. 일하는 건물이라 밖에서 사진만", "On Huiujeong-ro 1-gil. Photos from outside only"), naver: "YG엔터테인먼트", publicPlace: false, outsideOnly: true, source: DART }
];

/** 검색: 이름·태그·다른 이름에 글자가 들어 있으면 (대소문자 무시) */
export function searchSpots(q: string, list: InterestSpot[] = INTEREST_SPOTS): InterestSpot[] {
  const k = q.trim().toLowerCase();
  if (!k) return [];
  return list.filter(s => [s.name.ko, s.name.en, ...s.tags, ...s.alias].some(x => x.toLowerCase().includes(k)));
}

/** 관심사 하나의 장소, 도시별로 */
export function spotsByCity(interest: InterestId, list: InterestSpot[] = INTEREST_SPOTS): Partial<Record<CityId, InterestSpot[]>> {
  const out: Partial<Record<CityId, InterestSpot[]>> = {};
  for (const s of list) if (s.interest === interest) (out[s.city] ??= []).push(s);
  return out;
}
