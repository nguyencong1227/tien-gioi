// Thú triều và bảo vật xuất thế (mục 121 B2.1 / B2.2, `docs/THIET_KE_DOT_5.md`). Thú triều: ba đợt quái ngoài rìa trấn ở bản đồ của sự kiện; bảo vật: MỘT thủ vệ ở vùng xa; thắng thì mỗi LINH HỒN góp đủ máu nhận thưởng một lần.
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
import { nearWaypoint } from "./monsters";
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
  loai: "thu_trieu" | "bao_vat";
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

/** Một chỗ trống xa trấn, đủ nguy hiểm cho loài `def`. */
function farSpot(w: World, def: MonsterKind): { x: number; y: number } | null {
  for (let i = 0; i < 200; i++) {
    const c = w.map.corePx;
    const x = c.x + 64 + Math.random() * (c.w - 128),
      y = c.y + 64 + Math.random() * (c.h - 128);
    if (w.map.inSafe(x, y, 160) || w.map.circleBlocked(x, y, def.radius)) continue;
    if (nearWaypoint(w.map, x, y)) continue;
    if (w.map.dangerAt(x, y) >= def.minDanger) return { x, y };
  }
  return null;
}

/** Hướng của (x, y) nhìn từ trấn, để người chơi biết đường tìm. */
function huong(w: World, x: number, y: number): string {
  const { x: cx, y: cy } = w.map.townPx;
  const names = ["đông", "đông nam", "nam", "tây nam", "tây", "tây bắc", "bắc", "đông bắc"];
  return names[(Math.round(Math.atan2(y - cy, x - cx) / (Math.PI / 4)) + 8) % 8]!;
}

/** Thủ vệ bảo vật: tinh anh của loài dữ nhất, khí huyết bằng cả một đợt thú triều. */
function spawnGuardian(w: World, rt: ThuTrieuRuntime): void {
  const def = thuTrieuKinds(w).at(-1);
  const spot = def && farSpot(w, def);
  if (!def || !spot) return;
  const id = placeMonster(w, def, spot.x, spot.y, true);
  w.mctrl.get(id)!.trieu = true;
  const m = w.state.monsters.get(id)!;
  m.maxHp = Math.max(m.maxHp, def.hp * waveSize(w));
  m.hp = m.maxHp;
  rt.ids.push(id);
  rt.minDamage = def.hp;
  w.events.sys(`Thế cục «${rt.title}»: thủ vệ hiện ở phía ${huong(w, spot.x, spot.y)} trấn!`);
}

function waveSize(w: World): number {
  return Math.min(THU_TRIEU_MAX, THU_TRIEU_BASE + THU_TRIEU_PER_PLAYER * w.state.players.size);
}

const wavesOf = (rt: ThuTrieuRuntime): readonly number[] =>
  rt.loai === "bao_vat" ? [0] : THU_TRIEU_WAVE_MIN;

function spawnWave(w: World, rt: ThuTrieuRuntime): void {
  const kinds = thuTrieuKinds(w);
  if (kinds.length === 0) return;
  const count = waveSize(w);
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
    const text =
      rt.loai === "bao_vat" ? "Đoạt được bảo vật: được thưởng." : "Đẩy lui thú triều: được thưởng.";
    w.events.toast(sid, { text, tone: "info" });
  });
}

/** Mở lượt mới. Người gọi chỉ gọi khi phòng đã chạy từ trước lúc sự kiện bắt đầu. */
export function startThuTrieu(cur: TheCucNow): ThuTrieuRuntime {
  return {
    loai: cur.event.loai === "bao_vat" ? "bao_vat" : "thu_trieu",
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
    w.events.sys(
      rt.loai === "bao_vat"
        ? `Thế cục «${rt.title}»: bảo quang đã tắt, không ai đoạt được.`
        : `Thú triều «${rt.title}» đã rút, chưa đẩy lui được.`,
    );
    return false;
  }
  rt.ids = rt.ids.filter((id) => w.state.monsters.has(id));
  const due = wavesOf(rt)[rt.wave];
  if (due !== undefined) {
    if (w.now >= rt.startMs + due * 60_000) {
      if (rt.loai === "bao_vat") spawnGuardian(w, rt);
      else spawnWave(w, rt);
      rt.wave++;
    }
    return true;
  }
  if (rt.ids.length > 0) return true;
  reward(w, rt);
  // không sinh được thủ vệ (bản đồ không có chỗ) thì minDamage vẫn vô cực: không ai được thưởng, cũng không báo đã đoạt
  if (rt.loai === "thu_trieu") w.events.sys(`Thú triều «${rt.title}» đã bị đẩy lui!`);
  else if (rt.minDamage < Infinity) w.events.sys(`Thế cục «${rt.title}»: thủ vệ đã gục!`);
  return false;
}

/** Ghi đóng góp: `dealt` là phần máu thật sự trừ. */
export function thuTrieuCredit(w: World, by: string, dealt: number): void {
  const rt = w.theCuc?.thuTrieu;
  const key = w.ctrl.get(by)?.identity.soulKey;
  if (!rt || !key || !(dealt > 0)) return;
  rt.damage.set(key, (rt.damage.get(key) ?? 0) + dealt);
}
