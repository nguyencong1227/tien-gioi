// Thú triều (mục 121 B2.1, `docs/THIET_KE_DOT_5.md`): ba đợt quái ngoài rìa trấn ở bản đồ của sự kiện; thắng thì mỗi LINH HỒN góp đủ máu nhận thưởng một lần.
// Quái thú triều không rơi đồ, không cho tu vi, không tính nhiệm vụ: thưởng chỉ đi một đường ở đây. Sổ nằm trong bộ nhớ của phòng (khởi động lại giữa lượt = bỏ lượt).
import {
  KY_NGO_COIN_MAX,
  KY_NGO_TU_VI_PCT_MAX,
  MONSTERS,
  type MonsterKind,
  type TheCucNow,
} from "@tien-gioi/shared";
import type { World } from "../world";
import { placeMonster } from "./monster-place";
import { gainExp } from "./progression";
import { changeCoin } from "./wallet";

/** Phút thứ mấy kể từ lúc bắt đầu thì sinh từng đợt. */
export const THU_TRIEU_WAVE_MIN = [0, 7, 14] as const;
export const THU_TRIEU_BASE = 6;
export const THU_TRIEU_PER_PLAYER = 2;
export const THU_TRIEU_MAX = 30;
/** Ngưỡng nhận thưởng: số con quái đợt đầu (tính theo máu). */
export const THU_TRIEU_MIN_KILLS = 2;

export interface ThuTrieuRuntime {
  slot: number;
  title: string;
  startMs: number;
  endMs: number;
  wave: number;
  ids: string[];
  /** Sát thương thật theo khoá linh hồn. */
  damage: Map<string, number>;
  minDamage: number;
}

/** Ba loài thường hiền nhất của bản đồ (sinh sát rìa trấn nên không lấy loài vùng sâu). */
export function thuTrieuKinds(w: World): MonsterKind[] {
  return MONSTERS.filter((d) => !d.boss && d.aggro > 0 && w.map.monsterCapOf(d.id) > 0)
    .sort((a, b) => a.minDanger - b.minDanger)
    .slice(0, 3);
}

/** Một chỗ trống ngay ngoài khu an toàn. */
function rimSpot(w: World, radius: number): { x: number; y: number } | null {
  const { x: cx, y: cy, r } = w.map.townPx;
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * Math.PI * 2;
    for (let d = r + 64; d <= r + 640; d += 32) {
      const x = cx + Math.cos(a) * d,
        y = cy + Math.sin(a) * d;
      if (x < 64 || y < 64 || x > w.map.worldW - 64 || y > w.map.worldH - 64) break;
      if (!w.map.inSafe(x, y, 64) && !w.map.circleBlocked(x, y, radius)) return { x, y };
    }
  }
  return null;
}

function spawnWave(w: World, rt: ThuTrieuRuntime): void {
  const kinds = thuTrieuKinds(w);
  if (kinds.length === 0) return;
  const count = Math.min(
    THU_TRIEU_MAX,
    THU_TRIEU_BASE + THU_TRIEU_PER_PLAYER * w.state.players.size,
  );
  const last = rt.wave === THU_TRIEU_WAVE_MIN.length - 1;
  let hp = 0,
    n = 0;
  for (let i = 0; i < count; i++) {
    // đợt cuối: con đầu tiên là đầu đàn (bản tinh anh của loài dữ nhất trong ba)
    const alpha = last && i === 0;
    const def = kinds[alpha ? kinds.length - 1 : i % kinds.length]!;
    const spot = rimSpot(w, def.radius);
    if (!spot) continue;
    const id = placeMonster(w, def, spot.x, spot.y, alpha);
    w.mctrl.get(id)!.trieu = true;
    rt.ids.push(id);
    hp += def.hp;
    n++;
  }
  if (rt.wave === 0 && n > 0) rt.minDamage = (hp / n) * THU_TRIEU_MIN_KILLS;
  w.events.sys(
    `Thú triều «${rt.title}»: đợt ${rt.wave + 1}/${THU_TRIEU_WAVE_MIN.length} tràn tới rìa trấn!`,
  );
}

function despawn(w: World, rt: ThuTrieuRuntime): void {
  for (const id of rt.ids) {
    if (!w.mctrl.get(id)?.trieu) continue;
    w.state.monsters.delete(id);
    w.mctrl.delete(id);
  }
  rt.ids = [];
}

function reward(w: World, rt: ThuTrieuRuntime): void {
  const paid = new Set<string>(); // một linh hồn một lần, ghi TRƯỚC khi trao
  w.state.players.forEach((p, sid) => {
    const c = w.ctrl.get(sid);
    const key = c?.identity.soulKey;
    // Hoàng Tuyền, đang qua cổng, rớt mạng chờ nối lại: coi như ở ngoài phòng, mất phần thưởng
    if (!c || !key || c.limbo || c.travelling || w.ghosts.has(sid)) return;
    if (paid.has(key) || (rt.damage.get(key) ?? 0) < rt.minDamage) return;
    paid.add(key);
    gainExp(w, sid, p, Math.round((p.expMax * KY_NGO_TU_VI_PCT_MAX) / 100));
    changeCoin(w, sid, KY_NGO_COIN_MAX);
    w.events.toast(sid, { text: "Đẩy lui thú triều: được thưởng.", tone: "info" });
  });
}

/** Mở lượt mới. Người gọi chỉ gọi khi phòng đã chạy từ trước lúc sự kiện bắt đầu. */
export function startThuTrieu(cur: TheCucNow): ThuTrieuRuntime {
  return {
    slot: cur.slot,
    title: cur.event.title,
    startMs: cur.until - cur.event.durationMin * 60_000,
    endMs: cur.until,
    wave: 0,
    ids: [],
    damage: new Map(),
    minDamage: Infinity,
  };
}

/** Một nhịp của lượt đang chạy; trả `false` khi lượt đã xong (thắng hoặc hết giờ). */
export function stepThuTrieu(w: World, rt: ThuTrieuRuntime): boolean {
  if (w.now >= rt.endMs) {
    despawn(w, rt);
    w.events.sys(`Thú triều «${rt.title}» đã rút, chưa đẩy lui được.`);
    return false;
  }
  rt.ids = rt.ids.filter((id) => w.state.monsters.has(id));
  const due = THU_TRIEU_WAVE_MIN[rt.wave];
  if (due !== undefined) {
    if (w.now >= rt.startMs + due * 60_000) {
      spawnWave(w, rt);
      rt.wave++;
    }
    return true;
  }
  if (rt.ids.length > 0) return true;
  reward(w, rt);
  w.events.sys(`Thú triều «${rt.title}» đã bị đẩy lui!`);
  return false;
}

/** Ghi đóng góp: `dealt` là phần máu thật sự trừ. */
export function thuTrieuCredit(w: World, by: string, dealt: number): void {
  const rt = w.theCuc?.thuTrieu;
  const key = w.ctrl.get(by)?.identity.soulKey;
  if (!rt || !key || !(dealt > 0)) return;
  rt.damage.set(key, (rt.damage.get(key) ?? 0) + dealt);
}
