// Mũ góc chéo của MỌI mã (mục 108, #2985, #2986): mũ nào cũng vẽ được ở hai góc, đồ gắn trên mũ xoay theo mặt, không che mắt, không để lòi búi tóc.
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { hangCatToc, phuDinh } from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { HUONG_VE, toMu } from "./goi-v2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { headHalf, headTileSize, RAMP } from "./layers.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { muTile } from "./mu.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES } from "./rig.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { tocLay, tocTruoc } from "./toc.mjs";

const TEP = import.meta.glob(["./mu.mjs", "./trang-phuc-*.mjs", "./toc*.mjs"], {
  eager: true,
}) as Record<string, Record<string, unknown>>;
/** Gom mã từ mọi bảng: lô mới thêm sau này tự vào ca kiểm. */
const gom = (re: RegExp) =>
  Object.keys(
    Object.assign({}, ...Object.values(TEP).flatMap((m) => Object.entries(m).filter(([k]) => re.test(k)).map(([, v]) => v))), // prettier-ignore
  );
const MU = gom(/^MU(_TP\d+)?$/);
const TOC = [1, ...gom(/^TOC(_MOI(_2)?|_LO_\d+)?$/).map(Number)];
type Lop = { w: number; h: number; ramp: Int8Array; tone: Uint8Array; paint(): Hinh };
type Hinh = { w: number; h: number; data: Uint8Array; alpha(x: number, y: number): number };
type Co = { headR: number };
const CO = Object.values(SIZES as Record<string, Co>);
const S = (SIZES as Record<string, Co>).S!;
const R = S.headR;
const o = (C: Co) => headTileSize(C) as { w: number; h: number; ox: number; oy: number };
const T = o(S);
const mu = (d: string, ma: string, C = S): Lop => muTile(C, d, ma);
const CHEO = [
  ["down_right", "down"],
  ["up_right", "up"],
] as const;
/** Điểm của mũ theo tâm đầu: [u, v, dải, sắc]. */
const diem = (L: Lop) =>
  [...L.ramp].flatMap((r, i) =>
    r < 0 ? [] : [[(i % L.w) + 0.5 - T.ox, Math.floor(i / L.w) + 0.5 - T.oy, r, L.tone[i]!]],
  ) as [number, number, number, number][];
const tam = (P: number[][]) => P.reduce((s, p) => s + p[0]!, 0) / P.length / R;

describe("mũ góc chéo", () => {
  it("đủ kho 27 mũ, mỗi mũ một hình khác nhau, và khác hẳn hình nhìn thẳng", () => {
    expect(MU.length).toBeGreaterThanOrEqual(27);
    const chu = (L: Lop) => `${L.ramp.join()}|${L.tone.join()}`;
    for (const [d, thang] of CHEO) {
      expect(new Set(MU.map((m) => chu(mu(d, m)))).size).toBe(MU.length);
      // mũ tròn trơn nhìn sau lưng thì hai góc giống nhau là đúng (2, 3, 5, 25, 29, 30); còn lại phải khác
      const giong = MU.filter((m) => chu(mu(d, m)) === chu(mu(thang, m)));
      expect(giong.length, `${d}: ${giong}`).toBeLessThanOrEqual(d === "down_right" ? 0 : 6);
    }
  });

  it.each(MU)("mũ %s: mọi cỡ thân, không chạm mép ô, giữ đủ sắc của đồ gắn", (ma) => {
    for (const C of CO)
      for (const [d, thang] of CHEO) {
        const L = mu(d, ma, C);
        const G = mu(thang, ma, C);
        for (let y = 0; y < L.h; y++)
          for (const x of [0, L.w - 1]) expect(L.ramp[y * L.w + x], `${d} mép ${x},${y}`).toBeLessThan(0); // prettier-ignore
        for (let x = 0; x < L.w; x++) expect(L.ramp[x], `${d} mép trên ${x}`).toBeLessThan(0);
        for (const r of [RAMP.MAIN, RAMP.SUB, RAMP.WHITE, RAMP.GOLD, RAMP.LIP] as number[]) {
          const n = (Q: Lop) => Q.ramp.filter((q) => q === r).length;
          if (n(G) >= 6) expect(n(L), `${d} dải ${r}`).toBeGreaterThanOrEqual(n(G) * 0.4);
        }
      }
  });

  it.each(MU)("mũ %s: không che hai mắt khi nhìn chéo trước", (ma) => {
    const L = mu("down_right", ma);
    for (const x of [-Math.round(R * 0.3) + 1, Math.round(R * 0.5)])
      for (const y of [0, 1])
        expect(L.ramp[(T.oy + y) * T.w + T.ox + x], `mắt ${x},${y}`).toBeLessThan(0);
  });

  it("dời bộ phận không để lại điểm trống lẻ nhìn xuyên ra nền; khoảng trống cố ý (nhìn thẳng đã có) thì còn", () => {
    const ho = (L: Lop) => {
      const n: string[] = [];
      for (let y = 1; y < L.h - 1; y++)
        for (let x = 1; x < L.w - 1; x++) {
          const i = y * L.w + x;
          if (L.ramp[i]! < 0 && [i - 1, i + 1, i - L.w, i + L.w].every((j) => L.ramp[j]! >= 0)) n.push(`${x},${y}`); // prettier-ignore
        }
      return n;
    };
    const hong: string[] = [];
    for (const C of CO)
      for (const ma of MU)
        for (const [d, thang] of CHEO)
          if (!ho(mu(thang, ma, C)).length && ho(mu(d, ma, C)).length)
            hong.push(`${ma} ${C.headR} ${d}: ${ho(mu(d, ma, C)).join(" ")}`);
    expect(hong).toEqual([]);
    // phép đếm có răng: vành mũ 14 nhìn sau lưng vốn hở đúng một điểm
    expect(ho(mu("up_right", "14")).length).toBe(1);
  });

  it("phủ đỉnh đầu hay không thì góc chéo giống nhìn thẳng (bộ ghép dựa vào đó để giấu búi tóc)", () => {
    for (const C of CO)
      for (const ma of MU)
        for (const [d, thang] of CHEO) {
          const f = (h: string) => phuDinh(mu(h, ma, C).paint(), o(C), hangCatToc(C));
          expect(f(d), `${ma} ${d}`).toBe(f(thang));
        }
  });

  it("búi tóc, quai tóc không lòi ra ngoài mũ nhiều hơn hướng thẳng và hướng ngang, với mọi cặp tóc x mũ", () => {
    const cat = hangCatToc(S) as number;
    const H = ["down", "right", "up", "down_right", "up_right"];
    const M = MU.map((m) => Object.fromEntries(H.map((d) => [d, mu(d, m).paint()])));
    const hong: string[] = [];
    for (const t of TOC) {
      const lop = Object.fromEntries(
        H.map((d) => [d, [tocLay(S, d, 0, t).paint(), tocTruoc(S, d, t).paint()] as Hinh[]]),
      );
      M.forEach((m, i) => {
        const dem = (d: string) => {
          if (!phuDinh(m[d], T, cat)) return 0;
          let n = 0;
          for (let y = cat; y < T.oy - R * 0.35; y++)
            for (let x = 0; x < T.w; x++)
              if (Math.abs(x + 0.5 - T.ox) > R + 1.5 && !m[d]!.alpha(x, y) && lop[d]!.some((l) => l.alpha(x, y))) n++; // prettier-ignore
          return n;
        };
        for (const [d, thang] of CHEO) {
          const n = dem(d);
          if (n > Math.max(dem(thang), dem("right")) + 5) hong.push(`tóc ${t} mũ ${MU[i]} ${d} ${n}`); // prettier-ignore
        }
      });
    }
    expect(hong).toEqual([]);
  }, 20_000);

  it("ngọc trán dời theo mặt: sang phải khi nhìn chéo trước, không còn khi nhìn chéo sau", () => {
    for (const [ma, r] of [
      ["1", RAMP.SUB],
      ["3", RAMP.SUB],
      ["4", RAMP.SUB],
      ["13", RAMP.WHITE],
      ["21", RAMP.SUB],
    ] as const) {
      const P = (d: string) =>
        diem(mu(d, ma)).filter((p) => p[2] === r && Math.abs(p[0]) < R * (ma === "21" ? 0.75 : 0.9) && p[1] > -R * 1.5 && p[1] < -R * (ma === "21" ? 0.95 : 0.5)); // prettier-ignore
      expect(Math.abs(tam(P("down"))), ma).toBeLessThan(0.2);
      expect(tam(P("down_right")), ma).toBeGreaterThan(0.3);
      expect(P("up_right").length, ma).toBe(P("up").length);
    }
  });

  it("mặt nạ cáo và nơ tai thỏ nằm bên GẦN; mặt hổ, mặt gấu quay sang phải", () => {
    const x = (ma: string, d: string, f: (p: number[]) => boolean) => tam(diem(mu(d, ma)).filter(f)); // prettier-ignore
    const trang = (p: number[]) => p[2] === RAMP.WHITE;
    expect(x("16", "down_right", trang)).toBeLessThan(-0.3);
    expect(x("16", "up_right", trang)).toBeGreaterThan(0.5);
    const no = (p: number[]) => p[2] === RAMP.SUB && p[1] > -R * 0.85 && p[1] < 0;
    expect(x("24", "down_right", no)).toBeLessThan(-0.12);
    expect(x("24", "up_right", no)).toBeGreaterThan(0.12);
    // tai gập (chìa xa hơn tai dựng) cũng ở bên gần, cùng phía với nơ
    const tai = (d: string) =>
      diem(mu(d, "24"))
        .filter((p) => p[1] < -R * 1.4)
        .map((p) => p[0]);
    expect(Math.min(...tai("down_right"))).toBeLessThan(-Math.max(...tai("down_right")) - 1);
    expect(Math.max(...tai("up_right"))).toBeGreaterThan(-Math.min(...tai("up_right")) + 1);
    // so với chính hình nhìn thẳng (ở giữa): cụm mặt phải dời sang phải rõ rệt
    const den = (p: number[]) => p[2] === RAMP.SUB && p[1] > -R * 1.45 && p[1] < -R * 0.7;
    const nanh = (p: number[]) => trang(p) && p[1] < -R * 0.6 && p[1] > -R * 1.3;
    expect(x("26", "down_right", den) - x("26", "down", den)).toBeGreaterThan(0.15);
    expect(x("18", "down_right", nanh) - x("18", "down", nanh)).toBeGreaterThan(0.15);
  });

  it("dải buông sau gáy ló ra bên trái ở cả hai góc (mạt ngạch, hoa quan, khăn, đuôi chồn, ngũ liên)", () => {
    for (const ma of ["7", "11", "13", "14", "19"])
      for (const [d] of CHEO) {
        const P = diem(mu(d, ma)).filter((p) => p[1] > R * 0.3);
        expect(P.length, `${ma} ${d}`).toBeGreaterThan(4);
        expect(tam(P), `${ma} ${d}`).toBeLessThan(-0.25);
      }
  });

  it("mũ trùm: khe giữa má và viền mũ có lòng tối, không nhìn xuyên ra nền", () => {
    const L = mu("down_right", "8");
    for (let y = T.oy - 2; y < T.oy + R * 0.7; y++)
      for (let x = T.ox; x < T.ox + R * 1.3; x++)
        if (Math.abs(x + 0.5 - T.ox) >= headHalf(R, y + 0.5 - T.oy))
          expect(L.ramp[y * T.w + x], `${x},${y}`).toBeGreaterThanOrEqual(0);
  });

  it("tờ mũ của gói v2: một cột, năm hàng đúng thứ tự hướng vẽ", () => {
    const to = toMu(4) as Hinh;
    expect([to.w, to.h]).toEqual([T.w, HUONG_VE.length * T.h]);
    (HUONG_VE as string[]).forEach((d, r) => {
      const h = mu(d, "4").paint();
      expect(Buffer.from(to.data.slice(r * T.w * T.h * 4, (r + 1) * T.w * T.h * 4)).equals(Buffer.from(h.data)), d).toBe(true); // prettier-ignore
    });
  });
});
