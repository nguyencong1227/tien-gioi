// Icon ba trận bàn (#3611): đúng vật phẩm của bảng trận, đúng hình đã phác ở thẻ TP-04, có trong túi, atlas và thẻ duyệt.
import fs from "node:fs";
import { ITEMS, TRAN_PHAP } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";

const nap = (f: string) => import(new URL(f, import.meta.url).href);
interface Hinh {
  data: Uint8Array;
}
const { ICON_TRAN_BAN } = (await nap("../scripts/vat-pham-tu-lam/tran-ban.mjs")) as {
  ICON_TRAN_BAN: Record<string, { ma: string; ten: string; loai: string }>;
};
const { banDo } = (await nap("../scripts/tran-phap/tran-phap.mjs")) as {
  banDo: (loai: string) => Hinh;
};
const { decodePNG } = (await nap("../scripts/avatar/surface.mjs")) as {
  decodePNG: (b: Buffer) => Hinh;
};
const tep = (f: string) => fs.readFileSync(new URL(f, import.meta.url));

describe("icon trận bàn", () => {
  it("mỗi trận bàn của bảng trận một icon, đúng loại trận và đúng tên", () => {
    expect(TRAN_PHAP.length).toBeGreaterThan(0);
    expect(Object.fromEntries(TRAN_PHAP.map((t) => [t.itemId, t.loai]))).toEqual(
      Object.fromEntries(Object.entries(ICON_TRAN_BAN).map(([id, v]) => [id, v.loai])),
    );
    for (const [id, v] of Object.entries(ICON_TRAN_BAN))
      expect(ITEMS.find((i) => i.id === id)?.name).toBe(v.ten);
  });

  it("hình trong game là icon trên thẻ TP-04, trùng thẻ duyệt, có khung trong atlas", () => {
    const atlas = tep("../public/assets/atlas.json").toString();
    for (const [id, v] of Object.entries(ICON_TRAN_BAN)) {
      const png = tep(`../public/assets/items/${id}.png`);
      expect(Buffer.from(decodePNG(png).data).equals(Buffer.from(banDo(v.loai).data)), id).toBe(
        true,
      );
      expect(png.equals(tep(`../../docs/art/tu-lam/${v.ma}/T.png`)), id).toBe(true);
      expect(atlas).toContain(`"item-${id}"`);
    }
  });
});
