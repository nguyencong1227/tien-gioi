/** Khe trống giữa hai khung trên tờ (điểm), để lọc hình không lẫn khung bên cạnh. */
const KHE = 2;

/**
 * Xếp khung vào một tờ hình, tất định: cao trước, mỗi khung vào chỗ cao nhất còn vừa.
 * Dùng bề rộng `rong`; tờ quá `tranDiem` điểm thì thử các bề rộng tới 1024, lấy tờ ít điểm nhất.
 */
export function xepTo<T extends { s: { w: number; h: number } }>(
  khung: readonly T[],
  rong: number,
  tranDiem: number,
): { rong: number; cao: number; cho: (T & { x: number; y: number })[] } {
  const o = [...khung].sort((a, b) => b.s.h - a.s.h || b.s.w - a.s.w);
  const xep = (rong: number) => {
    const day = new Array<number>(rong).fill(KHE);
    let cao = 0;
    const cho = o.map((k) => {
      const { s } = k;
      let x = KHE;
      let y = Infinity;
      for (let a = KHE; a + s.w + KHE <= rong; a++) {
        let b = KHE;
        for (let i = a; i < a + s.w; i++) b = Math.max(b, day[i]!);
        if (b < y) [x, y] = [a, b];
      }
      for (let i = x - KHE; i < x + s.w + KHE; i++) day[i] = Math.max(day[i]!, y + s.h + KHE);
      cao = Math.max(cao, y + s.h + KHE);
      return { ...k, x, y };
    });
    return { rong, cao, cho };
  };
  let tot = xep(rong);
  if (tot.rong * tot.cao > tranDiem)
    for (let r = rong + 32; r <= 1024; r += 32) {
      const x = xep(r);
      if (x.rong * x.cao < tot.rong * tot.cao) tot = x;
    }
  // vẫn vượt trần: xếp lại có lấp các khe trống mà cách trên bỏ phí
  if (tot.rong * tot.cao > tranDiem)
    for (let r = rong; r <= 1024; r += 32) {
      const x = xepLapKhe(o, r);
      if (x && x.rong * x.cao < tot.rong * tot.cao) tot = x;
    }
  return tot;
}

type O4 = readonly [x: number, y: number, x1: number, y1: number];

/** Xếp theo các hình chữ nhật còn trống: khung vào chỗ thấp nhất còn vừa, kể cả khe giữa các khung đã xếp. Mỗi khung chừa `KHE` điểm ở mọi phía. */
function xepLapKhe<T extends { s: { w: number; h: number } }>(o: readonly T[], rong: number) {
  let trong: O4[] = [[KHE, KHE, rong, 4096]];
  let cao = 0;
  const cho: (T & { x: number; y: number })[] = [];
  for (const k of o) {
    const [w, h] = [k.s.w + KHE, k.s.h + KHE];
    let tot: readonly [number, number] | undefined;
    for (const [x, y, x1, y1] of trong)
      if (x + w <= x1 && y + h <= y1 && (!tot || y < tot[1] || (y === tot[1] && x < tot[0])))
        tot = [x, y];
    if (!tot) return null;
    const [x, y] = tot;
    cho.push({ ...k, x, y });
    cao = Math.max(cao, y + h);
    const moi = new Map<string, O4>();
    const them = (v: O4) => v[0] < v[2] && v[1] < v[3] && moi.set(v.join(), v);
    for (const v of trong) {
      const [a, b, a1, b1] = v;
      if (x >= a1 || x + w <= a || y >= b1 || y + h <= b) {
        them(v);
        continue;
      }
      them([a, b, x, b1]);
      them([x + w, b, a1, b1]);
      them([a, b, a1, y]);
      them([a, y + h, a1, b1]);
    }
    // bỏ chỗ trống nằm gọn trong chỗ trống khác
    const ds = [...moi.values()];
    trong = ds.filter(
      (v) =>
        !ds.some((u) => u !== v && u[0] <= v[0] && u[1] <= v[1] && u[2] >= v[2] && u[3] >= v[3]),
    );
  }
  return { rong, cao, cho };
}
