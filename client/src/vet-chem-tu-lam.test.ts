// Ca canh ẢNH THỬ vệt chém tự làm (#1829, 2D-5, mẫu M3 của `docs/KHAO_SAT_HIEU_UNG_CHIEU.md`): `vetChemMoi` / `vetChemSheet` ở `client/scripts/gen-assets.mjs`.
// Ảnh thử (bản Node); bản chạy trong game ở `gfx/fx/vet-chem.ts` sau công tắc `?fx=tulam` (ca canh riêng `gfx/fx/vet-chem.test.ts`). Ràng buộc ở đây là điều kiện để sau này nối vào game mà không đổi vùng trúng:
// cùng tâm, không vượt tầm `SKILLS.slash.range`, hai đầu thu nhọn đúng ở hai mép góc quạt `SKILLS.slash.arc`.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { SKILLS } from "@tien-gioi/shared";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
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
const SCRIPT_TEXT = fs.readFileSync(SCRIPT, "utf-8");
const SCENE_TEXT = fs.readFileSync(
  fileURLToPath(new URL("./scenes/WorldScene.ts", import.meta.url)),
  "utf-8",
);
const K = 4;
const C = 152;
const BG_DARK = 0x23262c;
const BG_GRASS = 0x6f9a55;
const DOT = 0x8a8f9a;

let sheet: Img;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vet-chem-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  sheet = decode(fs.readFileSync(path.join(dir, "vet-chem-truoc-sau.png")));
  fs.rmSync(dir, { recursive: true, force: true });
}, 180_000);

/** Màu điểm (dx, dy) px gốc tính từ tâm người chém của ô (hàng r: 0 = đang dùng, 1 = tự làm; cột c). */
function at(r: number, c: number, dx: number, dy: number): number {
  const x = Math.floor((2 + c * C + (C - 2) / 2 + dx) * K);
  const y = Math.floor((2 + r * C + (C - 2) / 2 + dy) * K);
  const i = (y * sheet.w + x) * 4;
  return (sheet.data[i]! << 16) | (sheet.data[i + 1]! << 8) | sheet.data[i + 2]!;
}
/** Các đoạn liền có vệt (khác nền, khác chấm người) dọc tia góc `ang` từ 12 px tới 74 px, bước 0,25 px: [bắt đầu, kết thúc] (px). */
function runs(r: number, c: number, ang: number, bg: number): [number, number][] {
  const out: [number, number][] = [];
  let start = -1;
  for (let d = 12; d <= 74; d += 0.25) {
    const col = at(r, c, Math.cos(ang) * d, Math.sin(ang) * d);
    const on = col !== bg && col !== DOT;
    if (on && start < 0) start = d;
    if (!on && start >= 0) {
      out.push([start, d]);
      start = -1;
    }
  }
  if (start >= 0) out.push([start, 74]);
  return out;
}
const lum = (h: number) => ((h >> 16) & 255) + ((h >> 8) & 255) + (h & 255);

describe("vệt chém tự làm (ảnh thử M3)", () => {
  it("tờ so sánh: 5 ô x 2 hàng phóng 4 lần; hằng số của kịch bản khớp `SKILLS.slash` của shared", () => {
    expect([sheet.w, sheet.h]).toEqual([(5 * C + 2) * K, (2 * C + 2) * K]);
    expect(SCRIPT_TEXT).toContain(
      `const VET_CHEM = { range: ${SKILLS.slash.range}, arc: Math.PI * ${SKILLS.slash.arc / Math.PI}, day: 11 };`,
    );
  });

  it("bản đang dùng (dựng lại): HAI cung rời nhau dọc trục chém (cung dày ~6 px ở 0,8 tầm + cung mảnh ~2 px ở đúng tầm)", () => {
    const rs = runs(0, 0, 0, BG_DARK);
    expect(rs).toHaveLength(2);
    expect(rs[0]![1] - rs[0]![0]).toBeGreaterThan(4.5);
    expect(rs[0]![1] - rs[0]![0]).toBeLessThan(7.5);
    expect(rs[1]![1] - rs[1]![0]).toBeLessThan(3.5);
    expect(Math.abs((rs[0]![0] + rs[0]![1]) / 2 - SKILLS.slash.range * 0.8)).toBeLessThan(1.5);
  });

  it("bản tự làm: MỘT lưỡi liền dày ~11 px ở giữa, mép ngoài đúng ở tầm chém (không vượt tầm), mỏng dần về hai đầu và NHỌN ở mép góc quạt", () => {
    const half = SKILLS.slash.arc / 2;
    const mid = runs(1, 0, 0, BG_DARK);
    expect(mid).toHaveLength(1);
    const day = (a: number) => {
      const r = runs(1, 0, a, BG_DARK);
      expect(r.length, `góc ${a}`).toBeLessThanOrEqual(1);
      return r.length ? r[0]![1] - r[0]![0] : 0;
    };
    expect(day(0)).toBeGreaterThan(9.5);
    expect(day(0)).toBeLessThan(12.5);
    expect(Math.abs(mid[0]![1] - SKILLS.slash.range)).toBeLessThan(1);
    // mỏng dần đều về hai phía (đối xứng)
    const ds = [0, 0.25, 0.5, 0.75].map((f) => day(half * f));
    for (let i = 1; i < ds.length; i++) expect(ds[i]!).toBeLessThan(ds[i - 1]!);
    for (const f of [0.25, 0.5, 0.75])
      expect(Math.abs(day(half * f) - day(-half * f))).toBeLessThan(1);
    // nhọn: sát mép góc quạt chỉ còn <= 2 px, ngoài mép không còn gì
    expect(day(half * 0.95)).toBeLessThanOrEqual(2);
    expect(day(half * 1.08)).toBe(0);
    expect(day(-half * 1.08)).toBe(0);
  });

  it("ba nấc màu: mép ngoài (lưỡi) sáng hơn thân, mép trong nhạt hơn thân; ô nhuộm cam giữ sắc cam (R > B rõ)", () => {
    // ô cam chém chéo lên (góc -0,9): dọc trục chém
    const ang = -0.9;
    const r = runs(1, 1, ang, BG_DARK)[0]!;
    const px = (d: number) => at(1, 1, Math.cos(ang) * d, Math.sin(ang) * d);
    const ngoai = px(r[1] - 0.8);
    const than = px((r[0] + r[1]) / 2);
    const trong = px(r[0] + 0.8);
    expect(lum(ngoai)).toBeGreaterThan(lum(than));
    expect(lum(trong)).toBeLessThan(lum(than));
    expect((than >> 16) & 255).toBeGreaterThan((than & 255) + 60);
  });

  it("đòn của quái (0,6 lần, đỏ, nền cỏ) thu nhỏ theo đúng tỉ lệ: mép ngoài ở 0,6 tầm", () => {
    const r = runs(1, 4, 2.6, BG_GRASS);
    expect(r).toHaveLength(1);
    expect(Math.abs(r[0]![1] - SKILLS.slash.range * 0.6)).toBeLessThan(1);
    expect(r[0]![1] - r[0]![0]).toBeLessThan(8);
  });

  it("`WorldScene.fxSlash` chọn theo công tắc: hai cung trơn ở `veVetChemGoc` (`gfx/fx/vet-chem.ts`, cho `?fx=goc`), lưỡi trăng ở `veVetChemTuLam` khi `fxTuLam()` (mặc định BẬT từ mục 81, #2023)", () => {
    const VC = fs.readFileSync(
      fileURLToPath(new URL("./gfx/fx/vet-chem.ts", import.meta.url)),
      "utf-8",
    );
    expect(VC).toContain("g.lineStyle(6 * scale, color, 0.9);");
    expect(VC).toContain("g.arc(0, 0, r * 0.8, angle - half, angle + half);");
    expect(VC).toContain("g.arc(0, 0, r, angle - half * 0.8, angle + half * 0.8);");
    expect(SCENE_TEXT).toContain("(fxTuLam() ? veVetChemTuLam : veVetChemGoc)(");
  });
});
