// Hình bốn linh dược của Động phủ (#3560): đúng số loài đã vẽ trong luống, 24x24, nét đặc không chạm mép ô, viền kín, bốn hình khác nhau.
import fs from "node:fs";
import { ITEMS, LINH_DUOC } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";

const nap = (f: string) => import(new URL(f, import.meta.url).href);
const { HINH_LINH_DUOC, ICON_LINH_DUOC, veLinhDuoc } = (await nap(
  "../scripts/vat-pham-tu-lam/linh-duoc.mjs",
)) as {
  HINH_LINH_DUOC: { muc: number }[];
  ICON_LINH_DUOC: Record<string, { ma: string; ten: string; loai: number }>;
  veLinhDuoc: (s: Hinh, loai: number) => Hinh;
};
const { LOAI } = (await nap("../scripts/canh-quan/vung/dong-phu.mjs")) as { LOAI: string[] };
const { Surface, decodePNG } = (await nap("../scripts/avatar/surface.mjs")) as {
  Surface: new (w: number, h: number) => Hinh;
  decodePNG: (b: Buffer) => Hinh;
};
interface Hinh {
  data: Uint8Array;
}
const CAC_LOAI = LOAI.map((ten, i) => [ten, i] as const);

const tep = (f: string) => fs.readFileSync(new URL(f, import.meta.url));

describe("icon linh dược", () => {
  it("bảng id đúng thứ tự `LINH_DUOC` và `LOAI`, đúng tên vật phẩm", () => {
    expect(Object.keys(ICON_LINH_DUOC)).toEqual(LINH_DUOC.map((h) => h.itemId));
    expect(Object.values(ICON_LINH_DUOC).map((v) => v.loai)).toEqual(LOAI.map((_, i) => i));
    for (const [id, v] of Object.entries(ICON_LINH_DUOC))
      expect(ITEMS.find((i) => i.id === id)?.name).toBe(v.ten);
  });

  it("hình trong game là đúng loài, trùng thẻ duyệt, có khung trong atlas", () => {
    const atlas = tep("../public/assets/atlas.json").toString();
    const diem = (h: Hinh) => Buffer.from(h.data).toString("hex");
    for (const [id, v] of Object.entries(ICON_LINH_DUOC)) {
      const png = tep(`../public/assets/items/${id}.png`);
      expect(diem(decodePNG(png)) === diem(veLinhDuoc(new Surface(24, 24), v.loai)), id).toBe(true);
      expect(png.equals(tep(`../../docs/art/tu-lam/${v.ma}/T.png`)), id).toBe(true);
      expect(atlas).toContain(`"item-${id}"`);
    }
  });

  it("mỗi loài trong luống có một hình, không hình nào trùng nhau", () => {
    expect(HINH_LINH_DUOC).toHaveLength(LOAI.length);
    const h = CAC_LOAI.map(([, i]) =>
      Buffer.from(veLinhDuoc(new Surface(24, 24), i).data).toString("hex"),
    );
    expect(new Set(h).size).toBe(LOAI.length);
  });

  it.each(CAC_LOAI)("%s: nét đặc không chạm mép ô, mép ngoài toàn màu viền", (_ten, i) => {
    const { data } = veLinhDuoc(new Surface(24, 24), i);
    const dac = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < 24 && y < 24 && data[(y * 24 + x) * 4 + 3] === 255;
    const cham: string[] = [];
    let n = 0;
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        if (!dac(x, y)) continue;
        n++;
        if (x === 0 || y === 0 || x === 23 || y === 23) cham.push(`${x},${y}`);
        if (dac(x - 1, y) && dac(x + 1, y) && dac(x, y - 1) && dac(x, y + 1)) continue;
        const k = (y * 24 + x) * 4;
        const mau = (data[k]! << 16) | (data[k + 1]! << 8) | data[k + 2]!;
        expect(mau, `${x},${y}`).toBe(HINH_LINH_DUOC[i]!.muc);
      }
    expect(cham).toEqual([]);
    expect(n).toBeGreaterThan(120);
  });
});
