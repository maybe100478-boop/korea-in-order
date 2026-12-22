// 인천공항 → 숙소 권역 카드 10장. 원본: plan/외국인-관광-숙소권역-안내.md §3 (확인 2026-12-17).
// 카드 = 큰 단계 1~2개 + 줄 몇 개(빠른 길 · 싼 길 · 문 앞까지 · 택시 · 늦게 도착하면 · 참고). 없는 노선·정액은 만들지 않는다.
import { AREX, usd, won } from "./facts";
import type { Tx } from "./course";

export type RowKind = "fastest" | "cheapest" | "door" | "taxi" | "late" | "note";
export type Row = { kind: RowKind; label?: Tx; text: Tx; warn?: boolean };
export type Area = { id: string; name: Tx; naver: string; steps: { title: Tx; detail?: Tx }[]; rows: Row[]; next: Tx };

const X = AREX.express, A = AREX.allStop;
const BUS = 17000, KLIMO = 18000, SUB = 1550;
const $ = (krw: number) => `${won(krw)} (약 $${usd(krw)})`;
const $e = (krw: number) => `${won(krw)} (about $${usd(krw)})`;

const tx = (ko: string, en: string): Tx => ({ ko, en });
const step = (ko: string, en: string, koD?: string, enD?: string) => ({ title: tx(ko, en), detail: koD && enD ? tx(koD, enD) : undefined });
const row = (kind: RowKind, ko: string, en: string, extra: Partial<Row> = {}): Row => ({ kind, text: tx(ko, en), ...extra });

const EXPRESS = step("공항철도 직통열차로 서울역", "Take the AREX express to Seoul Station",
  `${$(X.fare)} · T1 ${X.minT1}분 / T2 ${X.minT2}분. 표는 지하 1층 창구에서. 교통카드로는 못 탑니다.`,
  `${$e(X.fare)} · ${X.minT1} min from T1 / ${X.minT2} min from T2. Buy your ticket at B1. Your card will not work on the express.`);
const ALLSTOP_FARE_KO = `${won(A.fareT1)}(T1) / ${won(A.fareT2)}(T2)`;
const ALLSTOP_FARE_EN = `${won(A.fareT1)} (T1) / ${won(A.fareT2)} (T2)`;
const METER = row("taxi", "이 지역은 정액이 없어 미터로만: 약 ₩65,000~75,000 + 통행료 (추정).", "Meter only here: about ₩65,000–75,000 plus tolls (estimate).");

export const AREAS: Area[] = [
  {
    id: "myeongdong", name: tx("명동", "Myeongdong"), naver: "명동역",
    steps: [EXPRESS, step("4호선으로 갈아타고 두 정거장", "Change to Line 4. Two stops to Myeongdong", `${$(SUB)}. 서울역 → 회현 → 명동.`, `${$e(SUB)}. Seoul Station → Hoehyeon → Myeongdong.`)],
    rows: [
      row("cheapest", `일반열차로 서울역 ${ALLSTOP_FARE_KO}, 그다음 4호선 두 정거장. T1 막차 ${A.lastFromT1}.`, `All-stop train to Seoul Station, ${ALLSTOP_FARE_EN}. Then Line 4, two stops. Last from T1 ${A.lastFromT1}.`),
      row("door", `6015번 버스가 명동에 섭니다. ${$(BUS)}, 60~90분. 승차장 T1 5번 · T2 28번.`, `Bus 6015 stops in Myeongdong. ${$e(BUS)}, 60–90 min. T1 stand 5 · T2 stand 28.`),
      row("taxi", `정액 ${$(85000)}, 통행료 포함. 미터는 ₩65,000~75,000 + 통행료. 택시 타는 곳 T1 4C.`, `Flat fare ${$e(85000)}, tolls included. Meter runs ₩65,000–75,000 plus tolls. Taxi stand: T1 4C.`),
      row("late", `23:00 넘어 도착했다면 심야버스 N6701 (T1 3B 23:50 · T2 23:30, ${won(KLIMO)}). 을지로입구에서 내려 10분 걷기. 놓치면 정액 택시 ${won(85000)}.`, `Landed after 23:00? Night bus N6701: T1 stand 3B at 23:50, T2 at 23:30, ${won(KLIMO)}. Get off at Euljiro 1-ga, a ten-minute walk. Missed it? Flat-fare taxi ${won(85000)}.`)
    ],
    next: tx("짐을 내려놓으세요. 저녁은 문밖에 있습니다.", "Drop your bags. Dinner is outside the door.")
  },
  {
    id: "seoul_station", name: tx("서울역·회현", "Seoul Station / Hoehyeon"), naver: "서울역",
    steps: [step("공항철도 직통열차로 서울역까지", "Ride the AREX express straight to Seoul Station", `${$(X.fare)} · T1 ${X.minT1}분 / T2 ${X.minT2}분. 내리는 곳이 곧 도착지. 갈아탈 필요 없습니다.`, `${$e(X.fare)} · ${X.minT1} min from T1 / ${X.minT2} min from T2. The station is the destination. No transfer.`),
      step("회현이면 4호선 한 정거장 더", "Staying near Hoehyeon? One more stop on Line 4", `${$(SUB)}. 호텔 출구 번호로 나가세요.`, `${$e(SUB)}. Exit by your hotel's exit number.`)],
    rows: [
      row("cheapest", `일반열차 ${ALLSTOP_FARE_KO}, 59~66분. T1 막차 ${A.lastFromT1}.`, `All-stop train, ${ALLSTOP_FARE_EN}. 59–66 min. Last from T1 ${A.lastFromT1}.`),
      row("door", `6001번 버스가 서울역에 섭니다. ${$(BUS)}. 승차장 T1 5번 · T2 29번. 서울역 환승센터 정류장을 이용하세요.`, `Bus 6001 stops at Seoul Station. ${$e(BUS)}. T1 stand 5 · T2 stand 29. Use the bus transfer center stop.`),
      row("taxi", `정액 ${$(85000)}, 통행료 포함.`, `Flat fare ${$e(85000)}, tolls included.`),
      row("late", `23:00 넘어 도착했다면 N6701 (T1 3B, 23:50, ${won(KLIMO)}). 서울역까지 약 1시간 (추정).`, `Landed after 23:00? N6701 leaves T1 stand 3B at 23:50. ${won(KLIMO)}. Seoul Station in about an hour (estimate).`)
    ],
    next: tx("호텔까지 걸어가세요. 대부분 10분 안입니다.", "Walk to your hotel. Most are within ten minutes.")
  },
  {
    id: "dongdaemun", name: tx("동대문·을지로", "Dongdaemun / Euljiro"), naver: "동대문역사문화공원역",
    steps: [EXPRESS, step("4호선으로 갈아타고 네 정거장, 동대문역사문화공원", "Change to Line 4. Four stops to Dongdaemun H&C Park", `${$(SUB)}. DDP 역입니다.`, `${$e(SUB)}. That is the DDP stop.`)],
    rows: [
      row("cheapest", `일반열차로 서울역, 그다음 4호선. ${ALLSTOP_FARE_KO}. T1 막차 ${A.lastFromT1}.`, `All-stop train to Seoul Station, then Line 4. ${ALLSTOP_FARE_EN}. Last from T1 ${A.lastFromT1}.`),
      row("door", `6701번 버스가 을지로입구 롯데호텔 앞에 섭니다. ${$(KLIMO)}. 승차장 T1 3B · T2 18번.`, `Bus 6701 stops at Euljiro 1-ga, in front of Lotte. ${$e(KLIMO)}. T1 stand 3B · T2 stand 18.`),
      METER,
      row("late", `N6701이 이 지역에 딱 맞습니다. T1 3B, 23:50, ${won(KLIMO)}. 을지로입구까지 65분.`, `N6701 is the best bus for you. T1 stand 3B, 23:50. ${won(KLIMO)}. Euljiro 1-ga in 65 min.`)
    ],
    next: tx("체크인하고 야시장으로 걸어가세요.", "Check in, then walk to the night market.")
  },
  {
    id: "insadong", name: tx("인사동·종로", "Insadong / Jongno"), naver: "종로3가역",
    steps: [EXPRESS, step("1호선으로 갈아타고 두 정거장, 종각", "Change to Line 1. Two stops to Jonggak", `${$(SUB)}. 인사동까지 5분 걷기.`, `${$e(SUB)}. Walk five minutes into Insadong.`)],
    rows: [
      row("cheapest", `일반열차, 그다음 1호선. ${ALLSTOP_FARE_KO}. T1 막차 ${A.lastFromT1}.`, `All-stop train, then Line 1. ${ALLSTOP_FARE_EN}. Last from T1 ${A.lastFromT1}.`),
      row("door", `6002번 버스가 종로2가·종로3가에 섭니다. ${$(BUS)}. 승차장 T1 6A-1 · T2 30번.`, `Bus 6002 stops at Jongno 2-ga and 3-ga. ${$e(BUS)}. T1 stand 6A-1 · T2 stand 30.`),
      METER,
      row("late", `N6701로 을지로입구(65분), 그다음 택시. T1 3B, 23:50, ${won(KLIMO)}.`, `N6701 to Euljiro 1-ga (65 min), then a taxi. T1 stand 3B, 23:50. ${won(KLIMO)}.`)
    ],
    next: tx("짐을 내려놓고 찻집으로 걸어가세요.", "Drop your bags, then walk to a tea house.")
  },
  {
    id: "hongdae", name: tx("홍대·합정", "Hongdae / Hapjeong"), naver: "홍대입구역",
    steps: [step("공항철도 일반열차로 홍대입구역까지 바로", "Take the all-stop AREX train directly to Hongik Univ. Station", `${ALLSTOP_FARE_KO}, 약 $4. 59~66분. 갈아탈 필요 없습니다.`, `${ALLSTOP_FARE_EN}, about $4. 59–66 min. No transfer.`),
      step("합정이면 2호선 한 정거장 더", "Staying in Hapjeong? One more stop on Line 2")],
    rows: [
      row("note", "직통열차는 이 역에 서지 않습니다. 직통 표를 사지 마세요.", "The express skips this station. Do not buy the express ticket.", { warn: true }),
      row("door", `6002번 버스가 홍대·합정에 섭니다. ${$(BUS)}. 승차장 T1 6A-1 · T2 30번. 막차 23:29(T1) / 23:09(T2).`, `Bus 6002 stops at Hongdae and Hapjeong. ${$e(BUS)}. T1 stand 6A-1 · T2 stand 30. Last 23:29 (T1) / 23:09 (T2).`),
      row("taxi", `정액 ${$(75000)}, 통행료 포함.`, `Flat fare ${$e(75000)} to Hongdae, tolls included.`),
      row("late", `N6002 (T1 6A, 00:00, ${won(BUS)}). 홍대까지 45분.`, `N6002 leaves T1 stand 6A at 00:00. ${won(BUS)}. Hongdae in 45 minutes.`)
    ],
    next: tx("짐을 내려놓으세요. 거리는 새벽 2시까지 시끄럽습니다.", "Drop your bags. The street is loud until 2 a.m.")
  },
  {
    id: "gongdeok", name: tx("공덕·마포", "Gongdeok / Mapo"), naver: "공덕역",
    steps: [step("공항철도 일반열차로 공덕역까지", "Take the all-stop AREX train to Gongdeok Station", `${ALLSTOP_FARE_KO}, 약 $4. 59~66분. 갈아탈 필요 없습니다.`, `${ALLSTOP_FARE_EN}, about $4. 59–66 min. No transfer.`),
      step("마포면 5호선 한 정거장 더", "Staying in Mapo? One more stop on Line 5")],
    rows: [
      row("note", "직통열차는 공덕에 서지 않습니다.", "The express does not stop here.", { warn: true }),
      row("door", `6701번 버스가 공덕역·마포역에 섭니다. ${$(KLIMO)}. 승차장 T1 3B · T2 18번.`, `Bus 6701 stops at Gongdeok Station and Mapo Station. ${$e(KLIMO)}. T1 stand 3B · T2 stand 18.`),
      METER,
      row("late", `N6701이 50분 만에 마포역에 섭니다. T1 3B, 23:50, ${won(KLIMO)}.`, `N6701 stops at Mapo Station 50 minutes in. T1 stand 3B, 23:50, ${won(KLIMO)}.`)
    ],
    next: tx("짐을 내려놓으세요. 공덕은 골목마다 먹을 데가 있습니다.", "Drop your bags. Gongdeok has food on every corner.")
  },
  {
    id: "itaewon", name: tx("이태원·용산", "Itaewon / Yongsan"), naver: "이태원역",
    steps: [step("공항철도 일반열차로 공덕역까지", "Take the all-stop AREX train to Gongdeok Station", `${ALLSTOP_FARE_KO}, 약 $4. 59~66분.`, `${ALLSTOP_FARE_EN}, about $4. 59–66 min.`),
      step("6호선으로 갈아타고 네 정거장, 이태원", "Change to Line 6. Four stops to Itaewon", `${$(SUB)}. 같은 역, 다른 층.`, `${$e(SUB)}. Same station, different floor.`)],
    rows: [
      row("note", "이태원 가는 공항버스(6030)는 운행 중단입니다. 옛 정류장에서 기다리지 마세요.", "The direct airport bus to Itaewon (6030) is suspended. Do not wait at the old stop.", { warn: true }),
      row("door", `직통열차로 서울역 → 4호선 삼각지. 또는 4호선 신용산에서 6001번 버스 (${won(BUS)}).`, `Express to Seoul Station, then Line 4 to Samgakji. Or Line 4 to Sinyongsan and bus 6001 (${won(BUS)}).`, { label: tx("용산", "Yongsan") }),
      row("taxi", "이 지역은 미터로만: 약 ₩65,000~75,000 + 통행료 (추정). 호텔 이름을 한국어로 보여 주세요.", "Meter only: about ₩65,000–75,000 plus tolls (estimate). Show the driver your hotel name in Korean."),
      row("late", `이태원 가는 심야버스는 없습니다. N6701로 마포(50분), 그다음 택시. ${won(KLIMO)}.`, `There is no night bus to Itaewon. Take N6701 to Mapo (50 min), then a taxi. ${won(KLIMO)}.`)
    ],
    next: tx("체크인하세요. 이태원은 역에서 5분 거리입니다.", "Check in. Itaewon is a five-minute walk from the station.")
  },
  {
    id: "gangnam", name: tx("강남·역삼", "Gangnam / Yeoksam"), naver: "신논현역",
    steps: [step("6703번 버스로 강남까지 바로", "Take bus 6703. It goes straight to Gangnam", `${$(KLIMO)}, 60~90분. 승차장 T1 3B · T2 19번. 신논현·역삼·선릉·코엑스에 섭니다.`, `${$e(KLIMO)}, 60–90 min. T1 stand 3B · T2 stand 19. Stops: Sinnonhyeon, Yeoksam, Seolleung, COEX.`),
      step("갈아탈 필요 없습니다. 내릴 곳까지 앉아 가세요", "No transfer. Sit until your stop")],
    rows: [
      row("cheapest", `일반열차로 김포공항, 그다음 9호선 급행. ${ALLSTOP_FARE_KO} + 지하철 요금.`, `All-stop AREX to Gimpo Airport, then Line 9 express. ${ALLSTOP_FARE_EN} plus subway fare.`),
      row("taxi", `정액 ${$(90000)}, 통행료 포함. 모범택시는 ₩100,000~140,000.`, `Flat fare ${$e(90000)} to Gangnam, tolls included. Deluxe taxis run ₩100,000–140,000.`),
      row("late", `N6000 (T1 6A, 00:10, ${won(BUS)}). 강남고속버스터미널까지 70분.`, `N6000 leaves T1 stand 6A at 00:10. ${won(BUS)}. Gangnam Express Bus Terminal in 70 minutes.`)
    ],
    next: tx("체크인하세요. 카페는 자정까지 엽니다.", "Check in. Coffee is open until midnight.")
  },
  {
    id: "jamsil", name: tx("잠실·송파", "Jamsil / Songpa"), naver: "잠실역",
    steps: [step("6705A번 버스로 잠실 롯데월드까지 논스톱", "Take bus 6705A. It runs non-stop to Jamsil Lotte World", `${$(KLIMO)}. 승차장 T1 4A · T2 19번. 첫차 05:20(T1) / 05:00(T2), 하루 33번.`, `${$e(KLIMO)}. T1 stand 4A · T2 stand 19. First 05:20 (T1) / 05:00 (T2), 33 times a day.`),
      step("롯데월드호텔 정류장에서 호텔까지 걷기", "Walk to your hotel from the Lotte World Hotel stop")],
    rows: [
      row("cheapest", "이 버스가 이미 가장 합리적입니다. 지하철은 두 번 갈아타고 아끼는 돈도 적습니다.", "The bus is already the cheapest sensible ride. Subway needs two transfers and saves little."),
      row("taxi", `정액 ${$(95000)}, 통행료 포함.`, `Flat fare ${$e(95000)}, tolls included.`),
      row("late", `N6703 (T1 3B, 23:40, ${won(KLIMO)}). 잠실 롯데월드까지 70분.`, `N6703 leaves T1 stand 3B at 23:40. ${won(KLIMO)}. Jamsil Lotte World in 70 minutes.`)
    ],
    next: tx("체크인하세요. 타워 불빛은 밤 11시까지 켜져 있습니다.", "Check in. The tower is lit until 11 p.m.")
  },
  {
    id: "seongsu", name: tx("성수·왕십리", "Seongsu / Wangsimni"), naver: "성수역",
    steps: [step("6013번 버스로 성수까지 바로", "Take bus 6013 to Seongsu. No transfer", `${$(BUS)}. 승차장 T1 6A-2 · T2 25번. 성수 이마트나 성수119센터에서 내리세요.`, `${$e(BUS)}. T1 stand 6A-2 · T2 stand 25. Get off at Seongsu E-Mart or Seongsu 119 Center.`),
      step("정류장에서 성수역 출구까지 조금 걷기", "The stop is a short walk from Seongsu Station exits")],
    rows: [
      row("note", "왕십리는 바로 가는 버스가 없습니다. 6013번으로 성수, 그다음 택시 약 10분.", "Wangsimni has no direct bus. Take 6013 to Seongsu, then a taxi, about ten minutes.", { label: tx("왕십리", "Wangsimni") }),
      row("cheapest", "일반열차로 서울역, 4호선, 그다음 2호선. 두 번 갈아타고 지하철 약 25분.", "All-stop train to Seoul Station, Line 4, then Line 2. Two transfers, about 25 minutes on the subway."),
      METER,
      row("late", "성수 가는 심야버스는 없습니다. N6703으로 강변역(80분), 그다음 택시 10분.", "No night bus to Seongsu. Take N6703 to Gangbyeon (80 min), then a taxi 10 min.")
    ],
    next: tx("체크인하세요. 카페는 10시에 엽니다.", "Check in. The cafes open at ten.")
  }
];

export const areaById = (id: string | undefined) => AREAS.find(a => a.id === id) ?? null;
export const naverUrl = (keyword: string) => `https://map.naver.com/p/search/${encodeURIComponent(keyword)}`;
