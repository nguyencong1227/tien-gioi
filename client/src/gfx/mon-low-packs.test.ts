// Gói khung tĩnh của bậc Thấp (#3720): loài có tranh ở gói nhiều khung thì bậc Thấp cũng phải có tranh của chính nó, không mượn con khác.
import fs from "node:fs";
import zlib from "node:zlib";
import { MONSTERS, getMap } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { MON_ONE_SHOT, monAnimKey } from "./anim/mon-anim";
import { MOTION_PACKS, motionPacksToRelease } from "./anim/mon-motion-pack";
import {
  ALL_ATLAS_PACKS,
  LOW_ATLAS_PACKS,
  MONSTER_ATLAS_PACKS,
  type AnimsLike,
  monAtlasKey,
  packOfKind,
  packsOfMap,
  releaseMonsterAtlas,
} from "./atlas-overlay";

interface Khung {
  frame: { x: number; y: number; w: number; h: number };
  spriteSourceSize: { x: number; y: number };
  sourceSize: { w: number; h: number };
}
const khungCua = (json: string) =>
  (
    JSON.parse(fs.readFileSync(new URL(`../../public/packs/${json}`, import.meta.url), "utf8")) as {
      frames: Record<string, Khung>;
    }
  ).frames;
const HAU_TO = [
  "",
  "-0",
  "-1",
  ...Object.values(MON_ONE_SHOT).flatMap((s) => s.frames.map((n) => `-${n}`)),
];
const TRANG_THAI = Object.keys(MON_ONE_SHOT) as Array<keyof typeof MON_ONE_SHOT>;
const KHUNG_TINH = new URL("../../scripts/quai-khung/khung-tinh.mjs", import.meta.url).href;
const { khungTinh } = (await import(KHUNG_TINH)) as {
  khungTinh(id: string, hauTo: string): { w: number; h: number; data: Uint8ClampedArray };
};
/** Điểm ảnh PNG RGBA 8 bit, bộ lọc None (bộ mã hoá của `gen-assets.mjs`). */
function giaiMa(b: Buffer) {
  const idat: Buffer[] = [];
  for (let o = 8; o < b.length; o += 12 + b.readUInt32BE(o))
    if (b.toString("ascii", o + 4, o + 8) === "IDAT")
      idat.push(b.subarray(o + 8, o + 8 + b.readUInt32BE(o)));
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const w = b.readUInt32BE(16);
  return (x: number, y: number, n: number) => {
    const i = y * (w * 4 + 1) + 1 + x * 4;
    return raw.subarray(i, i + n * 4);
  };
}
const VIEN = packOfKind("vien_tinh_anh")!;

describe("bậc Thấp vẽ đúng con vật", () => {
  it("mọi loài khai `art.like` mà đã có tranh nhiều khung đều thuộc một gói khung tĩnh", () => {
    const coTranh = new Set(MOTION_PACKS.flatMap((p) => p.kinds));
    const muon = MONSTERS.filter((m) => m.art && coTranh.has(m.id));
    expect(muon.length).toBeGreaterThanOrEqual(41);
    expect(muon.filter((m) => !packOfKind(m.id)).map((m) => m.id)).toEqual([]);
  });

  it("gói client suy ra trùng bảng đầy đủ mà công cụ đóng gói và ngân sách đọc", () => {
    const bang = JSON.parse(
      fs.readFileSync(new URL("./mon-low-packs.json", import.meta.url), "utf8"),
    ) as Array<{ name: string; maps: string[]; kinds: string[] }>;
    const gon = (
      ds: ReadonlyArray<{ name: string; maps: readonly string[]; kinds: readonly string[] }>,
    ) => ds.map((p) => ({ name: p.name, maps: [...p.maps], kinds: [...p.kinds].sort() }));
    expect(gon(LOW_ATLAS_PACKS)).toEqual(gon(bang));
  });

  it("gói có đủ mười khung mỗi loài, cỡ khung bằng bản nhiều khung, không loài thừa", () => {
    for (const p of LOW_ATLAS_PACKS) {
      const f = khungCua(p.json);
      expect(Object.keys(f).sort(), p.name).toEqual(
        p.kinds.flatMap((k) => HAU_TO.map((h) => `mon-${k}${h}`)).sort(),
      );
      for (const k of p.kinds) {
        const mot = MOTION_PACKS.find((m) => m.kinds.includes(k))!;
        const goc = Object.entries(khungCua(mot.json)).find(([n]) => n.startsWith(`mon-${k}-`))![1];
        for (const h of HAU_TO)
          expect(f[`mon-${k}${h}`]!.sourceSize, k + h).toEqual(goc.sourceSize);
      }
    }
  });

  it("từng điểm ảnh lấy từ bản nhiều khung ĐÃ DUYỆT, không phải bản vẽ khác", () => {
    for (const p of LOW_ATLAS_PACKS) {
      const f = khungCua(p.json);
      const doc = giaiMa(
        fs.readFileSync(new URL(`../../public/packs/${p.image}`, import.meta.url)),
      );
      for (const k of p.kinds)
        for (const h of HAU_TO.slice(1)) {
          const { frame: o, spriteSourceSize: le } = f[`mon-${k}${h}`]!;
          const goc = khungTinh(k, h.slice(1));
          const lech = Array.from({ length: o.h }, (_, y) => y).filter((y) => {
            const i = ((le.y + y) * goc.w + le.x) * 4;
            return !doc(o.x, o.y + y, o.w).equals(Buffer.from(goc.data.subarray(i, i + o.w * 4)));
          });
          expect(lech, `${k}${h}: hàng lệch`).toEqual([]);
        }
    }
  });

  it("mỗi bản đồ khai gói nhiều khung của loài thì cũng khai gói khung tĩnh; loài không nằm ở hai gói", () => {
    for (const p of LOW_ATLAS_PACKS) {
      expect(p.lowOnly).toBe(true);
      for (const id of p.maps) {
        expect(getMap(id), id).toBeDefined();
        expect(packsOfMap(id)).toContain(p);
      }
      for (const m of MOTION_PACKS.filter((x) => x.kinds.some((k) => p.kinds.includes(k))))
        expect(p.maps, m.name).toEqual(expect.arrayContaining([...m.maps]));
    }
    const all = [...MONSTER_ATLAS_PACKS, ...LOW_ATLAS_PACKS].flatMap((p) => p.kinds);
    expect(new Set(all).size).toBe(all.length);
    expect(MONSTER_ATLAS_PACKS.some((p) => p.lowOnly)).toBe(false);
  });
});

describe("gỡ gói khi sang bản đồ khác", () => {
  it("giữ gói bản đồ đang đứng và gói có quái còn sống, gỡ phần còn lại", () => {
    const con = (map: string, live: string[] = []) =>
      LOW_ATLAS_PACKS.filter(
        (p) => !motionPacksToRelease(LOW_ATLAS_PACKS, map, new Set(live)).includes(p),
      );
    expect(con("lac_ha")).toEqual([]);
    expect(con("linh_vien_son")).toEqual([VIEN]);
    expect(con("arena_linh_vien_son")).toEqual([VIEN]);
    expect(con("lac_ha", ["vien_tinh_anh"])).toEqual([VIEN]);
  });

  it("gỡ texture và trả hoạt ảnh về atlas chính, không để hoạt ảnh trỏ vào texture đã gỡ", () => {
    const store = new Set(["atlas", VIEN.key]);
    const textures = {
      exists: (k: string) => store.has(k),
      get: () => ({ has: () => true }),
      remove: (k: string) => store.delete(k),
    };
    const song = new Map<string, string[]>(
      VIEN.kinds.flatMap((k) =>
        [`mon-${k}-move`, ...TRANG_THAI.map((t) => monAnimKey(k, t))].map(
          (key) => [key, [VIEN.key]] as [string, string[]],
        ),
      ),
    );
    const anims: AnimsLike = {
      exists: (k) => song.has(k),
      remove: (k) => song.delete(k),
      create: (c) =>
        song.set(
          c.key,
          c.frames.map((f) => f.key),
        ),
    };
    expect(monAtlasKey(textures, "atlas", "vien_tinh_anh", "mon-vien_tinh_anh")).toBe(VIEN.key);
    expect(releaseMonsterAtlas({ textures, anims }, VIEN, "atlas")).toBe(true);
    expect(store.has(VIEN.key)).toBe(false);
    expect(song.size).toBe(VIEN.kinds.length * (1 + TRANG_THAI.length));
    expect(new Set([...song.values()].flat())).toEqual(new Set(["atlas"]));
    expect(monAtlasKey(textures, "atlas", "vien_tinh_anh", "mon-vien_tinh_anh")).toBe("atlas");
    expect(releaseMonsterAtlas({ textures, anims }, VIEN, "atlas")).toBe(false);
  });
});

describe("nối trong WorldScene", () => {
  const ma = fs.readFileSync(new URL("../scenes/WorldScene.ts", import.meta.url), "utf8");
  const than = (ten: string) => {
    const i = ma.indexOf(`  private ${ten}(`);
    expect(i, ten).toBeGreaterThan(0);
    return ma.slice(i, ma.indexOf("\n  }\n", i));
  };

  it("chỉ bậc Thấp xin gói; hạ bậc giữa chừng thì xin ngay", () => {
    expect(than("wantMonsterPack")).toContain(
      "if (pack.lowOnly && motionTierAllowed(getQuality().tier)) return;",
    );
    const doi = than("syncMotionTier");
    expect(doi.indexOf("this.wantMonsterPack(pack)")).toBeGreaterThan(
      doi.indexOf("if (allowed) return;"),
    );
  });

  it("gói bậc Thấp đi cùng đường gỡ với mọi atlas quái (thứ tự gọi: `mon-motion-wiring.test.ts`)", () => {
    expect(ALL_ATLAS_PACKS).toEqual([...MONSTER_ATLAS_PACKS, ...LOW_ATLAS_PACKS]);
    expect(ma).toContain("list: readonly MonsterAtlasPack[] = ALL_ATLAS_PACKS");
  });

  it("chỉ nhuộm màu khi đang mượn khung của atlas chính; đổi texture trước rồi mới tính màu", () => {
    expect(than("resetMonTint")).toContain("e.sprite.texture.key === ATLAS_KEY");
    for (const ten of ["applyMonsterPack", "detachMotion"]) {
      const t = than(ten);
      expect(t.indexOf("this.resetMonTint(e)"), ten).toBeGreaterThan(t.indexOf("setTexture("));
    }
  });
});
