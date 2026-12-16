// Ghép một hàng hoạt ảnh (mục 81, L2): `composeRowInto` == từng khung `composeFrameInto` đặt liền nhau (từng byte), từ PNG + `anchors.json` THẬT của mẫu L0.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import type { AvatarAnchors } from "./anchors";
import { parseAnchors } from "./anchors";
import { composeFrameInto, type LayerImages, type LayerPalettes, type RawImage } from "./compose";
import { dyePaletteOf } from "./palettes";
import { composeRowInto, rowFrameCount } from "./row-compose";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
let surf: { decodePNG: (b: Buffer) => RawImage };
beforeAll(async () => {
  surf = (await import(repo("client/scripts/avatar/surface.mjs"))) as typeof surf;
});
const SIZES = ["48x64", "40x52"] as const;
const DIRS = ["down", "right", "up", "left"] as const;

function load(size: string): { a: AvatarAnchors; images: LayerImages; pals: LayerPalettes } {
  const d = repo(`docs/art/ngoai-hinh/l0/${size}`);
  const r = parseAnchors(JSON.parse(fs.readFileSync(`${d}/anchors.json`, "utf-8")));
  if (!r.ok) throw new Error(r.error);
  const png = (f: string) => surf.decodePNG(fs.readFileSync(`${d}/${f}`));
  const images: LayerImages = {
    body: png("body-nu.png"),
    boots: png("boots-1-nu.png"),
    outfit: png("outfit-dao_bao-nu.png"),
    hairBack: png("hair-1-back.png"),
    hairFront: png("hair-1-front.png"),
    face: png("face-1.png"),
    weapon: png("weapon-1.png"),
  };
  const pal = dyePaletteOf(
    { skin: 4, eyeColor: 2, hairColor: 7, dyeA: 11, dyeB: 3 },
    { main: 0xc9d6e6, sub: 0x2f5fa8 },
  );
  return {
    a: r.anchors,
    images,
    pals: Object.fromEntries(Object.keys(images).map((k) => [k, pal])),
  };
}
const blank = (w: number, h: number): RawImage => ({
  w,
  h,
  data: new Uint8ClampedArray(w * h * 4),
});

describe("composeRowInto", () => {
  it.each(SIZES)(
    "%s: cả hàng == các khung ghép riêng đặt liền nhau, mọi hoạt ảnh x bốn hướng",
    (size) => {
      const { a, images, pals } = load(size);
      const { w: fw, h: fh } = a.frame;
      for (const dir of DIRS)
        for (const [anim, info] of a.anims) {
          const n = rowFrameCount(a, dir, anim);
          expect(n, `${dir} ${anim}`).toBe(info.count);
          const row = blank(n * fw, fh);
          expect(composeRowInto(row, 0, 0, a, images, pals, dir, anim)).toBe(n);
          const want = blank(n * fw, fh);
          for (let f = 0; f < n; f++)
            composeFrameInto(want, f * fw, 0, a, images, pals, dir, anim, f);
          expect(
            Buffer.from(row.data).equals(Buffer.from(want.data)),
            `${size} ${dir} ${anim}`,
          ).toBe(true);
          let solid = 0;
          for (let i = 3; i < row.data.length; i += 4) if (row.data[i]) solid++;
          expect(solid, `${dir} ${anim}: hàng không được trống`).toBeGreaterThan(n * fw * fh * 0.1);
        }
    },
  );

  it("hoạt ảnh / hướng lạ: trả 0, KHÔNG ghi gì", () => {
    const { a, images, pals } = load("48x64");
    for (const [dir, anim] of [
      ["down", "run"],
      ["down", "constructor"],
      ["down", "__proto__"],
      ["sideways", "walk"],
    ] as const) {
      const dst = blank(a.frame.w * 6, a.frame.h);
      expect(rowFrameCount(a, dir as never, anim), `${dir} ${anim}`).toBe(0);
      expect(composeRowInto(dst, 0, 0, a, images, pals, dir as never, anim), `${dir} ${anim}`).toBe(
        0,
      );
      expect(dst.data.every((v) => v === 0)).toBe(true);
    }
  });

  it("đặt đúng chỗ: chỉ ghi trong dải [ox, ox + n x rộng) x [oy, oy + cao) của đích, phần còn lại nguyên", () => {
    const { a, images, pals } = load("48x64");
    const { w: fw, h: fh } = a.frame;
    const n = rowFrameCount(a, "right", "walk");
    const dst = blank(fw * (n + 2), fh * 3);
    dst.data.fill(77);
    const ox = fw;
    const oy = fh;
    composeRowInto(dst, ox, oy, a, images, pals, "right", "walk");
    let painted = 0;
    for (let y = 0; y < dst.h; y++)
      for (let x = 0; x < dst.w; x++) {
        const i = (y * dst.w + x) * 4;
        const same =
          dst.data[i] === 77 &&
          dst.data[i + 1] === 77 &&
          dst.data[i + 2] === 77 &&
          dst.data[i + 3] === 77;
        if (same) continue;
        painted++;
        expect(
          x >= ox && x < ox + n * fw && y >= oy && y < oy + fh,
          `(${x},${y}) ngoài dải của hàng`,
        ).toBe(true);
      }
    expect(painted).toBeGreaterThan(n * fw * fh * 0.1);
  });

  it("đích hẹp hơn hàng (chỉ vừa 3 khung): cắt êm, ba khung đầu đúng như khi đích đủ rộng", () => {
    const { a, images, pals } = load("48x64");
    const { w: fw, h: fh } = a.frame;
    const n = rowFrameCount(a, "down", "walk");
    const full = blank(n * fw, fh);
    composeRowInto(full, 0, 0, a, images, pals, "down", "walk");
    const narrow = blank(3 * fw, fh);
    expect(() => composeRowInto(narrow, 0, 0, a, images, pals, "down", "walk")).not.toThrow();
    for (let y = 0; y < fh; y++)
      for (let x = 0; x < 3 * fw; x++)
        for (let c = 0; c < 4; c++)
          expect(narrow.data[(y * narrow.w + x) * 4 + c]).toBe(full.data[(y * full.w + x) * 4 + c]);
  });
});
