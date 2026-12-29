/**
 * BẢN PHÁC vùng ẩn của Hàn Giao Lĩnh (mục 121 A, #3426), game chưa đọc: lưới 48 x 56 ô như Hàn Mai Lư, đi từ nam lên bắc:
 * hang rơi xuống (an toàn, lối ra) -> hồ vực có cầu xương -> cửa vực -> thất rồng tổ (truyền thừa).
 * Ý từ sổ lore #3424 mẩu 5: giao già "canh một cửa đá" dưới vực. Vẽ ảnh: `npx tsx client/scripts/khu-dan-cu/xem-vung-an-giao.ts <thư mục ra>`.
 */
import { BLOCKING, T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import { OX, OY } from "./phac-han-giao-rong";

export const W = 48;
export const H = 56;
type Diem = readonly [x: number, y: number];

/** Chỗ xuất hiện = tâm trạm an toàn, bán kính (ô). */
export const TRAM: Diem = [24.5, 46.5];
export const TRAM_R = 6;
/** Lối ra về bản đồ ngoài. */
export const RA: Diem = [24.5, 51];
/** Chỗ nhận truyền thừa: trước hàm sọ rồng. */
export const THUA: Diem = [24.5, 9.5];
/** Vùng sinh quái đề xuất: tâm, bán kính ngang, dọc. */
export const VUNG_QUAI: readonly (readonly [ten: string, tam: Diem, rx: number, ry: number])[] = [
  ["Bờ hồ vực phía tây", [9, 30], 3, 6],
  ["Bờ hồ vực phía đông", [40, 30], 3, 6],
  ["Thất rồng tổ", [24.5, 10.5], 9, 2.5],
];

/** Vật đặt tay: tên hàm vẽ, chân (ô), tham số, ô chặn [x, y, rộng, sâu]. */
export const DO: readonly (readonly [ten: string, cho: Diem, p: readonly (number | boolean)[], chan: readonly (readonly [number, number, number, number])[]])[] = [
  ["soRong", [24.5, 8], [], [[21, 6, 7, 2]]],
  ["suonRong", [24.5, 14], [9], [[19, 13, 1, 1], [29, 13, 1, 1]]],
  ["suonRong", [14.5, 12], [3, true], [[12, 11, 1, 1], [16, 11, 1, 1]]],
  ["suonRong", [34.5, 11], [3], [[32, 10, 1, 1], [36, 10, 1, 1]]],
  ["cuaVuc", [24.5, 20], [], [[20, 17, 3, 3], [26, 17, 3, 3]]],
  ["truLua", [21.5, 23], [], [[21, 22, 1, 1]]],
  ["truLua", [27.5, 23], [], [[27, 22, 1, 1]]],
  ["truLua", [21.5, 38], [], [[21, 37, 1, 1]]],
  ["truLua", [27.5, 38], [], [[27, 37, 1, 1]]],
  ["danCanh", [18.5, 45], [], [[17, 44, 3, 1]]],
  ["danCanh", [30.5, 45], [], [[29, 44, 3, 1]]],
  ["mocNeo", [31.5, 50], [1], [[30, 49, 3, 1]]],
]; // prettier-ignore

/** Năm chỗ ứng viên của lối vào trên bản đồ Hàn Giao Lĩnh (ô, chân hình khe nứt), cùng một hình; người chơi đứng cách một ô về phía nam. */
export const KHE: readonly (readonly [noi: string, cho: Diem])[] = [
  ["Thung lũng Mộ Rồng", [27.5 + OX, 13 + OY]],
  ["Cao nguyên Gọi Triều", [74.5 + OX, 7 + OY]],
  ["Đầm Sen Lạnh", [116.5 + OX, 39 + OY]],
  ["Bờ hồ tây", [20.5 + OX, 59 + OY]],
  ["Bờ hồ đông", [87.5 + OX, 65 + OY]],
];

const bau = (x: number, y: number, [cx, cy]: Diem, rx: number, ry: number) =>
  Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);

function o(x: number, y: number): T {
  const n = 0.045 * Math.sin(x * 0.9 + y * 0.4) + 0.045 * Math.sin(y * 1.1 - x * 0.5); // mép hang lượn nhẹ
  if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) return T.Rock;
  if (x >= 23 && x <= 25 && y >= 15 && y <= 41) return T.Stone; // trục cửa vực, cầu, lối nam
  if (x >= 21 && x <= 27 && y < 6) return T.Rock; // sau sọ rồng: hình che kín người nên không cho đứng
  if (bau(x, y, [24.5, 10.5], 14, 6.6) + n < 1) return T.Stone; // thất rồng tổ
  if (y < 20) return T.Rock;
  if (bau(x, y, [24.5, 30], 12.5, 6.4) + n < 1) return T.Water;
  if (bau(x, y, [24.5, 30], 13.8, 7.4) + n < 1) return T.Sand;
  if (bau(x, y, [24.5, 30], 19.5, 9.6) + n < 1) return bam(x, y, 72) < 0.05 && bau(x, y, [24.5, 30], 16.5, 9) > 1 ? T.Rock : T.Grass; // prettier-ignore
  if (bau(x, y, TRAM, 10.5, 6.4) + n < 1) return bau(x, y, TRAM, 4, 3) < 1 ? T.Stone : T.Grass;
  return T.Rock;
}
const trongO = (x: number, y: number) =>
  DO.some(([, , , c]) => c.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h));

/** Lưới ô; ô dưới chân vật đặt tay được dọn cây đá. */
export function luoi(): Uint8Array {
  const g = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const t = o(x, y);
      g[y * W + x] = trongO(x, y) && BLOCKING.has(t) ? T.Stone : t;
    }
  return g;
}
export const chanO = (g: Uint8Array, x: number, y: number) =>
  x < 0 || y < 0 || x >= W || y >= H || BLOCKING.has(g[y * W + x]!) || trongO(x, y);

/** Số bước (bốn hướng) từ chỗ xuất hiện; -1 là không tới. */
export function buoc(g: Uint8Array): Int32Array {
  const d = new Int32Array(W * H).fill(-1);
  const hang = [Math.floor(TRAM[1]) * W + Math.floor(TRAM[0])];
  d[hang[0]!] = 0;
  for (let i = 0; i < hang.length; i++) {
    const c = hang[i]!;
    for (const k of [1, -1, W, -W]) {
      const m = c + k;
      if (d[m] !== -1 || chanO(g, m % W, Math.floor(m / W))) continue;
      d[m] = d[c]! + 1;
      hang.push(m);
    }
  }
  return d;
}
