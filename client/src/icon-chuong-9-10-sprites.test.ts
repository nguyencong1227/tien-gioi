// Icon RIÊNG của năm vật phẩm chương 9-10 từng mang nhãn `ẢNH TẠM` (B vẽ lại 02/12/2026, #1806 lô 2): Tàn Ảnh Phách, Bạch Hổ Sát Cốt, Cổ Khôi Tàn Giáp, Mảnh xích phong ấn, Lá khô vẽ hình cánh cửa.
// Trước đó là quả cầu xám / cục trắng / quả cầu nứt / hai mắt xích mờ / lá như hạt: khó đọc ra vật thể. Test giải mã chính tệp `items/<id>.png` (và đối chiếu khung `item-<id>` ở `atlas.png` từng điểm ảnh)
// để canh TRANH THẬT: đủ 24x24, không trùng pixel với icon nào khác, dấu hiệu nhận biết từng vật (màu đặc trưng của đúng bộ phận vẽ), chống quay về hình cũ.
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
type Img = ReturnType<typeof decode>;
const icon = (id: string) => decode(read(`items/${id}.png`));
const sha = (p: Img) => crypto.createHash("sha256").update(p.px).digest("hex");
/** Số điểm ảnh ĐỤC (alpha > 200) đúng màu `hex` (RGB). */
function count(p: Img, hex: number) {
  const r = (hex >> 16) & 255;
  const g = (hex >> 8) & 255;
  const b = hex & 255;
  let n = 0;
  for (let i = 0; i < p.px.length; i += 4)
    if (p.px[i + 3] > 200 && p.px[i] === r && p.px[i + 1] === g && p.px[i + 2] === b) n++;
  return n;
}
/** Số điểm ảnh BÁN TRONG SUỐT (alpha 30-200) trong hộp `[x0, x1) x [y0, y1)`. */
function semi(p: Img, x0: number, y0: number, x1: number, y1: number) {
  let n = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const a = p.px[(y * p.w + x) * 4 + 3];
      if (a >= 30 && a <= 200) n++;
    }
  return n;
}

const IDS = [
  "tan_anh_phach",
  "bach_ho_sat_cot",
  "co_khoi_tan_giap",
  "manh_xich_phong_an",
  "la_kho_hinh_cua",
] as const;

describe("icon chương 9-10 vẽ lại có hình RIÊNG, đọc ra vật thể", () => {
  it("đủ tệp 24x24 và khung item-<id> ở atlas.png trùng từng điểm ảnh với tệp", () => {
    const atlas = JSON.parse(read("atlas.json").toString("utf-8")) as {
      frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
    };
    const sheet = decode(read("atlas.png"));
    for (const id of IDS) {
      const p = icon(id);
      expect([p.w, p.h], id).toEqual([24, 24]);
      const f = atlas.frames[`item-${id}`]?.frame;
      expect(f, `item-${id}`).toBeDefined();
      for (let y = 0; y < 24; y++)
        for (let x = 0; x < 24; x++)
          for (let c = 0; c < 4; c++)
            expect(sheet.px[((f.y + y) * sheet.w + f.x + x) * 4 + c], `${id} (${x},${y})`).toBe(
              p.px[(y * 24 + x) * 4 + c],
            );
    }
  });

  it("năm hình khác nhau và không trùng pixel với bất kỳ icon nào khác", () => {
    const dir = new URL("../public/assets/items/", import.meta.url);
    const all = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".png"))
      .map((f) => f.replace(/\.png$/, ""));
    const hashes = new Map(all.map((id) => [id, sha(icon(id))]));
    for (const id of IDS)
      for (const [other, h] of hashes)
        if (other !== id) expect(h, `${id} / ${other}`).not.toBe(hashes.get(id));
  });

  it("dấu hiệu nhận biết: tàn ảnh mờ lệch trên-trái; xương cong có khớp + tia sát khí; giáp có đinh tán + vết nứt; hai mắt xích có sương băng; lá có nét cửa + then đỏ", () => {
    // Tàn Ảnh Phách (bản tự làm, mục 81): hai TÀN ẢNH ĐẶC lệch lên trái (bản trước vẽ quầng bán trong suốt; icon gốc: 0 điểm ở góc này), không còn quầng mờ ở góc đó
    expect(count(icon("tan_anh_phach"), 0x8590a4), "tàn ảnh").toBeGreaterThanOrEqual(15);
    expect(count(icon("tan_anh_phach"), 0x5f6a7e), "tàn ảnh xa").toBeGreaterThanOrEqual(6);
    expect(semi(icon("tan_anh_phach"), 0, 0, 10, 11), "không quầng mờ").toBe(0);
    expect(count(icon("tan_anh_phach"), 0xaab4c4), "thân hạt").toBeGreaterThanOrEqual(40);
    // Bạch Hổ Sát Cốt: xương ngà + viền tối + tia sát khí trắng
    expect(count(icon("bach_ho_sat_cot"), 0xf6f2e6), "mặt xương").toBeGreaterThanOrEqual(30);
    expect(count(icon("bach_ho_sat_cot"), 0x43423e), "viền xương").toBeGreaterThanOrEqual(35);
    expect(count(icon("bach_ho_sat_cot"), 0xffffff), "tia sát khí").toBeGreaterThanOrEqual(2);
    // Cổ Khôi Tàn Giáp: viền thép tối, gờ vai sáng, đinh tán, vết nứt
    expect(count(icon("co_khoi_tan_giap"), 0x26282b), "viền giáp").toBeGreaterThanOrEqual(45);
    expect(count(icon("co_khoi_tan_giap"), 0xc6ced8), "gờ vai").toBeGreaterThanOrEqual(18);
    expect(count(icon("co_khoi_tan_giap"), 0xe4eaf0), "đinh tán").toBeGreaterThanOrEqual(3);
    expect(count(icon("co_khoi_tan_giap"), 0x20262e), "vết nứt").toBeGreaterThanOrEqual(10);
    // Mảnh xích phong ấn: lỗ xích tối, thân sắt xanh, sương băng
    expect(count(icon("manh_xich_phong_an"), 0x232a36), "lỗ xích").toBeGreaterThanOrEqual(22);
    expect(count(icon("manh_xich_phong_an"), 0x8494a8), "thân xích").toBeGreaterThanOrEqual(30);
    expect(count(icon("manh_xich_phong_an"), 0xd8f0fa), "sương băng").toBeGreaterThanOrEqual(2);
    // Lá khô: mặt lá vàng, nét mực cánh cửa, then cửa đỏ
    expect(count(icon("la_kho_hinh_cua"), 0xd2bc66), "mặt lá").toBeGreaterThanOrEqual(80);
    expect(count(icon("la_kho_hinh_cua"), 0x2a2420), "nét mực cửa").toBeGreaterThanOrEqual(14);
    expect(count(icon("la_kho_hinh_cua"), 0xb83030), "then cửa đỏ").toBeGreaterThanOrEqual(1);
  });
});
