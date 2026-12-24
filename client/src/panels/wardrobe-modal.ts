/**
 * Bảng Ngoại trang / tủ đồ (#2000 lát 3b), NẠP LƯỜI (#1702 P2; xem `panels-loader.ts`): chỉ dùng khi bật `?avatar=lop` và người chơi bấm nút "Ngoại trang" ở bảng nhân vật, nên không nằm trong gói khởi động.
 * `ui.ts` giữ cờ ý định mở (`wardrobeOpen`), tin `wardrobe` thô gần nhất và vỏ mỏng `toggleWardrobe`; phần chọn ô, mặc / gỡ, nhuộm và xem trước ở đây.
 * Module này chỉ import module LÁ (không import `ui.ts`); thứ cần từ `ui.ts` nhận qua `WardrobeDeps` lúc `init`.
 *
 * Luật thật nằm ở máy chủ (`sanitizeLook` chế độ `wear`): client chỉ dựng ý định bằng CHÍNH hàm đó (`wearChange` / `dyeChange`), gửi `lookSet { look }` và nghe `Player.look` + tin `wardrobe` quay lại.
 */
import {
  decodeLook,
  encodeLook,
  genderOfCode,
  type CosmeticDef,
  type CosmeticSlot,
  type Look,
} from "@tien-gioi/shared";
import { focusModal, isReducedMotion, modalStack, returnFocus } from "../a11y";
import { sharedLayerStore } from "../gfx/avatar/shared-store";
import { LookPreview, type PreviewStatus } from "../look-preview";
import { withFocusKept } from "../panel-nav";
import { $ } from "../ui-util";
import {
  ROOT_PALETTE_KEYS,
  WARDROBE_SLOTS,
  clickedCode,
  dyeChange,
  paletteChange,
  lookSetPayload,
  pickSlot,
  readWardrobe,
  SENT_LOOK_HOLD_MS,
  reconcileLook,
  wardrobeView,
  wearChange,
  type RootPaletteKey,
  type SentLook,
} from "../wardrobe";
import { fillDye, fillItems, fillRootPalette, fillSlotTabs } from "../wardrobe-ui";

export interface WardrobeDeps {
  /** Gắn nút chạm / chuột (cùng `bindTap` của `UI.init`: chống click ma sau lần chạm). */
  bindTap: (id: string, fn: () => void) => void;
  /** Nút Đóng: đi qua `ui.toggleWardrobe(false)` để cờ ý định của `ui.ts` cũng tắt. */
  requestClose: () => void;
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
  /** Gửi `lookSet` (nội dung đã qua `lookSetPayload`). */
  onLookSet: (msg: { look: string }) => void;
  /** Giờ (ms) — tiêm vào để kiểm thử. */
  now?: () => number;
}

const MODAL_ID = "wardrobe-modal";

let shown = false;
let wired = false;
let deps: WardrobeDeps | null = null;
let slot: CosmeticSlot | undefined;
/** Ngoại hình đang hiện (đã tính lệnh vừa gửi chưa được máy chủ xác nhận) và giới của nó. */
let current: Look | null = null;
let gender: ReturnType<typeof genderOfCode> = genderOfCode(undefined);
let sent: SentLook | null = null;
/** Hẹn vẽ lại khi hết hạn chờ máy chủ: không có tin nào tới nữa (máy chủ TỪ CHỐI và state không đổi) thì nếu không hẹn bảng sẽ kẹt ở bản lạc quan. */
let holdTimer: ReturnType<typeof setTimeout> | undefined;
let preview: LookPreview | null = null;
/** Bảng ngoại trang thay cho `COSMETICS` (chỉ cho `?debug=1` + phòng giả của script kiểm: bảng thật chưa có y phục / mũ / áo choàng); `undefined` = bảng thật. */
let table: readonly CosmeticDef[] | undefined;

/** Đặt bảng mẫu (chỉ script kiểm gọi qua `window.__mockWardrobe`); vẽ lại nếu bảng đang mở. */
export function setTable(t: readonly CosmeticDef[] | undefined): void {
  table = t;
  refresh();
}

const nowMs = () => (deps?.now ?? (() => performance.now()))();

/** Đọc lại ngoại hình + tủ đồ từ `ui.ts` rồi vẽ lại cả bảng. */
function render(): void {
  if (!deps) return;
  const app = deps.getAppearance();
  gender = genderOfCode(app?.gender);
  const server = encodeLook(decodeLook(app?.look, gender, table));
  const r = reconcileLook(server, sent, nowMs());
  sent = r.sent;
  clearTimeout(holdTimer);
  holdTimer = sent
    ? setTimeout(() => refresh(), Math.max(0, sent.at + SENT_LOOK_HOLD_MS - nowMs()) + 20)
    : undefined;
  current = decodeLook(r.look, gender, table);
  const wd = readWardrobe(deps.getWardrobeRaw());
  const views = wardrobeView(current, gender, wd?.owned ?? new Set<string>(), table);
  slot = pickSlot(views, slot);
  const sv = views.find((v) => v.slot === slot)!;
  withFocusKept($(MODAL_ID), () => {
    fillSlotTabs($("wd-tabs"), views, slot!);
    fillItems($("wd-items"), sv);
    fillRootPalette($("wd-pal"), current!);
    fillDye($("wd-dye"), current!);
  });
  $("wd-status").textContent = wd
    ? ""
    : "Chưa nhận được tủ đồ từ máy chủ: chỉ hiện mục có sẵn cho mọi người.";
  ensurePreview().core.setLook(gender, current, app?.robe, app?.weapon);
}

function ensurePreview(): LookPreview {
  if (preview) return preview;
  const canvas = $("wd-canvas") as HTMLCanvasElement;
  const note = $("wd-preview-note");
  preview = new LookPreview(canvas, {
    source: sharedLayerStore(), // kho ảnh DÙNG CHUNG với game và màn tạo nhân vật
    reducedMotion: isReducedMotion,
    onStatus: (s: PreviewStatus) => {
      note.classList.toggle("is-off", s !== "missing"); // lớp, không phải `hidden`: máy tính giữ sẵn chỗ (xem `.wd-body .look-preview-note.is-off`)
      canvas.classList.toggle("is-missing", s === "missing");
    },
  });
  preview.start(); // vòng vẽ chỉ chạy khi canvas hiện (IntersectionObserver): bảng đóng thì không tốn khung nào
  return preview;
}

/** Áp một ngoại hình mới (đã qua luật `wear`): hiện ngay, gửi `lookSet`, nhớ lệnh để không nháy về bản cũ trong lúc chờ máy chủ. */
function apply(next: Look | undefined): void {
  if (!deps || !current || !next) return;
  sent = { prev: encodeLook(current), next: encodeLook(next), at: nowMs() };
  current = next;
  deps.onLookSet(lookSetPayload(next));
  render();
}

function selectSlot(s: string | undefined): void {
  if (!s || !(WARDROBE_SLOTS as readonly string[]).includes(s) || s === slot) return;
  slot = s as CosmeticSlot;
  render();
}

/** Gắn sự kiện (nút ✕, thẻ ô, mục, nhuộm, xoay, đi bộ). Gọi nhiều lần cũng chỉ gắn MỘT lần. */
export function init(d: WardrobeDeps): void {
  deps = d;
  if (wired) return;
  wired = true;
  d.bindTap("wd-close", () => d.requestClose());

  $("wd-tabs").addEventListener("click", (e) => {
    selectSlot((e.target as HTMLElement | null)?.closest<HTMLElement>("[data-slot]")?.dataset.slot);
  });
  // Hàng thẻ: mũi tên trái / phải đổi ô (một điểm dừng Tab cho cả hàng, như mẫu tablist)
  $("wd-tabs").addEventListener("keydown", (e) => {
    const k = (e as KeyboardEvent).key;
    if (k !== "ArrowLeft" && k !== "ArrowRight") return;
    const i = WARDROBE_SLOTS.indexOf(slot as (typeof WARDROBE_SLOTS)[number]);
    if (i < 0) return;
    e.preventDefault();
    e.stopPropagation(); // không để bộ điều hướng mũi tên chung nhảy theo hình học trước khi ta đổi ô
    const n = WARDROBE_SLOTS.length;
    selectSlot(WARDROBE_SLOTS[(i + (k === "ArrowRight" ? 1 : n - 1)) % n]);
    $("wd-tabs").querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
  });

  $("wd-items").addEventListener("click", (e) => {
    const b = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-code]");
    if (!b || !current || !slot) return;
    const code = Number(b.dataset.code);
    const wd = readWardrobe(d.getWardrobeRaw());
    const sv = wardrobeView(current, gender, wd?.owned ?? new Set<string>(), table).find(
      (v) => v.slot === slot,
    );
    const to = sv && clickedCode(sv, code);
    if (to === undefined) return; // mục khoá / đã gỡ: không gửi gì
    apply(wearChange(current, gender, wd?.owned ?? new Set<string>(), slot, to, table));
  });

  // Màu da / mắt / tóc (#2658 phần c): khoá ô lấy từ HTML phải nằm trong `ROOT_PALETTE_KEYS`
  $("wd-pal").addEventListener("click", (e) => {
    const b = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-pal-step]");
    const key = b?.closest<HTMLElement>("[data-pal-key]")?.dataset.palKey;
    if (!b || !current || !key || !(ROOT_PALETTE_KEYS as readonly string[]).includes(key)) return;
    apply(paletteChange(current, gender, key as RootPaletteKey, Number(b.dataset.palStep), table));
  });

  $("wd-dye").addEventListener("click", (e) => {
    const b = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-dye-step]");
    const key = b?.closest<HTMLElement>("[data-dye-key]")?.dataset.dyeKey;
    if (!b || !current || (key !== "dyeA" && key !== "dyeB")) return;
    apply(dyeChange(current, gender, key, Number(b.dataset.dyeStep), table));
  });

  $("wd-rot-l").addEventListener("click", () => preview?.core.rotate(-1));
  $("wd-rot-r").addEventListener("click", () => preview?.core.rotate(1));
  $("wd-walk").addEventListener("click", () => {
    const walking = ensurePreview().core.getAnim() !== "walk";
    ensurePreview().core.setAnim(walking ? "walk" : "idle");
    $("wd-walk").setAttribute("aria-pressed", String(walking));
    $("wd-walk").textContent = walking ? "Đứng yên" : "Đi bộ";
  });
}

/** Hiện bảng (vẽ theo ngoại hình + tủ đồ hiện có). */
export function show(): void {
  if (shown) return;
  shown = true;
  sent = null;
  $(MODAL_ID).hidden = false;
  modalStack.push(MODAL_ID);
  render();
  focusModal($(MODAL_ID));
}

/** Ẩn bảng và trả focus. Chưa hiện thì không làm gì (lúc chunk còn đang tải, người chơi đã đổi ý đóng). */
export function hide(): void {
  if (!shown) return;
  shown = false;
  clearTimeout(holdTimer);
  holdTimer = undefined;
  $(MODAL_ID).hidden = true;
  modalStack.remove(MODAL_ID);
  returnFocus();
}

/** Tin `wardrobe` mới hoặc `Player.look` của mình đổi lúc bảng còn mở: vẽ lại. */
export function refresh(): void {
  if (shown) render();
}
