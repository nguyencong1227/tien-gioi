// Gắn bảng chọn ngoại hình vào màn tạo nhân vật (#2000 L2'): CHỈ khi bật cờ `?avatar=lop` (`avatarLayersOn()`), cờ tắt thì KHÔNG dựng gì (màn giữ đúng như hôm nay).
// Phần thuần ở `look-pick-view.ts`; xem trước ghép bằng `look-preview.ts` (cùng bộ ghép lớp của game).
import { DEFAULT_GENDER, sanitizeGender, type Gender, type LookKey } from "@tien-gioi/shared";
import { isReducedMotion } from "./a11y";
import { sharedLayerStore } from "./gfx/avatar/shared-store";
import { readPendingGender } from "./gender-pick";
import { LookPreview, type PreviewStatus } from "./look-preview";
import {
  LOOK_SYNC_EVENT,
  adoptLook,
  initialLookView,
  lookPickPanelHtml,
  lookPickRowsHtml,
  persistLookView,
  reduceLookView,
  type LookPickView,
} from "./look-pick-view";
import { LOOK_KEY_LABELS } from "./look-pick";

export interface MountedLookPick {
  /** Trạng thái hiện tại (cho kiểm thử / script) */
  view(): LookPickView;
  destroy(): void;
}

/**
 * Dựng bảng ngay SAU phần tử `anchor` (ô chọn Nam / Nữ), theo dõi nhóm radio `groupId` để đổi giới, ghi `tg.pendingLook` mỗi lần đổi.
 * Gọi ở mọi nơi có `[data-gender-pick]`; mỗi nơi một bảng.
 */
export function mountLookPick(anchor: HTMLElement, groupId: string): MountedLookPick {
  const gender = (): Gender => {
    const checked = document.querySelector<HTMLInputElement>(
      `#${CSS.escape(groupId)} input[type="radio"]:checked`,
    );
    return sanitizeGender(checked?.value ?? readPendingGender(localStorage) ?? DEFAULT_GENDER);
  };
  let view = initialLookView(localStorage, gender());
  const host = document.createElement("div");
  host.className = "look-pick";
  host.dataset.lookPick = groupId;
  host.innerHTML = lookPickPanelHtml(groupId, view);
  anchor.insertAdjacentElement("afterend", host);

  const canvas = host.querySelector<HTMLCanvasElement>(".look-preview")!;
  const note = host.querySelector<HTMLElement>(".look-preview-note")!;
  const rows = host.querySelector<HTMLElement>(".look-rows")!;
  const walkBtn = host.querySelector<HTMLButtonElement>('[data-look-act="walk"]')!;
  const onStatus = (s: PreviewStatus) => {
    note.hidden = s !== "missing";
    canvas.classList.toggle("is-missing", s === "missing");
  };
  const preview = new LookPreview(canvas, {
    source: sharedLayerStore(), // kho ảnh DÙNG CHUNG với game (gói hình giải mã một lần cho cả phiên)
    reducedMotion: isReducedMotion,
    onStatus,
  });
  preview.core.setLook(view.gender, view.look);
  preview.start();

  const apply = (next: LookPickView) => {
    view = next;
    rows.innerHTML = lookPickRowsHtml(view);
    preview.core.setLook(view.gender, view.look);
    persistLookView(localStorage, view);
    // bảng ở MÀN KHÁC (tạo đạo hiệu <-> chế độ cũ) dùng chung `tg.pendingLook`: báo để nó hiện đúng thứ sẽ gửi đi
    document.dispatchEvent(
      new CustomEvent(LOOK_SYNC_EVENT, { detail: { source: groupId, look: view.look } }),
    );
  };

  const onSync = (e: Event) => {
    const d = (e as CustomEvent<{ source?: unknown; look?: unknown }>).detail;
    if (!d || d.source === groupId) return; // chính mình phát thì bỏ qua
    view = adoptLook(view, d.look);
    rows.innerHTML = lookPickRowsHtml(view);
    preview.core.setLook(view.gender, view.look);
  };
  document.addEventListener(LOOK_SYNC_EVENT, onSync);

  const onClick = (e: Event) => {
    const t = (e.target as HTMLElement | null)?.closest<HTMLElement>("button");
    if (!t || !host.contains(t)) return;
    const stepAttr = t.dataset.lookStep;
    if (stepAttr !== undefined) {
      const key = t.closest<HTMLElement>("[data-look-key]")?.dataset.lookKey as LookKey | undefined;
      if (key && Object.prototype.hasOwnProperty.call(LOOK_KEY_LABELS, key))
        apply(reduceLookView(view, { type: "step", key, dir: Number(stepAttr) }));
      return;
    }
    const act = t.dataset.lookAct;
    if (act === "rot-l") preview.core.rotate(-1);
    else if (act === "rot-r") preview.core.rotate(1);
    else if (act === "walk") {
      const walking = preview.core.getAnim() !== "walk";
      preview.core.setAnim(walking ? "walk" : "idle");
      walkBtn.setAttribute("aria-pressed", String(walking));
      walkBtn.textContent = walking ? "Đứng yên" : "Đi bộ";
    }
  };
  host.addEventListener("click", onClick);

  // Đổi giới ở nhóm Nam / Nữ đi kèm: làm sạch lại ngoại hình theo giới mới, vẽ lại các hàng + xem trước
  const onGender = (e: Event) => {
    const el = e.target as HTMLInputElement | null;
    if (!el || el.type !== "radio" || el.name !== groupId) return;
    const g = gender();
    if (g !== view.gender) apply(reduceLookView(view, { type: "gender", gender: g }));
  };
  document.addEventListener("change", onGender);

  return {
    view: () => view,
    destroy() {
      preview.stop();
      host.removeEventListener("click", onClick);
      document.removeEventListener("change", onGender);
      document.removeEventListener(LOOK_SYNC_EVENT, onSync);
      host.remove();
    },
  };
}
