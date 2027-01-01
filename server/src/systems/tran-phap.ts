// Trận pháp (mục 121 B5, `shared/src/tran-phap.ts`): đặt / thu trận và ba tác dụng. Chỉ chạy khi cờ `TRAN_PHAP` bật (`World.tranPhap`).
// Trận chỉ nằm trong bộ nhớ của phòng; khoá theo đạo hiệu nên vào lại phòng không đặt được trận thứ hai. Ảnh chụp (`TRAN_PHAP_ZONES_MSG`) chỉ gửi lúc vào / nối lại; đặt / thu / hết hạn gửi tin thay đổi (`TRAN_PHAP_DELTA_MSG`, #3642); client vẽ ở `client/src/gfx/tran-phap/`.
import {
  TRAN_ZONES_MAX,
  parseTranPhapRequest,
  tranBonus,
  tranPlaceDenied,
  type TranPhapDef,
  type TranPhapLoai,
  type TranPhapZone,
  type TranZoneView,
} from "@tien-gioi/shared";
import type { World } from "../world";
import { exchangeItems, sendInv } from "./inventory";
import { gmBlocked, isGmAccount, isGmSid } from "./gm-guard";
import { gmEnter } from "./gm-prepare";

/** `gm`: trận đặt khi cờ là `gm` (mục 145), chỉ có tác dụng với chính GM đặt nó. */
export type TranZone = TranPhapZone & { sect: string; gm?: boolean };

export interface TranPhapRuntime {
  table: readonly TranPhapDef[];
  /** Khoá: đạo hiệu viết thường của chủ trận (mỗi người một trận). */
  zones: Map<string, TranZone>;
  /** Cờ `TRAN_PHAP=gm` (mục 145): chỉ tài khoản GM. */
  gmOnly?: boolean;
}

/** Phần trăm loại `loai` mà người chơi `sid` đang được hưởng: trận của mình, của đồng đội hoặc đồng môn. */
export function tranPct(w: World, sid: string, loai: TranPhapLoai): number {
  const rt = w.tranPhap;
  if (!rt || rt.zones.size === 0) return 0;
  const p = w.state.players.get(sid);
  if (!p) return 0;
  const me = p.name.toLowerCase();
  return tranBonus(rt.zones.values(), rt.table, loai, p.x, p.y, w.now, (owner) => {
    const z = rt.zones.get(owner);
    // Trận của GM chỉ cộng cho chính GM đang trong lượt thử (đã trả về bản chụp thì thôi)
    if (z?.gm) return owner === me && isGmSid(w, sid);
    if (owner === me || w.parties.sameParty(me, owner)) return true;
    return p.sect !== "" && z?.sect === p.sect;
  });
}

/**
 * Hệ số tốc độ của quái THƯỜNG đứng tại (x, y): khốn trận của ai cũng làm chậm. Riêng trận của GM (cờ `gm`) chỉ làm chậm quái
 * RIÊNG của chính GM đó (`only`): làm chậm quái chung là người khác được lợi.
 */
export function tranSlow(w: World, x: number, y: number, only?: string): number {
  const rt = w.tranPhap;
  if (!rt || rt.zones.size === 0) return 1;
  const mine = only === undefined ? undefined : w.state.players.get(only)?.name.toLowerCase();
  const slows = (owner: string) => !rt.zones.get(owner)?.gm || owner === mine;
  return 1 - tranBonus(rt.zones.values(), rt.table, "khon_tran", x, y, w.now, slows) / 100;
}

/** Trận còn hạn ở dạng gửi đi (toạ độ làm tròn: số lẻ chỉ làm phình tin); `null` nếu đã hết hạn. */
function viewOf(w: World, rt: TranPhapRuntime, z: TranZone): TranZoneView | null {
  const loai = rt.table.find((d) => d.id === z.defId)?.loai;
  if (!loai || w.now >= z.until) return null;
  return { loai, owner: z.owner, x: Math.round(z.x), y: Math.round(z.y), ms: z.until - w.now };
}

/**
 * Ảnh chụp cho người vừa vào / nối lại: tối đa `TRAN_ZONES_MAX` trận GẦN nhất, xếp xa trước gần sau (client đầy thì bỏ mục đầu).
 * Danh sách rỗng vẫn gửi: client dựa vào tin này để biết trận pháp đang bật.
 */
export function sendTranZones(w: World, sid: string): void {
  const rt = w.tranPhap;
  const p = w.state.players.get(sid);
  // Cờ `gm`: người thường không nhận ảnh chụp (client coi tin này là "trận pháp đang bật")
  if (!rt || !p || (rt.gmOnly && !isGmAccount(w, w.ctrl.get(sid)))) return;
  const zones: TranZoneView[] = [];
  for (const z of rt.zones.values()) {
    const v = viewOf(w, rt, z);
    if (v) zones.push(v);
  }
  const d2 = (z: TranZoneView) => (z.x - p.x) ** 2 + (z.y - p.y) ** 2;
  zones.sort((a, b) => d2(b) - d2(a));
  w.events.tranZones(sid, { zones: zones.slice(-TRAN_ZONES_MAX) });
}

/** Gỡ trận hết hạn, có gỡ thì báo cả phòng những chủ trận vừa mất. */
export function tickTranPhap(w: World): void {
  const rt = w.tranPhap;
  if (!rt || rt.zones.size === 0) return;
  let gone: string[] | undefined;
  for (const [k, z] of rt.zones) {
    if (w.now < z.until) continue;
    rt.zones.delete(k);
    (gone ??= []).push(k);
  }
  if (gone) w.events.tranDelta({ add: [], remove: gone });
}

export function onTranPhap(w: World, sid: string, raw: unknown): void {
  if (!w.tranPhap?.gmOnly) {
    if (gmBlocked(w, sid)) return; // trận cộng sức cho đồng đội / đồng môn đứng trong đó
    return handle(w, sid, raw);
  }
  const c = w.ctrl.get(sid);
  if (!c || !isGmAccount(w, c)) return; // người thường: y như cờ tắt
  if (parseTranPhapRequest(raw)?.op !== "place") return handle(w, sid, raw);
  gmEnter(w, sid, c, () => handle(w, sid, raw));
}

function handle(w: World, sid: string, raw: unknown): void {
  const msg = parseTranPhapRequest(raw);
  const rt = w.tranPhap;
  // `ready`: đang mở hộp thoại chặn đường thì bị khoá, không đặt / thu được
  const who = w.ready(sid);
  if (!rt || !msg || !who || w.ghosts.has(sid)) return;
  const { p, c } = who;
  const key = p.name.toLowerCase();
  const toast = (text: string, tone: "good" | "bad") => w.events.toast(sid, { text, tone });
  if (msg.op === "place" && (p.fly || c.flyAt !== undefined))
    return toast("Đang ngự kiếm, không đặt trận được.", "bad");
  if (msg.op === "remove") {
    if (!rt.zones.delete(key)) return;
    w.events.tranDelta({ add: [], remove: [key] });
    toast("Đã thu trận.", "good");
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
  const zone: TranZone = {
    defId: def.id,
    owner: key,
    x: p.x,
    y: p.y,
    until: w.now + def.durationS * 1000,
    sect: p.sect,
    ...(rt.gmOnly ? { gm: true } : {}),
  };
  rt.zones.set(key, zone);
  w.events.tranDelta({ add: [viewOf(w, rt, zone)!], remove: [] });
  toast(`Đã đặt ${def.name}.`, "good");
  w.audit?.("tranPhap.place", { name: p.name, kind: def.id });
}
