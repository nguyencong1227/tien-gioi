// Trang phục đợt mười ba (QUYET_DINH_M3 mục 100.4, #2831): y phục 67-70, mũ 43-45, áo choàng 27-28.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS } from "./compose.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc13 } from "./gen-avatar.mjs";
import { MARKER, RAMP } from "./layers.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc13, writeTrangPhuc13TuLam } from "./the-trang-phuc-13.mjs";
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
import * as TP from "./trang-phuc-13.mjs";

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
  ["cloak", TP.CHOANG_TP13, TP.CHOANG_TP13_MAU, [27, 28], [...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("áo choàng 27-28", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau (với đợt cũ: khac-nhau-choang)",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = ["4", ...TP.MA_CHOANG_TP13].map((m) =>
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

  it.each(CO)("%s: nét riêng: núi lửa / thiên nga", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const gx = J.shC.x;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
      const giua = (m: number) => (J.shC.y + day(ch(m))) / 2;
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 27: MỘT khối núi liền toè dần xuống gấu, miệng núi sáng nhỏ ở đỉnh giữa lưng, không có cột lửa cao hơn đá (B: giống đống lửa)
      const nui = ch(27).filter((q) => q[1] > J.shC.y + 6); // bỏ cổ áo choàng
      const [da, lua] = [cua(nui, "GRIP"), cua(nui, "GOLD")];
      const khoi = cua(nui, "GRIP", "GOLD", "SUB");
      const dinh = cao(khoi);
      expect(cao(da) - dinh, `${g} lửa không vượt đá`).toBeLessThanOrEqual(1);
      expect(lua.length, `${g} miệng núi`).toBeGreaterThanOrEqual(2);
      expect(lua.length, `${g} miệng núi`).toBeLessThanOrEqual(6);
      expect(Math.abs(tb(lua, 0) - gx), g).toBeLessThan(2);
      const hang = (y: number) => khoi.filter((q) => q[1] === y).map((q) => q[0]);
      for (let y = dinh; y < day(khoi); y++) {
        const r = hang(y);
        expect(Math.max(...r) - Math.min(...r) + 1, `${g} hàng ${y} liền khối`).toBe(r.length);
      }
      expect(hang(day(da) - 1).length, g).toBeGreaterThan(hang(dinh + 1).length + 8);
      // vệt nham chảy suốt sườn và gãy khúc
      const nham = cua(nui, "SUB");
      expect(new Set(nham.map((q) => q[1])).size, `${g} nham`).toBeGreaterThanOrEqual(day(da) - dinh - 2); // prettier-ignore
      const suon = nham.filter((q) => q[1] > dinh + 2); // dưới miệng núi
      expect(new Set(suon.map((q) => q[0])).size, `${g} nham gãy khúc`).toBeGreaterThanOrEqual(4);
      for (const y of new Set(suon.map((q) => q[1])))
        expect(suon.filter((q) => q[1] === y).length, `${g} nham mảnh, hàng ${y}`).toBeLessThanOrEqual(3); // prettier-ignore
      // khói bốc từ miệng, dạt sang một bên; hai bên núi còn nền trời
      const khoi2 = cua(nui, "WHITE");
      expect(khoi2.length, `${g} khói`).toBeGreaterThanOrEqual(8);
      expect(day(khoi2), `${g} khói trên miệng núi`).toBeLessThanOrEqual(dinh + 1);
      expect(tb(khoi2, 0), `${g} khói dạt phải`).toBeGreaterThan(gx + 1);
      for (const s of [-1, 1])
        expect(cua(nui, "MAIN").filter((q) => (q[0] + 0.5 - gx) * s > 3 && q[1] > dinh).length, `${g} trời ${s}`).toBeGreaterThanOrEqual(10); // prettier-ignore
      // 28: mình thiên nga trắng nằm trên mặt nước màu phụ, mỏ vàng bên trái, đầu cao hơn lưng
      const ho = ch(28).filter((q) => q[1] > J.shC.y + 6);
      const nuoc = cao(cua(ho, "SUB"));
      const nga = cua(ho, "WHITE").filter((q) => q[1] < nuoc);
      expect(nga.length, g).toBeGreaterThanOrEqual(45);
      const mo = cua(ho, "GOLD");
      expect(mo.length, g).toBeGreaterThanOrEqual(2);
      expect(tb(mo, 0), g).toBeLessThan(gx - 3);
      expect(cua(ho, "GRIP").length, g).toBe(1);
      const lung = nga.filter((q) => q[0] + 0.5 > gx + 1);
      expect(cao(nga), g).toBeLessThan(cao(lung) - 2);
      // dưới đầu, trước ngực còn khoảng trống: cổ cong chứ không phải một khối
      expect(cao(nga), g).toBeGreaterThan(giua(28) - 4);
      expect(cua(ho, "SUB").length, g).toBeGreaterThanOrEqual(25);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-13-"));
    try {
      writeTrangPhuc13(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-13/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc13TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc13() as any[];
      expect(the.map((t) => t.ma)).toEqual([ "AC-27", "AC-28",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-13.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
