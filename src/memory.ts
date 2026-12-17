// 이 기기에만 남기는 기록 (서버로 보내지 않는다). 키 이름은 기획서 §4-5 그대로.
// 사생활 보호 모드 등으로 저장소가 막혀도 사이트는 그대로 돌아가야 한다.
import { isLang, type Lang } from "./i18n";

export type Side = "first" | "return";

export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const KEYS = ["kv_lang", "kv_visits", "kv_last_visit_date", "kv_last_side", "kv_last_pos", "kv_trips", "kv_theme", "kv_arrival_dow", "kv_terminal"] as const;

/** 저장한 일정 한 개 */
export type Trip = { days: 3 | 5 | 7; arrivalDow: number | null; saved: string; plan?: string };

export function makeMemory(store: Store | null) {
  const get = (k: string) => { try { return store?.getItem(k) ?? null; } catch { return null; } };
  const set = (k: string, v: string) => { try { store?.setItem(k, v); } catch { /* 저장 못 해도 괜찮다 */ } };
  const json = <T>(k: string, fallback: T): T => { try { const v = get(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };

  return {
    lang(): Lang | null { const v = get("kv_lang"); return isLang(v) ? v : null; },
    setLang(l: Lang) { set("kv_lang", l); },

    visits(): number { const n = Number(get("kv_visits")); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; },
    /** 방문 세기: 같은 날 다시 열면 세지 않는다 */
    countVisit(today: string) {
      if (get("kv_last_visit_date") === today) return;
      set("kv_visits", String(this.visits() + 1));
      set("kv_last_visit_date", today);
    },
    isReturning(): boolean { return this.visits() >= 2; },

    lastSide(): Side | null { const v = get("kv_last_side"); return v === "first" || v === "return" ? v : null; },
    /** 쪽별 마지막 위치 (주소 뒤 #… 부분) */
    lastPos(): Partial<Record<Side, string>> { return json("kv_last_pos", {}); },
    setSide(side: Side) { set("kv_last_side", side); },
    remember(side: Side, route: string) {
      set("kv_last_side", side);
      set("kv_last_pos", JSON.stringify({ ...this.lastPos(), [side]: route }));
    },

    trips(): Trip[] {
      const v = json<unknown>("kv_trips", []);
      return Array.isArray(v) ? v.filter((x): x is Trip => !!x && typeof x === "object" && ([3, 5, 7].includes((x as Trip).days) || typeof (x as Trip).plan === "string")) : [];
    },
    /** 같은 기간 코스는 하나만 (새로 저장하면 맨 앞으로) */
    saveTrip(trip: Trip) {
      const same = (x: Trip) => (trip.plan ? x.plan === trip.plan : !x.plan && x.days === trip.days);
      set("kv_trips", JSON.stringify([trip, ...this.trips().filter(x => !same(x))].slice(0, 5)));
    },

    /** 내리는 터미널: "t1" | "t2" | "unsure" | null */
    terminal(): "t1" | "t2" | "unsure" | null { const v = get("kv_terminal"); return v === "t1" || v === "t2" || v === "unsure" ? v : null; },
    setTerminal(v: "t1" | "t2" | "unsure") { set("kv_terminal", v); },

    /** 도착 요일 (0=일 … 6=토), 모르면 null */
    arrivalDow(): number | null { const n = Number(get("kv_arrival_dow")); return get("kv_arrival_dow") !== null && Number.isInteger(n) && n >= 0 && n <= 6 ? n : null; },
    setArrivalDow(d: number | null) { if (d === null) { try { store?.removeItem("kv_arrival_dow"); } catch { /* 무시 */ } } else set("kv_arrival_dow", String(d)); },

    /** 「Forget me」: kv_ 기록을 모두 지운다 */
    forget() { for (const k of KEYS) { try { store?.removeItem(k); } catch { /* 무시 */ } } }
  };
}

export type Memory = ReturnType<typeof makeMemory>;

export const browserStore = (): Store | null => { try { return window.localStorage; } catch { return null; } };

/** 오늘 날짜 (기기 시간대 기준 YYYY-MM-DD) */
export const todayStr = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
