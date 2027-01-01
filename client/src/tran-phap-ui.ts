// Chip TRẬN CỦA MÌNH (mục 121 B5): một dòng nhỏ trong cột HUD trái "Tụ Linh Trận, còn 9 phút" kèm nút "Thu" (gửi `{ op: "remove" }`).
// Chỉ hiện khi mình có trận còn hạn (cờ `TRAN_PHAP` tắt thì máy chủ không gửi trận nào: chip không bao giờ hiện). Máy chủ quyết định thu được hay không
// (thu xong gửi `tranPhapDelta`, sổ bỏ trận, chip tự ẩn). Nằm TRONG dòng chảy của `#hud-col-left` (như Tổ đội / Nhiệm vụ) nên không đè bảng nào.
import { TRAN_PHAP, type TranPhapLoai, type TranPhapRequest } from "@tien-gioi/shared";
import { dongPhuWait } from "./dong-phu-ui";

/** Trận của mình còn hạn: loại + còn bao nhiêu ms (tính từ sổ trận `tranZones` của M, đồng hồ `time.now`). */
export interface ChipTran {
  loai: TranPhapLoai;
  left: number;
}

/** Dòng báo trận của mình: "Tụ Linh Trận, còn 9 phút" (tên theo bảng `TRAN_PHAP`, loại lạ thì chỉ "Trận pháp"). */
export function tranStatusText(t: ChipTran): string {
  const name = TRAN_PHAP.find((d) => d.loai === t.loai)?.name ?? "Trận pháp";
  return `${name}, còn ${dongPhuWait(t.left)}`;
}

export class TranChip {
  private el: HTMLElement | null = null;
  private label: HTMLElement | null = null;
  private lastText = "";

  /** `send` trả `false` khi tin chưa đi (đang nối lại): người chơi bấm lại được. `host` lấy lười (cột HUD có thể chưa dựng). */
  constructor(
    private send: (msg: TranPhapRequest) => boolean,
    private doc: Document = document,
    private host: () => HTMLElement | null = () => document.getElementById("hud-col-left"),
  ) {}

  /** Gọi mỗi khung (rẻ: chỉ đụng DOM khi chữ đổi, tức mỗi phút). `mine` = trận còn hạn của mình, hoặc `undefined`. */
  sync(mine: ChipTran | undefined): void {
    if (!mine) {
      this.hide();
      return;
    }
    if (!this.el && !this.build()) return;
    const text = tranStatusText(mine);
    if (text !== this.lastText) {
      this.lastText = text;
      this.label!.textContent = text;
    }
  }

  private build(): boolean {
    const host = this.host();
    if (!host) return false;
    const make = (tag: string, cls: string, text?: string) => {
      const n = this.doc.createElement(tag);
      n.className = cls;
      if (text !== undefined) n.textContent = text;
      return n;
    };
    const el = make("aside", "tran-chip panel");
    el.setAttribute("aria-label", "Trận pháp của bạn");
    const label = make("span", "tran-chip-text");
    const btn = make("button", "tran-chip-btn", "Thu") as HTMLButtonElement;
    btn.type = "button";
    btn.title = "Thu trận của mình về (mất trận đang đặt, không hoàn trận bàn)";
    btn.onclick = () => {
      this.send({ op: "remove" });
    };
    el.append(label, btn);
    host.append(el);
    this.el = el;
    this.label = label;
    return true;
  }

  hide(): void {
    this.el?.remove();
    this.el = null;
    this.label = null;
    this.lastText = "";
  }
}
