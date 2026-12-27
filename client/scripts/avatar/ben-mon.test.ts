// Phụ kiện MỘT BÊN giữ nguyên bên suốt động tác (#2830, M và N soát ở #3256, #3257). Đo MỌI khung của bộ nhiều khung (năm hướng) và bộ cũ (ba hướng), hai cỡ.
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { canhDau } from "./ben-mon.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { frameLayers, LOOKS } from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DONG_TAC } from "./dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DRAWN_DIRS, SHEET_ANIMS } from "./gen-avatar.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { HUONG_VE, khungCua, NHOM } from "./goi-v2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES } from "./rig.mjs";

/** Con vật, đồ đặt bên chân (đo so với hông). PK-26 cùng loại nhưng ĐANG ở trong gói game nên giữ hình cũ, chờ người dùng quyết. */
const BEN_CHAN = [29, 32, 35, 41, 52, 55, 61, 67, 71, 75, 79, 87, 91, 95, 99, 103, 107, 110, 111, 114, 115, 116, 118, 119, 120, 121, 123, 124, 125]; // prettier-ignore
/** Món bay cạnh đầu (đo so với đầu). */
const CANH_DAU = [38, 42, 53, 54, 57, 59, 62, 65, 73, 77, 80, 81, 84, 86, 88, 92, 96, 106, 108, 109, 112, 113, 117, 122, 126]; // prettier-ignore
/** Chùm món bay hai bên đầu. */
const HAI_BEN = [101, 105];

type Khung = {
  nhan: string;
  hong: number;
  dau: [number, number];
  r: number;
  diem: [number, number][];
};
/** Từng động tác của món `ma`: các khung nhìn đúng hướng của hàng (khung giữa vòng xoay nhìn hướng khác thì bỏ). */
function* dongTac(ma: number): Generator<{ nhan: string; anim: string; d: string; ks: Khung[] }> {
  const moi = Object.values(NHOM as Record<string, string[]>).flat();
  const BO: [string, string[], [string, number][]][] = [
    ["mới", HUONG_VE, moi.map((a) => [a, DONG_TAC[a].khung])],
    ["cũ", DRAWN_DIRS, Object.entries(SHEET_ANIMS as Record<string, number>)],
  ];
  for (const [ten, S] of Object.entries(SIZES as Record<string, any>))
    for (const [bo, huong, ds] of BO)
      for (const d of huong)
        for (const [anim, so] of ds) {
          const ks: Khung[] = [];
          for (let f = 0; f < so; f++) {
            const { P, ve } = bo === "mới" ? khungCua(anim, f, d) : { P: undefined, ve: d };
            if (ve !== d) continue;
            const F = frameLayers(S, { ...LOOKS.nam, phuKien: String(ma) }, ve, anim, f, P) as any;
            const s = F.parts.accessory.layer.paint();
            const diem: [number, number][] = [];
            for (let y = 0; y < S.H; y++)
              for (let x = 0; x < S.W; x++) if (s.alpha(x, y)) diem.push([x + 0.5, y + 0.5]);
            const { x, y } = F.J.headAnchor;
            ks.push({ nhan: `${bo} ${ten} ${d} ${anim}#${f}`, hong: F.J.hipC.x, dau: [x, y], r: S.headR, diem }); // prettier-ignore
          }
          yield { nhan: `${bo} ${ten} ${d} ${anim}`, anim, d, ks };
        }
}
const tam = (k: Khung) => k.diem.reduce((t, q) => t + q[0], 0) / k.diem.length;
const doiBen = (v: number[]) => v.filter((x, i) => i > 0 && x > 0 !== v[i - 1]! > 0).length;
/** Điểm của món nằm trên mặt (sau lưng thì không có mặt). */
const tren = (k: Khung) => k.diem.filter((q) => Math.hypot(q[0] - k.dau[0], q[1] - k.dau[1]) < k.r * 0.6).length; // prettier-ignore

describe("phụ kiện một bên không nhảy bên giữa động tác", () => {
  it.each(BEN_CHAN)("PK-%i bên chân", (ma) => {
    const loi: string[] = [];
    for (const { nhan, anim, d, ks } of dongTac(ma)) {
      // người lướt ngang qua con vật đang đứng yên thì không tính: chính nó phải dịch quá 6 điểm
      const n = ks.filter((k, i) => {
        const t = ks[i - 1];
        return t && tam(k) > k.hong !== tam(t) > t.hong && Math.abs(tam(k) - tam(t)) > 6;
      }).length;
      // ngã ở góc chéo sau: người đổ sang phải nên con vật tránh sang trái đúng một lần
      if (n > (anim === "die" && d === "up_right" ? 1 : 0)) loi.push(`${nhan}: đổi bên ${n} lần`);
      // ngã xong thì con vật ở phía chân, không bị đầu và thân đè lên
      const cuoi = ks.at(-1)!;
      const lech = cuoi.dau[0] - cuoi.hong;
      if (anim === "die" && Math.abs(lech) > 8 && (tam(cuoi) - cuoi.hong) * lech > 0) loi.push(`${nhan}: nằm đè lên món`); // prettier-ignore
      for (const k of ks) if (!d.startsWith("up") && tren(k)) loi.push(`${k.nhan}: che mặt`);
    }
    expect(loi.slice(0, 8)).toEqual([]);
  });

  it.each(CANH_DAU)("PK-%i cạnh đầu", (ma) => {
    const loi: string[] = [];
    for (const { nhan, d, ks } of dongTac(ma)) {
      const v = ks.map((k) => tam(k) - k.dau[0]);
      if (doiBen(v)) loi.push(`${nhan}: đổi bên`);
      // nhìn ngang, nhìn chéo thì luôn ở phía lưng: mọi động tác cùng một bên
      if (!["down", "up"].includes(d) && v.some((x) => x > 0))
        loi.push(`${nhan}: không ở phía lưng`);
      for (const k of ks) {
        if (tren(k)) loi.push(`${k.nhan}: che mặt`);
        if (k.diem.length < 12) loi.push(`${k.nhan}: chỉ còn ${k.diem.length} điểm`);
      }
    }
    expect(loi.slice(0, 8)).toEqual([]);
  });

  it.each(HAI_BEN)("PK-%i hai bên đầu: bên nào cũng còn món", (ma) => {
    const loi: string[] = [];
    for (const { ks } of dongTac(ma))
      for (const k of ks) {
        for (const h of [-1, 1])
          if (!k.diem.some((q) => (q[0] - k.dau[0]) * h > 3)) loi.push(`${k.nhan}: trống bên ${h}`);
        if (tren(k)) loi.push(`${k.nhan}: che mặt`);
      }
    expect(loi.slice(0, 8)).toEqual([]);
  });

  it("canhDau: hết chỗ thì nép sau đầu; chỉ đòn quét xoay vòng mới sang bên kia", () => {
    const S = (SIZES as any).S;
    const o = (x: number, anim: string) => {
      const J = { anim, headAnchor: { x, y: 14 } } as any;
      return [canhDau(S, J, S.W / 48, 1, 13) + 6.5 > x, !!J.sauDau];
    };
    expect(o(20, "idle")).toEqual([true, false]);
    expect(o(27, "cast_sweep_cao")).toEqual([true, true]);
    expect(o(31, "cast_slam")).toEqual([true, true]);
    expect(o(31, "cast_sweep_cao")).toEqual([false, false]);
  });
});
