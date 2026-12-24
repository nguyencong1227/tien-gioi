// Ca canh ẢNH THỬ sáu khung hạt tự làm (#1829, 2D-5, mẫu M2 của `docs/KHAO_SAT_HIEU_UNG_CHIEU.md`): `hatTuLam` ở `client/scripts/gen-assets.mjs`.
// Đây CHỈ là ảnh thử để chốt phong cách: atlas hạt thật (`client/src/gfx/fx/atlas.ts`, sinh lúc chạy bằng canvas) CHƯA đổi. Các ràng buộc ở đây là điều kiện để sau này
// nối vào atlas mà không đổi công thức hạt nào: cùng tên khung, cùng cỡ 32x32, trắng thuần (để `tint` nhuộm), lưới ô 2x2 px, độ trong lượng tử hoá, chừa mép khung.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { FX_FRAMES } from "./gfx/fx/recipes";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
/** Giải mã PNG do `Surface.toPNG` ghi (RGBA 8 bit, lọc 0). */
function decode(b: Buffer): Img {
  const idat: Buffer[] = [];
  for (let off = 8; off < b.length;) {
    const len = b.readUInt32BE(off);
    if (b.toString("ascii", off + 4, off + 8) === "IDAT")
      idat.push(b.subarray(off + 8, off + 8 + len));
    off += 12 + len;
  }
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) raw.copy(data, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  return { w, h, data };
}
const SCRIPT = fileURLToPath(new URL("../scripts/gen-assets.mjs", import.meta.url));
const ATLAS_TS = fs.readFileSync(
  fileURLToPath(new URL("./gfx/fx/atlas.ts", import.meta.url)),
  "utf-8",
);
const alphaAt = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3]!;
const levels = (p: Img) => {
  const s = new Set<number>();
  for (let i = 3; i < p.data.length; i += 4) if (p.data[i]) s.add(p.data[i]!);
  return s;
};
const area = (p: Img) => {
  let n = 0;
  for (let i = 3; i < p.data.length; i += 4) if (p.data[i]) n++;
  return n;
};

const img: Record<string, Img> = {};
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hat-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("hat-"))
      img[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
}, 180_000);
const cu = (n: string) => img[`hat-cu-${n}`]!;
const moi = (n: string) => img[`hat-moi-${n}`]!;

describe("khung hạt tự làm (ảnh thử M2)", () => {
  it("đủ đúng sáu khung của game (cùng tên với `FX_FRAMES`), mỗi khung một cặp đang dùng / tự làm", () => {
    for (const n of FX_FRAMES) {
      expect(cu(n), `hat-cu-${n}`).toBeDefined();
      expect(moi(n), `hat-moi-${n}`).toBeDefined();
    }
    expect(Object.keys(img).filter((k) => k.startsWith("hat-moi-")).length).toBe(FX_FRAMES.length);
  });

  it.each([...FX_FRAMES])(
    "%s: 32x32, trắng thuần, độ trong <= 3 nấc lấy từ {85, 170, 255}; khác bản đang dùng",
    (n) => {
      const p = moi(n);
      expect([p.w, p.h]).toEqual([32, 32]);
      for (let i = 0; i < p.data.length; i += 4)
        if (p.data[i + 3])
          expect([p.data[i], p.data[i + 1], p.data[i + 2]]).toEqual([255, 255, 255]);
      const lv = levels(p);
      expect(lv.size).toBeLessThanOrEqual(3);
      for (const a of lv) expect([85, 170, 255]).toContain(a);
      expect(area(p)).toBeGreaterThanOrEqual(40);
      expect(Buffer.from(p.data).equals(Buffer.from(cu(n).data))).toBe(false);
    },
  );

  it.each([...FX_FRAMES])(
    "%s: vẽ trên lưới ô 2x2 px (mọi ô đồng nhất) và chừa trống 2 px quanh mép khung (không lem sang khung kề trong atlas)",
    (n) => {
      const p = moi(n);
      for (let gy = 0; gy < 16; gy++)
        for (let gx = 0; gx < 16; gx++) {
          const a = alphaAt(p, gx * 2, gy * 2);
          expect(alphaAt(p, gx * 2 + 1, gy * 2), `${gx},${gy}`).toBe(a);
          expect(alphaAt(p, gx * 2, gy * 2 + 1), `${gx},${gy}`).toBe(a);
          expect(alphaAt(p, gx * 2 + 1, gy * 2 + 1), `${gx},${gy}`).toBe(a);
          if (gx === 0 || gy === 0 || gx === 15 || gy === 15) expect(a, `mép ${gx},${gy}`).toBe(0);
        }
    },
  );

  it("bản đang dùng (dựng lại) là đốm chuyển màu MỊN: `dot` và `smoke` có trên 20 nấc độ trong; bản tự làm thì không", () => {
    expect(levels(cu("dot")).size).toBeGreaterThan(20);
    expect(levels(cu("smoke")).size).toBeGreaterThan(20);
    expect(levels(moi("dot")).size).toBe(3);
  });

  it.each(["dot", "spark", "ring", "ember"])(
    "%s: đối xứng bốn phía (lật ngang, lật dọc, đổi trục) như bản đang dùng: hạt toả mọi hướng nên không được lệch",
    (n) => {
      const p = moi(n);
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++) {
          const a = alphaAt(p, x, y);
          expect(alphaAt(p, 31 - x, y), `ngang ${x},${y}`).toBe(a);
          expect(alphaAt(p, x, 31 - y), `dọc ${x},${y}`).toBe(a);
          expect(alphaAt(p, y, x), `trục ${x},${y}`).toBe(a);
        }
    },
  );

  it("dáng từng khung: đốm đặc ở tâm; vòng RỖNG tâm; tia sao dài tới sát mép và không phải dấu cộng (lõi rộng hơn cánh); tàn lửa nhỏ hơn đốm; cánh hoa dẹt nghiêng; khói không đặc", () => {
    expect(alphaAt(moi("dot"), 16, 16)).toBe(255);
    expect(alphaAt(moi("ring"), 16, 16)).toBe(0);
    expect(area(moi("ring"))).toBeLessThan(area(moi("dot")));
    const sp = moi("spark");
    expect(alphaAt(sp, 16, 3)).toBeGreaterThan(0);
    expect(alphaAt(sp, 3, 16)).toBeGreaterThan(0);
    // lõi: hàng qua tâm + 2 px vẫn đặc ở cột cách tâm 2 px (dấu cộng 1 ô thì không)
    expect(alphaAt(sp, 18, 18)).toBe(255);
    // góc khung trống (không phải hình vuông)
    expect(alphaAt(sp, 8, 8)).toBe(0);
    expect(area(moi("ember"))).toBeLessThan(area(moi("dot")) / 2);
    const pe = moi("petal");
    let minX = 32;
    let maxX = 0;
    let minY = 32;
    let maxY = 0;
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++)
        if (alphaAt(pe, x, y)) {
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
    expect(maxX - minX).toBeGreaterThan((maxY - minY) * 1.5);
    // nghiêng: đầu phải cao hơn đầu trái (như bản đang dùng, xoay -0,5 rad)
    const rowOf = (x: number) => {
      for (let y = 0; y < 32; y++) if (alphaAt(pe, x, y)) return y;
      return -1;
    };
    expect(rowOf(maxX)).toBeLessThan(rowOf(minX));
    expect(levels(moi("smoke")).has(255)).toBe(false);
  });

  it("atlas hạt THẬT: `atlas.ts` giữ nhánh vẽ cũ bằng `createRadialGradient` (cho `?fx=goc`); bản tự làm sau công tắc `tuLam` (mặc định theo `fxTuLam()`, BẬT từ mục 81, #2023)", () => {
    expect(ATLAS_TS).toContain("createRadialGradient");
    // mọi chỗ dùng hình tự làm đều nằm sau cờ (ca canh hành vi: `gfx/fx/atlas.test.ts`)
    const uses = ATLAS_TS.match(/hatTuLamRgba\(/g) ?? [];
    expect(uses).toHaveLength(1);
    expect(ATLAS_TS).toContain("const rgba = tuLam ? hatTuLamRgba(name) : null;");
    expect(ATLAS_TS).toContain("tuLam: boolean = fxTuLam()");
  });
});
