import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error mô-đun vẽ .mjs không có khai báo kiểu
import { VAT_NHO } from "../../../scripts/vat-the/vat-nho.mjs";
import { HALO_ART, haloArt, MARK_FRAMES, marksToLoad, QUEST_ART } from "./mark-art";
import { nuaKhung } from "../strip-sheet";
import { loadMarkSheets, markKey, wearMark } from "./mark-sheet";

const ROOT = path.resolve(import.meta.dirname, "../../../..");
const all = marksToLoad(false).arts;
type Ve = {
  w: number;
  h: number;
  neo: number[];
  bac?: number;
  dong_tac: { khung: number; ms: number }[];
};

describe("dấu nhiệm vụ và quầng đồ rơi: dữ liệu (#2941)", () => {
  it("cỡ, điểm neo, nhịp và bậc hiếm khớp tờ đã duyệt", () => {
    for (const a of all) {
      const v = (VAT_NHO as Record<string, Ve>)[a.id.toUpperCase()]!;
      expect([a.w, a.h, a.ax, a.ay, a.ms], a.id).toEqual([v.w, v.h, ...v.neo, v.dong_tac[0]!.ms]);
      expect(v.dong_tac[0]!.khung).toBe(MARK_FRAMES);
    }
    HALO_ART.forEach((a, r) =>
      expect((VAT_NHO as Record<string, Ve>)[a.id.toUpperCase()]!.bac).toBe(r),
    );
    expect([QUEST_ART["!"].id, QUEST_ART["?"].id]).toEqual(["vt-08", "vt-09"]);
  });

  it("tệp trong game giống từng byte tờ đã duyệt, không thừa tệp", () => {
    const dir = path.join(ROOT, "client/public/assets/dau");
    expect(fs.readdirSync(dir).sort()).toEqual(all.map((a) => `${a.id}.png`).sort());
    for (const a of all) {
      const f = fs.readFileSync(path.join(dir, `${a.id}.png`));
      const t = path.join(ROOT, "docs/art/tu-lam", a.id.toUpperCase(), "T.png");
      expect(f.equals(fs.readFileSync(t)), a.id).toBe(true);
      expect([f.readUInt32BE(16), f.readUInt32BE(20)]).toEqual([a.w * MARK_FRAMES, a.h]);
    }
  });

  it("phần khung giữ trong bộ nhớ không cắt mất điểm nào của hình, và quầng thật sự gọn hơn tờ", () => {
    const ve = VAT_NHO as Record<string, { ve: (k: number) => { data: Uint8ClampedArray } }>;
    for (const a of all)
      for (let k = 0; k < MARK_FRAMES; k++) {
        const { data } = ve[a.id.toUpperCase()]!.ve(k);
        for (let y = 0; y < a.h; y++)
          for (let x = 0; x < a.w; x++)
            if (data[(y * a.w + x) * 4 + 3]! > 0)
              expect(y >= a.top && y < a.top + a.rows, `${a.id} khung ${k} hàng ${y}`).toBe(true);
      }
    const giu = HALO_ART.reduce((t, a) => t + a.rows, 0);
    expect(giu / HALO_ART.reduce((t, a) => t + a.h, 0)).toBeLessThan(0.6);
  });

  it("đặt vào sprite: điểm neo đúng chỗ dù khung đã cắt hàng trống", () => {
    for (const a of all) {
      const spr = { setTexture: () => spr, setOrigin: vi.fn(() => spr), play() {}, stop() {} };
      wearMark(spr as never, a, "k", true);
      const [ox, oy] = spr.setOrigin.mock.calls[0]! as unknown as [number, number];
      expect(ox * a.w).toBeCloseTo(a.ax);
      expect(oy * a.rows + a.top).toBeCloseTo(a.ay);
    }
  });

  it("đồ lạ hoặc độ hiếm hỏng dùng quầng bậc 0", () => {
    expect(haloArt(4).id).toBe("vt-14");
    for (const r of [undefined, -1, 1.5]) expect(haloArt(r).id).toBe("vt-10");
  });
});

describe("dấu nhiệm vụ và quầng: nạp tờ", () => {
  afterEach(() => vi.unstubAllGlobals());

  function gia(bad = "") {
    const urls: string[] = [];
    vi.stubGlobal(
      "Image",
      class {
        src = "";
        width = 0;
        height = 0;
        async decode() {
          urls.push(this.src);
          if (bad && this.src.includes(bad)) throw new Error("mạng");
          const a = all.find((x) => this.src === `/assets/dau/${x.id}.png`)!;
          this.width = a.w * MARK_FRAMES;
          this.height = a.h;
        }
      },
    );
    const tex = new Map<string, number>();
    const cat = new Map<string, [number, number]>();
    const anims = new Map<string, { frames: unknown[]; frameRate: number }>();
    const scene = {
      textures: {
        exists: (k: string) => tex.has(k),
        createCanvas: (k: string, w: number) => {
          tex.set(k, w);
          const context = {
            drawImage: (_i: unknown, _x: number, y: number, _w: number, h: number) =>
              cat.set(k, [y, h]),
          };
          return { context, add() {}, refresh() {} };
        },
      },
      anims: {
        create: (c: { key: string; frames: unknown[]; frameRate: number }) => anims.set(c.key, c),
      },
    };
    return { scene: scene as never, tex, cat, anims, urls };
  }

  it("bậc thường nạp đủ bảy tờ, gọi lại không tải lại", async () => {
    const g = gia();
    await loadMarkSheets(g.scene, false, () => true);
    expect(g.tex.size).toBe(7);
    for (const a of all) expect(g.cat.get(`dau:${a.id}`), a.id).toEqual([a.top, a.rows]);
    expect(markKey(g.scene, haloArt(3))).toBe("dau:vt-13");
    await loadMarkSheets(g.scene, false, () => true);
    expect(g.urls).toHaveLength(7);
  });

  it("bậc Thấp chỉ nạp hai dấu, nửa số khung, cùng tốc độ", async () => {
    const g = gia();
    await loadMarkSheets(g.scene, true, () => true);
    expect([...g.tex.keys()]).toEqual(["dau:vt-08:thap", "dau:vt-09:thap"]);
    expect(g.tex.get("dau:vt-08:thap")).toBe((28 * MARK_FRAMES) / 2);
    const an = g.anims.get("dau:vt-08:thap")!;
    expect(an.frames.length / an.frameRate).toBeCloseTo((MARK_FRAMES * 110) / 1000);
    expect(markKey(g.scene, QUEST_ART["!"])).toBe("dau:vt-08:thap");
    expect(markKey(g.scene, haloArt(0))).toBeNull();
  });

  it("bậc Vừa nạp đủ bảy tờ, nửa số khung, cùng tốc độ; chỉ bậc Thấp và Vừa giảm khung", async () => {
    expect((["low", "mid", "high", "ultra"] as const).map(nuaKhung)).toEqual([
      true,
      true,
      false,
      false,
    ]);
    const g = gia();
    await loadMarkSheets(g.scene, false, () => true, true);
    expect(g.tex.size).toBe(7);
    for (const a of all) {
      const k = markKey(g.scene, a)!;
      expect(g.tex.get(k), a.id).toBe((a.w * MARK_FRAMES) / 2);
      const an = g.anims.get(k)!;
      expect(an.frames.length / an.frameRate).toBeCloseTo((MARK_FRAMES * a.ms) / 1000);
    }
  });

  it("cảnh thật truyền đúng cờ nửa khung cho cả dấu lẫn cổng", () => {
    const src = fs.readFileSync(path.join(ROOT, "client/src/scenes/WorldScene.ts"), "utf8");
    expect(src).toMatch(
      /const nua = nuaKhung\(getQuality\(\)\.tier\);\s+void loadMarkSheets\([^;]*, nua\);/,
    );
    expect(src).toMatch(
      /loadPortalSheet\(this, this\.map\.def\.id, nuaKhung\(getQuality\(\)\.tier\), alive\)/,
    );
  });

  it("đổi từ bậc Thấp lên bậc cao: chỉ nạp thêm năm quầng, hai dấu dùng tiếp tờ đang có", async () => {
    const g = gia();
    await loadMarkSheets(g.scene, true, () => true);
    await loadMarkSheets(g.scene, false, () => true);
    expect(g.tex.size).toBe(7);
    expect(markKey(g.scene, QUEST_ART["?"])).toBe("dau:vt-09:thap");
    expect(markKey(g.scene, haloArt(4))).toBe("dau:vt-14");
  });

  it("một tờ lỗi mạng không chặn các tờ khác; cảnh đã đóng thì không dựng gì", async () => {
    const g = gia("vt-12");
    await loadMarkSheets(g.scene, false, () => true);
    expect(g.tex.size).toBe(6);
    expect(markKey(g.scene, haloArt(2))).toBeNull();
    const h = gia();
    await loadMarkSheets(h.scene, false, () => false);
    expect(h.tex.size).toBe(0);
  });

  it("hai lượt nạp chồng nhau chỉ dựng mỗi tờ một lần", async () => {
    const g = gia();
    let n = 0;
    const s = g.scene as unknown as {
      textures: { createCanvas: (k: string, w: number) => unknown };
    };
    const cu = s.textures.createCanvas;
    s.textures.createCanvas = (k, w) => (n++, cu(k, w));
    await Promise.all([1, 2].map(() => loadMarkSheets(g.scene, false, () => true)));
    expect(n).toBe(7);
  });
});
