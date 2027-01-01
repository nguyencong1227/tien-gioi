// Đoạt xá X3 (#3408, `docs/THIET_KE_THO_NGUYEN.md` mục 6): PHẦN CỘNG Thần thức / Đạo tâm của nhân vật, trần ngày, giữ lại qua kiếp, tin nhắn riêng.
// Chỉ chạy khi cờ `DOAT_XA` bật (`KyNgoRuntime.stats`); tắt thì không đọc, không ghi, không gửi nên dữ liệu trong hồ sơ giữ nguyên.
import {
  DAO_TAM_MAX,
  THAN_THUC_MAX,
  dailyGainAllowed,
  dayKey,
  rebirthDaoTam,
  rebirthThanThuc,
  sanitizeThanThucData,
  totalDaoTam,
  totalThanThuc,
  type ChiSoThucHai,
  type ThanThucData,
} from "@tien-gioi/shared";
import type { Player } from "../schema";
import type { PlayerCtrl, World } from "../world";
import { gmEnter } from "./gm-prepare";
import { kyNgoFor } from "./ky-ngo-for";

/** Phần lưu cùng nhân vật. */
export interface ThanThucSave extends ThanThucData {
  /** `lifeId` của kiếp mà phần cộng thuộc về. */
  life: string;
  /** Sổ trần ngày: tính qua mọi kiếp. */
  day: string;
  /** Đã cộng hôm nay: khoá `chỉ số` (tổng) và `chỉ số:nguồn`. */
  today: Record<string, number>;
}

const STATS: readonly ChiSoThucHai[] = ["thanThuc", "daoTam"];
const TODAY_KEYS_MAX = 20;

/** Làm sạch hồ sơ (không tin file). Khác kiếp: thần thức mất phần cộng, đạo tâm giữ một phần; sổ ngày giữ nguyên. */
export function sanitizeThanThuc(raw: unknown, lifeId: string): ThanThucSave {
  const r = (raw !== null && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const data = sanitizeThanThucData(raw);
  const today: Record<string, number> = {};
  if (r.today !== null && typeof r.today === "object" && !Array.isArray(r.today))
    for (const [k, v] of Object.entries(r.today).slice(0, TODAY_KEYS_MAX))
      // số âm trong sổ ngày sẽ nới trần: coi như chưa cộng
      if (k.length <= 32 && typeof v === "number" && Number.isFinite(v) && v > 0) today[k] = v;
  const sameLife = r.life === lifeId || typeof r.life !== "string";
  return {
    life: lifeId,
    thanThuc: sameLife ? data.thanThuc : rebirthThanThuc(),
    daoTam: sameLife ? data.daoTam : rebirthDaoTam(data.daoTam),
    day: typeof r.day === "string" ? r.day.slice(0, 10) : "",
    today,
  };
}

/** Bản đã làm sạch trong `c.save.thanThuc` (dựng lại khi sang kiếp). */
export function thanThucOf(c: PlayerCtrl): ThanThucSave {
  const cur = c.save.thanThuc;
  if (cur && c.thanThuc === cur && cur.life === c.lifeId) return cur;
  const next = sanitizeThanThuc(cur, c.lifeId);
  c.thanThuc = next;
  c.save = { ...c.save, thanThuc: next };
  return next;
}

/** Tổng hai chỉ số (nền theo cảnh giới + phần cộng). */
export function thucHaiTotals(p: Player, c: PlayerCtrl): Record<ChiSoThucHai, number> {
  const s = thanThucOf(c);
  return { thanThuc: totalThanThuc(p.realm, s.thanThuc), daoTam: totalDaoTam(s.daoTam) };
}

/** Gửi phần cộng cho CHỦ (lúc vào phòng, nối lại, đổi). */
export function sendThanThuc(w: World, sid: string): void {
  const c = w.ctrl.get(sid);
  if (!c || !kyNgoFor(w, c)?.stats) return;
  const { thanThuc, daoTam } = thanThucOf(c);
  w.events.thanThuc(sid, { thanThuc, daoTam });
}

/** Cộng chỉ số từ một nguồn, qua trần ngày (mỗi nguồn +2, mỗi chỉ số +5) và trần tổng 100. */
export function gainThucHai(
  w: World,
  sid: string,
  p: Player,
  c: PlayerCtrl,
  gain: Partial<Record<ChiSoThucHai, number>>,
  source: string,
): void {
  const rt = kyNgoFor(w, c);
  if (!rt?.stats) return;
  // Mở bằng `gm` (mục 145): chụp và đánh dấu trước khi cộng
  if (rt === w.kyNgo!.gm && !(c.save.gmUsed && c.save.gmSnapshot))
    return gmEnter(w, sid, c, () => gainThucHai(w, sid, p, c, gain, source));
  const s = thanThucOf(c);
  const today = dayKey(w.now);
  if (s.day !== today) {
    s.day = today;
    s.today = {};
  }
  let changed = false;
  for (const stat of STATS) {
    const key = `${stat}:${source}`;
    const room =
      stat === "thanThuc"
        ? THAN_THUC_MAX - totalThanThuc(p.realm, s.thanThuc)
        : DAO_TAM_MAX - totalDaoTam(s.daoTam);
    const n = Math.floor(
      Math.min(room, dailyGainAllowed(s.today[stat] ?? 0, s.today[key] ?? 0, gain[stat] ?? 0)),
    );
    if (!(n > 0)) continue;
    s[stat] += n;
    s.today[stat] = (s.today[stat] ?? 0) + n;
    s.today[key] = (s.today[key] ?? 0) + n;
    changed = true;
    w.audit?.("doatXa.gain", { name: p.name, stat, amount: n, source });
  }
  if (changed) sendThanThuc(w, sid);
}
