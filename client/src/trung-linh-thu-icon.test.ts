// Hình sáu trứng linh thú (#3599): đủ số loài đã vẽ ở thẻ LT, 24x24, nét đặc không chạm mép ô, viền kín, sáu hình khác nhau.
import fs from "node:fs";
import { ITEMS, LINH_THU as LOAI_GAME } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";

const nap = (f: string) => import(new URL(f, import.meta.url).href);
interface Hinh {
  data: Uint8Array;
}
const { HINH_TRUNG, ICON_TRUNG, veTrungLinhThu } = (await nap(
  "../scripts/vat-pham-tu-lam/trung-linh-thu.mjs",
)) as {
  HINH_TRUNG: { muc: number }[];
  ICON_TRUNG: Record<string, { ma: string; ten: string; loai: number }>;
  veTrungLinhThu: (s: Hinh, loai: number) => Hinh;
};
const { LINH_THU } = (await nap("../scripts/linh-thu/linh-thu.mjs")) as {
  LINH_THU: { ten: string; vien: number }[];
};
const { Surface, decodePNG } = (await nap("../scripts/avatar/surface.mjs")) as {
  Surface: new (w: number, h: number) => Hinh;
  decodePNG: (b: Buffer) => Hinh;
};
const hinh = (i: number) => veTrungLinhThu(new Surface(24, 24), i).data;

const tep = (f: string) => fs.readFileSync(new URL(f, import.meta.url));

describe("icon trứng linh thú", () => {
  it("bảng id đúng thứ tự `LINH_THU` của game và của thẻ LT, đúng tên vật phẩm", () => {
    expect(Object.keys(ICON_TRUNG)).toEqual(LOAI_GAME.map((l) => l.eggItemId));
    expect(LOAI_GAME.map((l) => l.name)).toEqual(LINH_THU.map((l) => l.ten));
    expect(Object.values(ICON_TRUNG).map((v) => v.loai)).toEqual(LINH_THU.map((_, i) => i));
    for (const [id, v] of Object.entries(ICON_TRUNG))
      expect(ITEMS.find((i) => i.id === id)?.name).toBe(v.ten);
  });

  it("hình trong game là đúng loài, trùng thẻ duyệt, có khung trong atlas", () => {
    const atlas = tep("../public/assets/atlas.json").toString();
    for (const [id, v] of Object.entries(ICON_TRUNG)) {
      const png = tep(`../public/assets/items/${id}.png`);
      expect(Buffer.from(decodePNG(png).data).equals(Buffer.from(hinh(v.loai))), id).toBe(true);
      expect(png.equals(tep(`../../docs/art/tu-lam/${v.ma}/T.png`)), id).toBe(true);
      expect(atlas).toContain(`"item-${id}"`);
    }
  });

  it("mỗi loài một quả, đúng thứ tự (cùng màu viền với con nở ra), không quả nào trùng nhau", () => {
    expect(HINH_TRUNG.map((h) => h.muc)).toEqual(LINH_THU.map((l) => l.vien));
    expect(new Set(LINH_THU.map((_, i) => Buffer.from(hinh(i)).toString("hex"))).size).toBe(
      LINH_THU.length,
    );
  });

  it.each(LINH_THU.map((l, i) => [l.ten, i] as const))(
    "%s: nét đặc không chạm mép ô, mép ngoài toàn màu viền",
    (_ten, i) => {
      const data = hinh(i);
      const dac = (x: number, y: number) =>
        x >= 0 && y >= 0 && x < 24 && y < 24 && data[(y * 24 + x) * 4 + 3] === 255;
      const loi: string[] = [];
      let n = 0;
      for (let y = 0; y < 24; y++)
        for (let x = 0; x < 24; x++) {
          if (!dac(x, y)) continue;
          n++;
          if (x === 0 || y === 0 || x === 23 || y === 23) loi.push(`chạm mép ${x},${y}`);
          if (dac(x - 1, y) && dac(x + 1, y) && dac(x, y - 1) && dac(x, y + 1)) continue;
          const k = (y * 24 + x) * 4;
          const mau = (data[k]! << 16) | (data[k + 1]! << 8) | data[k + 2]!;
          if (mau !== HINH_TRUNG[i]!.muc) loi.push(`hở viền ${x},${y}`);
        }
      expect(loi).toEqual([]);
      expect(n).toBeGreaterThan(150);
    },
  );
});
