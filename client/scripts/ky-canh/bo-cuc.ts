/** Kiểu dùng chung cho bố cục kỳ cảnh (#2964). Mọi toạ độ tính bằng Ô của bản đồ. */
import { T } from "@tien-gioi/shared";

export interface Dao {
  readonly ten: string;
  /** Góc trên-trái (ô bản đồ). */
  readonly x: number;
  readonly y: number;
  /** Hàng chữ: `.` nền, `o` đá lát, `=` đường (đứng được); `x` nền, `X` đá lát nhưng có vật chiếm chỗ (KHÔNG đứng được); dấu cách = trống. */
  readonly luoi: readonly string[];
  readonly len: readonly { x: number; y: number; dx: number; dy: number; cach: string }[];
  /** Đảo đi lên được (`docs/THIET_KE_DAO_BAY.md`): đứng yên, vẽ dưới mọi thực thể và cảnh báo đòn; số = thứ tự lớp (xem `Vat.mat`). */
  readonly mat?: number;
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
  x: T.Grass,
  X: T.Stone,
  " ": null,
};

/** Dải ô đi được giữa hai đảo hoặc đảo với bờ (cầu xích, cầu mây): rộng ít nhất 2 ô. */
export interface Cau {
  readonly v: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/**
 * Mọi ô ĐI ĐƯỢC của kỳ cảnh: mặt đảo có `mat` (trừ ô bị vật chiếm) và cầu. MỘT nguồn cho phần `shared` / máy chủ: danh sách ở đó phải bằng đúng danh sách này.
 */
export function oDung(
  dao: readonly Dao[],
  cau: readonly Cau[],
): { x: number; y: number; t: number }[] {
  const out: { x: number; y: number; t: number }[] = [];
  for (const d of dao)
    if (d.mat !== undefined)
      d.luoi.forEach((h, j) =>
        [...h].forEach((c, i) => {
          if (".o=".includes(c)) out.push({ x: d.x + i, y: d.y + j, t: O_CHU[c]! });
        }),
      );
  for (const c of cau)
    for (let j = 0; j < c.h; j++)
      for (let i = 0; i < c.w; i++) out.push({ x: c.x + i, y: c.y + j, t: T.Stone });
  return out.sort((a, b) => a.y - b.y || a.x - b.x);
}

/** Vật đặt lên: `x, y` (ô) là chỗ của neo; `dao` = nhún theo đảo; `z` = cộng vào độ sâu (px); `cap` = nhịp khung (khung/giây); `troi` = trôi ngang ±px, chu kỳ giây. */
export interface Vat {
  readonly v: string;
  readonly x: number;
  readonly y: number;
  readonly dao?: string;
  readonly z?: number;
  /** Nhún riêng của vật (không theo đảo nào): biên độ px, chu kỳ giây, pha. */
  readonly nhun?: readonly [number, number, number];
  /** Thuộc mặt đảo / vách / cầu: vẽ ở độ sâu `-6,9 + mat / 100` (trên bóng, dưới hiệu ứng chiêu, cảnh báo đòn và mọi thực thể). */
  readonly mat?: number;
  readonly cap?: number;
  /** Lệch nhịp khung so với vật cùng loại: 0..1 vòng. */
  readonly pha?: number;
  readonly lat?: boolean;
  readonly mo?: number;
  readonly cong?: boolean;
  readonly troi?: readonly [number, number, number];
  /** Bay vòng quanh (x, y): [rx, ry] ô, chu kỳ giây, pha 0..1; 16 khung = 16 hướng bay. */
  readonly vong?: readonly [number, number, number, number];
  /** Hình nằm sát đất (vết chém, gợn nước): dưới mọi cảnh báo đòn. */
  readonly dat?: boolean;
}
