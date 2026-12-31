// Trận pháp (mục 121 B5, `shared/src/tran-phap.ts`): đặt / thu trận và ba tác dụng. Chỉ chạy khi cờ `TRAN_PHAP` bật (`World.tranPhap`).
// Trận chỉ nằm trong bộ nhớ của phòng; khoá theo đạo hiệu nên vào lại phòng không đặt được trận thứ hai. Client chưa vẽ (lát sau).
import {
  parseTranPhapRequest,
  tranBonus,
  tranPlaceDenied,
  type TranPhapDef,
  type TranPhapLoai,
  type TranPhapZone,
} from "@tien-gioi/shared";
import type { World } from "../world";
import { exchangeItems, sendInv } from "./inventory";

export type TranZone = TranPhapZone & { sect: string };

export interface TranPhapRuntime {
  table: readonly TranPhapDef[];
  /** Khoá: đạo hiệu viết thường của chủ trận (mỗi người một trận). */
  zones: Map<string, TranZone>;
}

/** Phần trăm loại `loai` mà người chơi `sid` đang được hưởng: trận của mình, của đồng đội hoặc đồng môn. */
export function tranPct(w: World, sid: string, loai: TranPhapLoai): number {
  const rt = w.tranPhap;
  if (!rt || rt.zones.size === 0) return 0;
  const p = w.state.players.get(sid);
  if (!p) return 0;
  const me = p.name.toLowerCase();
  return tranBonus(rt.zones.values(), rt.table, loai, p.x, p.y, w.now, (owner) => {
    if (owner === me || w.parties.sameParty(me, owner)) return true;
    return p.sect !== "" && rt.zones.get(owner)?.sect === p.sect;
  });
}

/** Hệ số tốc độ của quái THƯỜNG đứng tại (x, y): khốn trận của ai cũng làm chậm. */
export function tranSlow(w: World, x: number, y: number): number {
  const rt = w.tranPhap;
  if (!rt || rt.zones.size === 0) return 1;
  return 1 - tranBonus(rt.zones.values(), rt.table, "khon_tran", x, y, w.now, () => true) / 100;
}

export function onTranPhap(w: World, sid: string, raw: unknown): void {
  const msg = parseTranPhapRequest(raw);
  const c = w.ctrl.get(sid);
  const p = w.state.players.get(sid);
  const rt = w.tranPhap;
  if (!rt || !msg || !c || !p || p.dead || w.ghosts.has(sid)) return;
  const key = p.name.toLowerCase();
  const toast = (text: string, tone: "good" | "bad") => w.events.toast(sid, { text, tone });
  if (msg.op === "remove") {
    if (rt.zones.delete(key)) toast("Đã thu trận.", "good");
    return;
  }
  const def = rt.table.find((d) => d.itemId === msg.itemId);
  if (!def) return;
  const denied = tranPlaceDenied({
    x: p.x,
    y: p.y,
    inTown: w.map.inTown(p.x, p.y),
    openWorld: (w.map.def.kind ?? "world") === "world" && w.arena === null && w.runId === null,
    duel: p.duel || w.duels.has(sid),
    portals: w.map.portals,
  });
  if (denied) return toast(denied, "bad");
  if (!exchangeItems(c.inv, [{ itemId: def.itemId, qty: 1 }], []))
    return toast("Không có trận bàn trong túi.", "bad");
  sendInv(w, sid);
  for (const [k, z] of rt.zones) if (w.now >= z.until) rt.zones.delete(k);
  rt.zones.set(key, {
    defId: def.id,
    owner: key,
    x: p.x,
    y: p.y,
    until: w.now + def.durationS * 1000,
    sect: p.sect,
  });
  toast(`Đã đặt ${def.name}.`, "good");
  w.audit?.("tranPhap.place", { name: p.name, kind: def.id });
}
