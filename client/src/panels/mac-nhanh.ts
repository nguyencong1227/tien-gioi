/**
 * Thẻ "MẶC NHANH" ở màn chơi (QUYET_DINH_M3 mục 151.4, #3884): vừa nhận món TỐT HƠN HẲN món đang mặc thì mời mặc ngay. Tối đa một thẻ, tự mất sau 8 giây; đang đánh hoặc đang mở bảng thì đợi.
 * Mặc xong thẻ đổi thành "Hoàn tác" trong 5 giây. Client chỉ gửi ý định (`equip` / `unequip`), chờ state máy chủ rồi mới báo đã mặc.
 * Nằm CÙNG chunk `menu-moi-dao-the` vì dùng chung `equip-better` (tách chunk thì phần chung rơi vào tổng JS); chạy cả khi `?menu=moi` tắt. Chỉ nạp khi túi vừa thêm một trang bị.
 */
import "../mac-nhanh.css";
import { ITEM_BY_ID, type EquipSlot } from "@tien-gioi/shared";
import { compareGear } from "../equip-better";
import { deltaText } from "../equip-panel";
import { freshPick, hitsButton, placeCard } from "../mac-nhanh-model";
import { $, onPress } from "../ui-util";
import { el, type DaoTheDeps } from "./dao-the-moi";

const OFFER_MS = 8000;
/** Hạn của nút Hoàn tác, cũng là hạn chờ máy chủ xác nhận (rớt mạng, bị từ chối: bỏ thẻ) */
const UNDO_MS = 5000;
/** Nút vừa hiện / vừa đổi nghĩa: bỏ qua cú chạm theo đà */
const GUARD_MS = 400;
const TICK_MS = 250;

export interface MacNhanhDeps extends DaoTheDeps {
  /** Đang đánh, hoặc đang mở bảng / hộp thoại */
  busy: () => boolean;
}

let deps: MacNhanhDeps | null = null;
const fresh = new Set<string>();
let timer = 0;
let card: {
  box: HTMLElement;
  title: HTMLElement;
  note: HTMLElement;
  btn: HTMLButtonElement;
  slot: EquipSlot;
  itemId: string;
  /** Món đang mặc trước khi đổi ("" = ô trống) */
  old: string;
  phase: "offer" | "wait" | "undo";
  since: number;
} | null = null;

export function init(d: MacNhanhDeps): void {
  deps ??= d;
}

/** Túi vừa thêm trang bị `itemId`. */
export function gained(itemId: string): void {
  fresh.add(itemId);
  timer ||= window.setInterval(tick, TICK_MS);
}

const bagIndex = (id: string) => deps!.invSlots().findIndex((s) => s?.itemId === id);

function enter(phase: "offer" | "wait" | "undo"): void {
  card!.phase = phase;
  card!.since = performance.now();
  card!.btn.disabled = phase === "wait";
}

function close(): void {
  card?.box.remove();
  card = null;
}

function press(): void {
  const c = card;
  const d = deps!;
  if (!c || c.phase === "wait" || performance.now() - c.since < GUARD_MS) return;
  const offer = c.phase === "offer";
  const i = bagIndex(offer ? c.itemId : c.old);
  if (offer) c.old = d.equip()[c.slot] ?? "";
  if (i >= 0) d.callbacks()?.onEquip(i);
  else if (!offer && !c.old) d.callbacks()?.onUnequip(c.slot); // món cũ đã rời túi thì thôi, không tháo món mới
  if (offer) enter("wait");
  else close();
}

function open(): void {
  const d = deps!;
  const pick = freshPick(fresh, d.equip(), d.invSlots(), d.realm(), d.tier());
  if (!pick) return fresh.clear();
  fresh.delete(pick.itemId);
  const cmp = compareGear(d.equip(), pick.itemId, d.realm(), d.tier());
  const box = el("div", "");
  box.id = "mac-nhanh";
  const icon = el("span", "mn-hinh");
  d.applyItemVisual(icon, ITEM_BY_ID[pick.itemId]);
  const text = el("div", "mn-chu");
  text.ariaLive = "polite";
  const title = el("b", "", pick.name);
  const gain = cmp.up.slice(0, 2).map(deltaText).join(", ");
  const note = el("small", "", `▲ ${gain || "Thêm nội tại"}`);
  text.append(title, note);
  const btn = el("button", "", "Mặc");
  onPress(btn, press, true);
  box.append(icon, text, btn);
  $("ui").append(box);
  card = { ...pick, box, title, note, btn, old: "", phase: "offer", since: 0 };
  enter("offer");
}

/** Đặt thẻ vào chỗ trống; đang ở chỗ không đè nút nào thì giữ nguyên (không nhảy dưới ngón tay). */
function place(c: NonNullable<typeof card>): void {
  const seen = (sel: string) =>
    [...document.querySelectorAll(sel)]
      .filter((e) => !e.closest("#mac-nhanh, [role='dialog'], dialog, .modal"))
      .map((e) => e.getBoundingClientRect())
      .filter((b) => b.width && b.height);
  const buttons = seen("#ui button, #dpad, #minimap-wrap");
  const cur = c.box.getBoundingClientRect();
  if (!cur.width) return;
  const inside = cur.right <= innerWidth && cur.bottom <= innerHeight;
  if (c.box.style.left && inside && !hitsButton(cur, buttons)) return;
  const p = placeCard(
    innerWidth,
    innerHeight,
    cur.width,
    cur.height,
    buttons,
    seen("#ui .panel, #gain-feed"),
    // không có bố cục vòng cung (máy tính bảng, `?hud=cu`) thì nút vẫn ở bên phải dù máy còn nhớ "Đổi bên nút"
    document.documentElement.matches('.hud-cung[data-tay="trai"]'),
  );
  c.box.style.left = `${p.x}px`;
  c.box.style.top = `${p.y}px`;
}

function tick(): void {
  const d = deps!;
  const c = card;
  if (!c) {
    if (fresh.size && !d.busy()) open();
    if (card) place(card);
    else if (!fresh.size) {
      window.clearInterval(timer);
      timer = 0;
    }
    return;
  }
  const age = performance.now() - c.since;
  const worn = d.equip()[c.slot] === c.itemId;
  if (c.phase === "wait" && worn) {
    c.title.textContent = `Đã mặc ${c.title.textContent}`;
    c.note.textContent = "";
    c.btn.textContent = "Hoàn tác";
    enter("undo");
  } else if (
    age > (c.phase === "offer" ? OFFER_MS : UNDO_MS) ||
    // món đã vứt / bán, đã mặc từ bảng khác; hoặc đã đổi món khác sau khi mặc
    (c.phase === "offer" ? worn || bagIndex(c.itemId) < 0 : c.phase === "undo" && !worn)
  )
    return close();
  place(c);
}
