// Nhãn Nhiệm vụ trên màn chơi điện thoại (mục 151.4, 152, #3884): bảng đang thu gọn thì tiêu đề hiện hình mục tiêu + tiến độ; chạm là chỉ đường, giữ là mở bảng.
import {
  questDefAny,
  questReady,
  stepProgress,
  stepSatisfied,
  type QuestCtx,
  type QuestDef,
  type QuestProgress,
} from "@tien-gioi/shared";

/** Giữ ngón chừng này (ms) thì mở bảng thay vì chỉ đường. */
export const HOLD_MS = 400;

export interface QuestAim {
  /** Hình cần vẽ: loài quái, NPC hoặc vật phẩm; `null` khi bước không có vật để vẽ (đả tọa, lên cảnh giới). */
  art: { kind: "mon" | "npc" | "item"; id: string } | null;
  /** Tiến độ ngắn, vừa một dòng của nhãn. */
  text: string;
}

export function questAim(def: QuestDef, prog: QuestProgress, ctx: QuestCtx): QuestAim {
  if (questReady(def, prog, ctx)) return { art: { kind: "npc", id: def.giver }, text: "Về trả" };
  // đã qua hết các bước mà chưa trả được: túi đang thiếu đồ của một bước thu thập (như `describeStep`)
  const s =
    def.steps[prog.step] ??
    def.steps.find((st) => st.kind === "collect" && !stepSatisfied(st, 0, ctx));
  if (!s) return { art: { kind: "npc", id: def.giver }, text: "Về trả" };
  const p = stepProgress(s, prog.count, ctx);
  const count = `${p.have}/${p.need}`;
  switch (s.kind) {
    case "kill":
      return { art: { kind: "mon", id: s.monster }, text: count };
    case "collect":
      return { art: { kind: "item", id: s.itemId }, text: count };
    case "talk":
      return { art: { kind: "npc", id: s.npcId }, text: "Tới gặp" };
    case "reachRealm":
      return { art: null, text: "Tu luyện" };
    case "sit":
      return { art: null, text: `${count} giây` };
  }
}

/** Vẽ hình mục tiêu vào `canvas`; `false` nếu chưa có hình. */
export type DrawAim = (canvas: HTMLCanvasElement, art: NonNullable<QuestAim["art"]>) => boolean;

/** Điền nhãn theo nhiệm vụ đang theo dõi. Không có nhiệm vụ thì gỡ lớp `co-dich`: tiêu đề về như cũ. */
export function renderQuestLabel(
  doc: Document,
  prog: QuestProgress | undefined,
  ctx: QuestCtx,
  draw: DrawAim | undefined,
): void {
  const tracker = doc.getElementById("quest-tracker");
  const canvas = doc.getElementById("qt-hinh") as HTMLCanvasElement | null;
  const text = doc.getElementById("qt-tien-do");
  if (!tracker || !canvas || !text) return;
  const def = prog && questDefAny(prog.id);
  tracker.classList.toggle("co-dich", Boolean(def));
  if (!prog || !def) return;
  const aim = questAim(def, prog, ctx);
  text.textContent = aim.text;
  canvas.hidden = !(aim.art && draw?.(canvas, aim.art));
}

/**
 * Chạm / giữ bằng ngón hay chuột khi `active()`; bàn phím và `click` không kèm con trỏ vẫn đi đường cũ (mở / thu bảng).
 * Gọi TRƯỚC khi gắn bộ nghe thường của nút: bộ nghe ở đây chặn các bộ nghe gắn sau trên cùng nút.
 */
export function bindTapHold(
  el: HTMLElement,
  active: () => boolean,
  onTap: () => void,
  onHold: () => void,
): void {
  let timer: number | null = null;
  let owned = false; // cú chạm gần nhất thuộc về nhãn: nuốt `click` đi kèm
  const stop = () => {
    if (timer !== null) window.clearTimeout(timer);
    const was = timer !== null;
    timer = null;
    return was;
  };
  const on = (type: string, fn: (e: Event) => void) => el.addEventListener(type, fn, true);
  on("pointerdown", (e) => {
    stop();
    owned = active();
    if (!owned) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    timer = window.setTimeout(() => {
      timer = null;
      onHold();
    }, HOLD_MS);
  });
  on("pointerup", (e) => {
    if (!owned) return;
    e.stopImmediatePropagation();
    if (stop()) onTap();
  });
  // vuốt cuộn cột trái hoặc kéo ngón ra ngoài: bỏ
  on("pointercancel", stop);
  on("pointerleave", stop);
  on("contextmenu", (e) => owned && e.preventDefault());
  on("click", (e) => {
    // `detail` 0 = bàn phím / trình đọc màn hình, không phải lần nhả ngón (lần đó có thể không tới nút: bảng vừa mở đã che nút)
    if (!owned || (e as MouseEvent).detail === 0) return;
    owned = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  });
}

/** Các khoảng cách thử cho mũi tên Dẫn đường (px thế giới), xa trước. */
export const NAV_REACH = [44, 32, 22, 11] as const;

/** Khoảng cách xa nhất không bị che; chỗ nào cũng bị che thì giữ khoảng cách đầu. */
export function clearReach(reaches: readonly number[], covered: (reach: number) => boolean) {
  return reaches.find((r) => !covered(r)) ?? reaches[0]!;
}

/** Có nút / bảng nào nằm trên đầu mũi tên tại điểm (CSS px) này không. */
export function coveredByHud(doc: Document, x: number, y: number): boolean {
  for (const [dx, dy] of [
    [0, 0],
    [-9, 0],
    [9, 0],
    [0, -9],
    [0, 9],
  ] as const)
    if (doc.elementFromPoint(x + dx, y + dy)?.closest("#ui button, #ui .panel, #dpad")) return true;
  return false;
}
