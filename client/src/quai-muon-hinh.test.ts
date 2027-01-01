// Quái MƯỢN HÌNH (`MonsterKind.art`, mục 83 / 82, A4, docs/COT_TRUYEN.md mục 11.5): bí danh khung ở `textures.ts`, kiểm cấu trúc ở `shared/src/monster-art.ts`.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MONSTERS, MONSTER_BY_ID, monsterArtViolations, type MonsterKind } from "@tien-gioi/shared";
import atlas from "../public/assets/atlas.json";
import { aliasMonsterFrames, type AliasAtlas } from "./gfx/monster-alias";

interface Cut {
  cutX: number;
  cutY: number;
  cutWidth: number;
  cutHeight: number;
}

/** Atlas giả dựng từ `atlas.json` THẬT (khung nào cũng có ô ảnh thật), ghi lại mọi khung `add`. */
function fakeAtlas(frames: Record<string, Cut>): AliasAtlas & { added: Record<string, Cut> } {
  const added: Record<string, Cut> = {};
  return {
    added,
    getFrameNames: () => Object.keys(frames),
    has: (n) => n in frames || n in added,
    get: (n) => frames[n] ?? added[n],
    add: (name, _i, x, y, w, h) => {
      added[name] = { cutX: x, cutY: y, cutWidth: w, cutHeight: h };
    },
  };
}
const REAL: Record<string, Cut> = Object.fromEntries(
  Object.entries(
    (atlas as { frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }> })
      .frames,
  ).map(([k, v]) => [
    k,
    { cutX: v.frame.x, cutY: v.frame.y, cutWidth: v.frame.w, cutHeight: v.frame.h },
  ]),
);

const base = MONSTERS[0]!;
const mk = (id: string, art?: MonsterKind["art"]): MonsterKind => ({
  ...base,
  id,
  ...(art ? { art } : {}),
});

describe("aliasMonsterFrames: khung bí danh cho quái mượn hình", () => {
  it("dựng đủ mọi khung `mon-<like>*` thành `mon-<id>*`, trỏ CÙNG ô ảnh (không ảnh mới)", () => {
    const tex = fakeAtlas(REAL);
    const n = aliasMonsterFrames(tex, [
      base,
      mk("ho_thu_nghiem", { like: base.id, tint: 0xffaa88 }),
    ]);
    const likeFrames = Object.keys(REAL).filter(
      (k) => k === `mon-${base.id}` || k.startsWith(`mon-${base.id}-`),
    );
    expect(likeFrames.length).toBeGreaterThanOrEqual(10); // khung đi, đánh, bị đánh, gục của quái thật
    expect(n).toBe(likeFrames.length);
    for (const k of likeFrames) {
      const alias = `mon-ho_thu_nghiem${k.slice(`mon-${base.id}`.length)}`;
      expect(tex.added[alias], alias).toEqual(REAL[k]);
    }
  });

  it("quái KHÔNG mượn hình thì không đụng gì; tự mượn chính mình / `like` không có khung thì bỏ qua (rơi về ảnh dự phòng)", () => {
    const tex = fakeAtlas(REAL);
    expect(aliasMonsterFrames(tex, [base, mk("a")])).toBe(0);
    expect(aliasMonsterFrames(tex, [mk("b", { like: "b" })])).toBe(0);
    expect(aliasMonsterFrames(tex, [mk("c", { like: "khong_co_tranh" })])).toBe(0);
    expect(Object.keys(tex.added)).toEqual([]);
  });

  it("khung đã có (tranh riêng, hoặc gọi lần hai) giữ nguyên, không ghi đè và không thêm lần nữa", () => {
    const tex = fakeAtlas(REAL);
    const own = Object.keys(REAL).find(
      (k) => k.startsWith("mon-") && k !== `mon-${base.id}` && /^mon-[a-z_]+-0$/.test(k),
    )!;
    const ownId = own.slice(4, -2);
    const m = mk(ownId, { like: base.id });
    const before = REAL[own];
    aliasMonsterFrames(tex, [m]);
    expect(tex.added[own]).toBeUndefined(); // đã có khung riêng `mon-<ownId>-0`: không ghi đè
    expect(REAL[own]).toBe(before);
    const first = aliasMonsterFrames(tex, [mk("lan_hai", { like: base.id })]);
    expect(first).toBeGreaterThan(0);
    expect(aliasMonsterFrames(tex, [mk("lan_hai", { like: base.id })])).toBe(0);
  });

  it("so khớp tên khung CHÍNH XÁC: mượn `lang` không kéo theo khung của `lang_vuong`", () => {
    const frames: Record<string, Cut> = {
      "mon-lang": { cutX: 3, cutY: 5, cutWidth: 4, cutHeight: 6 },
      "mon-lang-0": { cutX: 3, cutY: 5, cutWidth: 4, cutHeight: 6 }, // KHÔNG vuông: đổi chỗ rộng / cao là bắt được
      "mon-lang_vuong-0": { cutX: 9, cutY: 9, cutWidth: 8, cutHeight: 8 },
    };
    const tex = fakeAtlas(frames);
    aliasMonsterFrames(tex, [mk("cao", { like: "lang" })]);
    expect(Object.keys(tex.added).sort()).toEqual(["mon-cao", "mon-cao-0"]);
    // ô ảnh đúng từng số (cả rộng lẫn cao), không chỉ đúng tên khung
    expect(tex.added["mon-cao-0"]).toEqual({ cutX: 3, cutY: 5, cutWidth: 4, cutHeight: 6 });
  });
});

describe("quái mượn hình trong bảng thật", () => {
  it("bảng thật qua bộ kiểm `monsterArtViolations` (hiện chưa quái nào mượn; thêm quái mượn thì `like` phải có tranh thật trong atlas)", () => {
    expect(monsterArtViolations()).toEqual([]);
    for (const m of MONSTERS) {
      if (!m.art) continue;
      expect(
        REAL[`mon-${m.art.like}-0`],
        `${m.id} mượn ${m.art.like}: thiếu khung mon-${m.art.like}-0`,
      ).toBeDefined();
      expect(MONSTER_BY_ID[m.art.like]?.art, `${m.id}: like không được cũng mượn`).toBeUndefined();
    }
  });
});

/**
 * Canh DÂY `resetMonTint` ở `WorldScene.ts` (đọc nguồn, nit của B ở #2046): ai sửa vòng sinh quái / vòng gồng của trùm sau này mà làm mất màu nhuộm riêng
 * của quái mượn hình (`art.tint`) thì ca này đỏ, không để mất lặng lẽ. Chrome thật đã kiểm hành vi (xem thân PR #2046); đây chỉ giữ dây nối khỏi bị gỡ.
 */
describe("dây resetMonTint ở WorldScene", () => {
  const src = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");
  /** Từ `marker` tới khai báo hàm kế tiếp (cùng cấp lề), để soi đúng thân hàm. */
  const region = (marker: string): string => {
    const at = src.indexOf(marker);
    expect(at, `không thấy "${marker}"`).toBeGreaterThanOrEqual(0);
    const next = src.indexOf("\n  private ", at + marker.length);
    return src.slice(at, next < 0 ? undefined : next);
  };

  it("hàm resetMonTint có đúng một khai báo, đọc art.tint của MonsterKind và setTint / clearTint", () => {
    expect(src.match(/private resetMonTint\(/g)).toHaveLength(1);
    const body = region("private resetMonTint(");
    expect(body).toContain("MONSTER_BY_ID[e.monKind]?.art?.tint");
    expect(body).toContain("e.sprite.clearTint()");
    expect(body).toContain("e.sprite.setTint(tint)");
  });

  it("gọi lúc sinh quái (ngay sau khi gán monKind)", () => {
    expect(src).toMatch(/e\.monKind = m\.kind;\s*\n\s*this\.resetMonTint\(e\);/);
  });

  it("gọi khi trùm gục giữa lúc gồng (bossGlow về 0)", () => {
    expect(src).toMatch(/e\.bossGlow = 0;\s*\n\s*this\.resetMonTint\(e\);/);
  });

  it("quái đang vẽ bằng gói nhiều khung (hình riêng) thì không nhuộm; gắn / gỡ gói đều đặt lại màu (#2824)", () => {
    expect(region("private resetMonTint(")).toContain(
      "e.monKind && !e.motion && e.sprite.texture.key === ATLAS_KEY",
    );
    expect(region("private attachMotion(")).toContain("this.resetMonTint(e);");
    expect(region("private detachMotion(")).toContain("this.resetMonTint(e);");
  });

  it("gọi khi hết ánh gồng ở bossPose, và bossPose không clearTint trần", () => {
    const body = region("private bossPose(");
    expect(body).toContain("if (step === 0) this.resetMonTint(e);");
    expect(body).not.toContain("clearTint");
  });

  it("vòng đồng bộ quái không clearTint trần (chỉ đi qua resetMonTint)", () => {
    const body = region("this.state.monsters.forEach((m: any, id: string) => {");
    expect(body).not.toContain("clearTint()");
  });
});
