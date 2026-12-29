// TRÙM THẾ GIỚI THEO GIỜ (M9, tách khỏi `social.ts` ở #2425). Hàm MẪU (`sampleWorldBossSchedule`) ở `social-samples.ts`. Hợp đồng chung: xem đầu `social.ts`.
import { MONSTER_BY_ID } from "./game";
import { MAP_BY_ID, isDungeonMap, isHiddenMap } from "./map";
import { ITEM_BY_ID } from "./items";
import { bossDefOf } from "./bosses";
import { hasOwn, ID_RE } from "./social-util";

// ---------- Trùm thế giới ----------

/** Giờ của lịch trùm thế giới là giờ MÁY CHỦ, cố định UTC+7 (không đổi theo mùa). */
export const WORLD_BOSS_TZ_OFFSET_MS = 7 * 3600_000;
const DAY_MS = 86_400_000;
/** Ngưỡng đóng góp tối thiểu (% máu tối đa của trùm) để được thưởng (chống "ké"). */
export const WORLD_BOSS_MIN_SHARE_PCT = 1.5;
/** Phần HỖ TRỢ (hồi / khiên cho người khác, quy ra sát thương tương đương) tối đa trong tổng điểm đóng góp (%). */
export const WORLD_BOSS_SUPPORT_CAP_PCT = 30;
/** Top bao nhiêu người đóng góp được thêm vật phẩm hiếm. */
export const WORLD_BOSS_TOP_N = 3;
/** Bảng đóng góp gửi cho client tối đa mỗi chừng này (ms), không mỗi tick. */
export const WORLD_BOSS_BOARD_EVERY_MS = 2000;
/** Số dòng `top` trong tin `worldBoss`. */
export const WORLD_BOSS_TOP_SHOWN = 5;

export interface WorldBossReward {
  /** Tu vi nhận khi đóng góp 100% (nhân theo tỉ lệ đóng góp, đi qua `gainExp`). */
  exp: number;
  /** Linh thạch nhận khi đóng góp 100% (nhân theo tỉ lệ, đi qua `changeCoin`). */
  coin: number;
  /** Vật phẩm thêm cho `WORLD_BOSS_TOP_N` người đóng góp cao nhất. */
  top?: { itemId: string; count: number };
}

/** Một khung giờ của lịch (mỗi ngày). `boss`: loài quái có `boss: true` và có bộ chiêu trong `BOSSES`. */
export interface WorldBossSlot {
  id: string;
  /** Giờ máy chủ (UTC+7), 0-23. */
  hour: number;
  minute: number;
  boss: string;
  /** Bản đồ thường (không phải bí cảnh) nơi trùm xuất hiện. */
  mapId: string;
  /**
   * Hệ số MÁU so với loài trùm (mặc định 1, tuỳ chọn). Bộ chiêu `BOSSES` của loài hiện được cân cho đội 3-4 người hạ trong 1-2 phút (`CAN_BANG.md` mục "Trùm nhiều chiêu"),
   * quá mỏng cho một sự kiện 30 phút của cả server: trùm thế giới nhân MÁU của loài (đòn đánh, chiêu, giai đoạn giữ nguyên) để cần nhiều người và nhiều phút; hệ số do mô phỏng
   * `can-bang` chốt (số người hạ trong `durationMin` ở 5 / 20 / 50 người). `worldBossHpOf` là cách DUY NHẤT tính máu thật.
   */
  hpMult?: number;
  /** Trùm tồn tại tối đa chừng này phút rồi bỏ chạy. */
  durationMin: number;
  /** Thông báo toàn server trước giờ xuất hiện chừng này phút (giảm dần, vd [10, 5, 1]). */
  announceMin: readonly number[];
  reward: WorldBossReward;
}

/** Trần `WorldBossSlot.hpMult` (chặn gõ nhầm số: máu một trùm phải còn nằm trong số nguyên an toàn của schema). */
export const WORLD_BOSS_HP_MULT_MAX = 500;

/** Máu THẬT của trùm thế giới ở khung `slot`: máu loài x `hpMult` (mặc định 1), làm tròn, >= 1. Loài lạ / hệ số hỏng thì dùng 1 (dữ liệu hỏng đã bị `worldBossViolations` bắt). Thuần. */
export function worldBossHpOf(slot: Pick<WorldBossSlot, "boss" | "hpMult">): number {
  const base = hasOwn(MONSTER_BY_ID, String(slot.boss)) ? MONSTER_BY_ID[slot.boss].hp : 0;
  const m = slot.hpMult;
  const mult = typeof m === "number" && Number.isFinite(m) && m >= 1 ? m : 1;
  return Math.max(1, Math.round(base * Math.min(mult, WORLD_BOSS_HP_MULT_MAX)));
}

/**
 * Lịch trùm thế giới (M9.10, A soạn vì E nghẽn ở CD5; số do `server/src/balance/trum-the-gioi.ts` đo, cổng `worldBossBalanceViolations` khoá ở `trum-the-gioi.test.ts`). Máy chủ chỉ chạy khi `WORLD_BOSS=on` (mặc định TẮT, `systems/world-boss-config.ts`) VÀ lịch không rỗng. Dữ liệu thử nghiệm: `sampleWorldBossSchedule()`.
 */
export const WORLD_BOSS_SCHEDULE: readonly WorldBossSlot[] = [
  // Hàn Vân Lĩnh (Nguyên Anh), 12:00: Thiên Hàn Vương nhân máu x42 (5,17 triệu). `can-bang` mục "Trùm thế giới": người tối thiểu hạ được trong 30 phút = 6 (né hoàn hảo; 5 người ~34 phút = không kịp),
  // 20 người ~8,6 phút, 50 người ~3,4 phút (cận 3 phút của mục tiêu; mục 128: thân trúng theo hình làm DPS đội tăng ~10 % nên x38 -> x42 giữ nguyên thời gian hạ). Quỹ thưởng chia theo tỉ lệ đóng góp: một người trong đội 10 người nhận ~17,4 phút
  // săn quái tốt nhất bậc 18 (396 tu vi / phút) bằng tu vi và ~17,3 phút bằng Linh thạch (295 / phút); top 3 đóng góp thêm 3 Thượng Hồi Huyết Đan.
  {
    id: "han_van_trua",
    hour: 12,
    minute: 0,
    boss: "thien_han_vuong",
    mapId: "han_van",
    hpMult: 42,
    durationMin: 30,
    announceMin: [10, 5, 1],
    reward: { exp: 69_000, coin: 51_000, top: { itemId: "thuong_hoi_huyet_dan", count: 3 } },
  },
  // Âm Sương Trạch (Kim Đan), 21:00: Hắc Giao nhân máu x40 (3 triệu): tối thiểu 6 người, 20 người ~8,6 phút, 50 người ~3,4 phút; quỹ ~17,5 phút săn bậc 15 (536 tu vi / phút) cho một người trong đội 10
  // người (tu vi) và ~17,6 phút (Linh thạch 279 / phút); top 3 thêm 1 Dưỡng Anh Đan (+12% xác suất đột phá Kim Đan -> Nguyên Anh).
  {
    id: "am_suong_toi",
    hour: 21,
    minute: 0,
    boss: "hac_giao",
    mapId: "am_suong",
    hpMult: 40,
    durationMin: 30,
    announceMin: [10, 5, 1],
    reward: { exp: 94_000, coin: 49_000, top: { itemId: "duong_anh_dan", count: 1 } },
  },
];

/** Đầu ngày (UTC+7) chứa `ms`, tính theo ms của đồng hồ. */
export function worldBossDayStart(ms: number): number {
  return Math.floor((ms + WORLD_BOSS_TZ_OFFSET_MS) / DAY_MS) * DAY_MS - WORLD_BOSS_TZ_OFFSET_MS;
}

export interface WorldBossOccurrence {
  slot: WorldBossSlot;
  startMs: number;
  endMs: number;
}

/** Lần xảy ra của `slot` trong ngày có đầu ngày `dayStartMs`. */
export function worldBossOccurrence(slot: WorldBossSlot, dayStartMs: number): WorldBossOccurrence {
  const startMs = dayStartMs + (slot.hour * 60 + slot.minute) * 60_000;
  return { slot, startMs, endMs: startMs + slot.durationMin * 60_000 };
}

/** Lần xảy ra SỚM NHẤT chưa kết thúc tính từ `nowMs` (đang diễn ra hoặc sắp tới), xét hôm nay và ngày mai; `null` nếu lịch rỗng. */
export function worldBossNext(
  slots: readonly WorldBossSlot[],
  nowMs: number,
): WorldBossOccurrence | null {
  if (!Number.isFinite(nowMs)) return null;
  const today = worldBossDayStart(nowMs);
  let best: WorldBossOccurrence | null = null;
  for (const dayStart of [today, today + DAY_MS])
    for (const s of slots) {
      const o = worldBossOccurrence(s, dayStart);
      if (o.endMs > nowMs && (best === null || o.startMs < best.startMs)) best = o;
    }
  return best;
}

export type WorldBossPhase = "soon" | "live" | "ended";

/** Pha trong tin `worldBoss`: thêm `none` = hiện KHÔNG có sự kiện nào (lịch rỗng / tắt); khi đó `id`, `name`, `mapId` là chuỗi rỗng, không có trường nào khác. */
export type WorldBossMsgPhase = WorldBossPhase | "none";

export function worldBossPhaseAt(o: WorldBossOccurrence, nowMs: number): WorldBossPhase {
  return nowMs < o.startMs ? "soon" : nowMs < o.endMs ? "live" : "ended";
}

/** Các mốc báo trước (phút) của `slot` rơi vào khoảng (`prevMs`, `nowMs`] của lần xảy ra bắt đầu lúc `startMs`: mỗi mốc ĐÚNG MỘT lần khi bộ lập lịch gọi liên tiếp với `prevMs` = lần gọi trước. */
export function worldBossAnnouncements(
  slot: WorldBossSlot,
  startMs: number,
  prevMs: number,
  nowMs: number,
): number[] {
  return slot.announceMin.filter((m) => {
    const at = startMs - m * 60_000;
    return at > prevMs && at <= nowMs;
  });
}

/**
 * Điểm đóng góp của một người: sát thương + hỗ trợ, trong đó hỗ trợ chỉ tính tối đa `WORLD_BOSS_SUPPORT_CAP_PCT` % của TỔNG điểm (nên không "cày hỗ trợ" mà không đánh).
 * Đầu vào không hữu hạn / âm coi là 0.
 */
export function worldBossPoints(damage: number, support: number): number {
  const d = Number.isFinite(damage) && damage > 0 ? damage : 0;
  const s = Number.isFinite(support) && support > 0 ? support : 0;
  const cap = (d * WORLD_BOSS_SUPPORT_CAP_PCT) / (100 - WORLD_BOSS_SUPPORT_CAP_PCT);
  return d + Math.min(s, cap);
}

/** Đủ ngưỡng thưởng chưa: điểm >= `WORLD_BOSS_MIN_SHARE_PCT` % máu tối đa của trùm. */
export function worldBossEligible(points: number, bossMaxHp: number): boolean {
  return (
    Number.isFinite(points) &&
    Number.isFinite(bossMaxHp) &&
    bossMaxHp > 0 &&
    points >= (bossMaxHp * WORLD_BOSS_MIN_SHARE_PCT) / 100
  );
}

export interface WorldBossTopRow {
  name: string;
  titleId?: string;
  pts: number;
  /** % trong tổng điểm của mọi người ĐỦ ngưỡng. */
  pct: number;
}

export interface WorldBossMine {
  pts: number;
  pct: number;
  /** Đã qua ngưỡng `WORLD_BOSS_MIN_SHARE_PCT` (để UI hiện "chưa đủ ngưỡng" thay vì danh sách dài). */
  eligible: boolean;
}

export type WorldBossOutcome = "killed" | "fled" | "cancelled";

/** Phần thưởng đã trao cho CHÍNH người nhận tin (chỉ có ở `phase: "ended"` khi `outcome: "killed"` và người đó đủ ngưỡng). */
export interface WorldBossRewardMsg {
  exp: number;
  coin: number;
  item?: { itemId: string; count: number };
}

/**
 * Server -> client. Thời gian TƯƠNG ĐỐI: `startsInMs` (phase `soon`), `endsInMs` (phase `live`: còn bao lâu trùm bỏ chạy). `top` tối đa `WORLD_BOSS_TOP_SHOWN` dòng;
 * `mine` chỉ cho người nhận. `ended`: `outcome` + (nếu có) `reward`.
 */
export interface WorldBossMsg {
  phase: WorldBossMsgPhase;
  /** id khung giờ của lịch. */
  id: string;
  /** Tên trùm hiển thị. */
  name: string;
  mapId: string;
  startsInMs?: number;
  endsInMs?: number;
  hpPct?: number;
  top?: WorldBossTopRow[];
  mine?: WorldBossMine;
  outcome?: WorldBossOutcome;
  reward?: WorldBossRewardMsg;
}

/** Tin `worldBoss` "không có sự kiện" (trả lời `worldBossGet` khi lịch rỗng / tắt). */
export function worldBossNoneMsg(): WorldBossMsg {
  return { phase: "none", id: "", name: "", mapId: "" };
}

/**
 * Kiểm lịch trùm thế giới (trả danh sách lỗi, rỗng = hợp lệ): id duy nhất; mỗi lần xảy ra nằm gọn trong MỘT ngày (không vắt qua nửa đêm); `boss` là loài trùm có thật CÓ bộ chiêu; bản đồ có thật và KHÔNG phải bí cảnh hay vùng ẩn; giờ / phút / thời lượng hợp lệ;
 * mốc báo trước giảm dần, dương, nhỏ hơn 60 phút; thưởng là số nguyên dương hợp lý, vật phẩm có thật; không hai khung giờ chồng lên nhau (một trùm thế giới tại một thời điểm).
 */
export function worldBossViolations(
  slots: readonly WorldBossSlot[] = WORLD_BOSS_SCHEDULE,
): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const s of slots) {
    const at = `lịch trùm thế giới "${String(s.id)}"`;
    if (typeof s.id !== "string" || !ID_RE.test(s.id)) bad.push(`${at}: id sai văn phạm`);
    else if (ids.has(s.id)) bad.push(`${at}: id trùng`);
    else ids.add(s.id);
    const mk = hasOwn(MONSTER_BY_ID, String(s.boss)) ? MONSTER_BY_ID[s.boss] : undefined;
    if (!mk) bad.push(`${at}: không có loài quái "${String(s.boss)}"`);
    else if (!mk.boss) bad.push(`${at}: "${s.boss}" không phải trùm (boss: true)`);
    else if (!bossDefOf(s.boss)) bad.push(`${at}: "${s.boss}" chưa có bộ chiêu trong BOSSES`);
    if (!hasOwn(MAP_BY_ID, String(s.mapId)))
      bad.push(`${at}: không có bản đồ "${String(s.mapId)}"`);
    else if (isDungeonMap(s.mapId))
      bad.push(`${at}: bản đồ "${s.mapId}" là bí cảnh (cần bản đồ thường)`);
    else if (isHiddenMap(s.mapId))
      // thông báo trùm gửi tên vùng cho toàn máy chủ: lộ vùng ẩn
      bad.push(`${at}: bản đồ "${s.mapId}" là vùng ẩn (cần bản đồ thường)`);
    if (!Number.isInteger(s.hour) || s.hour < 0 || s.hour > 23)
      bad.push(`${at}: giờ phải là số nguyên 0-23`);
    if (!Number.isInteger(s.minute) || s.minute < 0 || s.minute > 59)
      bad.push(`${at}: phút phải là số nguyên 0-59`);
    if (
      s.hpMult !== undefined &&
      (!Number.isFinite(s.hpMult) || s.hpMult < 1 || s.hpMult > WORLD_BOSS_HP_MULT_MAX)
    )
      bad.push(`${at}: hpMult phải là số 1-${WORLD_BOSS_HP_MULT_MAX} (hoặc bỏ trống = 1)`);
    if (!Number.isInteger(s.durationMin) || s.durationMin < 10 || s.durationMin > 120)
      bad.push(`${at}: thời lượng phải là số nguyên 10-120 phút`);
    else if (
      Number.isInteger(s.hour) &&
      Number.isInteger(s.minute) &&
      s.hour * 60 + s.minute + s.durationMin > 1440
    )
      bad.push(
        `${at}: vắt qua nửa đêm (giờ + thời lượng phải <= 24:00; \`worldBossNext\` và kiểm chồng giờ giả định mỗi lần xảy ra nằm gọn trong một ngày)`,
      );
    const a = s.announceMin;
    if (!Array.isArray(a) || a.length === 0 || a.length > 5)
      bad.push(`${at}: cần 1-5 mốc báo trước`);
    else {
      for (let i = 0; i < a.length; i++) {
        if (!Number.isInteger(a[i]) || a[i] < 1 || a[i] >= 60)
          bad.push(`${at}: mốc báo trước phải là số nguyên 1-59 phút`);
        if (i > 0 && !(a[i] < a[i - 1])) bad.push(`${at}: mốc báo trước phải giảm dần`);
      }
    }
    const r = s.reward;
    if (!r || !Number.isInteger(r.exp) || r.exp < 1 || r.exp > 10_000_000)
      bad.push(`${at}: thưởng tu vi phải là số nguyên 1-10.000.000`);
    if (!r || !Number.isInteger(r.coin) || r.coin < 0 || r.coin > 1_000_000)
      bad.push(`${at}: thưởng Linh thạch phải là số nguyên 0-1.000.000`);
    if (r?.top) {
      if (!hasOwn(ITEM_BY_ID, String(r.top.itemId)))
        bad.push(`${at}: vật phẩm thưởng "${String(r.top.itemId)}" không có`);
      if (!Number.isInteger(r.top.count) || r.top.count < 1 || r.top.count > 99)
        bad.push(`${at}: số vật phẩm thưởng phải là số nguyên 1-99`);
    }
  }
  // Chồng giờ: so từng cặp trong cùng một ngày (hai khung khác nhau không được giao nhau)
  for (let i = 0; i < slots.length; i++)
    for (let j = i + 1; j < slots.length; j++) {
      const x = worldBossOccurrence(slots[i], 0);
      const y = worldBossOccurrence(slots[j], 0);
      if (x.startMs < y.endMs && y.startMs < x.endMs)
        bad.push(
          `lịch trùm thế giới: "${String(slots[i].id)}" và "${String(slots[j].id)}" chồng giờ`,
        );
    }
  return bad;
}
