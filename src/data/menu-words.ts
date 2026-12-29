// 한식진흥원 「한식메뉴 외국어표기법 길라잡이 800선」(778건, www.hansik.or.kr/board/dn/list/017, 12-29 확인)에서 자주 보는 메뉴만 골라 그대로 옮김
export const MENU_SRC = "https://www.hansik.or.kr/board/dn/list/017?menuSn=12";
export type MenuRow = { ko: string; rom: string; en: string; ja: string; zh: string; tw: string; c: string };
export const MENU: MenuRow[] = [
 {
  "ko": "김치찌개",
  "rom": "Kimchijjigae",
  "en": "Kimchi Stew",
  "ja": "キムチチゲ",
  "zh": "辛奇锅",
  "tw": "辛奇鍋",
  "c": "stew"
 },
 {
  "ko": "된장찌개",
  "rom": "Doenjangjjigae",
  "en": "Soybean Paste Stew",
  "ja": "テンジャンチゲ",
  "zh": "大酱锅",
  "tw": "大醬鍋",
  "c": "stew"
 },
 {
  "ko": "순두부찌개",
  "rom": "Sundubujjigae",
  "en": "Soft Bean Curd Stew",
  "ja": "スンドゥブチゲ",
  "zh": "嫩豆腐锅",
  "tw": "嫩豆腐鍋",
  "c": "stew"
 },
 {
  "ko": "부대찌개",
  "rom": "Budaejjigae",
  "en": "Sausage Stew",
  "ja": "プデチゲ",
  "zh": "火腿肠锅",
  "tw": "火腿腸鍋",
  "c": "stew"
 },
 {
  "ko": "비빔밥",
  "rom": "Bibimbap",
  "en": "Bibimbap",
  "ja": "ビビンバ",
  "zh": "拌饭",
  "tw": "拌飯",
  "c": "rice"
 },
 {
  "ko": "돌솥비빔밥",
  "rom": "Dolsotbibimbap",
  "en": "Hot Stone Pot Bibimbap",
  "ja": "石焼きビビンバ",
  "zh": "石锅拌饭",
  "tw": "石鍋拌飯",
  "c": "rice"
 },
 {
  "ko": "불고기",
  "rom": "Bulgogi",
  "en": "Bulgogi",
  "ja": "プルゴギ",
  "zh": "烤牛肉",
  "tw": "烤牛肉",
  "c": "main"
 },
 {
  "ko": "삼겹살",
  "rom": "Samgyeopsal",
  "en": "Grilled Pork Belly",
  "ja": "サムギョプサル",
  "zh": "烤五花肉",
  "tw": "烤五花肉",
  "c": "main"
 },
 {
  "ko": "닭갈비",
  "rom": "Dakgalbi",
  "en": "Spicy Stir-fried Chicken",
  "ja": "タッカルビ",
  "zh": "铁板鸡",
  "tw": "鐵板雞",
  "c": "main"
 },
 {
  "ko": "물냉면",
  "rom": "Mulnaengmyeon",
  "en": "Cold Buckwheat Noodles",
  "ja": "水冷麺",
  "zh": "冷面",
  "tw": "冷麵",
  "c": "noodle"
 },
 {
  "ko": "비빔냉면",
  "rom": "Bibimnaengmyeon",
  "en": "Spicy Buckwheat Noodles",
  "ja": "混ぜ冷麺",
  "zh": "拌冷面",
  "tw": "拌冷麵",
  "c": "noodle"
 },
 {
  "ko": "칼국수",
  "rom": "Kalguksu",
  "en": "Noodle Soup",
  "ja": "カルグクス",
  "zh": "刀切面",
  "tw": "刀切麵",
  "c": "noodle"
 },
 {
  "ko": "김밥",
  "rom": "Gimbap",
  "en": "Gimbap",
  "ja": "キンパプ",
  "zh": "紫菜包饭",
  "tw": "海苔飯捲",
  "c": "snack"
 },
 {
  "ko": "떡볶이",
  "rom": "Tteokbokki",
  "en": "Stir-fried Rice Cake",
  "ja": "トッポッキ",
  "zh": "辣炒年糕",
  "tw": "辣炒年糕",
  "c": "snack"
 },
 {
  "ko": "순대",
  "rom": "Sundae",
  "en": "Blood Sausage",
  "ja": "スンデ",
  "zh": "血肠",
  "tw": "血腸",
  "c": "snack"
 },
 {
  "ko": "삼계탕",
  "rom": "Samgyetang",
  "en": "Ginseng Chicken Soup",
  "ja": "サムゲタン",
  "zh": "参鸡汤",
  "tw": "蔘雞湯",
  "c": "soup"
 },
 {
  "ko": "설렁탕",
  "rom": "Seolleongtang",
  "en": "Ox Bone Soup",
  "ja": "ソルロンタン",
  "zh": "雪浓汤",
  "tw": "雪濃湯",
  "c": "soup"
 },
 {
  "ko": "갈비탕",
  "rom": "Galbitang",
  "en": "Short Rib Soup",
  "ja": "カルビタン",
  "zh": "牛排骨汤",
  "tw": "牛排骨湯",
  "c": "soup"
 },
 {
  "ko": "감자탕",
  "rom": "Gamjatang",
  "en": "Pork Back-bone Stew",
  "ja": "カムジャタン",
  "zh": "脊骨土豆汤",
  "tw": "脊骨馬鈴薯湯",
  "c": "soup"
 },
 {
  "ko": "제육볶음",
  "rom": "Jeyukbokkeum",
  "en": "Stir-fried Pork",
  "ja": "豚肉炒め",
  "zh": "辣炒猪肉",
  "tw": "辣炒豬肉",
  "c": "main"
 },
 {
  "ko": "김치볶음밥",
  "rom": "Kimchibokkeumbap",
  "en": "Kimchi Fried Rice",
  "ja": "キムチチャーハン",
  "zh": "辛奇炒饭",
  "tw": "辛奇炒飯",
  "c": "rice"
 },
 {
  "ko": "잡채",
  "rom": "Japchae",
  "en": "Stir-fried Glass Noodles and Vegetables",
  "ja": "チャプチェ",
  "zh": "什锦炒粉丝",
  "tw": "什錦拌粉絲",
  "c": "snack"
 },
 {
  "ko": "해물파전",
  "rom": "Haemulpajeon",
  "en": "Seafood and Green Onion Pancake",
  "ja": "海鮮とねぎのチヂミ",
  "zh": "海鲜葱煎饼",
  "tw": "海鮮蔥煎餅",
  "c": "snack"
 },
 {
  "ko": "김치전",
  "rom": "Kimchijeon",
  "en": "Kimchi Pancake",
  "ja": "キムチのチヂミ",
  "zh": "辛奇煎饼",
  "tw": "辛奇煎餅",
  "c": "snack"
 },
 {
  "ko": "만두",
  "rom": "Mandu",
  "en": "Dumplings",
  "ja": "餃子",
  "zh": "饺子",
  "tw": "餃子",
  "c": "snack"
 },
 {
  "ko": "군만두",
  "rom": "Gunmandu",
  "en": "Pan-fried Dumpling",
  "ja": "焼き餃子",
  "zh": "煎饺",
  "tw": "煎餃",
  "c": "snack"
 },
 {
  "ko": "족발",
  "rom": "Jokbal",
  "en": "Braised Pigs' Feet",
  "ja": "豚足",
  "zh": "酱猪蹄",
  "tw": "醬豬蹄",
  "c": "main"
 },
 {
  "ko": "보쌈",
  "rom": "Bossam",
  "en": "Kimchi Wraps with Pork",
  "ja": "ポサム",
  "zh": "菜包肉",
  "tw": "菜包肉",
  "c": "main"
 },
 {
  "ko": "양념치킨",
  "rom": "Yangnyeom Chicken",
  "en": "Seasoned Fried Chicken",
  "ja": "ヤンニョムチキン",
  "zh": "调味炸鸡",
  "tw": "調味炸雞",
  "c": "main"
 },
 {
  "ko": "떡국",
  "rom": "Tteokguk",
  "en": "Sliced Rice Cake Soup",
  "ja": "トックク",
  "zh": "年糕汤",
  "tw": "年糕湯",
  "c": "soup"
 },
 {
  "ko": "육회",
  "rom": "Yukhoe",
  "en": "Beef Tartare",
  "ja": "ユッケ",
  "zh": "生拌牛肉",
  "tw": "生拌牛肉",
  "c": "main"
 },
 {
  "ko": "막국수",
  "rom": "Makguksu",
  "en": "Buckwheat Noodles",
  "ja": "混ぜそば",
  "zh": "荞麦凉面",
  "tw": "蕎麥涼麵",
  "c": "noodle"
 },
 {
  "ko": "순댓국",
  "rom": "Sundaetguk",
  "en": "Blood Sausage Soup",
  "ja": "スンデスープ",
  "zh": "血肠汤",
  "tw": "血腸湯",
  "c": "soup"
 },
 {
  "ko": "돼지국밥",
  "rom": "Dwaejigukbap",
  "en": "Pork and Rice Soup",
  "ja": "豚肉クッパ",
  "zh": "猪肉汤饭",
  "tw": "豬肉湯飯",
  "c": "soup"
 },
 {
  "ko": "콩국수",
  "rom": "Kongguksu",
  "en": "Noodles in Cold Soybean Soup",
  "ja": "豆乳素麺",
  "zh": "豆汁面",
  "tw": "豆汁麵",
  "c": "noodle"
 },
 {
  "ko": "호떡",
  "rom": "Hotteok",
  "en": "Syrup-filled Pancake",
  "ja": "ホットク",
  "zh": "糖饼",
  "tw": "糖餅",
  "c": "snack"
 },
 {
  "ko": "붕어빵",
  "rom": "Bungeoppang",
  "en": "Fish-shaped Bread",
  "ja": "たい焼き",
  "zh": "红豆鲫鱼饼",
  "tw": "紅豆鯛魚燒",
  "c": "snack"
 },
 {
  "ko": "팥빙수",
  "rom": "Patbingsu",
  "en": "Shaved Ice with Red Bean Topping",
  "ja": "小豆カキ氷",
  "zh": "红豆刨冰",
  "tw": "紅豆刨冰",
  "c": "sweet"
 },
 {
  "ko": "식혜",
  "rom": "Sikhye",
  "en": "Sweet Rice Punch",
  "ja": "シケ",
  "zh": "甜米露",
  "tw": "甜米露",
  "c": "sweet"
 },
 {
  "ko": "수정과",
  "rom": "Sujeonggwa",
  "en": "Cinnamon Punch",
  "ja": "スジョングァ",
  "zh": "水正果（生姜桂皮茶）",
  "tw": "水正果",
  "c": "sweet"
 },
 {
  "ko": "깍두기",
  "rom": "Kkakdugi",
  "en": "Diced Radish Kimchi",
  "ja": "カクトゥギ",
  "zh": "萝卜块辛奇",
  "tw": "蘿蔔塊辛奇",
  "c": "snack"
 },
 {
  "ko": "계란말이",
  "rom": "Gyeranmari",
  "en": "Rolled Omelet",
  "ja": "卵焼き",
  "zh": "鸡蛋卷",
  "tw": "雞蛋捲",
  "c": "snack"
 },
 {
  "ko": "미역국",
  "rom": "Miyeokguk",
  "en": "Seaweed Soup",
  "ja": "ワカメスープ",
  "zh": "海带汤",
  "tw": "海帶湯",
  "c": "soup"
 },
 {
  "ko": "닭볶음탕",
  "rom": "Dakbokkeumtang",
  "en": "Spicy Braised Chicken",
  "ja": "鶏肉の炒め煮",
  "zh": "辣炖鸡块",
  "tw": "辣燉雞塊",
  "c": "main"
 },
 {
  "ko": "찜닭",
  "rom": "Jjimdak",
  "en": "Braised Chicken",
  "ja": "チムダク",
  "zh": "炖鸡块",
  "tw": "燉雞塊",
  "c": "main"
 },
 {
  "ko": "갈비찜",
  "rom": "Galbijjim",
  "en": "Braised Short Ribs",
  "ja": "カルビの蒸し物",
  "zh": "炖牛排骨",
  "tw": "燉牛排骨",
  "c": "main"
 },
 {
  "ko": "생선구이",
  "rom": "Saengseongui",
  "en": "Grilled Fish",
  "ja": "焼き魚",
  "zh": "烤鱼",
  "tw": "烤魚",
  "c": "main"
 },
 {
  "ko": "고등어구이",
  "rom": "Godeungeogui",
  "en": "Grilled Mackerel",
  "ja": "サバの塩焼き",
  "zh": "烤青花鱼",
  "tw": "烤青花魚",
  "c": "main"
 },
 {
  "ko": "오징어볶음",
  "rom": "Ojingeobokkeum",
  "en": "Stir-fried Squid",
  "ja": "イカ炒め",
  "zh": "辣炒鱿鱼",
  "tw": "辣炒魷魚",
  "c": "main"
 },
 {
  "ko": "낙지볶음",
  "rom": "Nakjibokkeum",
  "en": "Stir-fried Octopus",
  "ja": "テナガダコ炒め",
  "zh": "辣炒章鱼",
  "tw": "辣炒章魚",
  "c": "main"
 },
 {
  "ko": "두부김치",
  "rom": "Dubukimchi",
  "en": "Bean Curd with Stir-fried Kimchi",
  "ja": "豆腐キムチ",
  "zh": "炒辛奇豆腐",
  "tw": "炒辛奇豆腐",
  "c": "main"
 },
 {
  "ko": "전복죽",
  "rom": "Jeonbokjuk",
  "en": "Abalone Porridge",
  "ja": "アワビ粥",
  "zh": "鲍鱼粥",
  "tw": "鮑魚粥",
  "c": "soup"
 },
 {
  "ko": "호박죽",
  "rom": "Hobakjuk",
  "en": "Pumpkin Porridge",
  "ja": "カボチャ粥",
  "zh": "南瓜粥",
  "tw": "南瓜粥",
  "c": "soup"
 },
 {
  "ko": "콩나물해장국",
  "rom": "Kongnamulhaejangguk",
  "en": "Bean Sprout Hangover Soup",
  "ja": "豆もやし酔い覚ましスープ",
  "zh": "豆芽醒酒汤",
  "tw": "豆芽醒酒湯",
  "c": "soup"
 },
 {
  "ko": "곱창구이",
  "rom": "Gopchanggui",
  "en": "Grilled Beef Tripe / Grilled Pork Tripe",
  "ja": "コプチャン焼き",
  "zh": "烤肥肠",
  "tw": "烤肥腸",
  "c": "main"
 }
];
