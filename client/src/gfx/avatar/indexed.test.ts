// Tờ lớp dạng chỉ số màu (#2580): đổi RGBA <-> chỉ số, giới hạn, và đếm byte. Kết quả GHÉP từ dạng chỉ số == từ RGBA (từng byte) nằm ở `compose.test.ts`.
import { describe, expect, it } from "vitest";
import type { RawImage } from "./compose";
import { imageBytes, isIndexed, MAX_INDEXED_COLORS, toIndexed } from "./indexed";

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
