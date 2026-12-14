// Icon RIÊNG của sáu vật phẩm Hóa Thần Lang Hoang / Uy Vân (B vẽ 29/11/2026) thay cho ảnh tạm theo bảng màu (kiếm / áo / phù / hài chung dáng, nguyên liệu mượn hình): `gen-assets.mjs` có
// nhánh vẽ riêng cho từng id. Test giải mã chính tệp `items/<id>.png` (và ca cuối đối chiếu khung `item-<id>` trong `atlas.png` với tệp này từng điểm ảnh) để canh TRANH THẬT: đủ 24x24, sáu hình khác nhau, dấu hiệu nhận biết từng món
// (màu đặc trưng), và NHÓM CÒN LẠI cùng bảng màu KHÔNG bị đổi hình (Kiếm Hàn Vũ vẫn dùng khuôn kiếm chung có nhũ băng).
import crypto from "node:crypto";
import fs from "node:fs";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(new URL(`../public/assets/${rel}`, import.meta.url));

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
  return { w, h, px };
}
const icon = (id: string) => decode(read(`items/${id}.png`));
const sha = (p: { px: Uint8Array }) => crypto.createHash("sha256").update(p.px).digest("hex");
/** Số điểm ảnh ĐỤC đúng màu `hex` (RGB). */
function count(p: { w: number; h: number; px: Uint8Array }, hex: number) {
  const r = (hex >> 16) & 255;
  const g = (hex >> 8) & 255;
  const b = hex & 255;
  let n = 0;
  for (let i = 0; i < p.px.length; i += 4)
    if (p.px[i + 3] > 200 && p.px[i] === r && p.px[i + 1] === g && p.px[i + 2] === b) n++;
  return n;
}
/** Số điểm ảnh BÁN TRONG SUỐT (alpha 30-200): tàn ảnh mờ của Huyết Ảnh Ngoa. */
function semi(p: { px: Uint8Array }) {
  let n = 0;
  for (let i = 3; i < p.px.length; i += 4) if (p.px[i] >= 30 && p.px[i] <= 200) n++;
  return n;
}

const IDS = [
  "kiem_nanh_nguyet",
  "bao_huyet_nguyet",
  "phu_hon_thien_lang",
  "huyet_anh_ngoa",
  "cot_lang_vuong",
  "nanh_nguyet",
];

describe("icon Hóa Thần có hình RIÊNG (không còn khuôn chung đổi màu)", () => {
  it("đủ tệp 24x24 và SÁU hình khác nhau", () => {
    for (const id of IDS) {
      const p = icon(id);
      expect([p.w, p.h], id).toEqual([24, 24]);
    }
    expect(new Set(IDS.map((id) => sha(icon(id)))).size).toBe(IDS.length);
  });

  it("dấu hiệu nhận biết từng món: đao cong răng cưa + chuôi vàng, áo lông sói + trăng vàng, phù mặt sói, hài tàn ảnh + vân huyết, đốt xương ngà vân lam, nanh ngà chân khía", () => {
    const k = icon("kiem_nanh_nguyet");
    expect(count(k, 0xdfe6f2), "lưỡi bạc").toBeGreaterThanOrEqual(18);
    expect(count(k, 0x1a2230), "viền + răng cưa").toBeGreaterThanOrEqual(40);
    expect(count(k, 0xe8c25a), "chuôi vàng").toBeGreaterThanOrEqual(5);
    const b = icon("bao_huyet_nguyet");
    expect(count(b, 0xdfe3e8), "cổ lông sói").toBeGreaterThanOrEqual(10);
    expect(count(b, 0xffd966), "trăng khuyết vàng").toBeGreaterThanOrEqual(18);
    expect(count(b, 0xb8923f), "viền cung trăng").toBeGreaterThanOrEqual(8);
    const f = icon("phu_hon_thien_lang");
    expect(count(f, 0xeaf6f2), "mặt sói trắng").toBeGreaterThanOrEqual(25);
    expect(count(f, 0x1f4a44), "mắt xếch + mũi sói").toBeGreaterThanOrEqual(5);
    const g = icon("huyet_anh_ngoa");
    expect(count(g, 0xff6a78), "vân huyết").toBeGreaterThanOrEqual(3);
    // bản tự làm (mục 81): tàn ảnh là ba VỆT ĐẶC sau gót thay quầng bán trong suốt (chỉ còn bóng đổ dưới chân là bán trong suốt)
    expect(count(g, 0x68242d), "vệt tàn ảnh").toBeGreaterThanOrEqual(15);
    expect(semi(g), "chỉ còn bóng đổ").toBeLessThanOrEqual(40);
    const c = icon("cot_lang_vuong");
    expect(count(c, 0xe8dcc0), "ngà xương").toBeGreaterThanOrEqual(25);
    expect(count(c, 0x4fa890), "vân khắc lam").toBeGreaterThanOrEqual(8);
    const n = icon("nanh_nguyet");
    expect(count(n, 0xe8eef6), "ngà nanh").toBeGreaterThanOrEqual(40);
    expect(count(n, 0x7a8294), "chân nanh").toBeGreaterThanOrEqual(5);
  });

  it("các món cùng bảng màu KHÔNG bị đổi hình: Kiếm Hàn Vũ vẫn là khuôn kiếm thẳng có nhũ băng, phù nghề nhỏ vẫn là dải giấy vàng, Hộ phù cũ vẫn là phù ngọc", () => {
    // khuôn kiếm chung vẽ lưỡi THẲNG chéo: không có răng cưa bạc đậm của Kiếm Nanh Nguyệt
    expect(count(icon("han_vu_kiem"), 0x1a2230)).toBe(0);
    expect(count(icon("han_vu_kiem"), 0xcfeeff), "nhũ băng").toBeGreaterThan(0);
    // phù nghề nhỏ (`phu_*`): KHÔNG có đầu sói trắng
    expect(count(icon("phu_hoa_dan"), 0xeaf6f2)).toBe(0);
    // mọi icon Hóa Thần khác không trùng sáu icon mới
    const news = new Set(IDS.map((id) => sha(icon(id))));
    for (const id of ["huyet_anh_tinh", "tuy_phi_cuong", "bi_lang_hoang", "hon_tinh_thien_lang"])
      expect(news.has(sha(icon(id))), id).toBe(false);
  });

  it("khung `item-<id>` trong atlas.png GIỐNG từng điểm ảnh tệp items/<id>.png (túi đồ và cửa hàng thấy đúng hình đã duyệt)", () => {
    const atlas = JSON.parse(read("atlas.json").toString("utf-8")) as {
      frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
    };
    const sheet = decode(read("atlas.png"));
    for (const id of IDS) {
      const f = atlas.frames[`item-${id}`]?.frame;
      expect(f, `thiếu khung item-${id}`).toBeDefined();
      const own = icon(id);
      expect([f.w, f.h]).toEqual([own.w, own.h]);
      for (let y = 0; y < f.h; y++)
        for (let x = 0; x < f.w; x++) {
          const a = ((f.y + y) * sheet.w + f.x + x) * 4;
          const b = (y * f.w + x) * 4;
          for (let k = 0; k < 4; k++)
            if (sheet.px[a + k] !== own.px[b + k])
              throw new Error(`item-${id} khác tệp ở (${x}, ${y}) kênh ${k}`);
        }
    }
  });
});
