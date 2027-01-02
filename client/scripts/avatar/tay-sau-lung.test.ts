// Áo choàng nhìn từ sau (#3937): tay ở trước ngực thì lưng che kín, không được thủng lỗ giữa lưng. Đọc thẳng tờ trong gói game.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { GOI_V2 } from "./goi-v2-du.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { decodePNG } from "./surface.mjs";

const GOC = process.env.GOI_THU ?? (GOI_V2 as string);
const doc = (f: string) => fs.readFileSync(path.join(GOC, f));
const A = JSON.parse(doc("anchors.json").toString());
const [W, H] = A.khung as [number, number];
const HANG = (A.huong_ve as string[]).indexOf("up");
const MA: string[] = JSON.parse(doc("manifest.json").toString()).mon.cloak;

/** Số điểm trong suốt bị áo bao kín (không thông ra mép khung) ở các khung `ks`: cổ áo và gấu xẻ hở ra ngoài nên không tính. */
function lo(im: { w: number; data: Uint8Array }, anim: string, ks: number[]): number {
  let n = 0;
  for (const k of ks) {
    const kin = new Uint8Array(W * H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (im.data[((HANG * H + y) * im.w + (A.cot[anim] + k) * W + x) * 4 + 3])
          kin[y * W + x] = 1;
    const cho: number[] = [];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) if (!x || !y || x === W - 1 || y === H - 1) cho.push(y * W + x);
    while (cho.length) {
      const i = cho.pop()!;
      if (kin[i]) continue;
      kin[i] = 2;
      const x = i % W;
      if (x) cho.push(i - 1);
      if (x < W - 1) cho.push(i + 1);
      if (i >= W) cho.push(i - W);
      if (i < W * (H - 1)) cho.push(i + W);
    }
    n += kin.filter((v) => v === 0).length;
  }
  return n;
}

describe("áo choàng quay lưng", () => {
  it("ngồi thiền, đập xuống: không lỗ tay nào trên lưng, mọi áo, hai giới", () => {
    expect(MA.length).toBeGreaterThan(30);
    const hong: string[] = [];
    for (const ma of MA)
      for (const g of ["nam", "nu"]) {
        const a = lo(decodePNG(doc(`cloak-${ma}-${g}.png`)), "meditate", [0, 1, 2, 3, 4, 5, 6, 7]);
        const b = lo(decodePNG(doc(`cloak-${ma}-${g}-chieu.png`)), "cast_slam", [4, 6, 7, 8]);
        if (a || b) hong.push(`${ma} ${g} thiền ${a} đập ${b}`);
      }
    expect(hong).toEqual([]);
  });
  it("đứng yên: tay buông bên hông vẫn lộ ra ngoài áo choàng", () => {
    const { handR, handL } = A.khung_hinh.up.idle[0] as { handR: number[]; handL: number[] };
    for (const g of ["nam", "nu"]) {
      const im = decodePNG(doc(`cloak-3-${g}.png`));
      for (const [x, y] of [handR, handL])
        expect(
          im.data[((HANG * H + y) * im.w + (A.cot.idle * W + x)) * 4 + 3],
          `${g} ${x},${y}`,
        ).toBe(0);
    }
  });
});
