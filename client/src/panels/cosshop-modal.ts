/**
 * Hộp thoại cửa hàng phục sức (#2658 d, mục 98.2), NẠP LƯỜI (#1702 P2; xem `panels-loader.ts`): dùng ít (mỗi lần ghé người bán phục sức) nên không nằm trong gói khởi động.
 * `ui.ts` giữ cờ ý định mở (`cosShopOpen`), id NPC, tin `wardrobe` thô gần nhất và vỏ mỏng `toggleCosShop`; phần danh sách, mặc thử và gửi `lookBuy` ở đây.
 * Module này chỉ import module LÁ (không import `ui.ts`); thứ cần từ `ui.ts` nhận qua `CosShopDeps` lúc `init`.
 *
 * Luật thật nằm ở máy chủ (`lookBuy`: vai `shop`, tầm NPC, mục `shop` chưa gỡ hợp giới, chưa có, đủ Linh thạch; trừ ví -> lưu -> cấp kho): client dựng danh sách và khoá nút bằng CHÍNH các hàm
 * của `shared/` (`cosshop-model.ts`) rồi gửi `lookBuy { npcId, id }` và GIỮ hộp mở: máy chủ đáp bằng toast kết quả + tin `wardrobe` (dòng chuyển sang "Đã có") + ví mới (`refresh`).
 * Bấm tên một món để MẶC THỬ lên nhân vật (xem trước, không gửi gì).
 */
import { decodeLook, genderOfCode, type CosmeticDef, type Look } from "@tien-gioi/shared";
import { focusModal, isReducedMotion, modalStack, returnFocus } from "../a11y";
import { shopBuyPayload, shopRows, shopTryOn, type ShopRow } from "../cosshop-model";
import { fillCosShopRows } from "../cosshop-ui";
import { COSSHOP_GREETING, cosShopRowsHtml, cosShopWalletText } from "../cosshop-view";
import { sharedLayerStore } from "../gfx/avatar/shared-store";
import { LookPreview, type PreviewStatus } from "../look-preview";
import { withFocusKept } from "../panel-nav";
import { $ } from "../ui-util";
import { readWardrobe } from "../wardrobe";

export interface CosShopDeps {
  /** Gắn nút chạm / chuột (cùng `bindTap` của `UI.init`: chống click ma sau lần chạm). */
  bindTap: (id: string, fn: () => void) => void;
  /** Nút Đóng: đi qua `ui.toggleCosShop(false)` để cờ ý định của `ui.ts` cũng tắt. */
  requestClose: () => void;
  /** Id người bán đang mở hộp. */
  getNpc: () => string;
  /** Tin `wardrobe` thô gần nhất (chưa tin: `readWardrobe` làm sạch). */
  getWardrobeRaw: () => unknown;
  /** Ngoại hình công khai của chính mình (`Player.look`, `Player.gender`) hoặc `undefined` khi chưa vào phòng. */
  getAppearance: () =>
    | {
        look: unknown;
        gender: unknown;
        robe?: unknown;
        weapon?: unknown;
      }
    | undefined;
  /** Linh thạch đang có (chỉ để khoá nút / báo giá; máy chủ kiểm lại). */
  getCoin: () => number;
  /** Gửi `lookBuy` (nội dung đã qua `shopBuyPayload`). */
  onBuy: (msg: { npcId: string; id: string }) => void;
}

const MODAL_ID = "cosshop-modal";
/** Hai lần bấm Mua cùng một món trong khoảng này chỉ gửi MỘT tin (máy chủ cũng chặn, đây là cho đỡ tin rác). */
const BUY_GUARD_MS = 1200;

let shown = false;
let wired = false;
let deps: CosShopDeps | null = null;
/** Món đang mặc thử (id) hoặc `undefined` = xem ngoại hình hiện có. */
let selectedId: string | undefined;
let preview: LookPreview | null = null;
let lastBuy: { id: string; at: number } | null = null;
/** Dòng đang vẽ (để nút bấm tra lại đúng dữ liệu vừa hiện, không tính lại theo ví đã đổi). */
let rows: ShopRow[] = [];
/** Bảng ngoại trang thay cho `COSMETICS` (chỉ cho `window.__mockCosShop` của script kiểm); `undefined` = bảng thật. */
let table: readonly CosmeticDef[] | undefined;

/** Đặt bảng mẫu (chỉ script kiểm gọi qua `window.__mockCosShop`); vẽ lại nếu hộp đang mở. */
export function setTable(t: readonly CosmeticDef[] | undefined): void {
  table = t;
  refresh();
}

/** Đọc lại ngoại hình, kho và ví từ `ui.ts` rồi vẽ lại cả hộp (giữ món đang mặc thử nếu còn bán). */
function render(): void {
  if (!deps) return;
  const app = deps.getAppearance();
  const gender = genderOfCode(app?.gender);
  const current: Look = decodeLook(app?.look, gender, table);
  const wd = readWardrobe(deps.getWardrobeRaw());
  const owned = wd?.owned ?? new Set<string>();
  const coin = deps.getCoin();
  rows = shopRows(gender, owned, coin, table);
  if (selectedId !== undefined && !rows.some((r) => r.def.id === selectedId))
    selectedId = undefined;
  withFocusKept($(MODAL_ID), () => {
    fillCosShopRows($("cs-rows"), cosShopRowsHtml(rows, selectedId));
  });
  $("cs-status").textContent = wd
    ? cosShopWalletText(coin)
    : `${cosShopWalletText(coin)} Chưa nhận được kho đồ từ máy chủ: máy chủ sẽ không trừ tiền món ngươi đã có.`;
  const sel = rows.find((r) => r.def.id === selectedId)?.def;
  ensurePreview().core.setLook(gender, shopTryOn(current, sel), app?.robe, app?.weapon);
}

function ensurePreview(): LookPreview {
  if (preview) return preview;
  const canvas = $("cs-canvas") as HTMLCanvasElement;
  const note = $("cs-preview-note");
  preview = new LookPreview(canvas, {
    source: sharedLayerStore(), // kho ảnh DÙNG CHUNG với game, màn tạo nhân vật, bảng Ngoại trang và hộp Thợ Tóc
    reducedMotion: isReducedMotion,
    onStatus: (s: PreviewStatus) => {
      note.classList.toggle("is-off", s !== "missing"); // lớp, không phải `hidden` (xem `.wd-body .look-preview-note.is-off`)
      canvas.classList.toggle("is-missing", s === "missing");
    },
  });
  preview.start(); // vòng vẽ chỉ chạy khi canvas hiện (IntersectionObserver): hộp đóng thì không tốn khung nào
  return preview;
}

/** Gắn sự kiện (nút ✕, chọn mặc thử, Mua, xoay). Gọi nhiều lần cũng chỉ gắn MỘT lần. */
export function init(d: CosShopDeps): void {
  deps = d;
  if (wired) return;
  wired = true;
  d.bindTap("cs-close", () => d.requestClose());
  $("cs-rows").addEventListener("click", (e) => {
    const el = e.target as HTMLElement | null;
    const pick = el?.closest<HTMLElement>("[data-cs-pick]");
    if (pick) {
      const id = pick.dataset.csPick;
      // bấm lại món đang mặc thử thì bỏ mặc thử (xem lại ngoại hình hiện có)
      selectedId = id === selectedId ? undefined : rows.find((r) => r.def.id === id)?.def.id;
      render();
      return;
    }
    const buy = el?.closest<HTMLButtonElement>("[data-cs-buy]");
    if (!buy || buy.disabled) return;
    const row = rows.find((r) => r.def.id === buy.dataset.csBuy); // id lạ (HTML bị sửa tay): không có dòng thì bỏ qua
    const msg = row ? shopBuyPayload(d.getNpc(), row) : undefined;
    if (!msg) return; // đã có / thiếu tiền / id lạ: không gửi
    const now = performance.now();
    if (lastBuy && lastBuy.id === msg.id && now - lastBuy.at < BUY_GUARD_MS) return;
    lastBuy = { id: msg.id, at: now };
    d.onBuy(msg);
  });
  $("cs-rot-l").addEventListener("click", () => preview?.core.rotate(-1));
  $("cs-rot-r").addEventListener("click", () => preview?.core.rotate(1));
}

/** Hiện hộp, chưa mặc thử món nào. */
export function show(): void {
  if (shown) return;
  shown = true;
  selectedId = undefined;
  lastBuy = null;
  $(MODAL_ID).hidden = false;
  $("cs-greeting").textContent = COSSHOP_GREETING;
  modalStack.push(MODAL_ID);
  render();
  focusModal($(MODAL_ID));
}

/** Ẩn hộp và trả focus. Chưa hiện thì không làm gì (lúc chunk còn đang tải, người chơi đã đổi ý đóng). */
export function hide(): void {
  if (!shown) return;
  shown = false;
  $(MODAL_ID).hidden = true;
  modalStack.remove(MODAL_ID);
  returnFocus();
}

/** Ngoại hình / kho / ví đổi lúc hộp còn mở: vẽ lại (món đang mặc thử giữ nếu còn bán). */
export function refresh(): void {
  if (shown) render();
}
