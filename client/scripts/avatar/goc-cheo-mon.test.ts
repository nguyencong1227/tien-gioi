// Góc chéo của MỌI y phục, áo choàng, phụ kiện (mục 108 điểm 4, #2985): không món nào lỗi, không chạm mép, giữ đúng dải màu của món,
// hoạ tiết ngực quay về phía mặt, món đeo lưng nằm phía lưng. Ba hướng thẳng có ca riêng canh từng byte (tờ trong repo) nên ở đây chỉ xét hai góc chéo.
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as C from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DONG_TAC, tuThe } from "./dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { CHEO } from "./goc-cheo.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { khungNet, PART, RAMP } from "./layers.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES, skeleton } from "./rig.mjs";

/** Gom mọi bảng món từ các tệp của bộ ngoại hình: món mới thêm sau này tự vào ca kiểm. */
const TEP = import.meta.glob(["./*.mjs", "!./gen-avatar.mjs"], { eager: true }) as Record<
  string,
  Record<string, unknown>
>;
const gom = (re: RegExp) =>
  Object.keys(
    Object.assign({}, ...Object.values(TEP).flatMap((m) => Object.entries(m).filter(([k]) => re.test(k)).map(([, v]) => v))), // prettier-ignore
  );
const AO = gom(/^OUTFITS(_[A-Z]+\d*)?$/);
const CHOANG = gom(/^CHOANG(_[A-Z]+\d*)?$/);
const PK = gom(/^PHU_KIEN(_\d+)?$/);
const KHOA = { outfit: "outfit", choang: "cloak", phuKien: "accessory" } as const;
const S = SIZES.S;
type Lop = { ramp: number[]; part: number[]; at: (x: number, y: number) => number };
const lop = (o: keyof typeof KHOA, ma: string, g: string, d: string, a = "idle", f = 0): Lop =>
  C.frameLayers(S, { ...C.LOOKS[g], kiem: null, [o]: ma }, d, a, f, tuThe(a, f, d)).parts[KHOA[o]]
    .layer;
const diem = (L: Lop, g: (r: number, x: number, y: number) => boolean) => {
  const P: [number, number][] = [];
  for (let y = 0; y < S.H; y++)
    for (let x = 0; x < S.W; x++) if (L.at(x, y) >= 0 && g(L.at(x, y), x, y)) P.push([x, y]);
  return P;
};
const tamX = (P: [number, number][]) => P.reduce((s, [x]) => s + x + 0.5, 0) / P.length;
/** Mỗi động tác vài khung rải đều (đủ hết các động tác, không vẽ hết từng khung cho nhẹ máy). */
const KHUNG = Object.entries(DONG_TAC as Record<string, { khung: number }>).flatMap(
  ([a, { khung }]) => [...new Set([0, khung >> 1])].map((f) => [a, f] as const),
);

describe("góc chéo của mọi món", () => {
  it("đủ kho: 58 y phục, 13 áo choàng, 26 phụ kiện trở lên", () => {
    expect(AO.length).toBeGreaterThanOrEqual(58);
    expect(CHOANG.length).toBeGreaterThanOrEqual(13);
    expect(PK.length).toBeGreaterThanOrEqual(26);
  });

  for (const [o, ds] of [
    ["outfit", AO],
    ["choang", CHOANG],
    ["phuKien", PK],
  ] as const)
    // prettier-ignore
    it.each(ds)(`${o} %s: mọi động tác vẽ được, không chạm mép khung`, (ma) => {
      for (const g of ["nam", "nu"])
        for (const d of CHEO)
          for (const [a, f] of KHUNG) {
            const L = lop(o, ma, g, d, a, f);
            const mep = diem(L, (_r, x, y) => !x || x === S.W - 1 || !y);
            expect(mep.length, `${g} ${d} ${a} ${f}`).toBe(0);
          }
    });

  it("y phục giữ hoạ tiết: dải màu thấy ở cả nhìn thẳng lẫn nhìn ngang thì góc chéo cũng phải có", () => {
    for (const ma of AO)
      for (const [d, thang] of [
        ["down_right", "down"],
        ["up_right", "up"],
      ] as const) {
        // prettier-ignore
        const dai = (h: string) => {
          const n = new Map<number, number>();
          const L = lop("outfit", ma, "nam", h);
          for (const [x, y] of diem(L, () => true)) n.set(L.at(x, y), (n.get(L.at(x, y)) ?? 0) + 1);
          return n;
        };
        const [a, b, c] = [dai(thang), dai("right"), dai(d)];
        // chi tiết dưới sáu điểm (khuy, chấm) có thể khuất sau tay
        for (const [r, n] of a)
          if (n > 5 && (b.get(r) ?? 0) > 5)
            expect(c.get(r) ?? 0, `${ma} ${d} dải ${r}`).toBeGreaterThan(2);
      }
  });

  it("hoạ tiết giữa ngực và giữa vạt dời về phía mặt quay ở chéo trước, về phía lưng ở chéo sau", () => {
    for (const g of ["nam", "nu"]) {
      const J = (d: string) => skeleton(S, g, d, "idle", 0, tuThe("idle", 0, d));
      const [t, s] = [J("down_right"), J("up_right")];
      expect(khungNet(t).shC.x).toBeGreaterThan(t.shC.x + 1);
      expect(khungNet(s).shC.x).toBeLessThan(s.shC.x - 1);
      expect(khungNet(t, true).shC.x).toBeLessThan(t.shC.x - 1);
      expect(khungNet(J("down"))).toEqual(J("down"));
    }
    // dải giữa có điểm vàng của áo Kim Vân: đo trên hình thật, so với tâm vạt
    const vat = (d: string) => {
      const L = lop("outfit", "kim_van", "nam", d);
      const V = diem(L, (_r, x, y) => L.part[y * S.W + x] === PART.SKIRT);
      const G = V.filter(([x, y]) => L.at(x, y) === RAMP.GOLD && y < S.ground - 9);
      return G.length ? tamX(G) - tamX(V) : NaN;
    };
    expect(Math.abs(vat("down"))).toBeLessThan(1);
    expect(vat("down_right")).toBeGreaterThan(0.9);
  });

  it("áo choàng: chéo trước mở khe về phía mặt, gấu kéo về sau; chạy vẫn thấy choàng; chéo sau phủ kín lưng", () => {
    for (const ma of CHOANG)
      for (const g of ["nam", "nu"]) {
        const duoi = (a: string, f: number, d: string) => {
          const J = skeleton(S, g, d, a, f, tuThe(a, f, d));
          return { J, P: diem(lop("choang", ma, g, d, a, f), (_r, _x, y) => y > J.hipC.y + 3) };
        };
        for (const [a, f] of [
          ["idle", 0],
          ["walk", 2],
          ["run", 3],
        ] as const) {
          // prettier-ignore
          const { J, P } = duoi(a, f, "down_right");
          const trai = P.filter(([x]) => x < J.hipC.x).length;
          expect(trai, `${ma} ${g} ${a}`).toBeGreaterThan(15);
          expect(trai, `${ma} ${g} ${a}`).toBeGreaterThan(P.length - trai);
          const sau = duoi(a, f, "up_right");
          const giua = sau.P.filter(([x]) => Math.abs(x + 0.5 - sau.J.hipC.x) < 4).length;
          expect(giua, `${ma} ${g} ${a} lưng`).toBeGreaterThan(40);
        }
      }
  });

  it("món đeo lưng nằm PHÍA LƯNG (trái màn hình) ở cả hai góc chéo", () => {
    for (const ma of ["7", "8", "11", "13", "21", "22", "23", "25"])
      for (const g of ["nam", "nu"])
        for (const d of CHEO) {
          const J = skeleton(S, g, d, "idle", 0, tuThe("idle", 0, d));
          // bỏ phần trên đầu (tai, sừng)
          const P = diem(
            lop("phuKien", ma, g, d),
            (_r, _x, y) => ma === "25" || y > J.headAnchor.y,
          );
          expect(tamX(P), `${ma} ${g} ${d}`).toBeLessThan(J.shC.x - 2);
        }
  });

  it("cánh và cờ: bên xa ngắn hơn bên gần lưng", () => {
    for (const ma of ["8", "23", "25"])
      for (const d of CHEO) {
        const J = skeleton(S, "nam", d, "idle", 0, tuThe("idle", 0, d));
        const X = diem(lop("phuKien", ma, "nam", d), () => true).map(([x]) => x + 0.5 - J.shC.x);
        expect(-Math.min(...X), `${ma} ${d}`).toBeGreaterThan(Math.max(...X) + 3);
      }
  });

  it("mặt nạ bán nguyệt: chéo trước che mắt GẦN, chừa mắt xa; chéo sau không thấy", () => {
    const J = skeleton(S, "nam", "down_right", "idle", 0, tuThe("idle", 0, "down_right"));
    const P = diem(lop("phuKien", "3", "nam", "down_right"), () => true);
    expect(P.length).toBeGreaterThan(15);
    expect(Math.max(...P.map(([x]) => x))).toBeLessThan(J.headAnchor.x + Math.round(S.headR * 0.5));
    expect(diem(lop("phuKien", "3", "nam", "up_right"), () => true)).toEqual([]);
  });
});
