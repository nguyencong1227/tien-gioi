// Lô ngoại hình hai (QUYET_DINH_M3 mục 100.3, #2830): kiểu tóc 15-20, mặt 13-18, phụ kiện 7-10: đúng quy ước lớp, không cắt mép, không che mắt, mỗi món một nét nhận dạng, tệp khớp mã.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2, MAT_MOI_2, TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo2 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, PHU_KIEN_2_MAU, phuKienLayer2 } from "./phu-kien-2.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { theLo2, writeLo2TuLam } from "./the-lo-2.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const CO = SZ.map((s) => [s.id, s] as const);
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
function diem(s: any, ox = 0, oy = 0): Diem[] {
  const o: Diem[] = [];
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) o.push([x - ox, y - oy, s.rgb(x, y)]);
  return o;
}
const cua = (p: Diem[], ...r: string[]) => p.filter((q) => r.some((k) => dai(k).includes(q[2])));
const anh = (im: any) => Buffer.from(im.data).toString("base64");
const dau = (S: any, L: any) => {
  const T = headTileSize(S);
  return diem(L.paint(), T.ox, T.oy);
};
const sau = (S: any, m: number, d = "up", lay = 0) => dau(S, tocSau(S, d, lay, m));
const truoc = (S: any, m: number, d = "down") => dau(S, tocTruoc(S, d, m));
const mat = (S: any, m: number, d = "down", nham = 0) => dau(S, matTile(S, d, nham, m));
const TOC_HET = [...MA_TOC, ...MA_TOC_MOI, ...MA_TOC_MOI_2];
const MAT_HET = [...MA_MAT, ...MA_MAT_MOI, ...MA_MAT_MOI_2];

describe("mã", () => {
  it("nối tiếp lô trước, chưa có trong `COSMETICS` (chưa vào game), mỗi giới có kiểu riêng", () => {
    expect(MA_TOC_MOI_2).toEqual([15, 16, 17, 18, 19, 20]);
    expect(MA_MAT_MOI_2).toEqual([13, 14, 15, 16, 17, 18]);
    expect(MA_PHU_KIEN_2).toEqual(["7", "8", "9", "10"]);
    expect(Object.keys(PHU_KIEN_2_MAU)).toEqual(MA_PHU_KIEN_2);
    // Phụ kiện lô 2 (#2999) ĐÃ nối `COSMETICS`; chỉ kiểm tóc / mặt CHƯA nối.
    for (const [o, ds] of [
      ["hair", MA_TOC_MOI_2],
      ["face", MA_MAT_MOI_2],
    ] as const)
      for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
    for (const bang of [TOC_MOI_2, MAT_MOI_2])
      for (const g of ["nam", "nu"])
        expect(Object.values(bang).filter((d: any) => d.cho === g).length).toBeGreaterThan(1);
  });
});

describe("kiểu tóc 15-20", () => {
  it.each(CO)("%s: khác mọi kiểu khác ở mọi hướng; không cắt ở mép ô; chỉ màu quy ước", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["HAIR", "SUB", "GOLD", "LIP", "WHITE"].flatMap(dai));
    const loi: string[] = [];
    for (const d of DRAWN_DIRS) {
      const hinh = TOC_HET.map((m) => anh(composeFrame(S, { ...LOOKS.nam, toc: m }, d, "idle", 0)));
      expect(new Set(hinh).size, d).toBe(TOC_HET.length);
      for (const m of MA_TOC_MOI_2)
        for (const p of [sau(S, m, d), sau(S, m, d, 1), truoc(S, m, d)])
          for (const [x, y, c] of p) {
            const [u, v] = [x + T.ox, y + T.oy];
            const trong = u > 0 && u < T.w - 1 && v > 0 && v < T.h - 1;
            if (!ok.has(c) || !trong) loi.push(`kiểu ${m} ${d} (${x},${y})`);
          }
    }
    expect(loi).toEqual([]);
  });

  it.each(CO)("%s: không kiểu tóc nào che mắt của mặt nào (cả ba lô)", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of TOC_HET) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(mat(S, f, d), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)(
    "%s: nét riêng: quai tóc + hạt / hai đuôi + nơ / vòng hoa / lọn nhọn / kim quan / đuôi ngựa dài",
    (_i, S) => {
      const R = S.headR;
      const ca = (m: number, d: string) => [...sau(S, m, d), ...truoc(S, m, d)];
      const xa = (p: Diem[]) => Math.max(...p.map((q) => Math.abs(q[0] + 0.5)));
      const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
      const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
      // 15: quai hở: cùng hàng có tóc ở giữa và ở ngoài, khoảng giữa hai chỗ đó trống
      const h = new Set(truoc(S, 15).filter((q) => q[1] === Math.round(-R * 1.4)).map((q) => q[0])); // prettier-ignore
      const ngoai = Math.max(...h);
      expect(ngoai).toBeGreaterThan(R);
      expect([...Array(ngoai).keys()].some((x) => x > R * 0.3 && !h.has(x))).toBe(true);
      expect(cua(truoc(S, 15), "GOLD").length).toBeGreaterThanOrEqual(6);
      // 16: nơ cân hai bên; đuôi chìa ra ngoài đầu và xuống dưới vai
      const [a, b] = ben(cua(truoc(S, 16), "SUB"));
      expect(Math.min(a!, b!)).toBeGreaterThanOrEqual(8);
      const duoi = sau(S, 16, "down").filter((q) => Math.abs(q[0] + 0.5) > R * 1.2);
      expect(day(duoi)).toBeGreaterThan(R * 1.5);
      // 17: hoa đỏ, nhuỵ vàng, hoa trắng, lá màu phụ, thấy ở cả ba hướng
      for (const d of DRAWN_DIRS)
        for (const r of ["LIP", "GOLD", "WHITE", "SUB"])
          expect(cua(ca(17, d), r).length, `${d} ${r}`).toBeGreaterThanOrEqual(2);
      // 18: rộng hơn hẳn tóc xoã thường
      expect(xa(sau(S, 18))).toBeGreaterThan(xa(sau(S, 2)) + R * 0.35);
      // 19: kim quan vàng lớn có ngọc đỏ, bo tròn: hàng đỉnh hẹp hơn hàng giữa và không có răng rời
      const vang = truoc(S, 19).filter((q) => q[1] < -R * 0.9 && cua([q], "GOLD", "LIP").length);
      expect(vang.length).toBeGreaterThan(20);
      expect(cua(vang, "LIP").length).toBe(4);
      const hang = new Map<number, number[]>();
      for (const [x, y] of vang) hang.set(y, [...(hang.get(y) ?? []), x]);
      for (const xs of hang.values()) expect(Math.max(...xs) - Math.min(...xs) + 1).toBe(xs.length); // mỗi hàng liền một khối
      // 20: đuôi ngựa xuống tận lưng dù tóc gáy ngắn; có dây buộc
      for (const d of ["up", "right"]) expect(day(sau(S, 20, d)), d).toBeGreaterThan(R * 2.2);
      expect(cua(truoc(S, 20), "SUB").length).toBeGreaterThanOrEqual(3);
    },
  );
});

describe("khuôn mặt 13-18", () => {
  it.each(CO)("%s: khác nhau với mọi kiểu tóc; nhắm mắt hết sắc mắt; chỉ màu quy ước", (_i, S) => {
    for (const d of ["down", "right"])
      for (const toc of TOC_HET) {
        const h = MAT_HET.map((m) =>
          anh(composeFrame(S, { ...LOOKS.nu, toc, mat: m }, d, "idle", 0)),
        );
        expect(new Set(h).size, `tóc ${toc} ${d}`).toBe(MAT_HET.length);
      }
    const ok = new Set(["HAIR", "EYE", "WHITE", "LIP", "GOLD", "GRIP"].flatMap(dai));
    for (const m of MA_MAT_MOI_2) {
      expect(mat(S, m, "up")).toEqual([]);
      for (const d of ["down", "right"]) {
        expect(cua(mat(S, m, d), "EYE").length, `${m} ${d}`).toBeGreaterThan(0);
        expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
        for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
      }
    }
  });

  it.each(CO)(
    "%s: nét vẽ không lọt ra ngoài mặt (mặt là lớp riêng, thân không cắt giúp)",
    (_i, S) => {
      for (const m of MA_MAT_MOI_2)
        for (const d of ["down", "right"]) {
          const co = (look: any) =>
          new Set(diem(composeFrame(S, { ...look, kiem: null }, d, "idle", 0)).map((q) => `${q[0]},${q[1]}`)); // prettier-ignore
          const goc = co({ ...LOOKS.nam, toc: 12, mat: 1 });
          const thua = [...co({ ...LOOKS.nam, toc: 12, mat: m })].filter((k) => !goc.has(k));
          expect(thua, `mặt ${m} ${d}`).toEqual([]);
        }
    },
  );

  it.each(CO)(
    "%s: nét riêng: sét vàng / phấn mắt / răng nanh / một mắt / râu hàm / hoa văn một bên",
    (_i, S) => {
      const giua = (p: Diem[]) => p.filter((q) => q[1] < -1 && Math.abs(q[0] + 0.5) < 1);
      const hai = (p: Diem[]) => [p.filter((q) => q[0] < -1).length, p.filter((q) => q[0] > 0).length]; // prettier-ignore
      expect(cua(giua(mat(S, 13)), "GOLD").length).toBe(3);
      const phan = cua(mat(S, 14), "LIP").filter((q) => q[1] < 0);
      expect(hai(phan)).toEqual([3, 3]);
      const my = Math.round(S.headR * 0.62);
      expect(cua(mat(S, 15), "WHITE").filter((q) => q[1] === my)).toHaveLength(1);
      // 16: chỉ còn một mắt khi nhìn thẳng, bên kia là miếng da
      const [t, p] = hai(cua(mat(S, 16), "EYE"));
      expect(Math.min(t!, p!)).toBe(0);
      expect(Math.max(t!, p!)).toBeGreaterThan(0);
      expect(cua(mat(S, 16), "GRIP").length).toBeGreaterThanOrEqual(10);
      // 17: râu cân hai bên hàm, miệng không bị che
      const rau = cua(mat(S, 17), "HAIR").filter((q) => q[1] >= my - 1);
      expect(hai(rau)[0]).toBeGreaterThanOrEqual(5);
      expect(hai(rau)[0]).toBe(hai(rau)[1]);
      expect(cua(mat(S, 17), "LIP").length).toBeGreaterThanOrEqual(2);
      // 18: hoa văn chỉ ở một bên
      const van = cua(mat(S, 18), "LIP").filter((q) => q[1] !== my);
      expect(Math.min(...hai(van))).toBe(0);
      expect(van.length).toBeGreaterThanOrEqual(8);
    },
  );
});

describe("phụ kiện 7-10", () => {
  const ve = (S: any, m: string, g: string, d: string, a = "idle", f = 0) =>
    diem(phuKienLayer2(S, skeleton(S, g, d, a, f), m).paint());

  it.each(CO)("%s: MỌI khung: không chạm mép, không đè lên mặt, món nào cũng còn thấy", (_i, S) => {
    const loi: string[] = [];
    for (const m of MA_PHU_KIEN_2)
      for (const g of GENDERS)
        for (const d of DRAWN_DIRS)
          for (const [a, n] of Object.entries(SHEET_ANIMS))
            for (let f = 0; f < (n as number); f++) {
              const nhan = `${m} ${g} ${d} ${a} ${f}`;
              const o = ve(S, m, g, d, a, f);
              const { x: ax, y: ay } = (skeleton(S, g, d, a, f) as any).headAnchor;
              for (const [x, y] of o) {
                if (x === 0 || x === S.W - 1 || y === 0 || y === S.H - 1) loi.push(`${nhan}: mép ${x},${y}`); // prettier-ignore
                if (d !== "up" && Math.hypot(x + 0.5 - ax, y + 0.5 - ay) < S.headR * 0.6)
                  loi.push(`${nhan}: mặt ${x},${y}`);
              }
              expect(o.length, nhan).toBeGreaterThan(8);
            }
    expect(loi).toEqual([]);
  });

  it.each(CO)("%s: đứng yên: đúng chỗ đeo ở cả hai giới", (_i, S) => {
    for (const g of GENDERS) {
      const J = (d: string) => skeleton(S, g, d, "idle", 0) as any;
      const trai = (p: Diem[], d: string) => p.filter((q) => q[0] < J(d).shC.x - 1).length;
      const phai = (p: Diem[], d: string) => p.filter((q) => q[0] > J(d).shC.x).length;
      // 7: hai tai trên đầu ở hai bên; đuôi một bên, chót trắng
      const tai = ve(S, "7", g, "down").filter((q) => q[1] < J("down").headAnchor.y - S.headR * 0.6); // prettier-ignore
      expect(Math.min(trai(tai, "down"), phai(tai, "down"))).toBeGreaterThanOrEqual(6);
      expect(cua(tai, "LIP").length).toBeGreaterThanOrEqual(4);
      expect(cua(ve(S, "7", g, "down"), "WHITE").length).toBeGreaterThanOrEqual(3);
      // 8: cánh cân hai bên khi nhìn thẳng và sau lưng; nhìn ngang chỉ ở phía lưng
      for (const d of ["down", "up"]) {
        const c = ve(S, "8", g, d);
        const [l, r] = [trai(c, d), phai(c, d)];
        expect(Math.min(l, r), d).toBeGreaterThan(60);
        expect(Math.abs(l - r), d).toBeLessThan(40);
      }
      const n = ve(S, "8", g, "right");
      expect(trai(n, "right")).toBeGreaterThan(phai(n, "right") * 6);
      // 9: vòng khăn ngang cổ, có sọc màu phụ; nhìn ngang đuôi khăn bay phía lưng
      const co = ve(S, "9", g, "down").filter((q) => Math.abs(q[1] - J("down").shC.y) <= 1);
      expect(new Set(co.map((q) => q[0])).size).toBeGreaterThan(S.headR);
      expect(cua(ve(S, "9", g, "right"), "SUB").length).toBeGreaterThanOrEqual(3);
      expect(trai(ve(S, "9", g, "right"), "right")).toBeGreaterThan(phai(ve(S, "9", g, "right"), "right")); // prettier-ignore
      // 10: hồ lô dưới thắt lưng, bên KHÔNG cầm kiếm
      const lo = ve(S, "10", g, "down");
      expect(trai(lo, "down")).toBe(0);
      expect(J("down").armR.hand.x).toBeLessThan(J("down").shC.x);
      expect(Math.min(...lo.map((q) => q[1]))).toBeGreaterThan(J("down").waistC.y);
    }
  });
});

describe("tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-2-"));
    try {
      writeLo2(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-2/${S.id}`)];
        const ds = fs.readdirSync(a).sort();
        expect(ds).toHaveLength(6 * 2 + 6 + 4 * 2);
        expect(fs.readdirSync(b).sort()).toEqual(ds);
        for (const f of ds) {
          expect(
            fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
            `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
          ).toBe(true);
          expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(
            S.id === "40x52",
          );
        }
      }
      writeLo2TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theLo2() as any[];
      expect(the).toHaveLength(16);
      expect(Object.keys(moi.ma)).toEqual(the.map((t) => t.ma));
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-2.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
