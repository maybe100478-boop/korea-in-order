// 「Ask a local」 문장 카드 (피클 설계 12-22: 한글 큰 문장 + 영어 한 줄, 인터넷 없이 동작).
// 첫 방문자가 실제로 쓰는 말만. 한국어는 상대(현지인)가 읽는 문장이라 존댓말·짧게.
// en 문장은 일본어·중국어 사전(ja-content / zh-content)의 열쇠. 바꾸면 사전도 같이.
import type { Tx } from "./course";

export type Phrase = { id: string; ko: string; en: string; icon: string };

export const PHRASES: Phrase[] = [
  { id: "go", icon: "🚕", ko: "여기로 가 주세요.", en: "Please take me here." },
  { id: "this", icon: "👉", ko: "이거 주세요.", en: "This one, please." },
  { id: "toilet", icon: "🚻", ko: "화장실이 어디예요?", en: "Where is the restroom?" },
  { id: "price", icon: "💬", ko: "얼마예요?", en: "How much is it?" },
  { id: "card", icon: "💳", ko: "카드 돼요?", en: "Can I pay by card?" },
  { id: "notspicy", icon: "🌶️", ko: "안 맵게 해 주세요.", en: "Not spicy, please." },
  { id: "nuts", icon: "🥜", ko: "저는 견과류 알레르기가 있어요.", en: "I'm allergic to nuts." },
  { id: "nomeat", icon: "🥬", ko: "고기는 빼 주세요.", en: "No meat, please." },
  { id: "english", icon: "📖", ko: "영어 메뉴 있어요?", en: "Do you have an English menu?" },
  { id: "water", icon: "💧", ko: "물 좀 주세요.", en: "Some water, please." },
  { id: "togo", icon: "🥡", ko: "포장해 주세요.", en: "To go, please." },
  { id: "receipt", icon: "🧾", ko: "영수증 주세요.", en: "A receipt, please." },
  { id: "photo", icon: "📷", ko: "사진 좀 찍어 주시겠어요?", en: "Could you take a photo of us?" },
  { id: "subway", icon: "🚇", ko: "이 근처에 지하철역이 있어요?", en: "Is there a subway station near here?" },
  { id: "topup", icon: "🪪", ko: "교통카드 충전해 주세요.", en: "Please top up my transit card." },
  { id: "luggage", icon: "🧳", ko: "짐 좀 맡길 수 있어요?", en: "Can I leave my luggage here?" },
  { id: "slow", icon: "🐢", ko: "천천히 말해 주세요.", en: "Please speak slowly." },
  { id: "lost", icon: "🧭", ko: "길을 잃었어요. 도와주세요.", en: "I'm lost. Please help me." },
  { id: "hospital", icon: "🏥", ko: "병원에 가야 해요.", en: "I need to go to a hospital." },
  { id: "thanks", icon: "🙏", ko: "감사합니다!", en: "Thank you!" }
];

/** 화면에 쓸 Tx (ko 화면에서는 한국어 문장 자체를 보여 주니 뜻 줄은 비운다) */
export const meaning = (p: Phrase): Tx => ({ ko: "", en: p.en });
