// Linh thú (mục 121 B4, `shared/src/linh-thu.ts`): ấp trứng, đón, cho ăn, chọn con đi theo. Chỉ chạy khi cờ `LINH_THU` bật (`World.linhThu`).
// Hồ sơ nằm TRONG tệp nhân vật (`save.linhThu`) cùng túi, nên trừ trứng / thức ăn lưu nguyên khối; không đặt lại khi sang kiếp.
// Người khác chỉ thấy loài đang đi theo (`Player.pet`, đổi rất hiếm); tác dụng của linh thú là lát sau.
import {
  linhThuClaim,
  linhThuFeed,
  linhThuFollow,
  linhThuHatch,
  linhThuView,
  newLinhThu,
  parseLinhThuRequest,
  sanitizeLinhThu,
  type LinhThuDef,
  type LinhThuRecord,
} from "@tien-gioi/shared";
import type { World } from "../world";
import { exchangeItems, sendInv } from "./inventory";

export interface LinhThuRuntime {
  kinds: readonly LinhThuDef[];
  /** Giờ thật (ms); test thay để chạy nhanh. */
  now: () => number;
}

/** Vào phòng: gán con đang đi theo cho state công khai. */
export function applyLinhThu(w: World, sid: string): void {
  const rt = w.linhThu;
  const c = w.ctrl.get(sid);
  const p = w.state.players.get(sid);
  if (!rt || !c || !p) return;
  p.pet = sanitizeLinhThu(c.save.linhThu, rt.kinds, rt.now())?.active ?? "";
}

export function onLinhThu(w: World, sid: string, raw: unknown): void {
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
    p.pet = next.active ?? "";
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
