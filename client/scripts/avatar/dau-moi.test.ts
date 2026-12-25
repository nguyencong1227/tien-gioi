// Kiểu tóc 9-14 + khuôn mặt 7-12 (QUYET_DINH_M3 mục 96.4, #2003): khớp quy ước lớp, không cắt, không che mắt, mỗi kiểu một nét nhận dạng, thẻ khớp mã.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI, MAT_MOI, TOC_MOI } from "./dau-moi.mjs";
import { DRAWN_DIRS, writeDau } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { COT_MAT, MA_MAT, matTile } from "./mat.mjs";
import { SIZES } from "./rig.mjs";
import { theDau, writeDauTuLam } from "./the-dau.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
/** Điểm của một ô đầu, gốc ở tâm đầu. */
function diem(S: any, L: any): Diem[] {
  const s = L.paint();
  const T = headTileSize(S);
  const o: Diem[] = [];
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) o.push([x - T.ox, y - T.oy, s.rgb(x, y)]);
  return o;
}
const cua = (p: Diem[], ...r: string[]) => p.filter((q) => r.some((k) => dai(k).includes(q[2])));
const anh = (im: any) => Buffer.from(im.data).toString("base64");
const CO = SZ.map((s) => [s.id, s] as const);

describe("kiểu tóc 9-14", () => {
  const sau = (S: any, m: number, d = "up", lay = 0) => diem(S, tocSau(S, d, lay, m));
  const truoc = (S: any, m: number, d = "down") => diem(S, tocTruoc(S, d, m));
  const ca = (S: any, m: number, d: string) => [...sau(S, m, d), ...truoc(S, m, d)];

  it("mã nối tiếp bảng đang dùng; `COSMETICS` có đủ, đúng giới của hình (#2845)", () => {
    expect(MA_TOC_MOI).toEqual([9, 10, 11, 12, 13, 14]);
    expect(MA_MAT_MOI).toEqual([7, 8, 9, 10, 11, 12]);
    for (const [o, ds] of [
      ["hair", TOC_MOI],
      ["face", MAT_MOI],
    ] as const)
      for (const [m, d] of Object.entries(ds) as [string, any][])
        expect(COSMETICS.find((c) => c.slot === o && c.code === +m)?.for, `${o} ${m}`).toBe(d.cho);
    const cho = [...Object.values(TOC_MOI), ...Object.values(MAT_MOI)].map((d: any) => d.cho);
    // mỗi giới có kiểu riêng
    for (const g of ["nam", "nu"]) expect(cho.filter((c) => c === g).length).toBeGreaterThan(2);
  });

  it.each(CO)(
    "%s: khác nhau và khác tám kiểu cũ ở mọi hướng; không cắt ở mép ô; chỉ màu quy ước",
    (_i, S) => {
      const T = headTileSize(S);
      const ok = new Set(["HAIR", "SUB", "GOLD", "LIP"].flatMap(dai));
      for (const d of DRAWN_DIRS) {
        const moi = [...MA_TOC, ...MA_TOC_MOI];
        const hinh = new Set(
          moi.map((m) => anh(composeFrame(S, { ...LOOKS.nam, toc: m }, d, "idle", 0))),
        );
        expect(hinh.size, d).toBe(moi.length);
        for (const m of MA_TOC_MOI)
          for (const p of [sau(S, m, d), sau(S, m, d, 1), truoc(S, m, d)])
            for (const [x, y, c] of p) {
              expect(ok.has(c), `kiểu ${m} ${d}`).toBe(true);
              const [u, v] = [x + T.ox, y + T.oy];
              expect(
                u > 0 && u < T.w - 1 && v > 0 && v < T.h - 1,
                `kiểu ${m} ${d} (${x},${y})`,
              ).toBe(true);
            }
      }
    },
  );

  it.each(CO)("%s: không kiểu tóc nào che mắt của mặt nào (cả mặt cũ lẫn mới)", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of [...MA_TOC, ...MA_TOC_MOI]) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of [...MA_MAT, ...MA_MAT_MOI])
          for (const [x, y] of cua(diem(S, matTile(S, d, 0, f)), "EYE"))
            // mắt to của mặt 9 cao thêm một hàng: hàng đó được phép chạm mái
            if (f !== 9 || y > 0)
              expect(toc.has(`${x},${y}`), `tóc ${t} mặt ${f} ${d}`).toBe(false);
      }
  });

  it.each(CO)(
    "%s: nét riêng: hai búi / hai bím / vòng rỗng + hoa / tua ngắn / búi + xoã / dải trán",
    (_i, S) => {
      const R = S.headR;
      const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
      const dinh = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 9: hai búi TÁCH nhau trên đỉnh: hàng cao nhất có tóc ở cả hai bên, trống ở giữa
      for (const p of [truoc(S, 9), sau(S, 9)]) {
        const h = p.filter((q) => q[1] === Math.round(-R * 1.3)).map((q) => q[0]);
        expect(h.some((x) => x < -2) && h.some((x) => x > 1)).toBe(true);
        expect(h.some((x) => Math.abs(x + 0.5) < 1.6)).toBe(false);
      }
      // 10: hai bím dài trước ngực, có dây buộc màu phụ ở mỗi bên, giữa hai bím trống
      const bim = truoc(S, 10).filter((q) => q[1] > R * 1.2);
      expect(day(bim)).toBeGreaterThan(R * 2.3);
      expect(bim.some((q) => Math.abs(q[0] + 0.5) < R * 0.4)).toBe(false);
      for (const ben of [bim.filter((q) => q[0] < 0), bim.filter((q) => q[0] >= 0)])
        expect(cua(ben, "SUB").length).toBeGreaterThanOrEqual(2);
      // 11: vòng tóc RỖNG (có lỗ kín bên trong), một bông hoa đỏ nhuỵ vàng, tóc sau dài
      const o = new Set(truoc(S, 11).map((q) => `${q[0]},${q[1]}`));
      const lo = [-1, 1].map((s) => {
        const x = Math.round(s * 0.46 * R - 0.5);
        return [-1.6, -1.5, -1.4, -1.3, -1.2].some((v) => !o.has(`${x},${Math.round(v * R)}`));
      });
      expect(lo).toEqual([true, true]);
      for (const d of ["down", "right", "up"]) {
        expect(cua(ca(S, 11, d), "LIP").length, d).toBeGreaterThanOrEqual(3);
        expect(cua(ca(S, 11, d), "GOLD").length, d).toBe(1);
      }
      expect(day(sau(S, 11))).toBeGreaterThan(R * 2.6);
      // 12: ngắn trên vai; viền trên lởm chởm nhiều đỉnh
      for (const d of DRAWN_DIRS) expect(day(ca(S, 12, d)), d).toBeLessThan(R * 1.4);
      const dinhNhon = (m: number) => {
        const tren = new Map<number, number>();
        for (const [x, y] of truoc(S, m)) tren.set(x, Math.min(tren.get(x) ?? 99, y));
        const vien = [...tren.entries()]
          .sort((a, b) => a[0] - b[0])
          .map((q) => q[1])
          .filter((v, k, a) => k === 0 || v !== a[k - 1]);
        return vien.filter((v, k) => v < (vien[k - 1] ?? 99) && v < (vien[k + 1] ?? 99)).length;
      };
      expect(dinhNhon(12)).toBeGreaterThanOrEqual(2);
      expect(dinhNhon(3)).toBe(1);
      // lọn hai bên chĩa ra ngoài đầu hẳn so với kiểu mái thưa thường
      const ngang = (m: number) => Math.max(...truoc(S, m).map((q) => Math.abs(q[0] + 0.5)));
      expect(ngang(12)).toBeGreaterThan(ngang(3) + 0.9);
      // 13: búi một cục ở giữa cao hơn đầu, có dây buộc, tóc xoã quá vai, KHÔNG trâm vàng (khác kiểu 1)
      expect(dinh(truoc(S, 13))).toBeLessThan(-R * 1.4);
      expect(cua(truoc(S, 13), "SUB").length).toBeGreaterThan(1);
      expect(cua(truoc(S, 13), "GOLD")).toEqual([]);
      expect(day(sau(S, 13))).toBeGreaterThan(R * 2);
      // 14: dải trán liền gần hết bề ngang đầu, ngọc vàng giữa trán; nhìn ngang hai đuôi dải bay ra sau
      const bang = truoc(S, 14).filter((q) => q[1] === Math.round(-R * 0.45));
      expect(cua(bang, "SUB", "GOLD").length).toBeGreaterThan(R * 1.7);
      expect(cua(truoc(S, 14), "GOLD")).toHaveLength(2);
      expect(Math.min(...cua(sau(S, 14, "right"), "SUB").map((q) => q[0]))).toBeLessThan(-R * 1.4);
    },
  );
});

describe("khuôn mặt 7-12", () => {
  const mat = (S: any, m: number, d = "down", nham = 0) => diem(S, matTile(S, d, nham, m));

  it.each(CO)(
    "%s: với mọi kiểu tóc, mười hai mặt ra mười hai hình khác nhau (thẳng + ngang)",
    (_i, S) => {
      const ds = [...MA_MAT, ...MA_MAT_MOI];
      for (const d of ["down", "right"])
        for (const toc of [...MA_TOC, ...MA_TOC_MOI]) {
          const h = new Set(
            ds.map((m) => anh(composeFrame(S, { ...LOOKS.nu, toc, mat: m }, d, "idle", 0))),
          );
          expect(h.size, `tóc ${toc} ${d}`).toBe(ds.length);
        }
    },
  );

  it.each(CO)(
    "%s: nhắm mắt thì hết sắc mắt mà miệng giữ nguyên; hướng lên trống; chỉ màu quy ước",
    (_i, S) => {
      const ok = new Set(["HAIR", "EYE", "WHITE", "LIP"].flatMap(dai));
      for (const m of MA_MAT_MOI) {
        for (let c = 0; c < COT_MAT; c++) expect(mat(S, m, "up", c)).toEqual([]);
        for (const d of ["down", "right"]) {
          const [mo, nham] = [mat(S, m, d), mat(S, m, d, 1)];
          expect(cua(mo, "EYE").length, `${m} ${d}`).toBeGreaterThan(0);
          expect(cua(nham, "EYE"), `${m} ${d}`).toEqual([]);
          expect(cua(nham, "LIP")).toEqual(cua(mo, "LIP"));
          for (const q of [...mo, ...nham]) expect(ok.has(q[2])).toBe(true);
        }
      }
    },
  );

  it.each(CO)(
    "%s: nét riêng: mắt cong / vệt đỏ dưới mắt / mắt to / hoa điền + nốt ruồi / râu / lộ răng",
    (_i, S) => {
      const my = Math.round(S.headR * 0.62);
      const cao = S.headR >= 7 ? 2 : 1;
      // 7: mi khum lên: điểm giữa cao hơn hai đầu, không lòng trắng
      const mi = cua(mat(S, 7), "HAIR").filter((q) => q[0] >= 0 && q[1] >= 0);
      expect(mi.map((q) => q[1])).toHaveLength(3);
      const giua = [...mi].sort((a, b) => a[0] - b[0])[1]!;
      for (const q of mi) if (q !== giua) expect(q[1]).toBeGreaterThan(giua[1]);
      expect(cua(mat(S, 7), "WHITE")).toEqual([]);
      // 8: mỗi bên một cột đỏ ba điểm dưới đuôi mắt, sắc gốc / tối (không phải má hồng nhạt), thêm một điểm móc dưới con ngươi
      const vet = cua(mat(S, 8), "LIP").filter((q) => Math.abs(q[0] + 0.5) > 2);
      const cotVet = new Map<number, number>();
      for (const q of vet) cotVet.set(q[0], (cotVet.get(q[0]) ?? 0) + 1);
      expect([...cotVet.values()].sort()).toEqual([1, 1, 3, 3]);
      expect(vet.map((q) => q[2])).not.toContain(dai("LIP")[0]);
      expect(Math.min(...vet.map((q) => q[1]))).toBe(cao + 1);
      // 9: mắt cao hơn mặt 1 đúng một hàng
      const caoMat = (m: number) => {
        const y = cua(mat(S, m), "EYE", "WHITE").map((q) => q[1]);
        return Math.max(...y) - Math.min(...y) + 1;
      };
      expect(caoMat(9)).toBe(caoMat(1) + 1);
      // 10: hoa điền đỏ GIỮA mày; một nốt ruồi chỉ ở một bên
      expect(
        cua(mat(S, 10), "LIP").filter((q) => q[1] < 0 && Math.abs(q[0] + 0.5) < 1).length,
      ).toBe(3);
      expect(cua(mat(S, 10), "HAIR").filter((q) => q[1] === cao + 1)).toHaveLength(1);
      // 11: ria hai bên trên miệng + chòm râu dưới miệng; mặt khác không có tóc quanh miệng
      const rau = (m: number) =>
        cua(mat(S, m), "HAIR").filter((q) => q[1] >= my - 1 && q[1] > cao + 1);
      expect(rau(11).filter((q) => q[1] > my).length).toBeGreaterThanOrEqual(4);
      expect(cua(mat(S, 11), "HAIR").filter((q) => q[1] === my).length).toBe(2);
      for (const m of [7, 8, 9, 10, 12]) expect(rau(m), `mặt ${m}`).toEqual([]);
      // 12: răng trắng ở hàng miệng, mày hai hàng
      expect(cua(mat(S, 12), "WHITE").filter((q) => q[1] === my)).toHaveLength(2);
      expect(
        new Set(
          cua(mat(S, 12), "HAIR")
            .filter((q) => q[1] < 0)
            .map((q) => q[1]),
        ).size,
      ).toBe(2);
    },
  );
});

describe("tệp sinh", () => {
  it("tờ lớp, thẻ và ảnh đã commit đúng bằng đầu ra của mã; gói game có đúng tờ đã duyệt (#2845)", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dau-moi-"));
    try {
      writeDau(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/dau/${S.id}`)];
        const ds = fs.readdirSync(a).sort();
        expect(fs.readdirSync(b).sort()).toEqual(ds);
        expect(ds).toHaveLength(18);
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
      writeDauTuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theDau() as any[];
      expect(Object.keys(moi.ma)).toEqual(the.map((t) => t.ma));
      expect(the).toHaveLength(12);
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length).toBeLessThanOrEqual(200);
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-dau.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
