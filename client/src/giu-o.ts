// Giữ một ô trên màn chơi (chiêu, đan) để đổi nhanh (mục 151.4, #3884): giữ 0,4 giây hiện tối đa sáu lựa chọn, trượt ngón tới một ô rồi thả để chọn, thả chỗ khác là huỷ.
// Chỉ cho cảm ứng / bút. Chuột và bàn phím đổi ở bảng Công pháp, Túi đồ.
import { readPref, writePref } from "./ui-util";

export const PICK_HOLD_MS = 400;
export const MAX_CHOICES = 6;
// khớp `#giu-o > div` ở hud-cung.css; cao đủ cho hình 36 px và tên ba dòng
const CELL = 72;
const CELL_H = 86;
const GAP = 6;
const PAD = 8;
const COLS = 3;
const RECENT_KEY = "tg_chieu_gan_day";
const RECENT_MAX = 12;

export interface Choice {
  id: string;
  name: string;
  /** Chữ nhỏ góc ô (số viên còn trong túi). */
  note?: string;
  paint(icon: HTMLElement): void;
}

export interface HoldSlot {
  /** Tác dụng thường của ô (tung chiêu, dùng đan). */
  fire(): void;
  /** Đang đánh: tung NGAY lúc chạm như trước. Không đánh thì đợi nhấc ngón, để giữ đổi ô không tung nhầm. */
  fireOnPress(): boolean;
  choices(): Choice[];
  pick(id: string): void;
  /** Câu báo khi giữ mà không có gì để đổi. */
  onEmpty(): void;
}

/** Chiêu dùng gần nhất trước; id không còn hợp lệ (chưa học, đang ở ô khác) bị bỏ, thiếu thì bù theo thứ tự sổ. */
export function recentFirst(recent: readonly string[], allowed: readonly string[]): string[] {
  const used = recent.filter((id, i) => allowed.includes(id) && recent.indexOf(id) === i);
  return [...used, ...allowed.filter((id) => !used.includes(id))].slice(0, MAX_CHOICES);
}

export function readRecentSkills(): string[] {
  try {
    const raw: unknown = JSON.parse(readPref(RECENT_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function noteSkillUsed(id: string): void {
  const old = readRecentSkills();
  if (old[0] === id) return;
  writePref(RECENT_KEY, JSON.stringify([id, ...old.filter((x) => x !== id)].slice(0, RECENT_MAX)));
}

/** Góc trái trên của bảng chọn: ngay trên nút; không đủ chỗ thì sang trái nút. Luôn nằm trong màn. */
export function pickerSpot(
  btn: { left: number; right: number; top: number; bottom: number },
  w: number,
  h: number,
  vw: number,
  vh: number,
): { left: number; top: number } {
  const fit = (v: number, size: number, max: number) =>
    Math.max(PAD, Math.min(v, max - size - PAD));
  const above = btn.top - 12 - h;
  return above >= PAD
    ? { left: fit((btn.left + btn.right - w) / 2, w, vw), top: above }
    : { left: fit(btn.left - 12 - w, w, vw), top: fit((btn.top + btn.bottom - h) / 2, h, vh) };
}

interface Picker {
  cells: { el: HTMLElement; id: string }[];
  root: HTMLElement;
}

function openPicker(btn: HTMLElement, list: readonly Choice[]): Picker {
  const doc = btn.ownerDocument;
  const root = doc.createElement("div");
  root.id = "giu-o";
  root.setAttribute("aria-hidden", "true"); // chỉ dùng được bằng ngón; trình đọc màn hình đổi ở bảng
  const cells = list.map((c) => {
    const el = doc.createElement("div");
    const icon = doc.createElement("span");
    icon.className = "go-hinh";
    c.paint(icon);
    const name = doc.createElement("small");
    name.textContent = c.name;
    el.append(icon, name);
    if (c.note) {
      const note = doc.createElement("b");
      note.textContent = c.note;
      el.append(note);
    }
    root.append(el);
    return { el, id: c.id };
  });
  const cols = Math.min(COLS, list.length);
  const rows = Math.ceil(list.length / COLS);
  const w = cols * CELL + (cols - 1) * GAP + 2 * PAD;
  const h = rows * CELL_H + (rows - 1) * GAP + 2 * PAD;
  const at = pickerSpot(btn.getBoundingClientRect(), w, h, window.innerWidth, window.innerHeight);
  root.style.cssText = `left:${at.left}px;top:${at.top}px;width:${w}px;grid-template-columns:repeat(${cols},${CELL}px)`;
  doc.getElementById("ui")?.append(root);
  return { cells, root };
}

/** Gọi TRƯỚC khi gắn bộ nghe khác của nút: cú chạm bằng ngón được nuốt hết ở đây. */
export function bindHoldSlot(el: HTMLElement, slot: HoldSlot): void {
  let pointer: number | null = null;
  let timer = 0;
  let fired = false;
  let held = false;
  let picker: Picker | null = null;
  let aimed: string | null = null;
  let swallowClick = false;

  const aim = (x: number, y: number) => {
    aimed = null;
    for (const c of picker?.cells ?? []) {
      const r = c.el.getBoundingClientRect();
      const on = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      c.el.classList.toggle("chon", on);
      if (on) aimed = c.id;
    }
  };
  const end = () => {
    window.clearTimeout(timer);
    pointer = null;
    picker?.root.remove();
    picker = null;
  };
  const on = (type: string, fn: (e: PointerEvent) => void) =>
    el.addEventListener(type, fn as (e: Event) => void, true);

  on("pointerdown", (e) => {
    swallowClick = e.pointerType !== "mouse";
    if (!swallowClick) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (pointer !== null) return;
    pointer = e.pointerId;
    held = false;
    aimed = null;
    fired = slot.fireOnPress();
    if (fired) slot.fire();
    timer = window.setTimeout(() => {
      held = true;
      const list = slot.choices();
      if (list.length) picker = openPicker(el, list);
      else slot.onEmpty();
    }, PICK_HOLD_MS);
  });
  on("pointermove", (e) => {
    if (e.pointerId === pointer && picker) aim(e.clientX, e.clientY);
  });
  on("pointerup", (e) => {
    if (e.pointerId !== pointer) return;
    e.stopImmediatePropagation();
    if (picker) aim(e.clientX, e.clientY);
    const id = aimed;
    end();
    if (id !== null) slot.pick(id);
    else if (!held && !fired) slot.fire();
  });
  on("pointercancel", (e) => {
    if (e.pointerId === pointer) end();
  });
  el.addEventListener(
    "click",
    (e) => {
      // `detail` 0 = bàn phím / trình đọc màn hình: để đường cũ xử lý
      if (!swallowClick || e.detail === 0) return;
      swallowClick = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
}
