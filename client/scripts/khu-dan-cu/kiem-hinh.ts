/** Phép đo hình dùng chung cho test đồ hoạ Giao tộc (mục 121 A1). */
export interface Hinh {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
}
/** Từng cột của tường từ trên xuống, để so hai đoạn. */
export const cot = (t: Hinh, x: number) =>
  Array.from({ length: t.h }, (_, y) => (t.dac(x, y) ? t.mau(x, y) : -1)).join();
export const chu = (t: Hinh) => Array.from({ length: t.w }, (_, x) => cot(t, x)).join("|");
/** Số mảng rời nhau của hình (kề tám phía). */
export function mang(t: Hinh) {
  const da = new Set<number>();
  let n = 0;
  for (let i = 0; i < t.w * t.h; i++) {
    if (da.has(i) || !t.dac(i % t.w, Math.floor(i / t.w))) continue;
    n++;
    const cho = [i];
    da.add(i);
    while (cho.length) {
      const k = cho.pop()!;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const [x, y] = [(k % t.w) + a, Math.floor(k / t.w) + b];
          const j = y * t.w + x;
          if (x < 0 || y < 0 || x >= t.w || y >= t.h || da.has(j) || !t.dac(x, y)) continue;
          da.add(j);
          cho.push(j);
        }
    }
  }
  return n;
}
