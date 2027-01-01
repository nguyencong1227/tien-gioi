// Động phủ (mục 121 B3, `shared/src/dong-phu.ts`): mở bằng Linh thạch, gieo và thu linh dược. Chỉ chạy khi cờ `DONG_PHU` bật (`World.dongPhu`).
// Hồ sơ nằm TRONG tệp nhân vật (`save.dongPhu`) cùng ví và túi, nên trừ tiền / nhận đồ lưu nguyên khối; không đặt lại khi sang kiếp.
import {
  DONG_PHU_MIN_REALM,
  DONG_PHU_PRICE,
  dongPhuHarvest,
  dongPhuPlant,
  dongPhuView,
  newDongPhu,
  parseDongPhuRequest,
  sanitizeDongPhu,
  type LinhDuocDef,
} from "@tien-gioi/shared";
import type { World } from "../world";
import { isGmAccount } from "./gm-guard";
import { gmEnter } from "./gm-prepare";
import { exchangeItems, sendInv } from "./inventory";
import { trySpendCoin } from "./wallet";

export interface DongPhuRuntime {
  herbs: readonly LinhDuocDef[];
  /** Giờ thật (ms); test thay để chạy nhanh. */
  now: () => number;
  /** Cờ `DONG_PHU=gm` (mục 145): chỉ tài khoản GM. */
  gmOnly?: boolean;
}

export function onDongPhu(w: World, sid: string, raw: unknown): void {
  const c = w.ctrl.get(sid);
  if (!w.dongPhu?.gmOnly) return handle(w, sid, raw);
  if (!c || !isGmAccount(w, c)) return; // người thường: y như cờ tắt
  if (parseDongPhuRequest(raw)?.op === "state") return handle(w, sid, raw);
  gmEnter(w, sid, c, () => handle(w, sid, raw));
}

function handle(w: World, sid: string, raw: unknown): void {
  const msg = parseDongPhuRequest(raw);
  const c = w.ctrl.get(sid);
  const p = w.state.players.get(sid);
  const rt = w.dongPhu;
  if (!rt || !msg || !c || !p) return;
  const now = rt.now();
  let rec = sanitizeDongPhu(c.save.dongPhu, rt.herbs, now);
  const fail = (text: string) => w.events.toast(sid, { text, tone: "bad" });
  const send = () => w.events.dongPhu(sid, dongPhuView(rec, rt.herbs, now));
  if (msg.op === "state") return send();
  if (p.dead || w.ghosts.has(sid)) return;
  if (p.realm < DONG_PHU_MIN_REALM) return fail("Phải đạt Trúc Cơ mới dùng được động phủ.");
  // cổng vào bí cảnh cũng là `inTown`: chỉ nhận trấn ở bản đồ thường
  if ((w.map.def.kind ?? "world") !== "world" || !w.map.inTown(p.x, p.y))
    return fail("Về trấn mới vào được động phủ.");
  const keep = (next: NonNullable<typeof rec>) => {
    rec = next;
    c.save = { ...c.save, dongPhu: next };
  };
  if (msg.op === "open") {
    if (rec) return send();
    if (!trySpendCoin(w, sid, DONG_PHU_PRICE))
      return fail(`Mở động phủ cần ${DONG_PHU_PRICE} Linh thạch.`);
    keep(newDongPhu());
    w.audit?.("dongPhu.open", { name: p.name, coin: DONG_PHU_PRICE });
  } else if (!rec) {
    return fail("Bạn chưa mở động phủ.");
  } else if (msg.op === "plant") {
    const next = dongPhuPlant(rec, msg.plot, msg.herbId, rt.herbs, now);
    if (!next) return send();
    if (!trySpendCoin(w, sid, next.cost)) return fail("Không đủ Linh thạch mua hạt.");
    keep(next.rec);
  } else {
    const got = dongPhuHarvest(rec, msg.plot, rt.herbs, now);
    if (!got) return send();
    if (!exchangeItems(c.inv, [], [{ itemId: got.itemId, qty: got.qty }]))
      return fail("Túi đầy, chưa thu được.");
    keep(got.rec);
    sendInv(w, sid, [{ itemId: got.itemId, qty: got.qty }]);
  }
  send();
}
