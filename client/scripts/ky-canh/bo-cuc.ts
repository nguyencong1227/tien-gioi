/** Kiểu dùng chung cho bố cục kỳ cảnh (#2964). Mọi toạ độ tính bằng Ô của bản đồ. */
import { T } from "@tien-gioi/shared";

export interface Dao {
  readonly ten: string;
  /** Góc trên-trái (ô bản đồ). */
  readonly x: number;
  readonly y: number;
  /** Hàng chữ: `.` nền tuyết, `o` đá lát, `=` đường, dấu cách = trống. */
  readonly luoi: readonly string[];
  readonly len: readonly { x: number; y: number; dx: number; dy: number; cach: string }[];
  /** Vách dày nhất (px) và khoảng cách từ đáy mặt đảo xuống bóng (px). */
  readonly vach: number;
  readonly bong: number;
  /** Nhấp nhô: biên độ (px), chu kỳ (giây), pha 0..1. Đảo đứng được nhấp nhô rất nhẹ. */
  readonly nhun: readonly [number, number, number];
  readonly hat: number;
}

export const O_CHU: Readonly<Record<string, number | null>> = {
  ".": T.Grass,
  o: T.Stone,
  "=": T.Dirt,
  " ": null,
};

/** Vật đặt lên: `x, y` (ô) là chỗ của neo; `dao` = nhún theo đảo; `z` = cộng vào độ sâu (px); `cap` = nhịp khung (khung/giây); `troi` = trôi ngang ±px, chu kỳ giây. */
export interface Vat {
  readonly v: string;
  readonly x: number;
  readonly y: number;
  readonly dao?: string;
  readonly z?: number;
  readonly cap?: number;
  readonly lat?: boolean;
  readonly mo?: number;
  readonly cong?: boolean;
  readonly troi?: readonly [number, number, number];
  /** Bay vòng quanh (x, y): [rx, ry] ô, chu kỳ giây, pha 0..1; 16 khung = 16 hướng bay. */
  readonly vong?: readonly [number, number, number, number];
  /** Hình nằm sát đất (vết chém, gợn nước): dưới mọi cảnh báo đòn. */
  readonly dat?: boolean;
}
