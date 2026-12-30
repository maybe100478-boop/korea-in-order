/** 같은 굵기의 선 아이콘 (직접 그림, 24×24). 이모지는 기기마다 모양이 달라 메뉴에는 쓰지 않는다 — 첫 화면(main.ts)과 안내 페이지(seo/pages.ts)가 같이 씀 */
const P = {
  home: '<path d="M4 11.5 12 4.5l8 7M6 10v9.5h12V10M10 19.5V14h4v5.5"/>',
  plan: '<path d="M14.5 5.5l4 4L9 19H5v-4zM12.5 7.5l4 4"/>',
  week: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8 13.5h2M14 13.5h2M8 16.5h2"/>',
  plane: '<path d="M12 3c1 0 1.6 1 1.6 2.4v4.1l7 4.2v2l-7-2.1v4.1l2.1 1.6v1.5L12 19.9l-3.7.9v-1.5l2.1-1.6v-4.1l-7 2.1v-2l7-4.2V5.4C10.4 4 11 3 12 3z"/>',
  chat: '<path d="M5.5 5h13A1.5 1.5 0 0 1 20 6.500v8A1.5 1.5 0 0 1 18.5 16H11l-4.5 4v-4h-1A1.5 1.5 0 0 1 4 14.500v-8A1.5 1.5 0 0 1 5.5 5zM8 9h8M8 12h5"/>',
  hand: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.5-4 3.3-6 7-6s6.5 2 7 6"/>',
  book: '<path d="M12 6.500C10 5 7.5 4.5 4 4.500v13.500c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4.500c-3.5 0-6 .5-8 2zM12 6.500V20"/>',
  passport: '<rect x="5.5" y="3.5" width="13" height="17" rx="2"/><circle cx="12" cy="10.5" r="3"/><path d="M9 16.500h6"/>',
  card: '<rect x="3.5" y="6" width="17" height="12.5" rx="2"/><path d="M3.5 10h17M7 15h4"/>',
  map: '<path d="M12 21c4-4.3 6-7.5 6-10.500a6 6 0 0 0-12 0c0 3 2 6.2 6 10.500z"/><circle cx="12" cy="10.5" r="2.2"/>',
  train: '<rect x="6" y="3.5" width="12" height="13.5" rx="3"/><path d="M6 11h12M12 3.500V11M8 21l1.8-4M16 21l-1.8-4M9 14h.01M15 14h.01"/>',
  bowl: '<path d="M4 11.5h16c0 4.5-3 8-8 8s-8-3.5-8-8zM8.5 19v1.5h7V19M10 8.500l7-5M13 8.500l7-3.5"/>',
  bell: '<path d="M6.5 16.500V11a5.5 5.5 0 0 1 11 0v5.500l1.5 1.5H5zM10 20.500h4M12 5.500v-2"/>',
  receipt: '<path d="M6 3.500h12v17l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5zM9 8h6M9 11.5h6"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.700A2.5 2.5 0 0 1 12 7.500c1.5 0 2.600 1 2.600 2.3 0 1.700-2.600 2-2.600 3.700M12 16.500h.01"/>',
  bag: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V5.500A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.500V8M8.5 8v12M15.5 8v12"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>'
};
export type IconName = keyof typeof P;
export const ICON_NAMES = Object.keys(P) as IconName[];
export const iconSvg = (n: IconName) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
