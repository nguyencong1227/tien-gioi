// Linh thú (mục 121 B4, `shared/src/linh-thu.ts`): ấp trứng, đón, cho ăn, chọn con đi theo. Chỉ chạy khi cờ `LINH_THU` bật (`World.linhThu`).
// Hồ sơ nằm TRONG tệp nhân vật (`save.linhThu`) cùng túi, nên trừ trứng / thức ăn lưu nguyên khối; không đặt lại khi sang kiếp.
// Người khác chỉ thấy loài đang đi theo (`Player.pet`, đổi rất hiếm). Tác dụng (`PlayerCtrl.petEffect`): nhặt giúp hoặc buff tối đa 3 %, không đụng sát thương.
import {
  linhThuClaim,
  linhThuEffect,
  linhThuFeed,
  linhThuFollow,
  linhThuHatch,
  linhThuView,
  newLinhThu,
  LINH_THU,
  LINH_THU_PCT_MAX,
  parseLinhThuRequest,
  sanitizeLinhThu,
  type LinhThuDef,
  type LinhThuPerk,
  type LinhThuRecord,
} from "@tien-gioi/shared";
import type { PlayerCtrl, World } from "../world";
import { isGmAccount } from "./gm-guard";
import { gmEnter } from "./gm-prepare";
import { exchangeItems, giveItem, sendInv } from "./inventory";
import { removeLoot } from "./loot";

export interface LinhThuRuntime {
  kinds: readonly LinhThuDef[];
  /** Giờ thật (ms); test thay để chạy nhanh. */
  now: () => number;
  /** Lần nhặt giúp kế tiếp (`w.now`). */
  pickupAt: number;
  /** Cờ `LINH_THU=gm` (mục 145): chỉ tài khoản GM. */
  gmOnly?: boolean;
}

/** Nhịp nhặt giúp (ms). */
export const LINH_THU_PICKUP_MS = 500;

const EGGS: ReadonlySet<string> = new Set(LINH_THU.map((d) => d.eggItemId));

/**
 * Cờ tắt (với người này) thì không phát trứng (rơi, bán, kỳ ngộ): người chơi sẽ cầm món không dùng được.
 * Cờ `gm`: chỉ GM ĐÃ chụp và đánh dấu mới nhận, để trứng không vào túi trước bản chụp.
 */
export function eggLocked(w: World, itemId: string, c?: PlayerCtrl): boolean {
  if (!EGGS.has(itemId)) return false;
  const rt = w.linhThu;
  if (!rt) return true;
  return rt.gmOnly === true && !(c && isGmAccount(w, c) && c.save.gmUsed === true);
}

/** Hệ số nhân của buff `perk` (1 = không có). Chỉ tu vi, hồi phục, rơi đồ: không đụng sát thương. */
export function petMult(c: PlayerCtrl | undefined, perk: LinhThuPerk): number {
  const e = c?.petEffect;
  return e?.perk === perk && e.pct > 0 && e.pct <= LINH_THU_PCT_MAX ? 1 + e.pct / 100 : 1;
}

/**
 * Nhặt giúp: chỉ đồ đang thuộc quyền CHÍNH chủ (không đụng đồ của đồng đội, đồ tự vứt hay đồ đã mở cho mọi người).
 * Túi đầy thì bỏ qua lặng lẽ.
 */
export function tickLinhThu(w: World): void {
  const rt = w.linhThu;
  if (!rt || w.now < rt.pickupAt) return;
  rt.pickupAt = w.now + LINH_THU_PICKUP_MS;
  for (const [sid, c] of w.ctrl) {
    const px = c.petEffect?.pickupPx ?? 0;
    const p = w.state.players.get(sid);
    if (!px || !p || p.dead || w.ghosts.has(sid)) continue;
    for (const [id, l] of w.state.loot) {
      if (l.owner !== sid || Math.hypot(l.x - p.x, l.y - p.y) > px) continue;
      const left = giveItem(w, sid, l.itemId, l.qty);
      if (left === 0) removeLoot(w, id);
      else l.qty = left;
    }
  }
}

/** Vào phòng: gán con đang đi theo cho state công khai và tác dụng của nó. */
export function applyLinhThu(w: World, sid: string): void {
  const rt = w.linhThu;
  const c = w.ctrl.get(sid);
  const p = w.state.players.get(sid);
  if (!rt || !c || !p) return;
  // Cờ `gm`: chỉ GM đang trong lượt thử (đã đánh dấu); trả về bản chụp rồi thì không còn thú đi theo
  if (rt.gmOnly && !(isGmAccount(w, c) && c.save.gmUsed === true)) return;
  follow(c, p, sanitizeLinhThu(c.save.linhThu, rt.kinds, rt.now()), rt.kinds);
}

function follow(
  c: PlayerCtrl,
  p: { pet: string },
  rec: LinhThuRecord | undefined,
  kinds: readonly LinhThuDef[],
) {
  p.pet = rec?.active ?? "";
  c.petEffect = linhThuEffect(rec, kinds) ?? undefined;
}

export function onLinhThu(w: World, sid: string, raw: unknown): void {
  const c = w.ctrl.get(sid);
  if (!w.linhThu?.gmOnly) return handle(w, sid, raw);
  if (!c || !isGmAccount(w, c)) return; // người thường: y như cờ tắt
  if (parseLinhThuRequest(raw)?.op === "state") return handle(w, sid, raw);
  gmEnter(w, sid, c, () => handle(w, sid, raw));
}

function handle(w: World, sid: string, raw: unknown): void {
  const msg = parseLinhThuRequest(raw);
  const c = w.ctrl.get(sid);
  const p = w.state.players.get(sid);
  const rt = w.linhThu;
  if (!rt || !msg || !c || !p) return;
  const now = rt.now();
  let rec = sanitizeLinhThu(c.save.linhThu, rt.kinds, now) ?? newLinhThu();
  const fail = (text: string) => w.events.toast(sid, { text, tone: "bad" });
  const send = () => w.events.linhThu(sid, linhThuView(rec, rt.kinds, now));
  if (msg.op === "state") return send();
  if (p.dead || w.ghosts.has(sid)) return;
  const keep = (next: LinhThuRecord) => {
    rec = next;
    c.save = { ...c.save, linhThu: next };
    follow(c, p, next, rt.kinds);
  };
  const take = (itemId: string) => {
    if (!exchangeItems(c.inv, [{ itemId, qty: 1 }], [])) return false;
    sendInv(w, sid);
    return true;
  };
  if (msg.op === "claim") {
    const next = linhThuClaim(rec, rt.kinds, now);
    if (next) keep(next);
  } else if (msg.op === "follow") {
    const next = linhThuFollow(rec, msg.id);
    if (next) keep(next);
  } else if (msg.op === "hatch") {
    const got = linhThuHatch(rec, msg.id, rt.kinds, now);
    if (got) {
      if (!take(got.itemId)) return fail("Không có trứng trong túi.");
      keep(got.rec);
      w.audit?.("linhThu.hatch", { name: p.name, kind: msg.id });
    }
  } else {
    const got = linhThuFeed(rec, msg.id, rt.kinds, now);
    if (got) {
      if (!take(got.itemId)) return fail("Không có thức ăn cho nó.");
      keep(got.rec);
    }
  }
  send();
}
