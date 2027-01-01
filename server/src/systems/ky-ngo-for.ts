// Khung kỳ ngộ theo TỪNG người (mục 145): một cửa cho `ky-ngo.ts` và `than-thuc.ts`.
import type { PlayerCtrl, World } from "../world";
import { isGmAccount } from "./gm-guard";
import type { KyNgoRuntime } from "./ky-ngo";

/** Khung áp cho người này; `null` = tắt với họ (không đọc, không ghi gì). */
export function kyNgoFor(w: World, c: PlayerCtrl): KyNgoRuntime | null {
  const rt = w.kyNgo;
  if (rt === null) return null;
  if (rt.gm && isGmAccount(w, c)) return rt.gm;
  return rt.gmOnly ? null : rt;
}
