// Mười tám icon nguyên liệu của năm tộc yêu (#3848), CHỜ người dùng tick: đúng vật phẩm, viền kín, khác nhau ở dáng, thẻ duyệt khớp mã, game vẫn giữ hình cũ.
import fs from "node:fs";
import { ITEMS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";

const nap = (f: string) => import(new URL(f, import.meta.url).href);
interface Hinh {
  w: number;
  data: Uint8Array;
}
const { NGUYEN_LIEU_TOC, veNguyenLieuToc } = (await nap(
  "../scripts/vat-pham-tu-lam/nguyen-lieu-toc.mjs",
)) as {
  NGUYEN_LIEU_TOC: Record<string, { ma: string; ten: string; muc: number; chu_thich: string }>;
  veNguyenLieuToc: (s: Hinh, id: string) => Hinh;
};
const { Surface, decodePNG } = (await nap("../scripts/avatar/surface.mjs")) as {
  Surface: new (w: number, h: number) => Hinh;
  decodePNG: (b: Buffer) => Hinh;
};
const IDS = Object.keys(NGUYEN_LIEU_TOC);
const hinh = (id: string) => veNguyenLieuToc(new Surface(24, 24), id).data;
const tep = (f: string) => fs.readFileSync(new URL(f, import.meta.url));
/** Mặt nạ nét đặc. */
const mat = (d: Uint8Array) => Array.from({ length: 576 }, (_, i) => d[i * 4 + 3] === 255);

describe("icon nguyên liệu năm tộc yêu", () => {
  it("18 món, đúng tên vật phẩm trong game, mã thẻ VP-290..307 liền nhau", () => {
    expect(IDS).toHaveLength(18);
    IDS.forEach((id, i) => {
      const v = NGUYEN_LIEU_TOC[id]!;
      expect(ITEMS.find((t) => t.id === id)).toMatchObject({ name: v.ten, type: "material" });
      expect(v.ma).toBe(`VP-${290 + i}`);
    });
  });

  it.each(IDS)("%s: mép ngoài toàn màu viền, đủ to để đọc trong ô túi", (id) => {
    const d = hinh(id);
    const m = mat(d);
    const dac = (x: number, y: number) => x >= 0 && y >= 0 && x < 24 && y < 24 && m[y * 24 + x]!;
    const ho: string[] = [];
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        if (!dac(x, y)) continue;
        if (dac(x - 1, y) && dac(x + 1, y) && dac(x, y - 1) && dac(x, y + 1)) continue;
        const k = (y * 24 + x) * 4;
        if (((d[k]! << 16) | (d[k + 1]! << 8) | d[k + 2]!) !== NGUYEN_LIEU_TOC[id]!.muc)
          ho.push(`${x},${y}`);
      }
    expect(ho).toEqual([]);
    expect(m.filter(Boolean).length).toBeGreaterThan(150);
  });

  it("phân biệt được bằng DÁNG: hai món bất kỳ lệch nhau nhiều (bốn túi mật, ba tấm da từng gần như một hình)", () => {
    const m = IDS.map((id) => mat(hinh(id)));
    for (let i = 0; i < m.length; i++)
      for (let j = 0; j < i; j++) {
        const hop = m[i]!.filter((a, k) => a || m[j]![k]).length;
        const giao = m[i]!.filter((a, k) => a && m[j]![k]).length;
        expect(giao / hop, `${IDS[i]} / ${IDS[j]}`).toBeLessThan(0.88);
      }
  });

  it("thẻ duyệt trong repo khớp bộ vẽ; ô `hiện tại` là đúng hình game đang dùng (chưa tick thì game chưa đổi)", () => {
    const mf = JSON.parse(tep("../../docs/art/tu-lam/manifest.json").toString());
    for (const id of IDS) {
      const { ma, chu_thich } = NGUYEN_LIEU_TOC[id]!;
      expect(mf.ma[ma].phuong_an[0], id).toMatchObject({ chu_thich, anh: `${ma}/T.png` });
      const the = (f: string) => Buffer.from(decodePNG(tep(f)).data);
      expect(the(`../../docs/art/tu-lam/${ma}/T.png`).equals(Buffer.from(hinh(id))), id).toBe(true);
      expect(
        the(`../../docs/art/tu-lam/${ma}/hien-tai.png`).equals(the(`../public/assets/items/${id}.png`)), // prettier-ignore
        id,
      ).toBe(true);
    }
  });
});
