// 7일 코스 (명동 기준). 원본: plan/외국인-관광-7일코스-초안.md §4·§6·§7.
// 한국어는 검수·한국어판용, 영어는 화면용. 요금·시각은 facts.ts 에서 가져온다.
import { AREX, BUS, JAJANG_MUSEUM, NIGHT_BUS, PALACE, SEOUL_SKY, SUBWAY_FARE, UNVERIFIED, usd, won } from "./facts";

export type Tx = { ko: string; en: string; ja?: string };
export type Block = { t: string; title: Tx; detail?: Tx };
export type Day = {
  id: number;
  title: Tx;
  tagline: Tx;
  /** 들르는 곳 수, 걷는 시간(분) */
  stops: number;
  walk: number;
  blocks: Block[];
  next: Tx;
  caution?: Tx;
  rain?: Tx;
  cost: Tx;
  tips: { ko: string[]; en: string[] };
  /** 마지막 날: 출발 역산표를 보여 준다 */
  departTable?: boolean;
};

const b = (t: string, ko: string, en: string, koD?: string, enD?: string): Block =>
  ({ t, title: { ko, en }, detail: koD && enD ? { ko: koD, en: enD } : undefined });

const X = AREX.express, A = AREX.allStop;

const DAY1: Day = {
  id: 1,
  title: { ko: "도착, 이동, 체크인, 저녁", en: "Land, ride, check in, eat" },
  tagline: { ko: "게이트에서 침대까지 약 90분.", en: "From the gate to your bed, in about 90 minutes." },
  stops: 4, walk: 30,
  blocks: [
    b("15:40", "입국 심사를 마치고 짐 찾기", "Clear immigration, then pick up your bags", "여권과 입국신고서를 손에 들고.", "Passport and arrival card in your hand."),
    b("16:10", "티머니 카드 사기", "Buy a T-money card", "도착층 편의점 (터미널에 따라 1층 또는 지하 1층). 카드 ₩3,000~5,000, 충전 ₩20,000.", "Convenience store in the arrival hall (1F or B1). Card ₩3,000–5,000, then top up ₩20,000."),
    b("16:25", "에스컬레이터로 지하 1층", "Take the escalator down to B1", "「공항철도」 표지판을 따라가세요.", "Follow the \"Airport Railroad\" signs."),
    b("16:40", "공항철도 직통열차로 서울역", "Ride the AREX express to Seoul Station",
      `${won(X.fare)} · T1 ${X.minT1}분 / T2 ${X.minT2}분. 창구에서 표를 사세요. 교통카드는 안 됩니다.`,
      `${won(X.fare)} (about $${usd(X.fare)}) · ${X.minT1} min from T1 / ${X.minT2} min from T2. Buy a ticket at the counter. Your card does not work here.`),
    b("17:35", "4호선으로 갈아타고 두 정거장", "Transfer to Line 4. Two stops to Myeong-dong", "서울역 → 회현 → 명동.", "Seoul Station → Hoehyeon → Myeong-dong."),
    b("18:00", "체크인, 짐 내려놓기", "Check in. Drop your bags"),
    b("19:00", "명동에서 저녁", "Eat dinner in Myeong-dong"),
    b("20:30", "청계천 따라 걷기", "Walk along Cheonggyecheon stream"),
    b("21:30", "숙소로 돌아와 자기", "Back to the hotel. Sleep", "시차는 진짜입니다.", "Jet lag is real.")
  ],
  next: { ko: "2일차는 09:00에 시작합니다. 알람을 맞추세요.", en: "Day 2 starts at 09:00. Set an alarm." },
  caution: {
    ko: `22:00 넘어 도착했다면 직통은 건너뛰고 일반열차로. T1 막차 ${A.lastFromT1}. 그보다 늦으면 심야버스 N6701 (${NIGHT_BUS.n6701T1}, T1 1층 3B) 또는 택시.`,
    en: `Landed after 22:00? Skip the express. Take the all-stop train — last one from T1 at ${A.lastFromT1}. Later than that: night bus N6701 (${NIGHT_BUS.n6701T1}, T1 1F 3B) or a taxi.`
  },
  rain: { ko: "청계천 대신 숙소 근처 편의점·약국만 둘러보고 쉬기", en: "Skip the stream; check the store and pharmacy near your hotel, then rest" },
  cost: {
    ko: `직통 ${won(X.fare)} + 지하철 ${won(SUBWAY_FARE)} = 약 ₩14,550 (약 $${usd(X.fare + SUBWAY_FARE)}). 카드값·충전액은 잔액으로 남습니다.`,
    en: `Express ${won(X.fare)} + subway ${won(SUBWAY_FARE)} = about ₩14,550 ($${usd(X.fare + SUBWAY_FARE)}). The card and top-up stay on your card.`
  },
  tips: {
    ko: ["도착 전에 네이버 지도나 카카오맵을 깔아 두세요. 한국에선 구글 지도로 길 찾기가 잘 안 됩니다.", `제2터미널(T2) 도착이면 공항버스는 승차권이 꼭 필요합니다 (T1만 현금·교통카드 가능).`, `짐이 크면 6015번 버스가 명동까지 갑니다 (${won(BUS.fare)}, T1 ${BUS.b6015.firstT1}~${BUS.b6015.lastT1}).`],
    en: ["Install Naver Map or KakaoMap before you land. Google Maps directions are weak in Korea.", "Landing at T2? Airport buses need a ticket there (only T1 takes cash or cards).", `Big bags? Bus 6015 stops in Myeong-dong (${won(BUS.fare)}, T1 ${BUS.b6015.firstT1}–${BUS.b6015.lastT1}).`]
  }
};

const DAY2: Day = {
  id: 2,
  title: { ko: "옛 서울", en: "Old Seoul" },
  tagline: { ko: "아침엔 궁궐, 밤엔 시장에서 소주.", en: "Palaces in the morning. Market soju at night." },
  stops: 6, walk: 40,
  blocks: [
    b("09:00", "4호선 충무로에서 3호선으로 경복궁역", "Take Line 4 to Chungmuro, then Line 3 to Gyeongbokgung", "두 번 타고 약 15분, 요금은 한 번.", "Two trains, about 15 minutes, one fare."),
    b("09:30", "경복궁 둘러보기", "Walk through Gyeongbokgung Palace",
      `${won(PALACE.gyeongbokgung.fee)} · 겨울 입장 마감 ${PALACE.gyeongbokgung.lastEntryWinter} · 화요일 휴무.`,
      `${won(PALACE.gyeongbokgung.fee)} · last entry ${PALACE.gyeongbokgung.lastEntryWinter} in winter · closed Tuesdays.`),
    b("10:00", "광화문 수문장 교대식 보기", "Watch the guard change at Gwanghwamun", "무료. 화요일엔 없습니다.", "Free. Not on Tuesdays."),
    b("11:30", "북촌 한옥마을까지 15분 걷기", "Walk 15 minutes to Bukchon Hanok Village", "사람이 사는 곳입니다. 조용히.", "People live here. Keep your voice down."),
    b("13:00", "인사동에서 점심", "Eat lunch in Insadong"),
    b("15:00", "익선동 골목에서 커피", "Drink coffee in the Ikseondong alleys"),
    b("17:00", "광장시장 분위기 즐기기", "Soak up Gwangjang Market", "빈대떡 한 장이면 충분해요. 비싸고 양이 적다는 후기가 많아, 한두 접시만 먹고 저녁은 종로 포차에서.", "One bindaetteok is enough. Many say the stalls are pricey for the size, so have a plate or two, then eat at a Jongno tent bar."),
    b("19:30", "걸어서, 또는 종로5가역 1호선으로 돌아오기", "Walk back, or take Line 1 from Jongno 5-ga")
  ],
  next: { ko: "첫 소맥은 여기서. 시장은 현금이 편합니다.", en: "Try your first somaek here. Cash is easier at the market." },
  caution: { ko: "화요일엔 경복궁이 닫습니다. 그날이면 2일차를 덕수궁으로 바꿔 드립니다.", en: "Tuesday? The palace is closed. We move Day 2 to Deoksugung for you." },
  rain: { ko: "북촌 대신 국립민속박물관 (경복궁 안, 무료)", en: "The National Folk Museum (inside the palace grounds, free)" },
  cost: { ko: "지하철 약 ₩3,100 + 경복궁 ₩3,000 + 점심·시장 = 약 ₩33,000~40,000 (약 $24~30).", en: "Subway about ₩3,100 + palace ₩3,000 + food = about ₩33,000–40,000 ($24–30)." },
  tips: {
    ko: ["경복궁 입장 마감이 겨울엔 16:00라 오전에 가는 게 안전합니다.", "북촌 일부 골목은 관람 시간 제한이 있습니다. 표지판을 따르세요."],
    en: ["Winter last entry is 16:00, so go in the morning.", "Some Bukchon lanes have visiting hours. Follow the signs."]
  }
};

/** 월요일 도착 → 2일차가 화요일 → 경복궁 대신 덕수궁 */
export const DAY2_SWAP: Day = {
  ...DAY2,
  title: { ko: "덕수궁과 정동길", en: "Deoksugung and Jeongdong" },
  tagline: { ko: "경복궁이 쉬는 날. 대신 열려 있는 궁으로.", en: "Gyeongbokgung rests today. We go where the gates are open." },
  stops: 4, walk: 35,
  blocks: [
    b("09:30", "덕수궁 둘러보기", "Walk Deoksugung Palace", `${won(PALACE.deoksugung.fee)} · 화요일에도 엽니다 · ${PALACE.deoksugung.hours}.`, `${won(PALACE.deoksugung.fee)} · open Tuesdays · ${PALACE.deoksugung.hours}.`),
    b("11:30", "정동길 걷기", "Walk Jeongdong-gil", "옛 외교관 거리.", "The old diplomatic street."),
    b("13:00", "시청 근처에서 점심", "Lunch near City Hall"),
    b("15:00", "1호선으로 종로5가", "Ride Line 1 to Jongno 5-ga"),
    b("17:00", "광장시장에서 먹고 마시기", "Eat and drink at Gwangjang Market", "소맥 첫 수업은 그대로.", "Same somaek lesson.")
  ],
  caution: undefined,
  rain: { ko: "덕수궁 산책 대신 국립중앙박물관 (실내, 무료)", en: "The National Museum of Korea (indoors, free)" },
  cost: { ko: "지하철 약 ₩3,100 + 덕수궁 ₩1,000 + 점심·시장 = 약 ₩30,000~37,000.", en: "Subway about ₩3,100 + palace ₩1,000 + food = about ₩30,000–37,000." }
};

const DAY3: Day = {
  id: 3,
  title: { ko: "동쪽, 새로운 서울", en: "East side, new Seoul" },
  tagline: { ko: "옛 공장, 새 커피, 밤 아홉 시의 마이크.", en: "Old factories, new coffee, one microphone at nine." },
  stops: 5, walk: 35,
  blocks: [
    b("10:00", "동대문디자인플라자(DDP) 걷기", "Walk the Dongdaemun Design Plaza", "무료. 건물이 곧 전시입니다.", "Free. The building is the exhibit."),
    b("11:30", "2호선으로 성수", "Ride Line 2 to Seongsu", "커피집은 간판보다 줄을 보고 고르세요.", "Pick a coffee shop by the line, not the brand."),
    b("14:00", "서울숲 걷기", "Walk through Seoul Forest", "무료. 사슴 우리 옆에 앉아 보세요.", "Free. Sit by the deer field."),
    b("17:00", "을지로 골목 노포에서 한잔", "Find a tent bar in Euljiro", "공구 상가 뒤 골목 안쪽에 있습니다.", "Look in the alleys behind the tool shops."),
    b("21:00", "코인노래방에서 노래", "Sing at a coin noraebang", "아무도 안 듣습니다. 그게 핵심입니다.", "No one is listening. That is the point.")
  ],
  next: { ko: "4일차는 늦게 시작합니다. 푹 자세요.", en: "Day 4 starts late. Sleep in." },
  caution: { ko: "을지로는 큰길에서 보면 닫힌 것 같지만, 골목 안은 열려 있습니다.", en: "Euljiro looks closed from the main road. It is not." },
  rain: { ko: "서울숲 대신 DDP 실내 전시와 성수 실내 카페", en: "DDP's indoor halls and a Seongsu café" },
  cost: { ko: "지하철 약 ₩4,650 + 커피 + 을지로 + 노래방 = 약 ₩32,000~45,000 (약 $24~33).", en: "Subway about ₩4,650 + coffee + Euljiro + karaoke = about ₩32,000–45,000 ($24–33)." },
  tips: {
    ko: ["코인노래방 가격은 가게마다 다릅니다 (한 곡 약 ₩500부터).", "DDP 전시는 자주 바뀌어 이름을 적지 않았습니다."],
    en: ["Coin karaoke prices vary (from about ₩500 a song).", "DDP exhibitions change often, so we do not name them."]
  }
};

const DAY4: Day = {
  id: 4,
  title: { ko: "K-컬처의 날", en: "K-culture day" },
  tagline: { ko: "오후엔 버스킹, 밤엔 삼겹살.", en: "Busking in the afternoon, pork belly at night." },
  stops: 4, walk: 35,
  blocks: [
    b("11:00", "홍대 큰길 걷기", "Walk Hongdae's main street", "댄스 커버 공연은 점심 뒤부터.", "Dance covers start after lunch."),
    b("14:00", "경의선숲길 따라 연남동까지", "Follow the Gyeongui Line Forest Park to Yeonnam-dong", "한 줄로 쭉. 지도 필요 없습니다.", "One straight walk. No map needed."),
    b("17:30", "마포에서 삼겹살 굽기", "Grill pork belly in Mapo", "1인 ₩15,000~20,000. 「삼겹살 2인분이요」.", "₩15,000–20,000 a person. Say \"samgyeopsal, two.\""),
    b("20:00", "버스로 망원한강공원", "Take a bus to Mangwon Hangang Park", "편의점 라면을 사서 그 자리에서 끓여 드세요.", "Buy ramen at the convenience store. Cook it there.")
  ],
  next: { ko: "5일차는 일찍 나갑니다. 휴대폰을 충전하세요.", en: "Day 5 leaves early. Charge your phone." },
  caution: { ko: "주말 밤 홍대는 아주 붐빕니다. 일찍 가거나 늦게 가세요.", en: "Weekend nights in Hongdae are packed. Go early or go late." },
  rain: { ko: "한강 대신 망원시장 골목", en: "The Mangwon Market alleys" },
  cost: { ko: "교통 약 ₩4,650 + 고기 ₩15,000~20,000 + 편의점 = 약 ₩25,000~30,000 (약 $19~22).", en: "Transit about ₩4,650 + pork ₩15,000–20,000 + store snacks = about ₩25,000–30,000 ($19–22)." },
  tips: {
    ko: ["12월 한강은 춥습니다. 따뜻하게 입거나 시장 골목으로 바꾸세요.", "일행과 헤어질 때를 대비해 만날 시간·장소를 먼저 정하세요."],
    en: ["The river is cold in December. Dress warm, or swap for the market.", "Agree on a meeting time and place before the crowds."]
  }
};

const DAY5: Day = {
  id: 5,
  title: { ko: "수원 당일치기", en: "Day trip to Suwon" },
  tagline: { ko: "서울역에서 35분, 성곽 도시.", en: "A fortress city, 35 minutes from Seoul Station." },
  stops: 5, walk: 40,
  blocks: [
    b("08:00", "숙소에서 서울역으로", "Leave the hotel for Seoul Station"),
    b("08:12", "KTX로 수원", "Take the KTX to Suwon", `약 ₩${UNVERIFIED.ktxSuwon} · ${UNVERIFIED.ktxMin}분 · 하루 네 편뿐. 놓치면 무궁화호나 1호선.`, `About ₩${UNVERIFIED.ktxSuwon} · ${UNVERIFIED.ktxMin} min · only four trains a day. Missed it? Mugunghwa train or Line 1.`),
    b("09:00", "화성행궁 둘러보기", "Tour Hwaseong Haenggung", `${won(PALACE.haenggung.fee)} · ${PALACE.haenggung.hours} · 연중무휴.`, `${won(PALACE.haenggung.fee)} · ${PALACE.haenggung.hours} · open every day.`),
    b("11:00", "성곽 걷기", "Walk the fortress wall", "무료. 팔달문에서 오르막으로.", "Free. Start at Paldalmun and go uphill."),
    b("13:00", "수원 왕갈비로 점심", "Eat Suwon wang-galbi for lunch"),
    b("15:00", "서울로 돌아오기", "Return to Seoul", "돌아오는 열차 시각은 수원역에서 코레일 앱으로 확인하세요.", "Check return times in the Korail app at Suwon Station."),
    b("17:00", "남산 케이블카, 또는 25분 걸어 오르기", "Ride the Namsan cable car, or walk up 25 minutes", "케이블카 왕복 ₩15,000 (10:00~23:00). YTN서울타워(옛 N서울타워) 전망대는 2027년 1~3월 공사로 쉽니다. 남산 산책길 노을과 타워 1~4층 카페는 그대로예요.", "Cable car ₩15,000 return (10:00–23:00). YTN Seoul Tower (formerly N Seoul Tower): the observation deck is closed for renovation Jan–Mar 2027. The Namsan trail sunset and the plaza cafés stay open."),
    b("19:00", "명동 근처에서 저녁", "Dinner near Myeong-dong")
  ],
  next: { ko: "6일차는 쇼핑하는 날. 여권을 챙기세요.", en: "Day 6 is your shopping day. Bring your passport." },
  caution: { ko: "서울→수원 KTX는 평일 하루 네 편입니다. 성곽을 걷기 전에 돌아올 시간을 확인하세요.", en: "KTX Seoul → Suwon runs four times on weekdays. Check your return before you walk the wall." },
  rain: { ko: "성곽 대신 수원화성박물관과 행궁 실내 (통합권)", en: "The Suwon Hwaseong Museum and the palace halls (combo ticket)" },
  cost: { ko: "KTX 왕복 + 행궁 ₩2,000 + 점심 + 지하철 = 약 ₩45,000~55,000 (약 $33~41). KTX 요금은 아직 공식 확인 전입니다 (케이블카 왕복 ₩15,000은 12-22 확인).", en: "KTX return + palace ₩2,000 + lunch + subway = about ₩45,000–55,000 ($33–41)." },
  tips: {
    ko: ["화성행궁은 월요일에도 엽니다.", "근교가 부담되면 위의 「이날 바꾸기」로 KTX 없는 가까운 일정으로 바꿀 수 있어요."],
    en: ["Haenggung is open on Mondays too.", "Too much? Tap \"Swap this day\" above for an easier day with no KTX."]
  }
};

const DAY6: Day = {
  id: 6,
  title: { ko: "시장, 쇼핑, 강", en: "Market, shopping, river" },
  tagline: { ko: "사고, 환급받고, 먹고, 강가에서 마무리.", en: "Buy, refund, eat, and end at the water." },
  stops: 5, walk: 30,
  blocks: [
    b("10:00", "동대문에서 쇼핑", "Shop Dongdaemun", "세금 환급 창구에 여권이 필요합니다.", "Bring your passport for the tax refund desk."),
    b("13:00", "백화점 지하 식품관에서 점심", "Lunch at a department store food hall", "명동 롯데, 회현 신세계 지하. 맛과 값이 안정적입니다.", "Lotte in Myeong-dong or Shinsegae at Hoehyeon, basement floor. Reliable food, fair prices."),
    b("15:00", "통인시장 엽전 도시락", "Ride to Tongin Market for the coin lunchbox", "엽전 열 개를 사서 반찬을 담으세요.", "Buy ten old-style coins and fill a tray."),
    b("16:30", "반포한강공원 걷기", "Walk Banpo Hangang Park", "무지개분수는 4~10월에만 합니다.", "The rainbow fountain runs April to October only."),
    b("19:00", "강가에서 치맥", "Chicken and beer by the river", "「치맥」 = 치킨 + 생맥주.", "Ask for \"chimaek\" — fried chicken and draft beer.")
  ],
  next: { ko: "오늘 밤 짐을 싸세요. 7일차는 공항 길을 거꾸로 갑니다.", en: "Pack tonight. Day 7 reverses the airport route." },
  caution: { ko: "세금 환급은 여권과 영수증이 필요합니다. 매장을 나서기 전에 하세요.", en: "Tax refunds need your passport and the receipt. Do it before you leave the mall." },
  rain: { ko: "한강 대신 동대문 쇼핑몰과 DDP 야경", en: "The Dongdaemun malls and DDP at night" },
  cost: { ko: "지하철 약 ₩4,650 + 식품관 점심 + 엽전 + 치맥 = 약 ₩45,000~55,000 (약 $33~41).", en: "Subway about ₩4,650 + food-hall lunch + coins + chimaek = about ₩45,000–55,000 ($33–41)." },
  tips: {
    ko: ["숙소에서 멀어졌다 돌아오는 동선이라 산 물건을 들고 다닐 일이 적습니다.", "환급 최소 금액·한도는 매장 안내를 따르세요."],
    en: ["The route loops back to your hotel, so you carry less.", "Follow the store's rules for refund minimums."]
  }
};

const DAY7: Day = {
  id: 7,
  title: { ko: "출국", en: "Fly out" },
  tagline: { ko: "같은 길을 거꾸로.", en: "The same line, backwards." },
  stops: 2, walk: 15,
  blocks: [
    b("1", "체크아웃. 일찍 나가면 짐은 프런트에", "Check out. Leave your bags at the desk if you are early"),
    b("2", "공항철도 직통열차로 공항", "Ride the AREX express to the airport", `${won(X.fare)} · T1 ${X.minT1}분 / T2 ${X.minT2}분.`, `${won(X.fare)} · ${X.minT1} min to T1 / ${X.minT2} min to T2.`),
    b("3", "국제선은 3시간 전 도착", "Arrive three hours before an international flight"),
    b("4", "보안검색 전에 세금 환급", "Claim your tax refund before security"),
    b("5", "터미널은 기억 말고 항공권으로 확인", "Check your terminal on your ticket, not your memory", "T1과 T2는 15분 거리입니다.", "T1 and T2 are 15 minutes apart.")
  ],
  next: { ko: "아래 표에서 비행기 시간을 찾으세요.", en: "Pick your train from the table below." },
  caution: {
    ko: `10:00 전 비행기라면 택시, 또는 일반열차 첫차 ${A.firstFromSeoul}. 직통은 ${X.firstFromSeoul}에 시작합니다.`,
    en: `Flight before 10:00? Take a taxi, or the first all-stop train at ${A.firstFromSeoul}. The express starts at ${X.firstFromSeoul}.`
  },
  cost: { ko: `직통 ${won(X.fare)} / 일반 ${won(A.fareT1)}~${won(A.fareT2)} / 버스 ${won(BUS.fare)}.`, en: `Express ${won(X.fare)} / all-stop ${won(A.fareT1)}–${won(A.fareT2)} / bus ${won(BUS.fare)}.` },
  tips: {
    ko: ["직통열차 표는 전날 미리 사 두면 아침에 줄을 안 섭니다.", "서울역 지하 도심공항터미널에서 탑승 수속·짐 부치기·출국 심사까지 미리 할 수 있어요 (직통열차 표, 당일 출발, 참여 항공사만, 출발 약 3시간 20분 전 마감).", "잘못된 터미널에 내리면 셔틀로 15~18분 걸립니다."],
    en: ["Buy the express ticket the day before to skip the morning queue.", "The City Airport Terminal under Seoul Station lets you check in, drop bags and clear immigration before the train (express ticket, same-day flight, participating airlines; closes about 3h20m before departure).", "Wrong terminal? The shuttle takes 15–18 minutes."]
  },
  departTable: true
};

export const DAYS: Day[] = [DAY1, DAY2, DAY3, DAY4, DAY5, DAY6, DAY7];

/** 쉬는 날 (8일 넘게 머물 때 가운데에 넣는다). id 0 */
export const FREE_DAY: Day = {
  id: 0,
  title: { ko: "자유일", en: "Free day" },
  tagline: { ko: "쉬거나, 마음에 든 곳을 한 번 더.", en: "Rest, or go back to the place you liked." },
  stops: 0, walk: 0, blocks: [],
  next: { ko: "내일 일정은 아래에 있습니다.", en: "Tomorrow is below." },
  cost: { ko: "그날 쓰는 만큼.", en: "Whatever you spend." },
  tips: { ko: [], en: [] }
};

/**
 * 「이날 바꾸기」 (2026-12-22): 2~4일차의 대신 갈 일정 하나씩. 기본 코스는 그대로, 원하는 사람만 바꾼다.
 * 확인: 창덕궁 royal.khs.go.kr (12-22), 서울스카이 seoulsky.lotteworld.com (12-22),
 * 별마당도서관 무료·10:30~22:00 (여러 출처 일치), 봉은사 무료. 기획: plan/이날-바꾸기-기획.md
 */
const ALT2: Day = {
  ...DAY2,
  title: { ko: "조용한 궁궐의 날", en: "A quiet palace day" },
  tagline: { ko: "궁 하나를 천천히. 그다음 시장.", en: "One palace, slowly. Then the market." },
  stops: 4, walk: 35,
  blocks: [
    b("09:30", "창덕궁 둘러보기", "Walk through Changdeokgung Palace",
      `${won(PALACE.changdeokgung.fee)} · 겨울(11~1월) 입장 마감 ${PALACE.changdeokgung.lastEntryWinter} · 월요일 휴무.`,
      `${won(PALACE.changdeokgung.fee)} · last entry ${PALACE.changdeokgung.lastEntryWinter} in winter (Nov–Jan) · closed Mondays.`),
    b("11:30", "후원은 원하면 따로", "The Secret Garden, if you want it", `${won(PALACE.changdeokgung.gardenFee)} 더. 궁 입장권도 같이 필요해요.`, `${won(PALACE.changdeokgung.gardenFee)} more, on top of the palace ticket.`),
    b("13:00", "익선동 골목에서 점심", "Eat lunch in the Ikseondong alleys"),
    b("15:00", "종로3가역에서 1호선 한 정거장, 종로5가", "Ride Line 1 one stop, Jongno 3-ga to Jongno 5-ga"),
    b("17:00", "광장시장 분위기 즐기기", "Soak up Gwangjang Market", "빈대떡 한 장이면 충분해요. 비싸고 양이 적다는 후기가 많아, 한두 접시만 먹고 저녁은 종로 포차에서.", "One bindaetteok is enough. Many say the stalls are pricey for the size, so have a plate or two, then eat at a Jongno tent bar.")
  ],
  caution: { ko: "창덕궁은 월요일에 닫습니다. 2일차가 월요일이면 원래 코스가 나옵니다.", en: "Changdeokgung is closed on Mondays. If Day 2 is a Monday, you get the original plan." },
  cost: { ko: "지하철 약 ₩3,100 + 창덕궁 ₩3,000 + 점심·시장 = 약 ₩33,000~40,000 (약 $24~30).", en: "Subway about ₩3,100 + Changdeokgung ₩3,000 + food = about ₩33,000–40,000 ($24–30)." },
  tips: {
    ko: ["경복궁보다 사람이 적어 사진 찍기 좋습니다."],
    en: ["Fewer crowds than Gyeongbokgung. Better for photos."]
  }
};

const ALT3: Day = {
  ...DAY3,
  title: { ko: "높은 데서 보는 서울", en: "Seoul from the top" },
  tagline: { ko: "호숫가 산책, 그리고 500m 위로.", en: "A lake walk, then 500 meters up." },
  stops: 4, walk: 30,
  blocks: [
    b("10:30", "잠실역으로", "Ride to Jamsil Station", "명동에서 4호선 → 동대문역사문화공원에서 2호선.", "Line 4 from Myeong-dong, change to Line 2 at Dongdaemun History & Culture Park."),
    b("11:00", "석촌호수 한 바퀴", "Walk around Seokchon Lake", "무료.", "Free."),
    b("13:00", "롯데월드몰에서 점심", "Eat lunch at Lotte World Mall"),
    b("15:00", "서울스카이 전망대", "Go up the Seoul Sky observatory", `대인 ${won(SEOUL_SKY.fee)} · 보통 ${SEOUL_SKY.hours}, 표는 닫기 1시간 전까지. 날마다 다를 수 있어 공식 사이트를 보세요.`, `${won(SEOUL_SKY.fee)} for adults · usually ${SEOUL_SKY.hours}, tickets until an hour before closing. Hours can change, so check the official site.`),
    b("18:00", "명동으로 돌아와 저녁", "Back to Myeong-dong for dinner")
  ],
  caution: { ko: "흐린 날은 전망이 잘 안 보입니다. 표 사기 전에 하늘을 보세요.", en: "On cloudy days you may see very little. Look at the sky before you buy." },
  rain: { ko: "석촌호수 대신 롯데월드몰 실내", en: "Stay inside Lotte World Mall instead of the lake" },
  cost: { ko: "지하철 약 ₩3,100 + 서울스카이 ₩33,000 + 점심 = 약 ₩50,000~60,000 (약 $37~45).", en: "Subway about ₩3,100 + Seoul Sky ₩33,000 + lunch = about ₩50,000–60,000 ($37–45)." },
  tips: {
    ko: ["해 질 무렵에 올라가면 낮과 밤 풍경을 한 번에 봅니다."],
    en: ["Go up near sunset to see the city by day and by night."]
  }
};

const ALT4: Day = {
  ...DAY4,
  title: { ko: "책, 절, 쇼핑몰", en: "Books, a temple, a mall" },
  tagline: { ko: "거대한 서재와 천년 절. 비 와도 괜찮은 날.", en: "A giant library and an old temple. Fine in the rain." },
  stops: 3, walk: 25,
  blocks: [
    b("12:30", "2호선으로 삼성역", "Ride Line 2 to Samseong Station", "코엑스와 바로 이어져 있어요.", "It connects straight into COEX."),
    b("13:00", "별마당도서관", "See the Starfield Library", "무료 · 10:30~22:00.", "Free · 10:30–22:00."),
    b("15:00", "봉은사 걷기", "Walk Bongeunsa Temple", "무료. 코엑스 바로 건너편.", "Free. Right across from COEX."),
    b("17:00", "코엑스몰 구경하고 저녁", "Browse COEX Mall, then dinner")
  ],
  caution: { ko: "봉은사는 기도하는 곳입니다. 법당 안에서는 조용히.", en: "Bongeunsa is a working temple. Stay quiet inside the halls." },
  rain: { ko: "봉은사는 건너뛰고 코엑스몰 안에서", en: "Skip the temple and stay inside COEX Mall" },
  cost: { ko: "지하철 약 ₩3,100 + 저녁 = 약 ₩25,000~35,000 (약 $19~26).", en: "Subway about ₩3,100 + dinner = about ₩25,000–35,000 ($19–26)." },
  tips: {
    ko: ["별마당도서관은 사진 찍는 사람이 많아요. 일찍 가면 한산합니다."],
    en: ["The library is busy with photos. It is quieter earlier in the day."]
  }
};

/** 5일차 대신: 인천 차이나타운. 짜장면박물관 ₩1,000·09:00~18:00(입장 17:30)·월요일 휴관 = 인천시 누리집 (12-22). 서울역→인천역 시간은 공식 확인 전이라 「추정」 */
const ALT5: Day = {
  ...DAY5,
  title: { ko: "바닷가 차이나타운", en: "Chinatown by the sea" },
  tagline: { ko: "KTX 없이, 지하철 한 줄로 항구 동네까지.", en: "No KTX. One subway line to the port town." },
  stops: 4, walk: 40,
  blocks: [
    b("09:30", "서울역에서 1호선 인천행 타기", "Take Line 1 from Seoul Station toward Incheon", `종점 인천역까지 약 1시간 (추정). 교통카드 ${won(SUBWAY_FARE)}부터, 거리만큼 더. 1호선은 구로에서 갈라지니 「인천」 행인지 꼭 보세요.`, `To the last stop, Incheon. About an hour (estimate). From ${won(SUBWAY_FARE)} on your card, more by distance. Line 1 splits at Guro, so check the train says "Incheon."`),
    b("10:40", "역 앞 차이나타운 걷기", "Walk Chinatown, right outside the station"),
    b("12:00", "짜장면으로 점심", "Eat jjajangmyeon for lunch", "한국식 짜장면이 시작된 동네예요.", "This is where Korean-style jjajangmyeon began."),
    b("13:30", "짜장면박물관", "Visit the Jajangmyeon Museum", `${won(JAJANG_MUSEUM.fee)} · ${JAJANG_MUSEUM.hours} (입장 ${JAJANG_MUSEUM.lastEntry}) · 월요일 휴관.`, `${won(JAJANG_MUSEUM.fee)} · ${JAJANG_MUSEUM.hours} (last entry ${JAJANG_MUSEUM.lastEntry}) · closed Mondays.`),
    b("15:00", "송월동 동화마을 걷기", "Walk Songwol-dong Fairy Tale Village"),
    b("16:30", "1호선으로 서울 돌아오기", "Ride Line 1 back to Seoul")
  ],
  caution: { ko: "짜장면박물관은 월요일에 닫습니다.", en: "The Jajangmyeon Museum is closed on Mondays." },
  rain: { ko: "골목 대신 짜장면박물관과 차이나타운 식당 안에서", en: "The museum and Chinatown restaurants instead of the lanes" },
  cost: { ko: "지하철 왕복(거리만큼) + 짜장면 + 박물관 ₩1,000 = 약 ₩20,000~30,000 (추정).", en: "Subway return (by distance) + jjajangmyeon + museum ₩1,000 = about ₩20,000–30,000 (estimate)." },
  tips: {
    ko: ["KTX 표를 미리 살 필요가 없어서, 아침에 마음대로 출발해도 돼요."],
    en: ["No train tickets to book, so leave whenever you wake up."]
  }
};

/** 바꿀 수 있는 날 */
export const ALT_DAYS: Record<number, Day> = { 2: ALT2, 3: ALT3, 4: ALT4, 5: ALT5 };

/** 고를 수 있는 여행 일수 */
export const MIN_TRIP = 1;
export const MAX_TRIP = 14;

/**
 * n일 코스: 7일 데이터에서 잘라 쓴다 (기획서 §9-1). 첫날 = 도착, 마지막 날 = 출국(7일차).
 * 8일 이상은 6일차 뒤에 자유일(0)을 넣는다.
 */
export function planIds(n: number): number[] {
  const d = Math.max(MIN_TRIP, Math.min(MAX_TRIP, Math.round(n)));
  if (d === 1) return [1];
  if (d >= 7) return [1, 2, 3, 4, 5, 6, ...Array(d - 7).fill(0), 7];
  // 2~6일: 도착 + 가운데 앞에서부터 + 출국
  return [1, ...[2, 3, 4, 5, 6].slice(0, d - 2), 7];
}

/** 예전 3·5·7일 주소와 저장 일정이 그대로 열리게 */
export const PLAN: Record<3 | 5 | 7, number[]> = { 3: planIds(3), 5: planIds(5), 7: planIds(7) };

/**
 * 도착 요일(0=일 … 6=토)에 맞춘 그날 코스. 월요일 도착이면 2일차(화)는 덕수궁.
 * alt = 「이날 바꾸기」를 눌렀을 때. 단 일요일 도착이면 2일차가 월요일이라 창덕궁이 닫혀 원래 코스.
 */
export function dayFor(id: number, arrivalDow: number | null, alt = false): { day: Day; swapped: boolean; alt: boolean } {
  if (id === 0) return { day: FREE_DAY, swapped: false, alt: false };
  if (alt && ALT_DAYS[id] && !(id === 2 && arrivalDow === 0)) return { day: ALT_DAYS[id], swapped: false, alt: true };
  const base = DAYS[id - 1];
  if (id === 2 && arrivalDow === 1) return { day: DAY2_SWAP, swapped: true, alt: false };
  return { day: base, swapped: false, alt: false };
}
