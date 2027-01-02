// Học xong kinh quyển mà chiêu chưa vào ô nào: hỏi luôn "Gắn vào ô nào" (mục 151.4, #3884). Còn ô trống thì máy chủ đã tự gắn, không hỏi.
// Chunk nạp lười (`WorldScene.askNewSkill`): phần lúc nào cũng chạy chỉ là `SkillTracker.takeUnslotted`.
// `<dialog>` của trình duyệt lo sẵn lớp trên cùng, giữ focus trong hộp và phím Esc.
import "./gan-o.css";
import { trackNativeDialog } from "./a11y";

/** Cú chạm đọc sách có thể kèm một cú chạm nữa rơi đúng hộp vừa hiện: bỏ qua mọi cú bấm trong khoảng này. */
const GUARD_MS = 400;

export interface AskSlot {
  slot: number;
  /** Tên chiêu đang ở ô ("" = ô trống). */
  name: string;
  paint(icon: HTMLElement): void;
}

/** Mở hộp; `done` gọi đúng một lần khi hộp đóng, kèm ô đã chọn hoặc `null` (để sau). Bị đánh lúc hộp đang mở thì hộp tự đóng (coi như để sau): nó chặn mọi nút đánh. */
export function askSlot(
  skillName: string,
  slots: readonly AskSlot[],
  inCombat: () => boolean,
  done: (slot: number | null) => void,
): void {
  const box = document.createElement("dialog");
  box.id = "gan-o";
  const title = document.createElement("p");
  title.id = "gan-o-hoi";
  title.textContent = `Đã học ${skillName}. Gắn vào ô nào?`;
  box.setAttribute("aria-labelledby", title.id);
  const openedAt = performance.now();
  let chosen: number | null = null;
  const button = (fn: () => void) => {
    const b = document.createElement("button");
    b.type = "button";
    b.addEventListener("click", () => {
      if (performance.now() - openedAt >= GUARD_MS) fn();
    });
    return b;
  };
  const row = document.createElement("div");
  for (const s of slots) {
    const b = button(() => {
      chosen = s.slot;
      box.close();
    });
    b.dataset.slot = String(s.slot);
    const no = document.createElement("small");
    no.textContent = `Ô ${s.slot}`;
    const icon = document.createElement("span");
    icon.className = "go-hinh";
    if (s.name) s.paint(icon);
    const name = document.createElement("small");
    name.textContent = s.name || "Trống";
    b.setAttribute("aria-label", `Ô chiêu thức ${s.slot}: ${s.name ? `thay ${s.name}` : "trống"}`);
    b.append(no, icon, name);
    row.append(b);
  }
  const later = button(() => box.close());
  later.className = "de-sau";
  later.textContent = "Để sau";
  later.autofocus = true; // Space / Enter bấm theo đà (phím đánh) thì chỉ bỏ qua, không thay mất chiêu đang dùng
  box.append(title, row, later);
  // phím bấm trong hộp không lọt ra phím tắt của trò chơi, Esc không đóng luôn bảng bên dưới
  box.addEventListener("keydown", (e) => e.stopPropagation());
  const watch = window.setInterval(() => inCombat() && box.close(), 200);
  box.addEventListener("close", () => {
    window.clearInterval(watch);
    box.remove();
    done(chosen);
  });
  document.body.append(box);
  box.showModal();
  trackNativeDialog(box); // `ui.isKeyboardCaptured()` hỏi bộ theo dõi này, không quét DOM mỗi khung (#4027)
}
