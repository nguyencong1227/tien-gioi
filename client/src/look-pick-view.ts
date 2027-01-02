// Phần THUẦN của bảng chọn ngoại hình ở màn tạo nhân vật (#2000 L2'): trạng thái (giới + ngoại hình), cách đổi trạng thái, và HTML của bảng. Phần DOM (gắn sự kiện, canvas xem trước)
// ở `look-pick-ui.ts`. Mọi chữ chèn vào HTML đều đi qua `esc`; id nhóm do mã gọi đặt (hằng trong `index.html`), không phải dữ liệu người dùng.
import {
  COSMETICS,
  decodeLook,
  encodeLook,
  newLook,
  type CosmeticDef,
  type Gender,
  type Look,
  type LookKey,
} from "@tien-gioi/shared";
import {
  LOOK_KEY_LABELS,
  clearPendingLook,
  lookChoiceLabel,
  lookOptions,
  lookTabs,
  normalizeCreateLook,
  readPendingLook,
  setLookChoice,
  writePendingLook,
  type LookStorage,
} from "./look-pick";
import { DYE_PALETTE, EYE_COLORS, HAIR_COLORS, SKIN_TONES } from "./gfx/avatar/palettes";

/** Trạng thái của bảng chọn: giới đang chọn ở nhóm Nam / Nữ cạnh nó và ngoại hình đang xem (luôn đã qua `normalizeCreateLook`). */
export interface LookPickView {
  gender: Gender;
  look: Look;
}

/** Tên sự kiện `document` mà một bảng phát khi người chơi đổi lựa chọn, để bảng ở màn kia cập nhật theo (`detail`: `{ source: groupId, gender, look }`). */
export const LOOK_SYNC_EVENT = "tg-look-changed";

export type LookPickAction =
  { type: "set"; key: LookKey; value: number } | { type: "gender"; gender: Gender };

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
    look: pending ? decodeLook(pending, gender, table) : newLook(gender, table),
  };
}

/**
 * Ngoại hình `look` của giới `from` chuyển sang giới `to`: tóc / mặt nào còn bằng mặc định của `from` thì sang mặc định của `to` (xét TỪNG ô: chỉnh màu da trước rồi mới đổi giới vẫn ra hình của
 * giới mới); ô khác giữ nếu còn hợp lệ.
 */
function lookForGender(
  look: unknown,
  from: Gender,
  to: Gender,
  table: readonly CosmeticDef[],
): Look {
  const l = normalizeCreateLook(look, from, table);
  const cu = newLook(from, table);
  const moi = newLook(to, table);
  const doi = { ...l };
  for (const k of ["hair", "face"] as const) if (l[k] === cu[k]) doi[k] = moi[k];
  return normalizeCreateLook(doi, to, table);
}

/** Áp một thao tác lên trạng thái, trả trạng thái MỚI (không sửa đầu vào). Đổi giới: giữ ô còn hợp lệ (màu...), ô không còn hợp giới về bộ mặc định của giới mới; tóc / mặt chưa chọn thì theo giới mới. */
export function reduceLookView(
  view: LookPickView,
  action: LookPickAction,
  table: readonly CosmeticDef[] = COSMETICS,
): LookPickView {
  if (action.type === "set")
    return {
      gender: view.gender,
      look: setLookChoice(view.look, action.key, action.value, view.gender, table),
    };
  return {
    gender: action.gender,
    look: lookForGender(view.look, view.gender, action.gender, table),
  };
}

/**
 * Nhận ngoại hình do bảng Ở MÀN KHÁC vừa chọn (cùng `tg.pendingLook`): giữ giới của bảng này, làm sạch lại theo giới đó (ô không hợp giới về bộ mặc định); `from` là giới của bảng kia, tóc / mặt bảng kia chưa chọn thì bảng này cũng lấy mặc định của giới mình. KHÔNG ghi bộ nhớ (bảng nguồn đã ghi),
 * nên người chơi thấy trên màn đang mở đúng cái sẽ gửi đi. Rác (không phải đối tượng ngoại hình) thì giữ nguyên.
 */
export function adoptLook(
  view: LookPickView,
  look: unknown,
  from: Gender = view.gender,
  table: readonly CosmeticDef[] = COSMETICS,
): LookPickView {
  if (look === null || typeof look !== "object" || Array.isArray(look)) return view;
  return { gender: view.gender, look: lookForGender(look, from, view.gender, table) };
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
  const def = encodeLook(newLook(view.gender, table));
  if (encodeLook(view.look) === def) {
    clearPendingLook(storage);
    return undefined;
  }
  return writePendingLook(storage, view.look, view.gender, table);
}

/** Màu hiển thị của một lựa chọn bảng màu (`#rrggbb`), hoặc `undefined` nếu ô không phải ô màu / chỉ số ngoài bảng / "Màu gốc" của nhuộm (0 = không nhuộm). */
export function lookSwatchColor(key: LookKey, value: number): string | undefined {
  const table =
    key === "skin"
      ? SKIN_TONES
      : key === "eyeColor"
        ? EYE_COLORS
        : key === "hairColor"
          ? HAIR_COLORS
          : key === "dyeA" || key === "dyeB"
            ? DYE_PALETTE
            : undefined;
  if (!table) return undefined;
  const rgb = table[key === "dyeA" || key === "dyeB" ? value - 1 : value];
  return rgb === undefined ? undefined : `#${rgb.toString(16).padStart(6, "0")}`;
}

/** Thẻ đang mở: `id` hợp lệ thì giữ, không thì thẻ đầu (đổi giới có thể làm một thẻ biến mất). `undefined` khi không có thẻ nào. */
export function resolveLookTab(
  tabs: readonly { id: string }[],
  id: string | undefined,
): string | undefined {
  return tabs.find((t) => t.id === id)?.id ?? tabs[0]?.id;
}

/** HTML các thẻ (tablist). Chỉ thẻ đang mở có `tabindex=0` (mũi tên đổi thẻ ở `look-pick-ui.ts`). */
export function lookPickTabsHtml(
  groupId: string,
  view: LookPickView,
  activeTab: string | undefined,
  table: readonly CosmeticDef[] = COSMETICS,
): string {
  const g = esc(groupId);
  const tabs = lookTabs(view.gender, table);
  const active = resolveLookTab(tabs, activeTab);
  return tabs
    .map((t) => {
      const on = t.id === active;
      return (
        `<button type="button" role="tab" class="lp-tab" id="lp-tab-${g}-${esc(t.id)}" data-look-tab="${esc(t.id)}" ` +
        `aria-selected="${on}" aria-controls="lp-panel-${g}" tabindex="${on ? 0 : -1}">${esc(t.label)}</button>`
      );
    })
    .join("");
}

/**
 * HTML nội dung thẻ đang mở: mỗi ô một nhóm radio (`fieldset`), tên nhóm + lựa chọn hiện tại (vùng thông báo) và lưới lựa chọn. Radio thật nên bàn phím (mũi tên trong nhóm) và đọc màn hình
 * chạy sẵn; ô bảng màu vẽ thành ô màu (chữ chỉ cho trình đọc màn hình), ô mã vẽ thành nút chữ. Ô tròn / nút >= 40 px nhờ CSS `.lp-opt`.
 */
export function lookPickChoicesHtml(
  groupId: string,
  view: LookPickView,
  activeTab: string | undefined,
  table: readonly CosmeticDef[] = COSMETICS,
): string {
  const g = esc(groupId);
  const tabs = lookTabs(view.gender, table);
  const tab = tabs.find((t) => t.id === resolveLookTab(tabs, activeTab));
  if (!tab) return "";
  return tab.keys
    .map((key) => {
      const label = esc(LOOK_KEY_LABELS[key]);
      const value = esc(lookChoiceLabel(view.look, key, view.gender, table) || "—");
      const opts = lookOptions(key, view.gender, table)
        .map((o) => {
          const color = lookSwatchColor(key, o.value);
          const dyeNone = (key === "dyeA" || key === "dyeB") && o.value === 0;
          const text = esc(o.label);
          const face =
            color !== undefined
              ? `<span class="lp-sw" style="--sw:${color}" aria-hidden="true"></span><span class="lp-sr">${text}</span>`
              : dyeNone
                ? `<span class="lp-sw lp-sw-none" aria-hidden="true"></span><span class="lp-sr">${text}</span>`
                : `<span class="lp-txt">${text}</span>`;
          const checked = view.look[key] === o.value ? " checked" : "";
          return (
            `<label class="lp-opt${color !== undefined || dyeNone ? " lp-opt-sw" : ""}" title="${text}">` +
            `<input type="radio" name="lp-${g}-${key}" value="${o.value}"${checked}>${face}</label>`
          );
        })
        .join("");
      return (
        `<fieldset class="lp-sect" data-look-key="${key}">` +
        `<legend><span class="lp-sect-name">${label}</span> <output class="look-value" aria-live="polite">${value}</output></legend>` +
        `<div class="lp-grid">${opts}</div></fieldset>`
      );
    })
    .join("");
}

/** HTML cả bảng: khung xem trước LỚN (canvas + nút xoay / đi) và vùng chỉnh (thẻ + nội dung thẻ). `groupId`: id nhóm Nam / Nữ đi kèm (khoá liên kết ở `data-look-pick`). */
export function lookPickPanelHtml(
  groupId: string,
  view: LookPickView,
  table: readonly CosmeticDef[] = COSMETICS,
  activeTab?: string,
): string {
  const g = esc(groupId);
  const active = resolveLookTab(lookTabs(view.gender, table), activeTab);
  return (
    `<div class="look-preview-wrap">` +
    `<canvas class="look-preview" width="48" height="64" role="img" aria-label="Xem trước ngoại hình"></canvas>` +
    `<p class="look-preview-note" hidden>Chưa có hình xem trước, vẫn chọn được bình thường.</p>` +
    `<div class="look-preview-btns">` +
    `<button type="button" data-look-act="rot-l" aria-label="Xoay sang trái">⟲</button>` +
    `<button type="button" data-look-act="rot-r" aria-label="Xoay sang phải">⟳</button>` +
    `<button type="button" data-look-act="walk" aria-pressed="false">Đi bộ</button>` +
    `</div></div>` +
    `<div class="lp-edit" data-look-rows="${g}">` +
    `<div class="lp-tabs" role="tablist" aria-label="Phần ngoại hình">${lookPickTabsHtml(groupId, view, active, table)}</div>` +
    `<div class="lp-panel" role="tabpanel" id="lp-panel-${g}"${active ? ` aria-labelledby="lp-tab-${g}-${esc(active)}"` : ""}>${lookPickChoicesHtml(groupId, view, active, table)}</div>` +
    `</div>`
  );
}
