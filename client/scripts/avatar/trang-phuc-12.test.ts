// Trang phục đợt mười hai (QUYET_DINH_M3 mục 100.4, #2831): y phục 63-66, mũ 40-42, áo choàng 25-26.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS } from "./compose.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc12 } from "./gen-avatar.mjs";
import { MARKER, RAMP } from "./layers.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc12, writeTrangPhuc12TuLam } from "./the-trang-phuc-12.mjs";
import { MA_CHOANG_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5 } from "./trang-phuc-5.mjs";
import { MA_CHOANG_TP6 } from "./trang-phuc-6.mjs";
import { MA_CHOANG_TP7 } from "./trang-phuc-7.mjs";
import { MA_CHOANG_TP8 } from "./trang-phuc-8.mjs";
import { MA_CHOANG_TP9 } from "./trang-phuc-9.mjs";
import { MA_CHOANG_TP10 } from "./trang-phuc-10.mjs";
import { MA_CHOANG_TP11 } from "./trang-phuc-11.mjs";
import * as TP from "./trang-phuc-12.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const CO = SZ.map((s) => [s.id, s] as const);
const GIOI = ["nam", "nu"];
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
function diem(s: any): Diem[] {
  const o: Diem[] = [];
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) o.push([x, y, s.rgb(x, y)]);
  return o;
}
const lop = (S: any, look: object, g: string, d: string, a = "idle", f = 0, ten = "outfit") =>
  diem(
    (frameLayers(S, { ...(LOOKS as any)[g], ...look }, d, a, f).parts as any)[ten].layer.paint(),
  );
const cua = (p: Diem[], ...r: string[]) => p.filter((q) => r.some((k) => dai(k).includes(q[2])));
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["cloak", TP.CHOANG_TP12, TP.CHOANG_TP12_MAU, [25, 26], [...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
] as const; // prettier-ignore

describe("mã", () => {
  it("nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi món một cặp màu và một id riêng", () => {
    const id: string[] = [];
    for (const [o, bang, mau, ma, cu] of O) {
      expect(Object.keys(bang).map(Number), o).toEqual(ma);
      expect(Object.keys(mau), o).toEqual(Object.keys(bang));
      for (const m of ma) {
        expect(cu, o).not.toContain(String(m));
        expect(COSMETICS.some((c) => c.slot === o && c.code === m)).toBe(false);
      }
      id.push(...Object.values(bang).map((d: any) => d.id));
    }
    expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
  });
});

describe("áo choàng 25-26", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau (với đợt cũ: khac-nhau-choang)",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = ["4", ...TP.MA_CHOANG_TP12].map((m) =>
          lop(S, { choang: m }, g, d, a, f, "cloak"),
        );
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(3);
          for (const p of ds.slice(1))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(1))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: nét riêng: đại bàng / cầu vồng", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const gx = J.shC.x;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
      const giua = (m: number) => (J.shC.y + day(ch(m))) / 2;
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 25: cánh vàng cân hai bên, ở nửa dưới (tóc dài che nửa trên), đầu trắng nhô giữa hai cánh, núi ở gấu
      const chim = cua(ch(25), "GOLD");
      const hai = [chim.filter((q) => q[0] + 0.5 < gx - 4).length, chim.filter((q) => q[0] + 0.5 > gx + 4).length]; // prettier-ignore
      expect(Math.min(...hai), g).toBeGreaterThanOrEqual(12);
      expect(cao(chim), g).toBeGreaterThan(giua(25) - 3);
      const dau = cua(ch(25), "WHITE");
      expect(dau.length, g).toBeGreaterThanOrEqual(8);
      expect(Math.max(...dau.map((q) => Math.abs(q[0] + 0.5 - gx))), g).toBeLessThan(5);
      const vaiCanh = chim.filter((q) => Math.abs(q[0] + 0.5 - gx) < 3);
      expect(cao(dau), g).toBeLessThan(cao(vaiCanh) + 1);
      expect(cua(ch(25), "SUB").length, g).toBeGreaterThanOrEqual(20);
      // 26: ở cột giữa, từ trên xuống là màu phụ, vàng, trắng; đỉnh cầu cao hơn hai chân; mây trắng hai bên
      const cau = ch(26).filter((q) => q[1] > J.shC.y + 6); // bỏ cổ áo choàng
      const cot = cau.filter((q) => Math.abs(q[0] + 0.5 - gx) < 1);
      const [a, b, c] = ["SUB", "GOLD", "WHITE"].map((r) => cao(cua(cot, r)));
      expect(a, g).toBeLessThan(b!);
      expect(b, g).toBeLessThan(c!);
      expect(cao(cua(cau, "SUB").filter((q) => Math.abs(q[0] + 0.5 - gx) > 7)), g).toBeGreaterThan(a! + 1); // prettier-ignore
      const may = cua(cau, "WHITE").filter((q) => q[1] > day(cau) - 6);
      // nhìn từ trước: mảnh vạt lộ ở MỖI bên đều có dải đỏ và dải vàng, đỏ nằm ngoài
      const truoc = lop(S, { choang: 26 }, g, "down", "idle", 0, "cloak").filter((q) => q[1] > J.hipC.y); // prettier-ignore
      for (const s of [-1, 1]) {
        const xa = (r: string) => {
          const p = cua(truoc, r).map((q) => (q[0] + 0.5 - gx) * s).filter((v) => v > 0); // prettier-ignore
          return p.length < 5 ? 0 : p.reduce((u, v) => u + v, 0) / p.length;
        };
        expect(xa("GOLD"), `${g} ${s}`).toBeGreaterThan(0);
        expect(xa("SUB"), `${g} ${s}`).toBeGreaterThan(xa("GOLD"));
      }
      expect(may.filter((q) => q[0] + 0.5 < gx - 3).length, g).toBeGreaterThanOrEqual(8);
      expect(may.filter((q) => q[0] + 0.5 > gx + 3).length, g).toBeGreaterThanOrEqual(8);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-12-"));
    try {
      writeTrangPhuc12(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-12/${S.id}`)]; // prettier-ignore
        const ds = fs.readdirSync(a).sort();
        expect(ds).toHaveLength(2 * 2);
        expect(fs.readdirSync(b).sort()).toEqual(ds);
        for (const f of ds) {
          expect(
            fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
            `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
          ).toBe(true);
          expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(
            S.id === "40x52" && duocGiu(f),
          );
        }
      }
      writeTrangPhuc12TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc12() as any[];
      expect(the.map((t) => t.ma)).toEqual([ "AC-25", "AC-26",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-12.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
