// Phần THUẦN của bảng chọn ngoại hình ở màn tạo nhân vật (#2000 L2'): trạng thái (giới + ngoại hình), cách đổi trạng thái, và HTML của bảng. Phần DOM (gắn sự kiện, canvas xem trước)
// ở `look-pick-ui.ts`. Mọi chữ chèn vào HTML đều đi qua `esc`; id nhóm do mã gọi đặt (hằng trong `index.html`), không phải dữ liệu người dùng.
import {
  COSMETICS,
  decodeLook,
  defaultLook,
  encodeLook,
  type CosmeticDef,
  type Gender,
  type Look,
  type LookKey,
} from "@tien-gioi/shared";
import {
  LOOK_KEY_LABELS,
  clearPendingLook,
  lookChoiceLabel,
  normalizeCreateLook,
  pickableLookKeys,
  readPendingLook,
  stepLook,
  writePendingLook,
  type LookStorage,
} from "./look-pick";

/** Trạng thái của bảng chọn: giới đang chọn ở nhóm Nam / Nữ cạnh nó và ngoại hình đang xem (luôn đã qua `normalizeCreateLook`). */
export interface LookPickView {
  gender: Gender;
  look: Look;
}

/** Tên sự kiện `document` mà một bảng phát khi người chơi đổi lựa chọn, để bảng ở màn kia cập nhật theo (`detail`: `{ source: groupId, look }`). */
export const LOOK_SYNC_EVENT = "tg-look-changed";

export type LookPickAction =
  { type: "step"; key: LookKey; dir: number } | { type: "gender"; gender: Gender };

const ESC: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
export const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => ESC[c]!);

/** Trạng thái ban đầu: ngoại hình đang chờ gửi nếu có (đã làm sạch theo `gender`), không thì bộ khởi đầu của giới. */
export function initialLookView(
  storage: LookStorage,
  gender: Gender,
  table: readonly CosmeticDef[] = COSMETICS,
): LookPickView {
  const pending = readPendingLook(storage, gender, table);
  return {
    gender,
    look: pending ? decodeLook(pending, gender, table) : defaultLook(gender, table),
  };
}

/** Áp một thao tác lên trạng thái, trả trạng thái MỚI (không sửa đầu vào). Đổi giới: giữ ô còn hợp lệ (màu...), ô không còn hợp giới về bộ khởi đầu của giới mới. */
export function reduceLookView(
  view: LookPickView,
  action: LookPickAction,
  table: readonly CosmeticDef[] = COSMETICS,
): LookPickView {
  if (action.type === "step")
    return {
      gender: view.gender,
      look: stepLook(view.look, action.key, action.dir, view.gender, table),
    };
  return {
    gender: action.gender,
    look: normalizeCreateLook(view.look, action.gender, table),
  };
}

/**
 * Nhận ngoại hình do bảng Ở MÀN KHÁC vừa chọn (cùng `tg.pendingLook`): giữ giới của bảng này, làm sạch lại theo giới đó (ô không hợp giới về bộ khởi đầu). KHÔNG ghi bộ nhớ (bảng nguồn đã ghi),
 * nên người chơi thấy trên màn đang mở đúng cái sẽ gửi đi. Rác (không phải đối tượng ngoại hình) thì giữ nguyên.
 */
export function adoptLook(
  view: LookPickView,
  look: unknown,
  table: readonly CosmeticDef[] = COSMETICS,
): LookPickView {
  if (look === null || typeof look !== "object" || Array.isArray(look)) return view;
  return { gender: view.gender, look: normalizeCreateLook(look, view.gender, table) };
}

/**
 * Lưu lựa chọn: khác bộ khởi đầu của giới thì ghi `tg.pendingLook`, trùng thì XOÁ (máy chủ dùng đúng bộ khởi đầu đó nên không cần gửi; bản chạy không đụng tới bộ nhớ nếu người chơi
 * không chọn gì). Trả chuỗi đã ghi hoặc `undefined` nếu đã xoá.
 */
export function persistLookView(
  storage: LookStorage,
  view: LookPickView,
  table: readonly CosmeticDef[] = COSMETICS,
): string | undefined {
  const def = encodeLook(defaultLook(view.gender, table));
  if (encodeLook(view.look) === def) {
    clearPendingLook(storage);
    return undefined;
  }
  return writePendingLook(storage, view.look, view.gender, table);
}

/** HTML các hàng chọn (một hàng mỗi ô có từ 2 lựa chọn): nhãn, nút lùi, lựa chọn hiện tại (vùng thông báo), nút tiến. Nút >= 40 px nhờ CSS `.look-row button`. */
export function lookPickRowsHtml(
  view: LookPickView,
  table: readonly CosmeticDef[] = COSMETICS,
): string {
  return pickableLookKeys(view.gender, table)
    .map((key) => {
      const label = esc(LOOK_KEY_LABELS[key]);
      const value = esc(lookChoiceLabel(view.look, key, view.gender, table) || "—");
      return (
        `<div class="look-row" role="group" aria-label="${label}" data-look-key="${key}">` +
        `<span class="look-label">${label}</span>` +
        `<button type="button" data-look-step="-1" aria-label="${label}: lựa chọn trước">‹</button>` +
        `<output class="look-value" aria-live="polite">${value}</output>` +
        `<button type="button" data-look-step="1" aria-label="${label}: lựa chọn sau">›</button>` +
        `</div>`
      );
    })
    .join("");
}

/** HTML cả bảng (khung xem trước + các nút xoay / đi + các hàng chọn). `groupId`: id nhóm Nam / Nữ đi kèm (khoá liên kết ở `data-look-pick`). */
export function lookPickPanelHtml(
  groupId: string,
  view: LookPickView,
  table: readonly CosmeticDef[] = COSMETICS,
): string {
  const g = esc(groupId);
  return (
    `<div class="look-preview-wrap">` +
    `<canvas class="look-preview" width="48" height="64" role="img" aria-label="Xem trước ngoại hình"></canvas>` +
    `<p class="look-preview-note" hidden>Chưa có hình xem trước, vẫn chọn được bình thường.</p>` +
    `<div class="look-preview-btns">` +
    `<button type="button" data-look-act="rot-l" aria-label="Xoay sang trái">⟲</button>` +
    `<button type="button" data-look-act="rot-r" aria-label="Xoay sang phải">⟳</button>` +
    `<button type="button" data-look-act="walk" aria-pressed="false">Đi bộ</button>` +
    `</div></div>` +
    `<div class="look-rows" data-look-rows="${g}">${lookPickRowsHtml(view, table)}</div>`
  );
}
