/** Xếp tên trên đầu người chơi cho khỏi chồng chữ (#3998). THUẦN để test được. */
import type { QuanHe } from "./player-label";

export interface NhanHop {
  /** Tâm ngang và MÉP DƯỚI của nhãn khi chưa dời (px thế giới). */
  x: number;
  y: number;
  w: number;
  h: number;
  quanHe: QuanHe;
  /** Kết quả: số px dời lên; -1 = hết chỗ, tạm ẩn (chỉ người lạ). */
  len: number;
}

/** Dời lên tối đa chừng này: cao hơn nữa thì không còn biết tên của ai. */
export const NHAN_LEN_MAX = 72;
/** Hai nhãn được chạm nhau chừng này (viền chữ trong suốt quanh khung). */
const CHAM = 3;
const THU_TU: Readonly<Record<QuanHe, number>> = { minh: 0, doi_thu: 1, dong_doi: 2, khac: 3 };

/**
 * Ghi `len` cho từng nhãn: xếp mình, đối thủ, đồng đội, rồi người lạ; cùng hạng giữ thứ tự vào (không theo khoảng cách, kẻo đi vài bước là tên đổi chỗ).
 * Mỗi nhãn trượt lên vừa qua nhãn đã xếp mà nó chạm.
 */
export function xepNhan(ds: NhanHop[]): void {
  ds.sort((a, b) => THU_TU[a.quanHe] - THU_TU[b.quanHe]);
  for (let i = 0; i < ds.length; i++) {
    const a = ds[i]!;
    a.len = 0;
    for (let j = 0; j < i; j++) {
      const b = ds[j]!;
      if (b.len < 0 || Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - CHAM) continue;
      const day = a.y - a.len;
      const dayB = b.y - b.len;
      const dinhB = dayB - b.h + CHAM;
      if (day - a.h >= dayB - CHAM || day <= dinhB) continue;
      // nhích ít nhất nửa px: sai số dấu phẩy động để lại `day` lớn hơn `dinhB` một chút thì vòng lặp không bao giờ dừng
      a.len = Math.max(a.y - dinhB, a.len + 0.5);
      if (a.len > NHAN_LEN_MAX) break;
      j = -1; // chỗ mới có thể chạm nhãn đã qua
    }
    if (a.len > NHAN_LEN_MAX) a.len = a.quanHe === "khac" ? -1 : NHAN_LEN_MAX;
  }
}
