// 요금·시각·환율: 한 사실은 여기 한 곳에만 (기획서 §13-1). 확인일 2026-12-17, 출처는 plan/7일코스-초안 §2.
// 공식에서 확인 못 한 값은 unverified 에 적고 화면에 「약」을 붙인다.
export const CHECKED = "2026-12-17";

/** 환율 고정값 (빌드할 때 갱신): ₩1,353 = $1 */
export const KRW_PER_USD = 1353;
export const usd = (krw: number) => Math.max(1, Math.round(krw / KRW_PER_USD));
export const won = (krw: number) => `₩${krw.toLocaleString("en-US")}`;

export const AREX = {
  express: { fare: 13000, minT1: 43, minT2: 51, firstFromSeoul: "06:00", lastFromT1: "22:48" },
  allStop: { fareT1: 4750, fareT2: 5350, minT1: 59, minT2: 66, firstFromSeoul: "05:20", lastFromT1: "23:38" }
};

export const SUBWAY_FARE = 1550;

/** 김포공항 → 서울역 공항철도 일반열차 (어른, 교통카드). 공식 운임표에서 2026-12-24 확인. 1회용 카드는 +₩100, 보증금 ₩500 은 내린 역에서 돌려받음 */
export const GIMPO = { allStopToSeoul: 1750, singleExtra: 100, deposit: 500, checked: "2026-12-24", source: "https://www.airportrailroad.com/train/normal/fare" };

/** 「Ask a local」 질문 받는 구글 폼 (유진님 계정, 응답은 메일 알림). 2026-12-22 */
export const ASK_URL = "https://docs.google.com/forms/d/e/1FAIpQLScepPjCDcld6rjJtHYc29Q6Kmg-zeAyGws5Gd334b0uu5mGxw/viewform";
export const BUS = { fare: 17000, b6015: { firstT1: "05:44", lastT1: "23:19", firstT2: "05:24", lastT2: "22:59" } }; // 첫차 2026-12-20 확인(피클) — 5분 늦어짐

export const NIGHT_BUS = { n6701T1: "23:50", n6703T1: "23:40" };

export const PALACE = {
  /** 경복궁 요금 공식 확인 2027-01-02 ticket.khs.go.kr: 외국인 만19~64세 ₩3,000(인상 없음), 만18세 이하·65세 이상·한복 무료, 온라인 예매는 6일 전 10:00부터·신용/체크카드만, 현장 구매 가능 */
  gyeongbokgung: { fee: 3000, lastEntryWinter: "16:00", closed: "Tue" },
  deoksugung: { fee: 1000, hours: "09:00–21:00", closed: "Mon" },
  haenggung: { fee: 2000, hours: "09:00–18:00" },
  /** 공식 확인 2026-12-22 royal.khs.go.kr: 월요일 휴궁, 11~1월 09:00~17:30(입장 16:30), 전각 대인 ₩3,000, 후원 ₩5,000 별도 */
  changdeokgung: { fee: 3000, gardenFee: 5000, lastEntryWinter: "16:30", closed: "Mon" }
};

/** 롯데월드타워 서울스카이 — 공식 확인 2026-12-22 (seoulsky.lotteworld.com/price/info/ticket, /guide/hours): 대인(만 13세+) ₩33,000, 10:30~22:00, 매표·입장 마감 종료 1시간 전 */
/** 인천 짜장면박물관 — 인천시 누리집 incheon.go.kr (2026-12-22 검색): 성인 ₩1,000, 09:00~18:00, 입장 17:30, 월요일·명절 휴관 */
export const JAJANG_MUSEUM = { fee: 1000, hours: "09:00–18:00", lastEntry: "17:30" };

export const SEOUL_SKY = { fee: 33000, hours: "10:30–22:00" };
// 경복궁 수문장 교대의식 (광화문 앞·월대): 서울시 내 손안에 서울 2026-04-17 기사(현장 안내판) — 무료, 화요일 휴궁, 날씨로 취소될 수 있음. 12-25 확인
export const GUARD = { change: ["10:00", "14:00"], changeMin: 20, watch: ["11:00", "13:00"], watchMin: 10, drill: ["09:35", "13:35"], drillMin: 15, source: "https://mediahub.seoul.go.kr/archives/2017802", checked: "2026-12-25" };

/** 공식 확인 못 한 값 (화면에 「약」) */
export const UNVERIFIED = { ktxSuwon: "7,500–8,400", ktxMin: 34 };

/** 국제선: 3시간 전 공항 도착. 명동 → 서울역 약 35분. 직통 서울역 출발 → T1/T2 도착 */
export const DEPART_TABLE: { flight: string; train: string | null; arrive: string; leave: string }[] = [
  { flight: "09:00", train: null, arrive: "—", leave: "04:40" },
  { flight: "10:00", train: "06:00", arrive: "06:43 / 06:51", leave: "05:20" },
  { flight: "12:00", train: "08:06", arrive: "08:49 / 08:57", leave: "07:25" },
  { flight: "14:00", train: "10:00", arrive: "10:43 / 10:51", leave: "09:20" },
  { flight: "16:00", train: "12:20", arrive: "13:03 / 13:11", leave: "11:40" },
  { flight: "18:00", train: "14:40", arrive: "15:23 / 15:31", leave: "14:00" }
];
