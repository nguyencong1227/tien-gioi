// Luật của Vô Nhai Uyên cần tra bảng khác (`game`, `monster-realm`, `items`, `quests`): bộ kiểm cấu trúc `towerViolations` (nối `npm run check:content`),
// trần thưởng ngày và ghi tầng thắng. Phần thuần không cần bảng ngoài ở `tower.ts` (tách để `reincarnation` import `tower.ts` mà không tạo vòng).
import { MONSTER_BY_ID, SUMMON_ONLY_KINDS } from "./game";
import { ITEM_BY_ID } from "./items";
import { monsterRealmOf } from "./monster-realm";
import { dayKey } from "./quests";
import {
  TOWER_BANDS,
  TOWER_BAND_REALM,
  TOWER_DAILY_FLOORS,
  TOWER_ELEMENTS,
  TOWER_FLOORS,
  TOWER_FLOOR_NAMES,
  TOWER_MAX_MONSTERS,
  TOWER_MILESTONES,
  TOWER_PLAN,
  TOWER_POOLS,
  TOWER_POOL_MIN,
  TOWER_REWARD,
  TOWER_ROLES,
  TOWER_SEGMENT_FLOORS,
  isTowerFloorNo,
  towerCanEnter,
  towerFloorOf,
  type SoulTower,
  type TowerPools,
  type TowerReward,
} from "./tower";

const CJK_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

/** Trần Linh thạch của MỘT tầng (chống số bậy trong bảng thưởng; bí cảnh Linh Hư là 700). */
export const TOWER_REWARD_COIN_MAX = 5_000;
/** Độ dài tối đa của tên tầng (hiện trong HUD). */
export const TOWER_NAME_MAX = 32;

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/**
 * Kiểm THÁP (lỗi, rỗng = hợp lệ; gọi với bảng thật ở `check:content`, tham số để test truyền bảng giả):
 *  - `TOWER_FLOOR_NAMES` đủ `TOWER_FLOORS` tên, không rỗng, <= `TOWER_NAME_MAX`, không chữ Hán, không trùng;
 *  - `TOWER_PLAN` đủ `TOWER_SEGMENT_FLOORS` tầng, mục đầu là loại tầng có số con >= 1, vai hợp lệ, tổng quái <= `TOWER_MAX_MONSTERS`, mục tiêu đạt được;
 *  - `pools`: đủ ô dải x hệ x vai (không ô lạ), mỗi ô có >= `TOWER_POOL_MIN` id không trùng, id là quái CÓ THẬT, KHÔNG chỉ-triệu-hồi, đúng bậc của dải
 *    (`monsterRealmOf` khai tường minh), vai `trum` là quái `boss` còn vai khác thì không;
 *  - mọi tầng 1..`TOWER_FLOORS` dựng được và tổng quái <= `TOWER_MAX_MONSTERS`;
 *  - `rewards`: Linh thạch nguyên 0..`TOWER_REWARD_COIN_MAX`, vật phẩm có thật, `qty` nguyên >= 1, `chance` trong (0, 1];
 *  - `TOWER_MILESTONES` là tầng hợp lệ, tăng dần, không trùng.
 */
export function towerViolations(
  pools: TowerPools = TOWER_POOLS,
  rewards: Readonly<Record<string, Readonly<Record<string, TowerReward>>>> = TOWER_REWARD,
): string[] {
  const bad: string[] = [];

  if (TOWER_FLOOR_NAMES.length !== TOWER_FLOORS)
    bad.push(`tên tầng: có ${TOWER_FLOOR_NAMES.length}, cần ${TOWER_FLOORS}`);
  const names = new Set<string>();
  TOWER_FLOOR_NAMES.forEach((name, i) => {
    const at = `tên tầng ${i + 1}`;
    if (typeof name !== "string" || name.trim() === "" || name !== name.trim())
      bad.push(`${at}: rỗng hoặc thừa khoảng trắng`);
    else if ([...name].length > TOWER_NAME_MAX) bad.push(`${at}: dài quá ${TOWER_NAME_MAX} ký tự`);
    else if (CJK_RE.test(name)) bad.push(`${at}: có chữ Hán / CJK`);
    if (typeof name === "string" && names.has(name)) bad.push(`${at}: tên trùng "${name}"`);
    names.add(name);
  });

  if (TOWER_PLAN.length !== TOWER_SEGMENT_FLOORS)
    bad.push(`TOWER_PLAN: có ${TOWER_PLAN.length} tầng, cần ${TOWER_SEGMENT_FLOORS}`);
  TOWER_PLAN.forEach((plan, i) => {
    const at = `TOWER_PLAN tầng ${i + 1}`;
    let total = 0;
    const seen = new Set<string>();
    for (const e of plan) {
      if (!(TOWER_ROLES as readonly string[]).includes(e.role))
        bad.push(`${at}: vai lạ "${e.role}"`);
      if (seen.has(e.role)) bad.push(`${at}: vai "${e.role}" lặp`);
      seen.add(e.role);
      if (!Number.isInteger(e.count) || e.count < 1) bad.push(`${at}: số con phải nguyên >= 1`);
      total += e.count;
    }
    if (plan.length === 0) bad.push(`${at}: rỗng`);
    if (total > TOWER_MAX_MONSTERS)
      bad.push(`${at}: ${total} quái, vượt ${TOWER_MAX_MONSTERS} (ngân sách tick)`);
  });

  for (const band of Object.keys(pools)) {
    if (!(TOWER_BANDS as readonly string[]).includes(band)) bad.push(`pools: dải lạ "${band}"`);
  }
  for (const band of TOWER_BANDS) {
    if (!hasOwn(pools, band)) {
      bad.push(`pools: thiếu dải "${band}"`);
      continue;
    }
    for (const el of Object.keys(pools[band])) {
      if (!(TOWER_ELEMENTS as readonly string[]).includes(el))
        bad.push(`pools.${band}: hệ lạ "${el}"`);
    }
    for (const el of TOWER_ELEMENTS) {
      if (!hasOwn(pools[band], el)) {
        bad.push(`pools.${band}: thiếu hệ "${el}"`);
        continue;
      }
      for (const role of Object.keys(pools[band][el])) {
        if (!(TOWER_ROLES as readonly string[]).includes(role))
          bad.push(`pools.${band}.${el}: vai lạ "${role}"`);
      }
      for (const role of TOWER_ROLES) {
        const at = `pools.${band}.${el}.${role}`;
        const cell = hasOwn(pools[band][el], role) ? pools[band][el][role] : undefined;
        if (!Array.isArray(cell)) {
          bad.push(`${at}: thiếu ô`);
          continue;
        }
        if (cell.length < TOWER_POOL_MIN)
          bad.push(`${at}: có ${cell.length} quái, cần >= ${TOWER_POOL_MIN}`);
        const seen = new Set<string>();
        for (const id of cell) {
          if (typeof id !== "string" || !hasOwn(MONSTER_BY_ID, id)) {
            bad.push(`${at}: quái "${String(id)}" không có thật`);
            continue;
          }
          if (seen.has(id)) bad.push(`${at}: quái "${id}" lặp`);
          seen.add(id);
          if (SUMMON_ONLY_KINDS.includes(id)) bad.push(`${at}: "${id}" là quái chỉ-triệu-hồi`);
          const realm = monsterRealmOf(id);
          if (realm !== TOWER_BAND_REALM[band])
            bad.push(
              `${at}: "${id}" bậc ${String(realm)}, dải "${band}" cần bậc ${TOWER_BAND_REALM[band]}`,
            );
          const isBoss = MONSTER_BY_ID[id].boss === true;
          if (role === "trum" && !isBoss) bad.push(`${at}: "${id}" không phải trùm (boss)`);
          if (role !== "trum" && isBoss) bad.push(`${at}: "${id}" là trùm, chỉ dành cho vai trum`);
        }
      }
    }
  }

  for (let n = 1; n <= TOWER_FLOORS; n++) {
    const f = towerFloorOf(n, pools);
    if (!f) bad.push(`tầng ${n}: không dựng được (thiếu ô quái)`);
    else if (f.total > TOWER_MAX_MONSTERS)
      bad.push(`tầng ${n}: ${f.total} quái, vượt ${TOWER_MAX_MONSTERS}`);
  }

  for (const band of Object.keys(rewards)) {
    if (!(TOWER_BANDS as readonly string[]).includes(band)) bad.push(`thưởng: dải lạ "${band}"`);
  }
  for (const band of TOWER_BANDS) {
    for (const role of TOWER_ROLES) {
      const at = `thưởng ${band}.${role}`;
      const r =
        hasOwn(rewards, band) && hasOwn(rewards[band], role) ? rewards[band][role] : undefined;
      if (!r) {
        bad.push(`${at}: thiếu`);
        continue;
      }
      if (!Number.isInteger(r.coin) || r.coin < 0 || r.coin > TOWER_REWARD_COIN_MAX)
        bad.push(`${at}: Linh thạch phải nguyên 0..${TOWER_REWARD_COIN_MAX}`);
      for (const it of r.items) {
        if (typeof it.itemId !== "string" || !hasOwn(ITEM_BY_ID, it.itemId))
          bad.push(`${at}: vật phẩm "${String(it.itemId)}" không có thật`);
        if (!Number.isInteger(it.qty) || it.qty < 1) bad.push(`${at}: qty phải nguyên >= 1`);
        if (!(typeof it.chance === "number" && it.chance > 0 && it.chance <= 1))
          bad.push(`${at}: chance phải trong (0, 1]`);
      }
    }
  }

  let prev = 0;
  for (const m of TOWER_MILESTONES) {
    if (!isTowerFloorNo(m) || m <= prev)
      bad.push(`TOWER_MILESTONES: mốc ${String(m)} sai / không tăng dần`);
    prev = isTowerFloorNo(m) ? m : prev;
  }
  return bad;
}

// ---------- Thưởng ngày và ghi tầng thắng ----------

/** Còn bao nhiêu tầng được tính thưởng hôm nay (`now` ms). Bộ đếm của ngày khác coi như chưa dùng; `now` không hữu hạn -> 0 (không thưởng). */
export function towerRewardsLeft(t: SoulTower | undefined, now: number): number {
  if (typeof now !== "number" || !Number.isFinite(now)) return 0;
  const d = t?.daily;
  const used = d && d.day === dayKey(now) ? Math.max(0, Math.floor(d.floors)) : 0;
  return Math.max(0, TOWER_DAILY_FLOORS - (Number.isFinite(used) ? used : 0));
}

export interface TowerWin {
  /** Tiến độ MỚI (đối tượng mới, không sửa đầu vào) để máy chủ ghi trong `SoulStore.update` */
  tower: SoulTower;
  /** Lần đầu thắng tầng này (cấp thưởng lần đầu, kiểm mốc danh hiệu) */
  first: boolean;
  /** Tầng này được tính thưởng hôm nay (còn trong `TOWER_DAILY_FLOORS`); `false` = thắng nhưng hết lượt thưởng ngày */
  rewarded: boolean;
}

/**
 * Ghi một tầng THẮNG. THUẦN: không sửa `t`. `undefined` khi không hợp lệ (số tầng sai, vào quá `best + 1` tức nhảy tầng, `now` không hữu hạn): máy chủ
 * không ghi và không thưởng. `first` khi `floor > best` (tầng đó chưa từng thắng); mọi tầng thắng đều đếm vào trần ngày (`rewarded: false` khi hết lượt, bộ đếm
 * giữ nguyên). `best` chỉ tăng.
 */
export function towerRecordWin(
  t: SoulTower | undefined,
  floor: unknown,
  now: number,
): TowerWin | undefined {
  if (typeof now !== "number" || !Number.isFinite(now)) return undefined;
  if (!towerCanEnter(t, floor)) return undefined;
  const f = floor as number;
  const best = t?.best ?? 0;
  const left = towerRewardsLeft(t, now);
  const today = dayKey(now);
  const used = t?.daily && t.daily.day === today ? t.daily.floors : 0;
  const rewarded = left > 0;
  return {
    tower: { best: Math.max(best, f), daily: { day: today, floors: rewarded ? used + 1 : used } },
    first: f > best,
    rewarded,
  };
}
