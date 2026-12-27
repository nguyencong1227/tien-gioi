// Tờ lớp dạng chỉ số màu (#2580): đổi RGBA <-> chỉ số, giới hạn, và đếm byte. Kết quả GHÉP từ dạng chỉ số == từ RGBA (từng byte) nằm ở `compose.test.ts`.
import { describe, expect, it } from "vitest";
import type { RawImage } from "./compose";
import {
  cellOfSize,
  FRAME_GRID_LAYERS,
  imageBytes,
  isCropped,
  isIndexed,
  MAX_INDEXED_COLORS,
  solidAt,
  toCropped,
  toIndexed,
  toStored,
  uncrop,
  type IndexedImage,
} from "./indexed";

const img = (w: number, h: number, px: number[][]): RawImage => ({
  w,
  h,
  data: new Uint8ClampedArray(px.flat()),
});

describe("toIndexed", () => {
  it("điểm alpha 0 -> chỉ số 0 (bất kể màu); điểm alpha 255 -> số thứ tự màu theo lần xuất hiện đầu; màu lặp dùng lại chỉ số", () => {
    const r = toIndexed(
      img(3, 2, [
        [10, 20, 30, 255],
        [99, 98, 97, 0], // trong suốt: màu bị bỏ
        [10, 20, 30, 255], // lặp
        [1, 2, 3, 255],
        [10, 20, 30, 255],
        [0, 0, 0, 0],
      ]),
    )!;
    expect(r).not.toBeNull();
    expect([...r.idx]).toEqual([1, 0, 1, 2, 1, 0]);
    expect([...r.pal]).toEqual([0, 0x0a141e, 0x010203]);
    expect([r.w, r.h]).toEqual([3, 2]);
    expect(isIndexed(r)).toBe(true);
  });

  it("alpha ngoài {0, 255} (1, 128, 254) -> null: ảnh bán trong suốt giữ RGBA", () => {
    for (const a of [1, 128, 254])
      expect(
        toIndexed(
          img(2, 1, [
            [1, 2, 3, 255],
            [4, 5, 6, a],
          ]),
        ),
        String(a),
      ).toBeNull();
  });

  it(`đúng ${MAX_INDEXED_COLORS} màu đặc vẫn đổi được, màu thứ ${MAX_INDEXED_COLORS + 1} -> null`, () => {
    const mk = (n: number) => {
      const px: number[][] = [];
      for (let i = 0; i < n; i++) px.push([i & 255, (i >> 8) & 255, 7, 255]);
      return img(n, 1, px);
    };
    const ok = toIndexed(mk(MAX_INDEXED_COLORS));
    expect(ok).not.toBeNull();
    expect(ok!.pal).toHaveLength(MAX_INDEXED_COLORS + 1);
    expect(ok!.idx[MAX_INDEXED_COLORS - 1]).toBe(MAX_INDEXED_COLORS);
    expect(toIndexed(mk(MAX_INDEXED_COLORS + 1))).toBeNull();
  });

  it("mảng quá ngắn / cỡ rác -> null, không ném; ảnh 0 điểm hợp lệ; không sửa ảnh nguồn", () => {
    expect(toIndexed({ w: 2, h: 2, data: new Uint8ClampedArray(8) })).toBeNull();
    expect(toIndexed({ w: -1, h: 1, data: new Uint8ClampedArray(8) })).toBeNull();
    expect(toIndexed({ w: 1.5, h: 1, data: new Uint8ClampedArray(8) })).toBeNull();
    expect(toIndexed({ w: NaN, h: 1, data: new Uint8ClampedArray(8) })).toBeNull();
    const empty = toIndexed({ w: 0, h: 0, data: new Uint8ClampedArray(0) });
    expect(empty).not.toBeNull();
    expect(empty!.idx).toHaveLength(0);
    const src = img(2, 1, [
      [1, 2, 3, 255],
      [9, 9, 9, 0],
    ]);
    const before = [...src.data];
    toIndexed(src);
    expect([...src.data]).toEqual(before);
  });

  it("nhận cả `Uint8Array` làm dữ liệu nguồn, cùng kết quả", () => {
    const px = [
      [5, 6, 7, 255],
      [0, 0, 0, 0],
    ];
    const a = toIndexed({ w: 2, h: 1, data: new Uint8ClampedArray(px.flat()) })!;
    const b = toIndexed({ w: 2, h: 1, data: new Uint8Array(px.flat()) })!;
    expect([...a.idx]).toEqual([...b.idx]);
    expect([...a.pal]).toEqual([...b.pal]);
  });
});

describe("imageBytes / isIndexed", () => {
  it("RGBA = w * h * 4; chỉ số = byte chỉ số + byte bảng màu", () => {
    const raw = img(4, 2, new Array(8).fill([0, 0, 0, 0]));
    expect(isIndexed(raw)).toBe(false);
    expect(imageBytes(raw)).toBe(32);
    const idx = toIndexed(
      img(4, 2, [[1, 1, 1, 255], [2, 2, 2, 255], ...new Array(6).fill([0, 0, 0, 0])]),
    )!;
    expect(imageBytes(idx)).toBe(8 + 3 * 4); // 8 chỉ số + (số 0 chưa dùng + 2 màu) x 4 byte
  });
});

// ---------------------------------------------------------------- cắt lề theo ô (#3007)

/** Tờ chỉ số `w` x `h`, điểm đặc rải theo `fill(x, y)` (trả 0 = trống, 1..n = màu). */
function sheet(w: number, h: number, fill: (x: number, y: number) => number): IndexedImage {
  const idx = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) idx[y * w + x] = fill(x, y);
  return { w, h, idx, pal: Uint32Array.from([0, 0xff0000, 0x00ff00, 0x0000ff, 0xffffff]) };
}

describe("toCropped / uncrop: cắt lề trống từng ô, không mất điểm nào", () => {
  it("mỗi ô chỉ giữ HỘP BAO phần đặc: hộp, vị trí, số byte đúng từng ô (lưới 3 x 2 ô 4 x 3, có ô trống)", () => {
    // ô (0,0): điểm (1,1) và (2,2) -> hộp x1..2 y1..2 (2 x 2); ô (1,0) trống; ô (2,0): một điểm ở góc dưới phải (11,2) -> hộp 1 x 1
    // ô (0,1): hàng đầy ô (y = 3) -> hộp 4 x 1; ô (1,1): cột đầy ô (x = 4) -> hộp 1 x 3; ô (2,1) trống
    const pts = new Set(["1,1", "2,2", "11,2", "0,3", "1,3", "2,3", "3,3", "4,3", "4,4", "4,5"]);
    const img = sheet(12, 6, (x, y) => (pts.has(`${x},${y}`) ? 1 + ((x + y) % 4) : 0));
    const c = toCropped(img, 4, 3)!;
    expect(c).not.toBeNull();
    expect([c.w, c.h, c.cw, c.ch, c.cols]).toEqual([12, 6, 4, 3, 3]);
    const box = (cell: number) => [...c.box.subarray(cell * 4, cell * 4 + 4)];
    expect(box(0)).toEqual([1, 1, 2, 2]);
    expect(box(1)).toEqual([0, 0, 0, 0]);
    expect(box(2)).toEqual([3, 2, 1, 1]);
    expect(box(3)).toEqual([0, 0, 4, 1]);
    expect(box(4)).toEqual([0, 0, 1, 3]); // (4,3..5) nằm ở cột 0 của ô (1,1), hàng 0..2
    expect(box(5)).toEqual([0, 0, 0, 0]);
    expect(c.px).toHaveLength(4 + 0 + 1 + 4 + 3 + 0);
    expect(imageBytes(c)).toBe(c.px.length + img.pal.byteLength + 6 * 8 + 6 * 4);
    expect(isCropped(c)).toBe(true);
    expect(isIndexed(c)).toBe(false);
    const back = uncrop(c);
    expect([...back.idx]).toEqual([...img.idx]);
    expect([...back.pal]).toEqual([...img.pal]);
  });

  it("ngẫu nhiên (hạt giống cố định): mọi cỡ tờ x cỡ ô, kể cả ô KHÔNG chia hết tờ, ô lớn hơn tờ, ô 1 x 1: uncrop == tờ gốc từng điểm, solidAt khớp từng điểm", () => {
    let st = 0x2545f491;
    const rnd = () => {
      st ^= st << 13;
      st ^= st >>> 17;
      st ^= st << 5;
      return (st >>> 0) / 4294967296;
    };
    for (const [w, h] of [
      [40, 52],
      [97, 31],
      [13, 5],
      [1, 1],
      [200, 7],
    ] as const) {
      for (const [cw, ch] of [
        [40, 52],
        [7, 5],
        [1, 1],
        [13, 3],
        [300, 300],
        [w, h],
      ] as const) {
        const dens = rnd();
        const img = sheet(w, h, () => (rnd() < dens * 0.6 ? 1 + Math.floor(rnd() * 4) : 0));
        const c = toCropped(img, cw, ch)!;
        expect(c, `${w}x${h} ô ${cw}x${ch}`).not.toBeNull();
        expect(
          Buffer.from(uncrop(c).idx).equals(Buffer.from(img.idx)),
          `${w}x${h} ô ${cw}x${ch}`,
        ).toBe(true);
        for (let y = -1; y <= h; y++)
          for (let x = -1; x <= w; x++)
            expect(solidAt(c, x, y), `${w}x${h} ô ${cw}x${ch} (${x},${y})`).toBe(
              x >= 0 && y >= 0 && x < w && y < h && img.idx[y * w + x] !== 0,
            );
      }
    }
  });

  it("tờ rỗng hoàn toàn: không giữ điểm nào, chỉ thư mục + bảng màu; tờ đặc kín: hộp = cả ô (cộng thư mục)", () => {
    const empty = toCropped(
      sheet(80, 52, () => 0),
      40,
      52,
    )!;
    expect(empty.px).toHaveLength(0);
    expect(imageBytes(empty)).toBe(empty.pal.byteLength + 2 * 8 + 2 * 4);
    const full = toCropped(
      sheet(80, 52, () => 1),
      40,
      52,
    )!;
    expect(full.px).toHaveLength(80 * 52);
    expect(imageBytes(full)).toBe(80 * 52 + full.pal.byteLength + 2 * 12);
    expect(solidAt(full, 79, 51)).toBe(true);
    expect(solidAt(empty, 79, 51)).toBe(false);
  });

  it("cỡ ô không hợp lệ (0, âm, lẻ, quá 65535, NaN) hoặc mảng chỉ số quá ngắn: null, không ném", () => {
    const img = sheet(8, 8, () => 1);
    for (const [cw, ch] of [
      [0, 4],
      [4, 0],
      [-1, 4],
      [4, 1.5],
      [65536, 4],
      [4, NaN],
    ] as const)
      expect(toCropped(img, cw, ch), `${cw}x${ch}`).toBeNull();
    expect(toCropped({ ...img, idx: new Uint8Array(10) }, 4, 4)).toBeNull();
    expect(
      toCropped(
        sheet(0, 0, () => 0),
        4,
        4,
      ),
    ).not.toBeNull(); // tờ 0 điểm hợp lệ
  });

  it("không sửa tờ nguồn; bảng màu dùng chung (không sao chép)", () => {
    const img = sheet(10, 10, (x, y) => ((x + y) % 3 === 0 ? 2 : 0));
    const before = [...img.idx];
    const c = toCropped(img, 4, 4)!;
    expect([...img.idx]).toEqual(before);
    expect(c.pal).toBe(img.pal);
  });
});

describe("toStored: dạng kho giữ cho một tờ", () => {
  const rgba = (w: number, h: number, a: (x: number, y: number) => number): RawImage => {
    const data = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        data[o] = 10;
        data[o + 1] = 20;
        data[o + 2] = 30;
        data[o + 3] = a(x, y);
      }
    return { w, h, data };
  };

  it("có ô khung: cắt lề; không có ô (tờ đầu / tóc / kiếm): chỉ số nguyên tờ; có điểm bán trong suốt: RGBA nguyên vẹn dù có ô", () => {
    const one = rgba(80, 52, (x, y) => (x === 5 && y === 6 ? 255 : 0));
    expect(isCropped(toStored(one, { w: 40, h: 52 }))).toBe(true);
    expect(isIndexed(toStored(one, null))).toBe(true);
    const semi = rgba(80, 52, (x, y) => (x === 5 && y === 6 ? 128 : 0));
    const kept = toStored(semi, { w: 40, h: 52 });
    expect(isIndexed(kept) || isCropped(kept)).toBe(false);
    expect(imageBytes(kept)).toBe(80 * 52 * 4);
  });

  it("cỡ ô không hợp lệ thì lùi về chỉ số nguyên tờ (không ném)", () => {
    const one = rgba(8, 8, () => 255);
    const k = toStored(one, { w: 0, h: 5 });
    expect(isIndexed(k)).toBe(true);
  });
});

describe("cellOfSize / FRAME_GRID_LAYERS", () => {
  it("`40x52` -> 40 x 52; sai dạng, 0, nhiều chữ số, dư ký tự -> null", () => {
    expect(cellOfSize("40x52")).toEqual({ w: 40, h: 52 });
    expect(cellOfSize("48x64")).toEqual({ w: 48, h: 64 });
    for (const bad of [
      "",
      "40",
      "x52",
      "40x",
      "0x52",
      "40x0",
      "40X52",
      "40x52x1",
      " 40x52",
      "40x52 ",
      "99999x1",
      "-4x5",
      "4.5x5",
    ])
      expect(cellOfSize(bad), bad).toBeNull();
  });

  it("đúng năm lớp lưới khung: thân, hài, y phục, áo choàng, phụ kiện (tóc / mũ / mặt / kiếm là tờ nhỏ, giữ nguyên)", () => {
    expect([...FRAME_GRID_LAYERS].sort()).toEqual([
      "accessory",
      "body",
      "boots",
      "cloak",
      "outfit",
    ]);
  });
});
