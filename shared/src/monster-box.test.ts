import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MONSTERS } from "./game";
import { MONSTER_BOX_PX } from "./monster-box";

const packs = new URL("../../client/public/packs/", import.meta.url);

/** Đo từ gói hình nhiều khung: khung đã cắt viền, `spriteSourceSize` là hộp phần đục trong ô, tâm ô = toạ độ quái. Hợp mọi khung đứng yên. */
function measure(): Record<string, [number, number, number]> {
  const out: Record<string, [number, number, number]> = {};
  for (const dir of readdirSync(packs).filter((d) => d.startsWith("atlas-mot_"))) {
    const atlas = JSON.parse(readFileSync(new URL(`${dir}/atlas.json`, packs), "utf8"));
    const frames: [string, any][] = Array.isArray(atlas.frames)
      ? atlas.frames.map((f: any) => [f.filename, f])
      : Object.entries(atlas.frames ?? atlas.textures[0].frames);
    for (const [name, f] of frames) {
      const kind = /^mon-([a-z0-9_]+)-idle-\d+$/.exec(name)?.[1];
      if (!kind) continue;
      const { x, y, w, h } = f.spriteSourceSize;
      const cx = f.sourceSize.w / 2,
        cy = f.sourceSize.h / 2;
      const prev = out[kind] ?? [0, 0, 0];
      out[kind] = [
        Math.max(prev[0], Math.round(cx - x), Math.round(x + w - cx)),
        Math.max(prev[1], Math.round(cy - y)),
        Math.max(prev[2], Math.round(y + h - cy)),
      ];
    }
  }
  return out;
}

describe("hộp thân quái theo hình đang vẽ (mục 128)", () => {
  it("mỗi loài quái có đúng hộp đo được", () => {
    const measured = measure();
    const want = Object.fromEntries(
      MONSTERS.filter((m) => measured[m.id] !== undefined).map((m) => [m.id, measured[m.id]]),
    );
    if (process.env.GHI_HOP_THAN) {
      const rows = Object.entries(want).map(([k, v]) => `  ${k}: [${v!.join(", ")}],`);
      writeFileSync(
        new URL("./monster-box.ts", import.meta.url),
        "// Hộp phần nhìn thấy của quái quanh toạ độ máy chủ (tâm hình), mục 128: [nửa bề ngang, lên trên, xuống dưới] (px).\n" +
          "// SINH từ `client/public/packs/atlas-mot_*`: `GHI_HOP_THAN=1 npx vitest run shared/src/monster-box.test.ts`, đừng sửa tay.\n" +
          "export const MONSTER_BOX_PX: Readonly<Record<string, readonly [number, number, number]>> = {\n" +
          rows.join("\n") +
          "\n};\n",
      );
      return;
    }
    expect(Object.keys(want).length).toBeGreaterThan(100);
    expect(MONSTER_BOX_PX).toEqual(want);
  });
});
