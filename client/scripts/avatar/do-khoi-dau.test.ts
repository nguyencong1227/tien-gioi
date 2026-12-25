// Y phục 9-12, hài 7-9 (bộ khởi đầu) + thẻ duyệt của mười món shop (QUYET_DINH_M3 mục 96.4, #2003 lát 2).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { frameLayers, LOOKS, OUTFIT_BAC, OUTFITS_NT } from "./compose.mjs";
import {
  HAI_KD,
  HAI_KD_MAU,
  MA_HAI_KD,
  MA_OUTFIT_KD,
  OUTFITS_KD,
  OUTFITS_KD_MAU,
} from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeKhoiDau } from "./gen-avatar.mjs";
import { HAI } from "./hai.mjs";
import { MARKER, RAMP } from "./layers.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP, SHOP } from "./shop.mjs";
import { theDo, writeDoTuLam } from "./the-do.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const CO = SZ.map((s) => [s.id, s] as const);
const GIOI = ["nam", "nu"];
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
/** Điểm (màu quy ước) của lớp `ten` ở một khung. */
function lop(S: any, look: object, g: string, d: string, a = "idle", f = 0, ten = "outfit") {
  const s = (frameLayers(S, { ...(LOOKS as any)[g], ...look }, d, a, f).parts as any)[
    ten
  ].layer.paint();
  const o: Diem[] = [];
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) o.push([x, y, s.rgb(x, y)]);
  return o;
}
const cua = (p: Diem[], r: string) => p.filter((q) => dai(r).includes(q[2]));
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

describe("bộ khởi đầu: y phục 9-12, hài 7-9", () => {
  it("mã nối tiếp mười món shop, mỗi món một cặp màu; `COSMETICS` có đủ y phục đúng id + giới, CHƯA có hài (chờ duyệt)", () => {
    expect(MA_OUTFIT_KD).toEqual(["9", "10", "11", "12"].sort((a, b) => +a - +b));
    expect(MA_HAI_KD).toEqual(["7", "8", "9"]);
    expect(Object.keys(OUTFITS_KD_MAU)).toEqual(MA_OUTFIT_KD);
    expect(Object.keys(HAI_KD_MAU)).toEqual(MA_HAI_KD);
    for (const [o, ma, cu] of [
      ["outfit", MA_OUTFIT_KD, [...Object.keys(OUTFITS_NT), ...MA_SHOP.outfit!]],
      ["boots", MA_HAI_KD, [...Object.keys(HAI), ...MA_SHOP.boots!]],
    ] as const)
      for (const m of ma) {
        expect(cu).not.toContain(m);
        const c = COSMETICS.find((k) => k.slot === o && String(k.code) === m);
        const d = (OUTFITS_KD as any)[m];
        expect(c && [c.id, c.for], `${o} ${m}`).toEqual(o === "outfit" ? [d.id, d.cho] : undefined);
      }
    const hai = Object.values(HAI_KD).map((d: any) => d.id);
    expect(new Set([...hai, ...COSMETICS.map((c) => c.id)]).size).toBe(
      hai.length + COSMETICS.length,
    );
  });

  it.each(CO)(
    "%s: MỌI khung: y phục không chạm mép, chỉ màu quy ước, khác nhau và khác áo cũ",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const cu = [...OUTFIT_BAC, ...MA_SHOP.outfit!].map((o: string) =>
          JSON.stringify(lop(S, { outfit: o }, g, d, a, f)),
        );
        const moi = MA_OUTFIT_KD.map((m) => lop(S, { outfit: m }, g, d, a, f));
        expect(new Set([...cu, ...moi.map((p) => JSON.stringify(p))]).size, nhan).toBe(
          cu.length + moi.length,
        );
        const ngoi = a === "meditate" || a === "die";
        moi.forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${MA_OUTFIT_KD[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
        });
      });
    },
    60000,
  );

  it.each(CO)(
    "%s: MỌI khung: hài phủ kín bàn chân, chỉ màu quy ước, khác nhau và khác hài mẫu",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const J = skeleton(S, g, d, a, f) as any;
        const ds = ["1", ...MA_HAI_KD].map((m) => lop(S, { hai: m }, g, d, a, f, "boots"));
        expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(ds.length);
        for (const p of ds.slice(1)) {
          const co = new Set(p.map((q) => q[1] * S.W + q[0]));
          for (const G of [J.legR, J.legL]) {
            const [x, y] = [Math.floor(G.toe.x), Math.floor(G.toe.y)];
            if (y < S.ground && x >= 0 && x < S.W) expect(co.has(y * S.W + x), nhan).toBe(true);
          }
          for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
      });
    },
    60000,
  );

  it.each(CO)(
    "%s: nét riêng: quần + băng quấn; nẹp thẳng mở ngực; cạp cao + dải lụa; hai nửa đổi màu + huy hiệu",
    (_i, S) => {
      for (const g of GIOI) {
        const ao = (m: number, d = "down") => lop(S, { outfit: m }, g, d);
        const J = skeleton(S, g, "down", "idle", 0) as any;
        const giua = Math.round(J.hipC.x);
        // 9: vạt (màu chính) dừng trên gối, xuống dưới còn ống quần + xà cạp trắng; hai cổ tay quấn trắng
        expect(day(cua(ao(9), "MAIN"))).toBeLessThanOrEqual(Math.ceil(J.legR.knee.y) + 1);
        const chan = ao(9).filter((q) => q[1] > J.legR.knee.y + 1);
        expect(cua(chan, "WHITE").length, "xà cạp").toBeGreaterThan(8);
        for (const A of [J.armR, J.armL])
          expect(
            cua(ao(9), "WHITE").filter(
              (q) => Math.hypot(q[0] - A.hand.x, q[1] - A.hand.y) < S.headR * 0.8,
            ).length,
            "băng tay",
          ).toBeGreaterThan(2);
        // 10: áo trong trắng chạy suốt từ ngực tới gần gấu ở giữa thân; sau lưng không có trắng
        const trang = new Set(
          cua(ao(10), "WHITE")
            .filter((q) => Math.abs(q[0] + 0.5 - giua) < 3)
            .map((q) => q[1]),
        );
        expect(trang.size).toBeGreaterThan(day(ao(10)) - J.shC.y - S.headR);
        expect(cua(ao(10, "up"), "WHITE")).toEqual([]);
        // 11: trên cạp là màu phụ, dưới cạp là màu chính; dải lụa trắng buông ngoài hai bên thân
        const cot = ao(11).filter((q) => Math.abs(q[0] + 0.5 - giua) < 2 && q[1] > J.shC.y);
        expect(Math.min(...cua(cot, "MAIN").map((q) => q[1]))).toBeLessThan(J.waistC.y);
        expect(day(cua(cot, "SUB").filter((q) => q[1] < J.hipC.y + 2))).toBeLessThan(J.waistC.y);
        const lua = cua(ao(11), "WHITE").filter((q) => q[1] > J.hipC.y);
        for (const ben of [lua.filter((q) => q[0] < giua - 4), lua.filter((q) => q[0] > giua + 4)])
          expect(new Set(ben.map((q) => q[1])).size, "dải lụa").toBeGreaterThan(S.thigh * 0.7);
        // 12: nhìn thẳng bên trái hình tối, bên phải sáng; sau lưng đảo lại; gấu đổi màu chéo; huy hiệu vàng ở cả hai mặt
        const vung = (d: string, trai: boolean, r: string, gau = false) => {
          const p = ao(12, d);
          const duoi = day(p);
          return cua(p, r).filter(
            (q) =>
              (trai ? q[0] < giua - 1 : q[0] > giua + 1) &&
              (gau ? q[1] >= duoi - 2 : q[1] > J.hipC.y + 3 && q[1] < duoi - 4),
          ).length;
        };
        for (const [d, trai] of [
          ["down", true],
          ["up", false],
        ] as const) {
          expect(vung(d, trai, "SUB"), d).toBeGreaterThan(10);
          expect(vung(d, trai, "MAIN"), d).toBeLessThan(3);
          expect(vung(d, !trai, "MAIN"), d).toBeGreaterThan(10);
          expect(vung(d, !trai, "SUB"), d).toBeLessThan(3);
          expect(vung(d, trai, "MAIN", true), `gấu ${d}`).toBeGreaterThan(2);
          expect(vung(d, !trai, "SUB", true), `gấu ${d}`).toBeGreaterThan(2);
          expect(cua(ao(12, d), "GOLD").length, `huy hiệu ${d}`).toBeGreaterThan(6);
        }
        // hài: đế trắng ở hàng áp chót; giày cỏ có tất trắng xen quai; ủng cao nhất, hai đai ngang
        const hai = (m: number) => lop(S, { hai: m }, g, "right", "idle", 0, "boots");
        const de = cua(hai(7), "WHITE");
        expect(de.length).toBeGreaterThan(3);
        expect(new Set(de.map((q) => q[1])).size).toBeLessThanOrEqual(3);
        expect(day(de)).toBe(day(hai(7)) - 1);
        expect(cua(hai(8), "WHITE").length).toBeGreaterThan(2);
        expect(cua(hai(8), "MAIN").length).toBeGreaterThan(2);
        const cao = (m: number) => Math.min(...hai(m).map((q) => q[1]));
        expect(cao(9)).toBeLessThan(cao(7));
        const dai9 = new Set(cua(hai(9), "SUB").map((q) => q[1]));
        for (const v of [-2, 0])
          expect(
            dai9.has(Math.round((skeleton(S, g, "right", "idle", 0) as any).legR.ankle.y) + v),
          ).toBe(true);
      }
    },
  );
});

describe("nét thêm của y phục shop", () => {
  it.each(CO)("%s: túi ở đai áo thường; vòng khuyết và bông tuyết sau lưng", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "down", "idle", 0) as any;
      const vat = (m: number, d: string) =>
        cua(lop(S, { outfit: m }, g, d), "SUB").filter(
          (q) => q[1] > J.waistC.y + 3 && Math.abs(q[0] - J.hipC.x) < 5.5,
        );
      const giuaVat = (p: Diem[]) => p.filter((q) => q[1] < J.legR.knee.y + S.shin * 0.4);
      expect(giuaVat(vat(6, "down")).length, "túi").toBeGreaterThan(6);
      expect(giuaVat(vat(7, "up")).length, "vòng").toBeGreaterThan(8);
      expect(giuaVat(vat(8, "up")).length, "bông tuyết").toBeGreaterThan(8);
      expect(giuaVat(vat(6, "up"))).toEqual([]);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("mỗi món shop + khởi đầu đúng một thẻ, chú thích gọn", () => {
    const the = theDo() as any[];
    const so = (n: string, ds: string[]) => ds.map((m) => `${n}-${m.padStart(2, "0")}`);
    expect(the.map((t) => t.ma)).toEqual([
      ...so("YP", [...MA_SHOP.outfit!, ...MA_OUTFIT_KD]),
      ...so("HAI", [...MA_SHOP.boots!, ...MA_HAI_KD]),
      ...so("AC", MA_SHOP.cloak!),
      ...so("VK", MA_SHOP.weaponSkin!),
    ]);
    const ten = the.map((t) => t.doi_tuong).join("\n");
    for (const o of Object.values(SHOP))
      for (const d of Object.values(o)) expect(ten).toContain(d.ten);
    for (const t of the) {
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
    }
  });

  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng y phục đã duyệt, chưa có hài (#2845)", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "khoi-dau-"));
    try {
      writeKhoiDau(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/khoi-dau/${S.id}`)];
        const ds = fs.readdirSync(a).sort();
        expect(fs.readdirSync(b).sort()).toEqual(ds);
        expect(ds).toHaveLength(14);
        for (const f of ds) {
          expect(
            fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
            `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
          ).toBe(true);
          expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(
            S.id === "40x52" && !f.startsWith("boots-"),
          );
        }
      }
      writeDoTuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      expect(Object.keys(moi.ma)).toHaveLength(17);
      for (const ma of Object.keys(moi.ma)) {
        expect(cu.ma[ma]).toEqual(moi.ma[ma]);
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, ma, "T.png"))),
          `${ma} lệch: chạy node client/scripts/avatar/the-do.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
