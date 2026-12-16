// Bảng tra màu của bộ ghép được nhớ theo ĐỊNH DANH bảng nhuộm (nit hiệu năng của A ở #2017): ghép cả hàng x nhiều lớp chỉ dựng `Map` một lần mỗi bảng.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ n: 0 }));
vi.mock("./dye", async (orig) => {
  const real = await orig<typeof import("./dye")>();
  return {
    ...real,
    dyeLookup: (pal: Parameters<typeof real.dyeLookup>[0]) => {
      calls.n++;
      return real.dyeLookup(pal);
    },
  };
});

import { parseAnchors } from "./anchors";
import type { LayerImages, RawImage } from "./compose";
import { dyePaletteOf } from "./palettes";
import { composeRowInto } from "./row-compose";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
let surf: { decodePNG: (b: Buffer) => RawImage };
beforeAll(async () => {
  surf = (await import(repo("client/scripts/avatar/surface.mjs"))) as typeof surf;
});

describe("bảng tra màu được nhớ theo định danh bảng nhuộm", () => {
  it("một hàng 6 khung x 7 lớp dùng chung MỘT bảng nhuộm: dựng bảng tra đúng một lần; hai bảng khác nhau (hài riêng): hai lần; ghép lại hàng: không dựng thêm", () => {
    const d = repo("docs/art/ngoai-hinh/l0/48x64");
    const r = parseAnchors(JSON.parse(fs.readFileSync(`${d}/anchors.json`, "utf-8")));
    if (!r.ok) throw new Error(r.error);
    const png = (f: string) => surf.decodePNG(fs.readFileSync(`${d}/${f}`));
    const images: LayerImages = {
      body: png("body-nam.png"),
      boots: png("boots-1-nam.png"),
      outfit: png("outfit-dao_bao-nam.png"),
      hairBack: png("hair-1-back.png"),
      hairFront: png("hair-1-front.png"),
      face: png("face-1.png"),
      weapon: png("weapon-1.png"),
    };
    const a = r.anchors;
    const pal = dyePaletteOf(
      { skin: 1, eyeColor: 1, hairColor: 1, dyeA: 2, dyeB: 3 },
      { main: 1, sub: 2 },
    );
    const bootsPal = dyePaletteOf(
      { skin: 1, eyeColor: 1, hairColor: 1, dyeA: 9, dyeB: 9 },
      { main: 1, sub: 2 },
    );
    const mk = (boots: typeof pal) => ({
      body: pal,
      outfit: pal,
      hairBack: pal,
      hairFront: pal,
      face: pal,
      weapon: pal,
      boots,
    });
    const row = {
      w: a.frame.w * 6,
      h: a.frame.h,
      data: new Uint8ClampedArray(a.frame.w * 6 * a.frame.h * 4),
    };

    calls.n = 0;
    composeRowInto(row, 0, 0, a, images, mk(pal), "right", "walk");
    expect(calls.n).toBe(1);

    calls.n = 0;
    const fresh = mk(bootsPal); // bảng MỚI (đối tượng khác) cho hài + bảng `pal` đã nhớ
    composeRowInto(row, 0, 0, a, images, fresh, "up", "walk");
    expect(calls.n).toBe(1); // chỉ bảng hài là mới

    calls.n = 0;
    composeRowInto(row, 0, 0, a, images, fresh, "down", "walk");
    composeRowInto(row, 0, 0, a, images, mk(pal), "left", "walk");
    expect(calls.n).toBe(0);
  });
});
