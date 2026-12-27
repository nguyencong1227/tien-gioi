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
  return tot;
}
