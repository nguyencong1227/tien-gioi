// Sổ TRẬN PHÁP phía client (mục 121 B5; hợp đồng `shared/src/tran-phap.ts`), lớp THUẦN không DOM / Phaser: giữ các trận đang đứng trong phòng từ hai tin
// `tranPhapZones` (ảnh chụp lúc vào / nối lại phòng) và `tranPhapDelta` (thêm / bỏ sau đó), đếm ngược theo đồng hồ MÁY NÀY (`ms` máy chủ gửi là "còn bao nhiêu
// lúc gửi", không phải giờ máy chủ: không lệ thuộc đồng hồ hai máy lệch nhau). Máy chủ quyết mọi kết quả (đặt, thu, tác dụng); sổ chỉ để VẼ và báo thời gian.
import {
  TRAN_PHAP,
  applyTranDelta,
  parseTranDeltaMsg,
  parseTranZonesMsg,
  type TranPhapDef,
  type TranPhapLoai,
  type TranZoneView,
} from "@tien-gioi/shared";
import { dongPhuWait } from "./dong-phu-ui";

/** Nhãn ngắn từng loại (tên đầy đủ nằm ở `TRAN_PHAP[].name`). */
export const TRAN_LOAI_LABEL: Readonly<Record<TranPhapLoai, string>> = {
  tu_linh: "Tụ Linh Trận",
  ho_tran: "Hộ Trận",
  khon_tran: "Khốn Trận",
};

/** Màu vẽ vòng trận (0xRRGGBB): vàng (tu vi), xanh (phòng thủ), tím (làm chậm quái). Hình TẠM vẽ bằng mã, chờ người dùng duyệt hình của I. */
export const TRAN_LOAI_COLOR: Readonly<Record<TranPhapLoai, number>> = {
  tu_linh: 0xffd86b,
  ho_tran: 0x6bb8ff,
  khon_tran: 0xb06bff,
};

/** Dưới ngưỡng này (ms) vòng nhấp nháy báo sắp hết hạn. */
export const TRAN_EXPIRING_MS = 10_000;

export interface LiveTran {
  zone: TranZoneView;
  /** Còn lại bao nhiêu ms lúc hỏi (> 0). */
  left: number;
}

export class TranPhapBook {
  private zones: TranZoneView[] = [];
  /** Giờ máy này (ms) hết hạn, khoá theo chủ trận (`owner`). */
  private until = new Map<string, number>();

  /** Tin `tranPhapZones`: thay TOÀN BỘ sổ. Tin sai dạng -> giữ nguyên, trả `false`. */
  setSnapshot(raw: unknown, now: number): boolean {
    const msg = parseTranZonesMsg(raw);
    if (!msg) return false;
    this.until.clear();
    this.zones = applyTranDelta([], { add: msg.zones, remove: [] }); // cùng luật: trùng chủ giữ mục sau, quá trần bỏ mục đầu
    this.stamp(this.zones, now);
    return true;
  }

  /** Tin `tranPhapDelta`: bỏ trước, thêm sau (trận mới thay trận cũ cùng chủ). Tin sai dạng -> giữ nguyên, trả `false`. */
  applyDelta(raw: unknown, now: number): boolean {
    const delta = parseTranDeltaMsg(raw);
    if (!delta) return false;
    this.zones = applyTranDelta(this.zones, delta);
    this.stamp(delta.add, now);
    // Dọn hạn của chủ không còn trận (bị thu / bị đẩy khỏi sổ đầy)
    const owners = new Set(this.zones.map((z) => z.owner));
    for (const o of this.until.keys()) if (!owners.has(o)) this.until.delete(o);
    return true;
  }

  private stamp(list: readonly TranZoneView[], now: number): void {
    for (const z of list) this.until.set(z.owner, now + z.ms);
  }

  /** Các trận còn hạn tại `now` (xoá trận hết hạn khỏi sổ). Thứ tự giữ như máy chủ gửi. */
  live(now: number): LiveTran[] {
    const out: LiveTran[] = [];
    const keep: TranZoneView[] = [];
    for (const z of this.zones) {
      const left = (this.until.get(z.owner) ?? 0) - now;
      if (left <= 0) {
        this.until.delete(z.owner);
        continue;
      }
      keep.push(z);
      out.push({ zone: z, left });
    }
    if (keep.length !== this.zones.length) this.zones = keep;
    return out;
  }

  /** Trận của CHÍNH MÌNH (`name` là đạo hiệu, so không phân biệt hoa thường như khoá của máy chủ), còn hạn tại `now`. */
  mine(name: string, now: number): LiveTran | undefined {
    const key = name.toLowerCase();
    return this.live(now).find((t) => t.zone.owner === key);
  }

  /** Sổ trống (chưa dọn trận hết hạn): khung hình không làm việc gì khi không có trận. */
  isEmpty(): boolean {
    return this.zones.length === 0;
  }

  clear(): void {
    this.zones = [];
    this.until.clear();
  }
}

/** Tên đầy đủ của trận (bảng `TRAN_PHAP` theo loại); loại lạ thì nhãn ngắn. */
export function tranName(loai: TranPhapLoai, table: readonly TranPhapDef[] = TRAN_PHAP): string {
  return table.find((d) => d.loai === loai)?.name ?? TRAN_LOAI_LABEL[loai];
}

/** Dòng báo trận của mình: "Tụ Linh Trận, còn 9 phút". */
export function tranStatusText(t: LiveTran): string {
  return `${tranName(t.zone.loai)}, còn ${dongPhuWait(t.left)}`;
}
