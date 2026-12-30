// 첫 화면 「처음 가는 사람이 실제로 묻는 질문」 (유진님 12-25 결정: 레딧 느낌 시안 v3 → 사이트에).
// 숫자는 facts.ts 에서만 가져온다. 가짜 추천 수·댓글 수는 넣지 않는다.
import { AREX, BUS, PALACE, SUBWAY_FARE, usd, won } from "./facts";
import type { Lang } from "../i18n";

type L5 = Record<"en" | "ko" | "ja" | "zh" | "tw", string>;
export type HomeCard = { id: string; flair: L5; meta: L5; q: L5; a: L5; more?: L5[]; links: { href: string; label: L5 }[] };

const X = AREX.express, A = AREX.allStop;
const toMyeongdong = X.fare + SUBWAY_FARE;
const day = (d: string, l: keyof L5) => ({ Mon: { en: "Mondays", ko: "월요일", ja: "月曜", zh: "周一", tw: "週一" }, Tue: { en: "Tuesdays", ko: "화요일", ja: "火曜", zh: "周二", tw: "週二" } } as Record<string, L5>)[d][l];
const f = (fn: (l: keyof L5) => string): L5 => ({ en: fn("en"), ko: fn("ko"), ja: fn("ja"), zh: fn("zh"), tw: fn("tw") });

export const HOME_CARDS: HomeCard[] = [
  {
    id: "airport",
    flair: { en: "Airport", ko: "공항", ja: "空港", zh: "机场", tw: "機場" },
    meta: { en: "Official AREX timetable", ko: "공항철도 공식 시간표", ja: "空港鉄道の公式時刻表", zh: "机场铁路官方时刻表", tw: "機場鐵路官方時刻表" },
    q: { en: "I land at Incheon. What is the easiest way to my hotel in Myeongdong?", ko: "인천공항에 내려요. 명동 숙소까지 제일 쉬운 길은?", ja: "仁川空港に着きます。明洞のホテルまでいちばん簡単な行き方は？", zh: "我在仁川机场落地。去明洞酒店最简单的方法是？", tw: "我在仁川機場落地。去明洞飯店最簡單的方法是？" },
    a: f(l => ({
      en: `AREX Express to Seoul Station (${X.minT1} min from T1, ${X.minT2} from T2), then Line 4, two stops. About ${won(toMyeongdong)} ($${usd(toMyeongdong)}).`,
      ko: `공항철도 직통열차로 서울역(T1 ${X.minT1}분, T2 ${X.minT2}분), 4호선으로 두 정거장. 약 ${won(toMyeongdong)}.`,
      ja: `空港鉄道の直通列車でソウル駅へ（第1ターミナルから${X.minT1}分、第2から${X.minT2}分）、4号線で2駅。約${won(toMyeongdong)}。`,
      zh: `坐机场铁路直达列车到首尔站（T1 ${X.minT1}分钟，T2 ${X.minT2}分钟），换4号线坐两站。约${won(toMyeongdong)}。`,
      tw: `搭機場鐵路直達列車到首爾站（T1 ${X.minT1}分鐘，T2 ${X.minT2}分鐘），轉4號線坐兩站。約${won(toMyeongdong)}。`
    }[l])),
    more: [
      f(l => ({ en: `Express ${won(X.fare)} · first train from Seoul Station ${X.firstFromSeoul}, last from T1 ${X.lastFromT1}`, ko: `직통열차 ${won(X.fare)} · 서울역 첫차 ${X.firstFromSeoul}, T1 막차 ${X.lastFromT1}`, ja: `直通列車 ${won(X.fare)}・ソウル駅の始発 ${X.firstFromSeoul}、T1の最終 ${X.lastFromT1}`, zh: `直达列车 ${won(X.fare)}・首尔站首班 ${X.firstFromSeoul}，T1末班 ${X.lastFromT1}`, tw: `直達列車 ${won(X.fare)}・首爾站首班 ${X.firstFromSeoul}，T1末班 ${X.lastFromT1}` }[l])),
      f(l => ({ en: `Cheaper: all-stop train ${won(A.fareT1)} (T1)`, ko: `더 싸게: 일반열차 ${won(A.fareT1)} (T1)`, ja: `安く：一般列車 ${won(A.fareT1)}（T1）`, zh: `更便宜：普通列车 ${won(A.fareT1)}（T1）`, tw: `更便宜：普通列車 ${won(A.fareT1)}（T1）` }[l])),
      f(l => ({ en: `Heavy bags? Airport bus ${won(BUS.fare)}, no stairs`, ko: `짐이 많으면 공항버스 ${won(BUS.fare)}, 계단 없음`, ja: `荷物が多いなら空港バス ${won(BUS.fare)}、階段なし`, zh: `行李多？机场巴士 ${won(BUS.fare)}，不用爬楼梯`, tw: `行李多？機場巴士 ${won(BUS.fare)}，不用爬樓梯` }[l]))
    ],
    links: [{ href: "airport/myeongdong/", label: { en: "Step by step for 10 hotel areas", ko: "숙소 지역 10곳 길 안내", ja: "ホテルのエリア10か所の行き方", zh: "10个住宿区的走法", tw: "10個住宿區的走法" } }]
  },
  {
    id: "plan",
    flair: { en: "Itinerary", ko: "일정", ja: "プラン", zh: "行程", tw: "行程" },
    meta: { en: "7 days, already in order", ko: "7일, 순서까지 정해 둠", ja: "7日間、順番まで決めてあります", zh: "7天，顺序都排好了", tw: "7天，順序都排好了" },
    q: { en: "It is my first time. What should I actually do each day?", ko: "처음이에요. 날마다 뭘 하면 되나요?", ja: "はじめてです。毎日なにをすればいい？", zh: "第一次来。每天到底该做什么？", tw: "第一次來。每天到底該做什麼？" },
    a: { en: "One plan, already decided: palaces on day 2, the east side on day 3, Suwon on day 5, fly out on day 7. Only 5 or 3 days? There are shorter versions.", ko: "이미 정해 둔 한 가지 일정: 2일째 궁궐, 3일째 동쪽 동네, 5일째 수원, 7일째 출국. 5일·3일짜리도 있어요.", ja: "決めてある1つのプラン：2日目は王宮、3日目は東の街、5日目は水原、7日目に帰国。5日・3日版もあります。", zh: "一个已经排好的行程：第2天古宫，第3天东边街区，第5天水原，第7天回国。也有5天、3天版。", tw: "一個已經排好的行程：第2天古宮，第3天東邊街區，第5天水原，第7天回國。也有5天、3天版。" },
    links: [{ href: "seoul-itinerary/", label: { en: "See the 7 days", ko: "7일 일정 보기", ja: "7日間を見る", zh: "看7天行程", tw: "看7天行程" } }]
  },
  {
    id: "route",
    flair: { en: "Route", ko: "동선", ja: "ルート", zh: "路线", tw: "路線" },
    meta: { en: "Map, nights and budget per day", ko: "지도·박 수·하루 예산", ja: "地図・泊数・1日の予算", zh: "地图、住几晚、每天预算", tw: "地圖、住幾晚、每天預算" },
    q: { en: "Two weeks or more. Which cities, in what order, and how many nights each?", ko: "2주 넘게 가요. 어느 도시를 어떤 순서로, 며칠씩?", ja: "2週間以上。どの都市を、どの順番で、何泊ずつ？", zh: "两周以上。去哪些城市、什么顺序、各住几晚？", tw: "兩週以上。去哪些城市、什麼順序、各住幾晚？" },
    a: { en: "Tap the cities you want on a map of Korea. We draw the shortest order from your airport, split your nights, and show what your budget means per day.", ko: "한국 지도에서 가고 싶은 도시를 누르세요. 도착 공항부터 가장 짧은 순서로 선을 긋고, 박 수를 나누고, 예산이 하루 얼마인지 보여 드려요.", ja: "韓国の地図で行きたい都市をタップ。空港からいちばん短い順番で線を引き、泊数を分け、予算が1日いくらになるかを表示します。", zh: "在韩国地图上点你想去的城市。我们从你的机场按最短顺序连线、分配住几晚，并显示预算折合每天多少。", tw: "在韓國地圖上點你想去的城市。我們從你的機場按最短順序連線、分配住幾晚，並顯示預算折合每天多少。" },
    links: [{ href: "/plan-route/", label: { en: "Plan my route on the map", ko: "지도로 동선 짜기", ja: "地図でルートを作る", zh: "在地图上排路线", tw: "在地圖上排路線" } }, { href: "ktx-from-seoul-busan-gyeongju/", label: { en: "KTX times and booking", ko: "KTX 시간·예매", ja: "KTXの時間と予約", zh: "KTX时间和订票", tw: "KTX時間和訂票" } }]
  },
  {
    id: "before",
    flair: { en: "Before you fly", ko: "출발 전", ja: "出発前", zh: "出发前", tw: "出發前" },
    meta: { en: "Official sites only", ko: "공식 사이트만", ja: "公式サイトのみ", zh: "只看官方网站", tw: "只看官方網站" },
    q: { en: "Do I need to fill in anything before I fly?", ko: "가기 전에 미리 낼 게 있나요?", ja: "出発前に出すものはある？", zh: "出发前要填什么吗？", tw: "出發前要填什麼嗎？" },
    a: { en: "Submit the e-Arrival Card in the 3 days before you land. It is free: a site asking for payment is fake. Check if you need a K-ETA.", ko: "도착 3일 안에 전자입국신고서(e-Arrival Card)를 내세요. 무료예요. 돈 내라는 사이트는 가짜. K-ETA가 필요한지도 확인.", ja: "到着前3日以内に電子入国申告（e-Arrival Card）を。無料です。支払いを求めるサイトは偽物。K-ETAが必要かも確認。", zh: "落地前3天内提交电子入境卡（e-Arrival Card），免费。要你付钱的网站是假的。也确认是否需要K-ETA。", tw: "落地前3天內提交電子入境卡（e-Arrival Card），免費。要你付錢的網站是假的。也確認是否需要K-ETA。" },
    links: [{ href: "before-you-fly-korea/", label: { en: "The 4 things to do at home", ko: "집에서 할 4가지", ja: "家でやる4つのこと", zh: "在家要做的4件事", tw: "在家要做的4件事" } }]
  },
  {
    id: "palaces",
    flair: { en: "Palaces", ko: "궁궐", ja: "王宮", zh: "古宫", tw: "古宮" },
    meta: { en: "Royal Palaces and Tombs Center", ko: "궁능유적본부 확인", ja: "宮陵遺跡本部で確認", zh: "宫陵遗迹本部确认", tw: "宮陵遺跡本部確認" },
    q: { en: "Which palace is closed on which day?", ko: "어느 궁이 무슨 요일에 쉬어요?", ja: "どの王宮が何曜日に休み？", zh: "哪座宫哪天休息？", tw: "哪座宮哪天休息？" },
    a: f(l => ({
      en: `Gyeongbokgung closes on ${day(PALACE.gyeongbokgung.closed, "en")}. Changdeokgung and Deoksugung close on ${day(PALACE.changdeokgung.closed, "en")}.`,
      ko: `경복궁은 ${day(PALACE.gyeongbokgung.closed, "ko")}, 창덕궁·덕수궁은 ${day(PALACE.changdeokgung.closed, "ko")}에 쉬어요.`,
      ja: `景福宮は${day(PALACE.gyeongbokgung.closed, "ja")}、昌徳宮と徳寿宮は${day(PALACE.changdeokgung.closed, "ja")}が休み。`,
      zh: `景福宫${day(PALACE.gyeongbokgung.closed, "zh")}休息，昌德宫和德寿宫${day(PALACE.changdeokgung.closed, "zh")}休息。`,
      tw: `景福宮${day(PALACE.gyeongbokgung.closed, "tw")}休息，昌德宮和德壽宮${day(PALACE.changdeokgung.closed, "tw")}休息。`
    }[l])),
    links: [{ href: "seoul-palaces-tickets-closing-days/", label: { en: "Tickets and winter hours", ko: "요금과 겨울 시간", ja: "料金と冬の時間", zh: "门票和冬季时间", tw: "門票和冬季時間" } }]
  },
  {
    id: "kculture",
    flair: { en: "K-culture", ko: "K-컬처", ja: "K-カルチャー", zh: "K文化", tw: "K文化" },
    meta: { en: "Netflix · VisitKorea · DART", ko: "넷플릭스 · 한국관광공사 · DART", ja: "Netflix・韓国観光公社・DART", zh: "Netflix・韩国观光公社・DART", tw: "Netflix・韓國觀光公社・DART" },
    q: { en: "Where are the KPop Demon Hunters places, the K-drama spots and the agencies?", ko: "케데헌 장소, 드라마 촬영지, 소속사 건물은 어디예요?", ja: "KPop Demon Huntersの場所、ドラマのロケ地、事務所はどこ？", zh: "《KPop猎魔女团》的地点、韩剧取景地、经纪公司在哪？", tw: "《KPop獵魔女團》的地點、韓劇取景地、經紀公司在哪？" },
    a: { en: "Only places confirmed by official sources: 9 film places from Netflix, drama spots from the tourism organization, agency addresses from official records.", ko: "공식 자료로 확인된 곳만: 넷플릭스가 밝힌 영화 장소 9곳, 관광공사 드라마 촬영지, 공시로 확인한 소속사 주소.", ja: "公式資料で確認できた場所だけ：Netflixが紹介した映画の場所9か所、観光公社のロケ地、公式記録の事務所住所。", zh: "只收录官方资料确认的地方：Netflix介绍的9个电影地点、观光公社的取景地、官方记录的经纪公司地址。", tw: "只收錄官方資料確認的地方：Netflix介紹的9個電影地點、觀光公社的取景地、官方記錄的經紀公司地址。" },
    links: [
      { href: "kpop-demon-hunters-seoul-locations/", label: { en: "KPop Demon Hunters", ko: "케데헌 장소", ja: "KPop Demon Hunters", zh: "KPop猎魔女团", tw: "KPop獵魔女團" } },
      { href: "k-drama-filming-locations-seoul/", label: { en: "K-drama spots", ko: "드라마 촬영지", ja: "ドラマのロケ地", zh: "韩剧取景地", tw: "韓劇取景地" } },
      { href: "kpop-agency-buildings-seoul/", label: { en: "Agencies", ko: "소속사", ja: "事務所", zh: "经纪公司", tw: "經紀公司" } }
    ]
  },
  {
    id: "winter",
    flair: { en: "Winter", ko: "겨울", ja: "冬", zh: "冬天", tw: "冬天" },
    meta: { en: "Korea Meteorological Administration", ko: "기상청 평년값", ja: "気象庁の平年値", zh: "韩国气象厅平年值", tw: "韓國氣象廳平年值" },
    q: { en: "How cold is Seoul in January?", ko: "1월 서울은 얼마나 추워요?", ja: "1月のソウルはどれくらい寒い？", zh: "首尔1月有多冷？", tw: "首爾1月有多冷？" },
    a: { en: "January averages −1.9 °C and the air is dry. Layers you can take off indoors, gloves for palaces, lip balm.", ko: "1월 평균 −1.9 °C, 공기가 건조해요. 실내에서 벗을 수 있게 겹쳐 입고, 궁궐엔 장갑, 립밤.", ja: "1月の平均は−1.9 °C、空気は乾燥。室内で脱げる重ね着、王宮には手袋、リップクリーム。", zh: "1月平均−1.9 °C，空气干燥。穿方便室内脱的多层衣服，逛古宫戴手套，带润唇膏。", tw: "1月平均−1.9 °C，空氣乾燥。穿方便室內脫的多層衣服，逛古宮戴手套，帶護唇膏。" },
    links: [{ href: "seoul-in-winter/", label: { en: "Seoul in winter", ko: "겨울 서울", ja: "冬のソウル", zh: "冬天的首尔", tw: "冬天的首爾" } }, { href: "new-years-eve-seoul-bosingak-bell/", label: { en: "New Year's Eve bell", ko: "제야의 종", ja: "除夜の鐘", zh: "跨年敲钟", tw: "跨年敲鐘" } }, { href: "paying-in-korea/", label: { en: "Paying in Korea", ko: "돈 내기", ja: "支払い", zh: "怎么付钱", tw: "怎麼付錢" } }]
  }
];

/** 안내 페이지 언어 앞머리 (한국어 안내 페이지는 없어서 영어로) */
export const guidePre = (lang: Lang) => (lang === "ja" || lang === "zh" || lang === "tw" ? lang + "/" : "");
export const L5of = (lang: Lang): keyof L5 => (lang === "ko" || lang === "ja" || lang === "zh" || lang === "tw" ? lang : "en");

export const HOME_TEXT: Record<"title" | "sub" | "plan" | "ask" | "rules" | "r1" | "r2" | "r3" | "r4" | "more" | "about" | "aboutBody" | "who" | "who1" | "who2" | "who3", L5> = {
  title: { en: "Your first Seoul trip — the classic route, in order", ko: "서울 첫 여행 — 대표 코스를 순서대로", ja: "はじめてのソウル — 定番コースを順番どおりに", zh: "第一次去首尔 — 经典路线按顺序走", tw: "第一次去首爾 — 經典路線按順序走" },
  sub: { en: "The places most first-timers go, in an order that works, with fares and times we checked. Just follow it.", ko: "처음 오는 사람이 가장 많이 가는 곳을 헤매지 않는 순서로. 요금·시간은 확인한 그대로예요. 따라만 오세요.", ja: "はじめての人がいちばん多く行く場所を、迷わない順番で。料金と時間は確認済み。そのまま辿るだけです。", zh: "第一次去的人最常去的地方，按不走冤枉路的顺序。票价和时间都核实过，照着走就行。", tw: "第一次去的人最常去的地方，按不走冤枉路的順序。票價和時間都核實過，照著走就行。" },
  plan: { en: "Plan my trip", ko: "내 여행 짜기", ja: "旅行プランを作る", zh: "安排我的旅行", tw: "安排我的旅行" },
  ask: { en: "Ask a local", ko: "물어보기", ja: "地元の人に聞く", zh: "问当地人", tw: "問當地人" },
  rules: { en: "Our rules", ko: "우리 규칙", ja: "わたしたちのルール", zh: "我们的规则", tw: "我們的規則" },
  r1: { en: "Fares and opening days are checked against official sources, with the date we checked.", ko: "요금과 여는 날은 공식 자료로 확인하고, 확인한 날짜를 적어요.", ja: "料金と開館日は公式資料で確認し、確認日を書いています。", zh: "票价和开放日以官方资料核对，并注明核对日期。", tw: "票價和開放日以官方資料核對，並註明核對日期。" },
  r2: { en: "One answer, not 50 options.", ko: "선택지 50개 대신 답 하나.", ja: "50の選択肢ではなく、答えは1つ。", zh: "一个答案，不是50个选项。", tw: "一個答案，不是50個選項。" },
  r3: { en: "Affiliate links are marked.", ko: "제휴 링크는 표시해요.", ja: "アフィリエイトリンクは明記します。", zh: "联盟链接会标明。", tw: "聯盟連結會標明。" },
  r4: { en: "We don't sell tickets or rooms ourselves.", ko: "표나 숙소를 직접 팔지 않아요.", ja: "チケットや宿を自分たちで販売しません。", zh: "我们自己不卖门票，也不卖住宿。", tw: "我們自己不賣門票，也不賣住宿。" },
  more: { en: "See the full answer", ko: "답 더 보기", ja: "くわしく見る", zh: "看完整回答", tw: "看完整回答" },
  about: { en: "About this guide", ko: "이 안내는", ja: "このガイドについて", zh: "关于本指南", tw: "關於本指南" },
  aboutBody: { en: "A free plan for your first trip to Seoul: what to do each day, how to get there, what it costs.", ko: "서울 첫 여행을 위한 무료 일정: 날마다 뭘 하고, 어떻게 가고, 얼마 드는지.", ja: "はじめてのソウル旅行のための無料プラン：毎日なにをするか、行き方、費用。", zh: "首尔首次旅行的免费行程：每天做什么、怎么去、花多少钱。", tw: "首爾首次旅行的免費行程：每天做什麼、怎麼去、花多少錢。" },
  // 사이트 소개 (12-26 유진님): 제휴 수수료를 받으므로 「수익을 추구하지 않는다」고 쓰지 않는다
  who: { en: "About Korea in Order", ko: "사이트 소개", ja: "このサイトについて", zh: "关于本站", tw: "關於本站" },
  who1: { en: "A guide for first-time visitors to Korea. We're not a travel agency, and we don't sell tickets or rooms ourselves.", ko: "한국이 처음인 분들을 위한 안내 사이트예요. 저희는 여행사가 아니고, 표나 숙소를 직접 팔지 않아요.", ja: "はじめて韓国を訪れる人のための案内サイトです。旅行会社ではなく、チケットや宿を自分たちで販売することはありません。", zh: "这是为第一次来韩国的人做的指南网站。我们不是旅行社，自己不卖门票，也不卖住宿。", tw: "這是為第一次來韓國的人做的指南網站。我們不是旅行社，自己不賣門票，也不賣住宿。" },
  who2: { en: "We check fares, opening days and transport details against official sources such as the Korea Tourism Organization, government agencies and each place's own website, and we note the date we checked. Things can change, so please check again before you go.", ko: "요금, 여는 날, 교통 정보는 한국관광공사, 정부 기관, 각 시설 홈페이지 같은 공식 자료로 확인하고 확인한 날짜를 적어요. 바뀔 수 있으니 가기 전에 한 번 더 확인해 주세요.", ja: "料金・開館日・交通の情報は、韓国観光公社、政府機関、各施設の公式サイトなどの公式資料で確認し、確認日を書いています。変わることがあるので、行く前にもう一度確認してください。", zh: "票价、开放日和交通信息，我们以韩国观光公社、政府机构、各景点官网等官方资料核对，并注明核对日期。信息可能会变，出发前请再确认一次。", tw: "票價、開放日和交通資訊，我們以韓國觀光公社、政府機構、各景點官網等官方資料核對，並註明核對日期。資訊可能會變，出發前請再確認一次。" },
  who3: { en: "Some booking links are affiliate links: we may earn a small commission, at no extra cost to you. We're independent and not affiliated with the Korean government or the Korea Tourism Organization.", ko: "일부 예약 링크는 제휴 링크라서 저희가 작은 수수료를 받을 수 있지만, 내시는 가격은 같아요. 개인이 운영하는 사이트로, 정부나 한국관광공사와는 관계가 없어요.", ja: "一部の予約リンクはアフィリエイトリンクで、私たちに少額の手数料が入ることがあります（料金は同じです）。個人が運営するサイトで、韓国政府や韓国観光公社とは関係ありません。", zh: "部分预订链接是推广链接，我们可能会得到少量佣金，您支付的价格不变。本站由个人运营，与韩国政府和韩国观光公社没有关系。", tw: "部分預訂連結是推廣連結，我們可能會得到少量佣金，您支付的價格不變。本站由個人營運，與韓國政府和韓國觀光公社沒有關係。" }
};

/** 12-30 매일 개선 (참고: VisitSeoul 의 「Seoul Now」 — 쓰임새만): 첫 화면 위쪽 「지금 알아 둘 일」 한 줄.
 * 날짜가 지나면 저절로 다음 것으로, 다 지나면 사라진다. 우리 안내 페이지에서 공식 확인한 사실만 넣는다. until = 서울 시각 */
export const NOW_EVENTS: { until: string; href: string; icon: string; text: Record<string, string> }[] = [
  { until: "2027-01-01T00:30:00+09:00", href: "new-years-eve-seoul-bosingak-bell/", icon: "🔔", text: {
    en: "Dec 31: Bosingak bell at midnight, subway runs late", ko: "12/31 자정 보신각 제야의 종, 지하철 연장", ja: "12/31 深夜0時 普信閣の鐘・地下鉄は延長", zh: "12/31 午夜普信阁敲钟，地铁延长运行", tw: "12/31 午夜普信閣敲鐘，地鐵延長運行" } },
  { until: "2027-01-25T00:00:00+09:00", href: "korea-grand-sale-2027/", icon: "🛍️", text: {
    en: "Until Feb 13: Korea Grand Sale, discounts for visitors", ko: "2/13까지 코리아그랜드세일, 외국인 할인", ja: "2/13まで コリアグランドセール、旅行者向け割引", zh: "2/13前 韩国购物季，外国游客优惠", tw: "2/13前 韓國購物季，外國遊客優惠" } },
  { until: "2027-02-10T00:00:00+09:00", href: "lunar-new-year-seoul-2027/", icon: "🧧", text: {
    en: "Feb 6–9: Lunar New Year, some small places close", ko: "2/6~9 설 연휴, 작은 가게는 쉬는 곳이 있어요", ja: "2/6〜9 旧正月の連休・小さな店は休みも", zh: "2/6–9 春节假期，一些小店休息", tw: "2/6–9 春節假期，一些小店休息" } }
];
export const nowEvent = (at: Date) => NOW_EVENTS.find(e => at.getTime() < Date.parse(e.until)) ?? null;
