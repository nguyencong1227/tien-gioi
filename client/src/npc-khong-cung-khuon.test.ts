// Không có hai NPC nào CÙNG MỘT KHUÔN chỉ đổi màu (#1806, 75-B4 lô 1; `docs/RA_SOAT_TAI_SAN.md` mục 6.3). Rà soát 02/12/2026 thấy hai cặp NPC chương 5-10 cùng một hình, chỉ đổi màu áo / chỏm
// (Ngô Cự ~ Lỗ Trọng: mũ sắt + giáo; Mặc Lão Thiết ~ Đoạn Lão Thiết: băng trán + búa lớn) mà `npc-chuong-5-6-sprites.test.ts` KHÔNG bắt được vì nó chỉ so băm điểm ảnh (đổi màu là băm khác).
// Ở đây so DÃY CHỈ SỐ MÀU của từng khung `npc-*`: mỗi điểm ảnh gán chỉ số theo thứ tự màu xuất hiện lần đầu (trong suốt là -1), hai khung có dãy y hệt nghĩa là cùng hình, chỉ khác bảng màu.
// Khung BÍ DANH (cùng toạ độ trong atlas, vd `npc-lao_do_ben_cuoi` = `npc-lao_do`: cùng một người đứng ở hai bản đồ) chỉ tính MỘT lần.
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

/**
 * Khoá "khuôn" của một dãy điểm ảnh RGBA: chỉ số màu theo thứ tự xuất hiện lần đầu (điểm ảnh trong suốt hoàn toàn = -1). Hai ảnh cùng khoá khi và chỉ khi có một song ánh màu biến ảnh này
 * thành ảnh kia, tức không khác nhau một điểm ảnh nào ngoài bảng màu.
 */
export function shapeKey(px: Uint8Array): string {
  const idx = new Map<number, number>();
  const out: number[] = [];
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] === 0) {
      out.push(-1);
      continue;
    }
    const c = ((px[i] << 24) | (px[i + 1] << 16) | (px[i + 2] << 8) | px[i + 3]) >>> 0;
    let k = idx.get(c);
    if (k === undefined) {
      k = idx.size;
      idx.set(c, k);
    }
    out.push(k);
  }
  return out.join(",");
}

describe("shapeKey (hàm đo)", () => {
  const img = (cols: number[][]) => Uint8Array.from(cols.flat());
  const A = [255, 0, 0, 255];
  const B = [0, 255, 0, 255];
  const T = [0, 0, 0, 0];

  it("hai ảnh chỉ khác bảng màu có CÙNG khoá", () => {
    expect(shapeKey(img([A, B, T, A]))).toBe(
      shapeKey(img([[9, 9, 9, 255], [1, 2, 3, 255], T, [9, 9, 9, 255]])),
    );
  });

  it("đổi MỘT điểm ảnh sang màu khác trong cùng ảnh thì khoá đổi (không coi mọi ảnh là một)", () => {
    expect(shapeKey(img([A, B, T, A]))).not.toBe(shapeKey(img([A, B, T, B])));
    expect(shapeKey(img([A, B, T, A]))).not.toBe(shapeKey(img([A, B, A, A])));
  });

  it("trong suốt hoàn toàn luôn là -1 dù màu nền ghi gì", () => {
    expect(shapeKey(img([A, [7, 7, 7, 0]]))).toBe(shapeKey(img([A, T])));
  });
});

/**
 * Nhóm cũ cùng khuôn (id không có tiền tố `npc-`, đã sắp xếp) còn nợ. RỖNG từ #1806 lô 3b (02/12/2026): hai nhóm cũ (thợ rèn Vọng Sương ~ Hàn Vân; Thủ môn ~ trạm trưởng Vọng Sương ~ trạm trưởng Hàn Vân)
 * đã vẽ lại. NPC mới cùng khuôn với NPC khác là ĐỎ: đừng thêm vào đây, hãy cho NPC mới dáng đầu / đạo cụ riêng (`cfg.head` / `cfg.prop` ở `drawNpcSprite`).
 */
const KNOWN_SAME_SHAPE: string[][] = [];

describe("mỗi NPC một khuôn riêng", () => {
  const sheet = decode(read("atlas.png"));
  const npcFrames = Object.entries(atlas.frames).filter(([n]) => n.startsWith("npc-"));
  // Khung bí danh (cùng toạ độ) gộp thành một: chỉ giữ tên đầu tiên theo thứ tự khai báo
  const byRect = new Map<string, string[]>();
  for (const [name, f] of npcFrames) {
    const k = `${f.frame.x},${f.frame.y},${f.frame.w},${f.frame.h}`;
    byRect.set(k, [...(byRect.get(k) ?? []), name]);
  }

  it("có đủ NPC để đo (không rỗng giả)", () => {
    expect(byRect.size).toBeGreaterThanOrEqual(45);
  });

  it("không hai khung NPC (khác toạ độ) có cùng dãy chỉ số màu", () => {
    const byShape = new Map<string, string[]>();
    for (const names of byRect.values()) {
      const f = atlas.frames[names[0]].frame;
      const px = new Uint8Array(f.w * f.h * 4);
      for (let y = 0; y < f.h; y++) {
        const src = ((f.y + y) * sheet.w + f.x) * 4;
        px.set(sheet.px.subarray(src, src + f.w * 4), y * f.w * 4);
      }
      const k = `${f.w}x${f.h}:${shapeKey(px)}`;
      byShape.set(k, [...(byShape.get(k) ?? []), names.join(" = ")]);
    }
    const dup = [...byShape.values()]
      .filter((v) => v.length > 1)
      .map((v) => v.map((n) => n.replace(/^npc-/, "")).sort())
      .sort((a, b) => a[0].localeCompare(b[0]));
    // Cái thang: nhóm CŨ ngoài phạm vi #1806 (NPC chương 2-4 có từ M6 / M7, xem mục 6.3 của RA_SOAT_TAI_SAN) được ghi nhận ở đây; NPC MỚI cùng khuôn là ĐỎ, vẽ lại một nhóm cũ thì
    // danh sách này phải THU HẸP (ca này đỏ nếu còn ghi nhóm đã hết trùng), để nợ chỉ giảm.
    expect(
      dup,
      "nhóm NPC cùng khuôn chỉ đổi màu khác danh sách đã biết: NPC mới phải có dáng đầu / đạo cụ riêng (cfg.head / cfg.prop ở drawNpcSprite); vẽ lại nhóm cũ thì xoá khỏi KNOWN_SAME_SHAPE",
    ).toEqual(KNOWN_SAME_SHAPE);
  });
});
