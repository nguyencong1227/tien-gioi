// Trang phục đợt mười lăm (QUYET_DINH_M3 mục 100.4, #2831): y phục 75-78, mũ 49-51, áo choàng 31-32.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS } from "./compose.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc15 } from "./gen-avatar.mjs";
import { MARKER, RAMP } from "./layers.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc15, writeTrangPhuc15TuLam } from "./the-trang-phuc-15.mjs";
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
import { MA_CHOANG_TP12 } from "./trang-phuc-12.mjs";
import { MA_CHOANG_TP13 } from "./trang-phuc-13.mjs";
import { MA_CHOANG_TP14 } from "./trang-phuc-14.mjs";
import * as TP from "./trang-phuc-15.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const CO = SZ.map((s) => [s.id, s] as const);
const GIOI = ["nam", "nu"];
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
const tb = (p: Diem[], i: 0 | 1 = 1) => p.reduce((a, q) => a + q[i], 0) / p.length;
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
  ["cloak", TP.CHOANG_TP15, TP.CHOANG_TP15_MAU, [31, 32], [...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("áo choàng 31-32", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau (với đợt cũ: khac-nhau-choang)",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = ["4", ...TP.MA_CHOANG_TP15].map((m) =>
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

  it.each(CO)("%s: nét riêng: đầu lâu / mèo trên trăng", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const gx = J.shC.x;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 31: sọ trắng giữa lưng, hai hốc mắt sẫm đối xứng ở nửa trên, mỗi hốc một đốm lửa màu phụ, kẽ răng ở dưới
      const so = ch(31);
      const xuong = cua(so, "WHITE");
      const hoc = cua(so, "GRIP");
      expect(xuong.length, g).toBeGreaterThanOrEqual(80);
      expect(Math.abs(tb(xuong, 0) + 0.5 - gx), g).toBeLessThan(1.5);
      const tren = hoc.filter((q) => q[1] < tb(xuong) + 2);
      const [t, p] = [-1, 1].map((s) => tren.filter((q) => (q[0] + 0.5 - gx) * s > 1).length) as [number, number]; // prettier-ignore
      expect(Math.min(t, p), g).toBeGreaterThanOrEqual(10);
      expect(Math.abs(t - p), g).toBeLessThanOrEqual(3);
      expect(cua(so, "SUB").length, g).toBeGreaterThanOrEqual(2);
      expect(hoc.filter((q) => q[1] > tb(xuong) + 4).length, `${g} kẽ răng`).toBeGreaterThanOrEqual(
        4,
      );
      // 32: trăng khuyết vàng hở phía trên, mèo đen ngồi giữa, tai cao hơn thân, hai mắt sáng
      const dem = ch(32);
      const [trang, meo] = [cua(dem, "GOLD"), cua(dem, "GRIP")];
      expect(trang.length, g).toBeGreaterThanOrEqual(45);
      expect(meo.length, g).toBeGreaterThanOrEqual(35);
      expect(cao(meo), g).toBeLessThanOrEqual(cao(trang) + 1);
      expect(tb(trang), g).toBeGreaterThan(tb(meo));
      for (const s of [-1, 1])
        expect(trang.filter((q) => (q[0] + 0.5 - gx) * s > 4).length, `${g} trăng ${s}`).toBeGreaterThanOrEqual(8); // prettier-ignore
      const mat = trang.filter(([x, y]) => meo.some((q) => q[1] === y && q[0] === x + 1) && meo.some((q) => q[1] === y && q[0] === x - 1)); // prettier-ignore
      expect(mat.length, `${g} mắt mèo`).toBeGreaterThanOrEqual(1);
      // tóc dài sẫm phủ lưng tới ngang hông: cả đầu mèo phải nằm dưới đó và có viền sáng hai bên
      expect(cao(meo), `${g}: đầu mèo không lẫn vào tóc`).toBeGreaterThanOrEqual(day(dem) - 15);
      const sang = cua(dem, "WHITE");
      for (const s of [-1, 1])
        expect(sang.filter((q) => (q[0] + 0.5 - gx) * s > 2 && q[1] <= cao(meo) + 5 && meo.some((v) => v[1] === q[1] && v[0] === q[0] - s)).length, `${g} viền sáng ${s}`).toBeGreaterThanOrEqual(4); // prettier-ignore
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-15-"));
    try {
      writeTrangPhuc15(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-15/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc15TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc15() as any[];
      expect(the.map((t) => t.ma)).toEqual([ "AC-31", "AC-32",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-15.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
