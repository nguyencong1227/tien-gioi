// Gắn bảng chọn ngoại hình vào màn tạo nhân vật (#2000 L2'): CHỈ khi bật cờ `?avatar=lop` (`avatarLayersOn()`), cờ tắt thì KHÔNG dựng gì (màn giữ đúng như hôm nay).
// Phần thuần ở `look-pick-view.ts`; xem trước ghép bằng `look-preview.ts` (cùng bộ ghép lớp của game).
import { DEFAULT_GENDER, sanitizeGender, type Gender, type LookKey } from "@tien-gioi/shared";
import { isReducedMotion } from "./a11y";
import { previewSource } from "./gfx/avatar/preview-source";
import { readPendingGender } from "./gender-pick";
import { LookPreview, type PreviewStatus } from "./look-preview";
import {
  LOOK_SYNC_EVENT,
  adoptLook,
  initialLookView,
  lookPickChoicesHtml,
  lookPickPanelHtml,
  lookPickTabsHtml,
  persistLookView,
  reduceLookView,
  resolveLookTab,
  type LookPickView,
} from "./look-pick-view";
import { LOOK_KEY_LABELS, lookChoiceLabel, lookTabs } from "./look-pick";

export interface MountedLookPick {
  /** Trạng thái hiện tại (cho kiểm thử / script) */
  view(): LookPickView;
  destroy(): void;
}

/**
 * Dựng bảng vào khung giữ chỗ `host` (do `reserveLookPick` chèn ngay SAU ô chọn Nam / Nữ), theo dõi nhóm radio `groupId` để đổi giới, ghi `tg.pendingLook` mỗi lần đổi.
 * Gọi ở mọi nơi có `[data-gender-pick]`; mỗi nơi một bảng. `destroy()` gỡ cả khung.
 */
export function mountLookPick(host: HTMLElement, groupId: string): MountedLookPick {
  const gender = (): Gender => {
    const checked = document.querySelector<HTMLInputElement>(
      `#${CSS.escape(groupId)} input[type="radio"]:checked`,
    );
    return sanitizeGender(checked?.value ?? readPendingGender(localStorage) ?? DEFAULT_GENDER);
  };
  let view = initialLookView(localStorage, gender());
  host.className = "look-pick";
  host.dataset.lookPick = groupId;
  host.removeAttribute("aria-busy");
  host.innerHTML = lookPickPanelHtml(groupId, view);

  const canvas = host.querySelector<HTMLCanvasElement>(".look-preview")!;
  const note = host.querySelector<HTMLElement>(".look-preview-note")!;
  const tabsEl = host.querySelector<HTMLElement>(".lp-tabs")!;
  const panel = host.querySelector<HTMLElement>(".lp-panel")!;
  /** Thẻ đang mở (giữ giữa các lần vẽ lại; đổi giới có thể làm thẻ biến mất thì `resolveLookTab` đưa về thẻ đầu). */
  let tab: string | undefined = resolveLookTab(lookTabs(view.gender), undefined);
  const walkBtn = host.querySelector<HTMLButtonElement>('[data-look-act="walk"]')!;
  const onStatus = (s: PreviewStatus) => {
    note.hidden = s !== "missing";
    canvas.classList.toggle("is-missing", s === "missing");
  };
  const preview = new LookPreview(canvas, {
    source: previewSource(), // kho ảnh DÙNG CHUNG với game (gói hình giải mã một lần cho cả phiên)
    reducedMotion: isReducedMotion,
    onStatus,
  });
  preview.core.setLook(view.gender, view.look);
  preview.start();

  /** Vẽ lại thẻ + nội dung thẻ (đổi thẻ, đổi giới, nhận ngoại hình từ màn khác). Chọn một ô KHÔNG vẽ lại: radio tự giữ trạng thái và tiêu điểm bàn phím. */
  const renderEdit = () => {
    tab = resolveLookTab(lookTabs(view.gender), tab);
    tabsEl.innerHTML = lookPickTabsHtml(groupId, view, tab);
    panel.innerHTML = lookPickChoicesHtml(groupId, view, tab);
    if (tab) panel.setAttribute("aria-labelledby", `lp-tab-${groupId}-${tab}`);
    else panel.removeAttribute("aria-labelledby");
  };

  const apply = (next: LookPickView) => {
    view = next;
    preview.core.setLook(view.gender, view.look);
    persistLookView(localStorage, view);
    // bảng ở MÀN KHÁC (tạo đạo hiệu <-> chế độ cũ) dùng chung `tg.pendingLook`: báo để nó hiện đúng thứ sẽ gửi đi
    document.dispatchEvent(
      new CustomEvent(LOOK_SYNC_EVENT, {
        detail: { source: groupId, gender: view.gender, look: view.look },
      }),
    );
  };

  const onSync = (e: Event) => {
    const d = (e as CustomEvent<{ source?: unknown; gender?: unknown; look?: unknown }>).detail;
    if (!d || d.source === groupId) return; // chính mình phát thì bỏ qua
    view = adoptLook(view, d.look, sanitizeGender(d.gender));
    renderEdit();
    preview.core.setLook(view.gender, view.look);
  };
  document.addEventListener(LOOK_SYNC_EVENT, onSync);

  const onClick = (e: Event) => {
    const t = (e.target as HTMLElement | null)?.closest<HTMLElement>("button");
    if (!t || !host.contains(t)) return;
    const tabId = t.dataset.lookTab;
    if (tabId !== undefined) {
      if (tabId !== tab) {
        tab = tabId;
        renderEdit();
        tabsEl.querySelector<HTMLElement>(`[data-look-tab="${CSS.escape(tabId)}"]`)?.focus();
      }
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

  // Chọn một ô trong lưới (radio thật: chuột, chạm và mũi tên bàn phím đều ra sự kiện `change`)
  const onPick = (e: Event) => {
    const el = e.target as HTMLInputElement | null;
    if (!el || el.type !== "radio" || !panel.contains(el)) return;
    const sect = el.closest<HTMLElement>("[data-look-key]");
    const key = sect?.dataset.lookKey as LookKey | undefined;
    if (!sect || !key || !Object.prototype.hasOwnProperty.call(LOOK_KEY_LABELS, key)) return;
    const next = reduceLookView(view, { type: "set", key, value: Number(el.value) });
    apply(next);
    if (next.look[key] !== Number(el.value))
      renderEdit(); // giá trị bị từ chối (radio giả): vẽ lại cho khớp trạng thái thật
    else
      sect.querySelector("output")!.textContent =
        lookChoiceLabel(view.look, key, view.gender) || "—";
  };
  host.addEventListener("change", onPick);

  // Mũi tên trái / phải, Home, End trong dải thẻ (kiểu tablist: chuyển thẻ là mở luôn thẻ đó)
  const onTabKey = (e: KeyboardEvent) => {
    const cur = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-look-tab]");
    if (!cur || !tabsEl.contains(cur)) return;
    const ids = lookTabs(view.gender).map((x) => x.id);
    const at = ids.indexOf(cur.dataset.lookTab ?? "");
    const to =
      e.key === "ArrowRight"
        ? (at + 1) % ids.length
        : e.key === "ArrowLeft"
          ? (at - 1 + ids.length) % ids.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? ids.length - 1
              : -1;
    if (to < 0 || at < 0) return;
    e.preventDefault();
    tab = ids[to];
    renderEdit();
    tabsEl.querySelector<HTMLElement>(`[data-look-tab="${CSS.escape(tab!)}"]`)?.focus();
  };
  tabsEl.addEventListener("keydown", onTabKey);

  // Đổi giới ở nhóm Nam / Nữ đi kèm: làm sạch lại ngoại hình theo giới mới, vẽ lại các hàng + xem trước
  const onGender = (e: Event) => {
    const el = e.target as HTMLInputElement | null;
    if (!el || el.type !== "radio" || el.name !== groupId) return;
    const g = gender();
    if (g !== view.gender) {
      apply(reduceLookView(view, { type: "gender", gender: g }));
      renderEdit();
    }
  };
  document.addEventListener("change", onGender);

  return {
    view: () => view,
    destroy() {
      preview.stop();
      host.removeEventListener("click", onClick);
      host.removeEventListener("change", onPick);
      tabsEl.removeEventListener("keydown", onTabKey);
      document.removeEventListener("change", onGender);
      document.removeEventListener(LOOK_SYNC_EVENT, onSync);
      host.remove();
    },
  };
}
