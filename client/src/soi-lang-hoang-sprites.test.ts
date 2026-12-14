// Tranh sáu sói Hóa Thần của Lang Hoang (D1 #1466 lát A1, B vẽ riêng): `drawWolf` ở `gen-assets.mjs` (MỘT hình sói 48x44 như Hàn Lang, mỗi loài một bảng màu /
// bờm / dấu). Test giải mã chính `atlas.png` (như `han-van-sprites.test.ts`) để canh TRANH THẬT: đủ khung, đúng cỡ, KHÔNG còn là ảnh Hàn Lang tạm, mỗi
// loài nhìn khác nhau, và Hàn Lang không đổi một điểm ảnh sau khi tách hàm vẽ dùng chung.
import crypto from "node:crypto";
import fs from "node:fs";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";

interface Frame {
  frame: { x: number; y: number; w: number; h: number };
}
const read = (f: string) => fs.readFileSync(new URL(`../public/assets/${f}`, import.meta.url));
const atlas = JSON.parse(read("atlas.json").toString("utf-8")) as { frames: Record<string, Frame> };

/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá của `gen-assets.mjs`). */
function decode(b: Buffer) {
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
  const px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    expect(raw[y * (w * 4 + 1)], "bộ lọc PNG").toBe(0);
    raw.copy(px, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  }
  return { w, px };
}
const sheet = decode(read("atlas.png"));

/** Điểm ảnh RGBA của một khung. */
function pixelsOf(name: string): { w: number; h: number; data: Uint8Array } {
  const f = atlas.frames[name]?.frame;
  expect(f, `thiếu khung ${name}`).toBeDefined();
  const data = new Uint8Array(f.w * f.h * 4);
  for (let y = 0; y < f.h; y++) {
    const src = ((f.y + y) * sheet.w + f.x) * 4;
    data.set(sheet.px.subarray(src, src + f.w * 4), y * f.w * 4);
  }
  return { w: f.w, h: f.h, data };
}
const sha = (p: { data: Uint8Array }) => crypto.createHash("sha256").update(p.data).digest("hex");
/** Màu trung bình (R, G, B) của các điểm ảnh đục. */
function meanColor(p: { data: Uint8Array }): [number, number, number] {
  let n = 0;
  const s: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < p.data.length; i += 4) {
    if (p.data[i + 3] <= 200) continue;
    n++;
    s[0] += p.data[i];
    s[1] += p.data[i + 1];
    s[2] += p.data[i + 2];
  }
  return [s[0] / n, s[1] / n, s[2] / n];
}
const l1 = (a: number[], b: number[]) => a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0);

const WOLVES = [
  "da_lang",
  "hac_phong_lang",
  "huyet_nguyet_lang",
  "xich_diem_lang",
  "thuong_nguyet_lang",
  "ngan_nguyet_lang",
];
const POSES = ["atk-0", "atk-1", "hurt", "die-0", "die-1", "die-2", "die-3"];

describe("sáu sói Lang Hoang: tranh riêng (không còn ảnh Hàn Lang tạm)", () => {
  it("mỗi loài đủ khung gốc, hai khung đi bộ và bảy tư thế, đều 48x44, có hình", () => {
    for (const id of WOLVES) {
      for (const suf of ["", "-0", "-1", ...POSES.map((p) => `-${p}`)]) {
        const p = pixelsOf(`mon-${id}${suf}`);
        expect([p.w, p.h], `${id}${suf}`).toEqual([48, 44]);
        let opaque = 0;
        for (let i = 3; i < p.data.length; i += 4) if (p.data[i] > 200) opaque++;
        // khung chết tan dần: die-0..2 còn ít điểm đục hơn khung sống, die-3 gần như tan hẳn (chỉ cần khung tồn tại, đúng cỡ)
        const min = suf.endsWith("die-3") ? -1 : suf.includes("die") ? 50 : 300;
        expect(opaque, `${id}${suf}: số điểm đục`).toBeGreaterThan(min);
      }
      expect(sha(pixelsOf(`mon-${id}-0`)), `${id}: hai khung đi bộ khác nhau`).not.toBe(
        sha(pixelsOf(`mon-${id}-1`)),
      );
    }
  });

  it("KHÔNG loài nào trùng ảnh Hàn Lang (cũng không trùng nhau): mỗi loài một hình riêng", () => {
    const hash = new Map<string, string>([["han_lang", sha(pixelsOf("mon-han_lang"))]]);
    for (const id of WOLVES) hash.set(id, sha(pixelsOf(`mon-${id}`)));
    expect(new Set(hash.values()).size, "có hai loài cùng một ảnh").toBe(WOLVES.length + 1);
  });

  it("nhìn khác nhau thật: màu trung bình từng cặp (kể cả Hàn Lang) cách nhau >= 40 (tổng |ΔR|+|ΔG|+|ΔB|)", () => {
    // Ngưỡng 50 -> 40 từ khi dùng bản TỰ LÀM đã duyệt (QUYET_DINH_M3 mục 81): Hàn Lang và Ngân Nguyệt Lang đều trắng bạc (cách nhau 45, khác bản đồ: Hàn Vân / Lang Hoang),
    // phân biệt bằng bờm + dấu trán (`quai-tu-lam.test.ts`); mọi cặp còn lại >= 65.
    const ids = ["han_lang", ...WOLVES];
    const mean = Object.fromEntries(ids.map((id) => [id, meanColor(pixelsOf(`mon-${id}`))]));
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++)
        expect(l1(mean[ids[i]], mean[ids[j]]), `${ids[i]} / ${ids[j]}`).toBeGreaterThanOrEqual(40);
  });

  it("Hàn Lang trong atlas là bản TỰ LÀM đã duyệt (mục 81), kể cả tư thế đánh / trúng đòn / ngã dựng từ nó (băm ghim từ atlas 14/12/2026)", () => {
    const want: Record<string, string> = {
      "": "1d2ae977f550903baa719a16ef501128beaa07a9a2a85942ab5323b91ed1064e",
      "-1": "d8b24d5a1e1a0cd2b5b32d410793bca6b9d6c2ee038d649e17c09ac7ce463e78",
      "-atk-0": "ea506c8f93cee9acf656421bc05bb2fcb422c87e2f017060cfac67e1bab17115",
      "-hurt": "2e9f65c1d5b4367f6f10bce2428aaeef3453e4ab42d11e2b55397bc6f9eb5d26",
      "-die-3": "39ff93a4d9603ac9caebb5e4e10eaaad1a25a14bc19451e8d2b03c0c777ccacc",
    };
    for (const [suf, h] of Object.entries(want))
      expect(sha(pixelsOf(`mon-han_lang${suf}`)), `han_lang${suf}`).toBe(h);
  });
});
