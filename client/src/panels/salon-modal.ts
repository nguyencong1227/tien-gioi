/**
 * Hộp thoại Thợ Tóc / gương đồng (#2000 L5, phần 3, lát 2), NẠP LƯỜI (#1702 P2; xem `panels-loader.ts`): dùng ít (mỗi lần ghé Thợ Tóc) nên không nằm trong gói khởi động.
 * `ui.ts` giữ cờ ý định mở (`salonOpen`), id NPC, tin `wardrobe` thô gần nhất và vỏ mỏng `toggleSalon`; phần chọn kiểu, báo giá, xem trước và gửi `lookSalon` ở đây.
 * Module này chỉ import module LÁ (không import `ui.ts`); thứ cần từ `ui.ts` nhận qua `SalonDeps` lúc `init`.
 *
 * Luật thật nằm ở máy chủ (`sanitizeLook` chế độ `salon`, phí và lần miễn phí ở `lookSalon`): client dựng ý định bằng CHÍNH các hàm đó (`salon-model.ts`), gửi `lookSalon { npcId, look }` rồi ĐÓNG hộp
 * (máy chủ đáp bằng toast kết quả + tin `wardrobe` + `Player.look` mới; thiếu tiền / không đổi gì thì máy chủ không trừ gì).
 */
import {
  LOOK_SALON_FEE,
  decodeLook,
  genderOfCode,
  type CosmeticDef,
  type Look,
  type LookKey,
} from "@tien-gioi/shared";
import { focusModal, isReducedMotion, modalStack, returnFocus } from "../a11y";
import { sharedLayerStore } from "../gfx/avatar/shared-store";
import { LookPreview, type PreviewStatus } from "../look-preview";
import { withFocusKept } from "../panel-nav";
import {
  SALON_KEYS,
  normalizeSalonLook,
  salonPayload,
  salonQuote,
  salonStep,
  type SalonOffer,
} from "../salon-model";
import { fillSalonRows } from "../salon-ui";
import { SALON_GREETING, salonApplyLabel, salonPriceText, salonRowsHtml } from "../salon-view";
import { $ } from "../ui-util";
import { readWardrobe } from "../wardrobe";

export interface SalonDeps {
  /** Gắn nút chạm / chuột (cùng `bindTap` của `UI.init`: chống click ma sau lần chạm). */
  bindTap: (id: string, fn: () => void) => void;
  /** Nút Đóng: đi qua `ui.toggleSalon(false)` để cờ ý định của `ui.ts` cũng tắt. */
  requestClose: () => void;
  /** Id Thợ Tóc đang mở hộp. */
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
  /** Linh thạch đang có (chỉ để báo giá / khoá nút; máy chủ kiểm lại). */
  getCoin: () => number;
  /** Gửi `lookSalon` (nội dung đã qua `salonPayload`). */
  onSalon: (msg: { npcId: string; look: string }) => void;
}

const MODAL_ID = "salon-modal";

/** Hộp đang hiện (khác cờ ý định của `ui.ts`: cờ đó bật ngay lúc bấm, kể cả khi chunk chưa về). */
let shown = false;
let wired = false;
let deps: SalonDeps | null = null;
/** Ngoại hình hiện có (từ máy chủ) và bản nháp đang chọn; giới của người chơi. */
let current: Look | null = null;
let draft: Look | null = null;
let gender: ReturnType<typeof genderOfCode> = genderOfCode(undefined);
let owned: ReadonlySet<string> = new Set();
let offer: SalonOffer = { free: false, fee: LOOK_SALON_FEE };
let preview: LookPreview | null = null;
/** Bảng ngoại trang thay cho `COSMETICS` (chỉ cho `window.__mockSalon` của script kiểm); `undefined` = bảng thật. */
let table: readonly CosmeticDef[] | undefined;

/** Đặt bảng mẫu (chỉ script kiểm gọi qua `window.__mockSalon`); vẽ lại nếu hộp đang mở. */
export function setTable(t: readonly CosmeticDef[] | undefined): void {
  table = t;
  refresh();
}

/** Đọc lại ngoại hình, kho và bảng giá từ `ui.ts` (giữ bản nháp nếu còn hợp lệ) rồi vẽ lại cả hộp. */
function render(): void {
  if (!deps) return;
  const app = deps.getAppearance();
  gender = genderOfCode(app?.gender);
  current = decodeLook(app?.look, gender, table);
  const wd = readWardrobe(deps.getWardrobeRaw());
  owned = wd?.owned ?? new Set<string>();
  // Chưa nhận được bảng giá: tính theo phí mặc định (không bao giờ báo rẻ hơn thật); máy chủ vẫn là người quyết
  offer = wd ? { free: wd.salonFree, fee: wd.salonFee } : { free: false, fee: LOOK_SALON_FEE };
  draft = normalizeSalonLook(draft ?? current, current, gender, owned, table);
  const q = salonQuote(current, draft, offer, deps.getCoin(), gender, owned, table);
  withFocusKept($(MODAL_ID), () => {
    fillSalonRows($("sl-rows"), salonRowsHtml(draft!, gender, owned, table));
    const apply = $("sl-apply") as HTMLButtonElement;
    apply.textContent = salonApplyLabel(q);
    apply.disabled = !q.canApply;
  });
  $("sl-price").textContent = salonPriceText(q, offer, deps.getCoin());
  $("sl-status").textContent = wd
    ? ""
    : "Chưa nhận được bảng giá từ máy chủ: tính theo phí mặc định.";
  ensurePreview().core.setLook(gender, draft, app?.robe, app?.weapon);
}

function ensurePreview(): LookPreview {
  if (preview) return preview;
  const canvas = $("sl-canvas") as HTMLCanvasElement;
  const note = $("sl-preview-note");
  preview = new LookPreview(canvas, {
    source: sharedLayerStore(), // kho ảnh DÙNG CHUNG với game, màn tạo nhân vật và bảng Ngoại trang
    reducedMotion: isReducedMotion,
    onStatus: (s: PreviewStatus) => {
      note.classList.toggle("is-off", s !== "missing"); // lớp, không phải `hidden` (xem `.wd-body .look-preview-note.is-off`)
      canvas.classList.toggle("is-missing", s === "missing");
    },
  });
  preview.start(); // vòng vẽ chỉ chạy khi canvas hiện (IntersectionObserver): hộp đóng thì không tốn khung nào
  return preview;
}

/** Gắn sự kiện (nút ✕, các nút ‹ ›, xoay, "Đổi diện mạo"). Gọi nhiều lần cũng chỉ gắn MỘT lần. */
export function init(d: SalonDeps): void {
  deps = d;
  if (wired) return;
  wired = true;
  d.bindTap("sl-close", () => d.requestClose());
  $("sl-rows").addEventListener("click", (e) => {
    const b = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-salon-key]");
    if (!b || !draft) return;
    const key = b.dataset.salonKey;
    if (!SALON_KEYS.some((k) => k === key)) return; // ô lạ (HTML bị sửa tay): bỏ qua
    draft = salonStep(draft, key as LookKey, Number(b.dataset.salonStep), gender, owned, table);
    render();
  });
  $("sl-rot-l").addEventListener("click", () => preview?.core.rotate(-1));
  $("sl-rot-r").addEventListener("click", () => preview?.core.rotate(1));
  d.bindTap("sl-apply", () => {
    if (!current || !draft) return;
    const q = salonQuote(current, draft, offer, d.getCoin(), gender, owned, table);
    const msg = q.canApply
      ? salonPayload(d.getNpc(), current, draft, gender, owned, table)
      : undefined;
    if (!msg) return; // không đổi gì / thiếu tiền / id NPC lạ: không gửi
    d.requestClose();
    d.onSalon(msg);
  });
}

/** Hiện hộp, bản nháp bắt đầu từ ngoại hình hiện có. */
export function show(): void {
  if (shown) return;
  shown = true;
  draft = null;
  $(MODAL_ID).hidden = false;
  $("sl-greeting").textContent = SALON_GREETING;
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

/** Ngoại hình / kho / bảng giá / ví đổi lúc hộp còn mở: vẽ lại (bản nháp giữ nếu còn hợp lệ). */
export function refresh(): void {
  if (shown) render();
}
