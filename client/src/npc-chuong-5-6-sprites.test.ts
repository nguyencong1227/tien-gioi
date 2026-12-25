// Tranh RIÊNG của mười hai NPC chương 5-6 (Tuyết Đao Quan / Uy Vân Kinh; B vẽ 29/11/2026) thay cho ảnh tạm theo tông áo: `drawNpcSprite` ở `gen-assets.mjs` thêm dáng đầu (`cfg.head`)
// và đạo cụ riêng (bàn cờ, rìu + bó củi, kiếm mài, sổ sách, búa lớn). Test giải mã chính `atlas.png` (như `soi-lang-hoang-sprites.test.ts`) để canh TRANH THẬT: đúng cỡ khung NPC,
// mỗi NPC một hình khác nhau, và dấu hiệu nhận biết từng người (màu đặc trưng của nón / mũ / đạo cụ) có mặt.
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
/** Số điểm ảnh ĐỤC đúng màu `hex` (RGB), tuỳ chọn trong các hàng `[y0, y1]`. */
function count(
  p: { w: number; h: number; data: Uint8Array },
  hex: number,
  rows?: [number, number],
) {
  const r = (hex >> 16) & 255;
  const g = (hex >> 8) & 255;
  const b = hex & 255;
  let n = 0;
  for (let y = rows?.[0] ?? 0; y <= (rows?.[1] ?? p.h - 1); y++)
    for (let x = 0; x < p.w; x++) {
      const i = (y * p.w + x) * 4;
      if (p.data[i + 3] > 200 && p.data[i] === r && p.data[i + 1] === g && p.data[i + 2] === b) n++;
    }
  return n;
}

const NPC_IDS = [
  "doan_moc_thu",
  "lac_thanh_son",
  "quan_uy_tuyet_dao",
  "do_thap_tam_nuong",
  "tho_ren_uy_van",
  "do_uy_uy_van",
  "dam_ba",
  "co_tan",
  "dao_co_do_tin",
  "phong_chu",
  // Lô nhỏ thứ hai (B 29/11): hai NPC còn lại của Tuyết Đao Quan
  "lai_buon_tuyet_dao",
  "tho_ren_tuyet_dao",
];

describe("NPC chương 5-6 có tranh RIÊNG (không còn ảnh tạm theo tông áo)", () => {
  it("đủ khung npc-<id> cỡ 36x42 và MỖI NPC một hình khác nhau (12 NPC)", () => {
    for (const id of NPC_IDS) {
      const p = pixelsOf(`npc-${id}`);
      expect([p.w, p.h], id).toEqual([36, 42]);
    }
    expect(new Set(NPC_IDS.map((id) => sha(pixelsOf(`npc-${id}`)))).size).toBe(NPC_IDS.length);
  });

  it("dấu hiệu nhận biết từng người có mặt: bàn cờ, nón rơm + bó củi, mũ sắt + chỏm lông, áo choàng + gươm, kính bảo hộ, khăn trùm + lồng đèn, băng trán + kiếm, mũ trùm, mũ quan + sổ", () => {
    const f = (id: string) => pixelsOf(`npc-${id}`);
    // Năm NPC Tuyết Đao Quan (Đồng Lão Thiết, Ngô Cự, Chu Bách Lượng, Đỗ Thập Tam Nương, Đoan Mộc Thu) dùng bản TỰ LÀM từ 25/12/2026 (NPC-16..20):
    // chi tiết từng người canh ở `npc-tu-lam.test.ts`; ở đây chỉ giữ dấu hiệu lớn nhất trong atlas thật
    expect(count(f("doan_moc_thu"), 0xd6ac68), "mặt bàn cờ").toBeGreaterThanOrEqual(20);
    // Bảy NPC Uy Vân Kinh dưới đây + Hải Lão Thiết ở Bến Vong Xuyên dùng bản TỰ LÀM từ 25/12/2026 (NPC-21..28), màu theo `npc-tu-lam/uy-van.mjs`
    // Lạc Thanh Sơn: nón rơm rộng vành ở nửa trên + hai bó củi ở đòn gánh
    expect(count(f("lac_thanh_son"), 0xbfa35c, [0, 11]), "nón rơm").toBeGreaterThanOrEqual(30);
    expect(count(f("lac_thanh_son"), 0x94683e, [22, 36]), "bó củi").toBeGreaterThanOrEqual(12);
    // Hai quan võ KHÁC HẲN nhau (#1806 lô 1): Ngô Cự mũ sắt chỏm lông xanh; Lỗ Trọng râu quai nón đen, áo choàng đỏ, gươm lớn chống đất
    expect(
      count(f("quan_uy_tuyet_dao"), 0x6e7884, [2, 10]),
      "mũ sắt Ngô Cự",
    ).toBeGreaterThanOrEqual(30);
    expect(count(f("quan_uy_tuyet_dao"), 0x3a6ab0, [1, 6]), "chỏm xanh").toBeGreaterThanOrEqual(5);
    expect(count(f("do_uy_uy_van"), 0xa82c2c, [18, 36]), "áo choàng đỏ").toBeGreaterThanOrEqual(30);
    expect(count(f("do_uy_uy_van"), 0xdfe6f0, [24, 41]), "lưỡi gươm").toBeGreaterThanOrEqual(10);
    expect(count(f("do_uy_uy_van"), 0x3a6ab0), "không có chỏm xanh của Ngô Cự").toBe(0);
    // Mặc Lão Thiết: kính bảo hộ gọng đồng trên trán + áo tím sẫm
    expect(count(f("tho_ren_uy_van"), 0xc9a24a, [5, 11]), "gọng kính").toBeGreaterThanOrEqual(5);
    expect(count(f("tho_ren_uy_van"), 0x5a3a4a), "áo tím sẫm").toBeGreaterThanOrEqual(60);
    // Đoạn Lão Thiết (Kiếm Trạch, #1806 lô 1): đầu trọc rám nắng bịt mắt + tạp dề da + kiếm gãy nung đỏ trên đe; KHÔNG còn búa lớn / băng trán của Mặc Lão Thiết
    expect(
      count(f("tho_ren_tieu_phong_quan"), 0x14120f, [9, 15]),
      "bịt mắt",
    ).toBeGreaterThanOrEqual(10);
    expect(
      count(f("tho_ren_tieu_phong_quan"), 0xc89870, [0, 16]),
      "đầu trọc rám nắng",
    ).toBeGreaterThanOrEqual(90);
    expect(count(f("tho_ren_tieu_phong_quan"), 0x4a3a2a), "tạp dề da").toBeGreaterThanOrEqual(60);
    expect(count(f("tho_ren_tieu_phong_quan"), 0xff6a2a), "đầu gãy nung đỏ").toBeGreaterThanOrEqual(
      3,
    );
    expect(count(f("tho_ren_tieu_phong_quan"), 0xffd36b), "tia lửa").toBeGreaterThanOrEqual(3);
    expect(count(f("tho_ren_tieu_phong_quan"), 0x3a3a42), "đe").toBeGreaterThanOrEqual(30);
    expect(count(f("tho_ren_tieu_phong_quan"), 0x4a4f58), "không còn búa lớn").toBe(0);
    expect(count(f("tho_ren_tieu_phong_quan"), 0x2a2a30, [8, 10]), "không còn băng trán").toBe(0);
    // Đầu trọc TRÒN (nit A ở #1810 / #1811, `flatTop`): hàng 0-2 trống (không còn đỉnh nhọn hình quả trứng của đầu tăng nhân), hàng 3 là đỉnh rộng >= 5 điểm ảnh, không sót chỏm / búi tóc trắng, có vết sẹo mờ trên da đầu
    expect(count(f("tho_ren_tieu_phong_quan"), 0xc89870, [0, 2]), "đỉnh đầu không nhô lên").toBe(0);
    expect(
      count(f("tho_ren_tieu_phong_quan"), 0xc89870, [3, 3]),
      "đỉnh bằng",
    ).toBeGreaterThanOrEqual(5);
    expect(count(f("tho_ren_tieu_phong_quan"), 0xd8dce0, [0, 3]), "không sót búi tóc").toBe(0);
    expect(
      count(f("tho_ren_tieu_phong_quan"), 0x8a5a3a, [3, 8]),
      "sẹo da đầu",
    ).toBeGreaterThanOrEqual(3);
    // đầu trọc của người cũ (tăng nhân, rùa già, sa di) KHÔNG đổi: vẫn đỉnh nhọn chạm hàng 1 và có ba nốt giới
    for (const monk of ["minh_do", "sa_di_giu_bia"])
      expect(
        count(f(monk), 0xf2d7b6, [0, 1]),
        `${monk} đỉnh nhọn giữ nguyên`,
      ).toBeGreaterThanOrEqual(1);
    // Đàm bà: khăn trùm đầu + ba lồng đèn đỏ
    expect(count(f("dam_ba"), 0xb04a38, [3, 19]), "khăn trùm").toBeGreaterThanOrEqual(50);
    expect(count(f("dam_ba"), 0xd42c24), "lồng đèn").toBeGreaterThanOrEqual(40);
    // Cố Tẫn: băng trán đỏ + lưỡi kiếm đang mài
    expect(count(f("co_tan"), 0xc8323a, [4, 13]), "băng đỏ").toBeGreaterThanOrEqual(14);
    expect(count(f("co_tan"), 0xf2f8fc), "lưỡi kiếm").toBeGreaterThanOrEqual(10);
    // Thanh Tố: mũ trùm màu tím bao nửa trên
    expect(count(f("dao_co_do_tin"), 0x5e4c96, [2, 21]), "mũ trùm").toBeGreaterThanOrEqual(80);
    expect(
      count(f("tho_ren_tuyet_dao"), 0xf4f6f8, [9, 11]),
      "vành mũ lông trắng",
    ).toBeGreaterThanOrEqual(18);
    // Tạ Hoài Chu: mũ quan hai cánh (hàng ngang rộng) + sổ sách
    expect(count(f("phong_chu"), 0x1c181c, [3, 8]), "cánh mũ quan").toBeGreaterThanOrEqual(40);
    expect(count(f("phong_chu"), 0xf2e8cc), "trang sổ").toBeGreaterThanOrEqual(24);
  });

  it("NPC cũ KHÔNG đổi một điểm ảnh sau khi thêm dáng đầu / đạo cụ: Trưởng trấn, Dược sư, Thợ rèn, Lái buôn vẫn khác mọi NPC mới và đủ khung", () => {
    const olds = [
      "truong_tran",
      "duoc_su",
      "tho_ren",
      "lai_buon",
      "lai_buon_suong",
      "lai_buon_han",
    ];
    const news = new Set(NPC_IDS.map((id) => sha(pixelsOf(`npc-${id}`))));
    for (const id of olds) {
      const p = pixelsOf(`npc-${id}`);
      expect([p.w, p.h]).toEqual([36, 42]);
      expect(news.has(sha(p)), `${id} không trùng NPC mới`).toBe(false);
    }
    // Thợ rèn Đồng Lão Thiết (Tuyết Đao) vẫn dùng búa nhỏ cũ, không phải búa lớn của Mặc Lão Thiết
    expect(count(pixelsOf("npc-tho_ren_tuyet_dao"), 0x4a4f58)).toBe(0);
  });
});
