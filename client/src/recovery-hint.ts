// Mục 130: dòng "Còn giao chiến, N giây nữa mới hồi" dưới thanh trạng thái. Máy chủ gửi tin riêng `recovery {waitMs}`; client chỉ đếm lùi để hiển thị.
/** Chờ quá mức này (ms) coi là tin hỏng. */
const MAX_WAIT_MS = 60_000;

export class RecoveryHint {
  private until = 0;
  private shown = "";

  constructor(private el: { textContent: string | null; hidden: boolean } | null) {
    this.render(0);
  }

  set(raw: unknown, now: number): void {
    const ms = (raw as { waitMs?: unknown } | null)?.waitMs;
    this.until = typeof ms === "number" && ms > 0 && ms <= MAX_WAIT_MS ? now + ms : 0;
    this.render(now);
  }

  clear(): void {
    this.until = 0;
    this.render(0);
  }

  /** Gọi mỗi vài chục ms: chỉ đụng DOM khi số giây đổi. */
  render(now: number): void {
    const left = Math.ceil((this.until - now) / 1000);
    const text = this.until > 0 && left > 0 ? `Còn giao chiến, ${left} giây nữa mới hồi` : "";
    if (!this.el || (text === this.shown && this.el.hidden === (text === ""))) return;
    this.shown = text;
    this.el.textContent = text;
    this.el.hidden = text === "";
  }
}
