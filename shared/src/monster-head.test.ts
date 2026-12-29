import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MONSTERS } from "./game";
import { MONSTER_HEAD_PX } from "./monster-head";

const packs = new URL("../../client/public/packs/", import.meta.url);

/** Đo từ gói hình nhiều khung: khung đã cắt viền nên `spriteSourceSize.y` là hàng đục đầu tiên trong ô. */
function measure(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const dir of readdirSync(packs).filter((d) => d.startsWith("atlas-mot_"))) {
    const atlas = JSON.parse(readFileSync(new URL(`${dir}/atlas.json`, packs), "utf8"));
    const frames: [string, any][] = Array.isArray(atlas.frames)
      ? atlas.frames.map((f: any) => [f.filename, f])
      : Object.entries(atlas.frames ?? atlas.textures[0].frames);
    for (const [name, f] of frames) {
      const kind = /^mon-([a-z0-9_]+)-idle-\d+$/.exec(name)?.[1];
      if (!kind) continue;
      const head = Math.round(f.sourceSize.h / 2 - f.spriteSourceSize.y);
      out[kind] = Math.max(out[kind] ?? 0, head);
    }
  }
  return out;
}

describe("chiều cao thân quái trên tâm (mục 128)", () => {
  it("mỗi loài quái có đúng số đo được từ hình đang vẽ", () => {
    const measured = measure();
    const want = Object.fromEntries(
      MONSTERS.filter((m) => measured[m.id] !== undefined).map((m) => [m.id, measured[m.id]]),
    );
    expect(Object.keys(want).length).toBeGreaterThan(100);
    expect(MONSTER_HEAD_PX).toEqual(want);
  });
});
