// 더 깊이: 첫 소맥 따라 하기 7단계 (plan/7일코스-초안 §5). 가격은 넣지 않는다.
import type { Tx } from "./course";

export const SOMAEK = {
  title: { ko: "첫 소맥: 한국식 저녁 술자리, 순서대로", en: "Your first somaek: a Korean night out, step by step" } as Tx,
  sub: { ko: "부탁하지 않은 잔을 받게 됩니다. 이렇게 하면 됩니다.", en: "You will be handed a glass you did not ask for. Here is what to do." } as Tx,
  steps: [
    { title: { ko: "무엇을 마시는지 알기", en: "Know what you are drinking" }, body: { ko: "소주는 보드카가 아닙니다. 더 순하고 달고, 나눠 마시는 술입니다. 소맥 = 소주 + 맥주를 한 잔에.", en: "Soju is not vodka. Weaker, sweeter, made to share. Somaek = soju + beer, in one glass." } },
    { title: { ko: "7:3에서 시작", en: "Start at 7:3" }, body: { ko: "맥주 7, 소주 3이 무난한 시작입니다. 더 세게는 언제든 갈 수 있지만, 되돌릴 수는 없습니다.", en: "Seven parts beer, three parts soju is a safe start. You can always go stronger. You cannot go back." } },
    { title: { ko: "두 손으로 따르기", en: "Pour with two hands" }, body: { ko: "한 손은 병, 한 손은 팔꿈치에. 내 잔은 내가 따르지 않습니다. 누군가 채워 줍니다.", en: "One hand on the bottle, one on your elbow. Never pour your own glass. Someone will pour it." } },
    { title: { ko: "마실 때 고개를 살짝 돌리기", en: "Turn away when you drink" }, body: { ko: "윗사람 앞에서는 고개를 살짝 돌려 마십니다. 규칙은 그게 전부입니다.", en: "Turn your head slightly in front of elders. That is the whole rule." } },
    { title: { ko: "안주부터 시키기", en: "Order food first" }, body: { ko: "삼겹살, 빈대떡, 오징어, 치킨. 빈속에 마시지 마세요. 그건 내일의 문제가 됩니다.", en: "Pork belly, bindaetteok, dried squid, fried chicken. Never drink on an empty stomach. That is tomorrow's problem." } },
    { title: { ko: "기다리지 말고 부르기", en: "Call, do not wait" }, body: { ko: "「여기요」 하고 손을 드세요. 팁은 없습니다. 계산서에 다 들어 있습니다.", en: "Say \"yeogiyo\" and raise a hand. No tipping. Ever. The bill includes service." } },
    { title: { ko: "내 주량과 법 알기", en: "Know your limit and the law" }, body: { ko: "술은 만 19세부터. 어려 보이면 여권을 챙기세요. 지하철 막차는 23:30 무렵, 그 뒤엔 심야버스나 택시 앱.", en: "Drinking age is 19. Bring your passport if you look young. Last subway around 23:30. Then a night bus, or a taxi app." } }
  ] as { title: Tx; body: Tx }[],
  note: { ko: "「음주 금지」 표지가 있는 곳에서는 마시지 마세요. 1인 3~5만 원대가 흔합니다 (추정).", en: "Sign says no drinking? Then no drinking. About ₩30,000–50,000 a person is common (estimate)." } as Tx
};
