// Hộp KỲ NGỘ dọc đường (mục 121 B1 lát 3; hợp đồng `shared/src/ky-ngo.ts`): hộp nhỏ KHÔNG khoá di chuyển, máy chủ quyết định mọi kết quả.
// Client chỉ gửi mã lựa chọn. Máy chủ tự đóng (hết giờ / bị đánh) bằng tin `null`; "Để sau" chỉ ẩn ở máy mình.
import type { KyNgoChooseMsg, KyNgoOfferMsg } from "@tien-gioi/shared";

/** Làm sạch tin `kyNgoOffer` (không tin kiểu): sai dạng / `null` -> `null` (đóng hộp). */
export function parseKyNgoOffer(raw: unknown): KyNgoOfferMsg {
  if (raw === null || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.eventId !== "string" || typeof r.title !== "string") return null;
  if (!Array.isArray(r.lines) || !Array.isArray(r.choices)) return null;
  const choices = r.choices.filter(
    (c): c is { id: string; label: string } =>
      !!c && typeof c.id === "string" && typeof c.label === "string",
  );
  if (choices.length === 0) return null;
  return {
    eventId: r.eventId,
    title: r.title,
    lines: r.lines.filter((l): l is string => typeof l === "string"),
    choices,
  };
}

export class KyNgoBox {
  private el: HTMLElement | null = null;

  /** `send` trả `false` khi tin chưa đi (đang nối lại): hộp giữ nguyên để bấm lại. */
  constructor(
    private send: (msg: KyNgoChooseMsg) => boolean,
    private doc: Document = document,
  ) {}

  on(raw: unknown): void {
    const msg = parseKyNgoOffer(raw);
    this.hide();
    if (!msg) return;
    const make = (tag: string, cls: string, text?: string) => {
      const n = this.doc.createElement(tag);
      n.className = cls;
      if (text !== undefined) n.textContent = text;
      return n;
    };
    const box = make("section", "ky-ngo-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", msg.title);
    box.append(make("h3", "ky-ngo-title", msg.title));
    const body = make("div", "ky-ngo-body");
    for (const line of msg.lines) body.append(make("p", "ky-ngo-line", line));
    box.append(body);
    const row = make("div", "ky-ngo-choices");
    for (const c of msg.choices) {
      const b = make("button", "ky-ngo-choice", c.label) as HTMLButtonElement;
      b.type = "button";
      b.onclick = () => {
        if (this.send({ eventId: msg.eventId, choiceId: c.id })) this.hide();
      };
      row.append(b);
    }
    const later = make("button", "ky-ngo-later", "Để sau") as HTMLButtonElement;
    later.type = "button";
    later.onclick = () => this.hide();
    row.append(later);
    box.append(row);
    this.doc.body.append(box);
    this.el = box;
  }

  hide(): void {
    this.el?.remove();
    this.el = null;
  }
}
