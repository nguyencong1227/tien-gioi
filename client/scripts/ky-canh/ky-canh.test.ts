// Kỳ cảnh Thiên Môn Hạ (#2964): tệp khớp mã sinh, đảo không phủ lên chỗ người chơi tới được, lối lên nối liền, công tắc và lớp vẽ.
import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { getMap, onSkyIsland, T, TILE } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { WARN_DEPTH } from "../../src/gfx/fx/telegraph-layer";
import { ISLAND_SHADOW_DEPTH, LIP_MAX } from "../../src/gfx/ground/sky-island";
import { KY_CANH_APPROVED, kyCanhWanted } from "../../src/gfx/ky-canh/ky-canh-gate";
import { dangCua, KyCanhLayer, type KyCanhVat } from "../../src/gfx/ky-canh/ky-canh-layer";
import { DAO, O_CHU, VAT_DAT } from "./bo-cuc-thien-mon-ha";
import { run, sinh } from "./gen-ky-canh";

adoptTiledMapFiles();
const map = getMap("thien_mon_ha")!;
const { data, sheet } = sinh();
const { w: MW, h: MH } = map.def;

/** Ô người chơi tới được: loang từ trấn qua mọi ô đi được. */
const toi = (() => {
  // ô đảo / cầu (#2989) đi được NHỜ đảo: coi như chặn khi loang, để canh hình đảo không che đất liền người chơi vốn đi tới
  const chan = (i: number) =>
    onSkyIsland(map.def.id, i % MW, Math.floor(i / MW)) ||
    [T.Water, T.Tree, T.Rock].includes(map.tiles[i] as never);
  const seen = new Uint8Array(MW * MH);
  const q = [map.def.town.cy * MW + map.def.town.cx];
  seen[q[0]!] = 1;
  while (q.length) {
    const i = q.pop()!;
    for (const k of [i - 1, i + 1, i - MW, i + MW])
      if (k >= 0 && k < seen.length && !seen[k] && !chan(k)) {
        seen[k] = 1;
        q.push(k);
      }
  }
  return (x: number, y: number) => seen[y * MW + x] === 1;
})();

describe("tệp kỳ cảnh", () => {
  it("client/public/assets/ky-canh == bản sinh lại", () => {
    expect(run(true)).toEqual([]);
  });

  it("mọi vật có khung nằm trong tờ, khung không rỗng; tờ <= 1,2 MB bộ nhớ hình", () => {
    expect(data.w * data.h * 4).toBeLessThan(1.2 * 1024 * 1024);
    for (const m of data.vat) {
      const k = data.khung[m.v]!;
      expect(k, m.v).toBeDefined();
      for (const [x, y, w, h] of k.o) {
        expect(x >= 0 && y >= 0 && x + w <= data.w && y + h <= data.h, m.v).toBe(true);
        let dac = 0;
        for (let j = y; j < y + h; j++)
          for (let i = x; i < x + w; i++) if (sheet.alpha(i, j)) dac++;
        expect(dac, m.v).toBeGreaterThan(20);
      }
    }
  });
});

describe("chỗ đặt", () => {
  it("không điểm nào của đảo (mặt, gờ, vách) nằm trên ô người chơi tới được", () => {
    expect(toi(72, 40)).toBe(true); // đường lớn: phép loang không rỗng
    let nDao = 0;
    for (const m of data.vat.filter((v) => v.v.startsWith("dao_"))) {
      nDao++;
      const { neo, o } = data.khung[m.v]!;
      const [fx, fy, w, h] = o[0]!;
      const sai = new Set<string>();
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          if (!sheet.alpha(fx + i, fy + j)) continue;
          const tx = Math.floor((m.x + (i - neo[0]) * 2) / TILE);
          const ty = Math.floor((m.y + (j - neo[1]) * 2) / TILE);
          if (toi(tx, ty)) sai.add(`${tx},${ty}`);
        }
      expect([...sai], m.v).toEqual([]);
    }
    expect(nDao).toBe(DAO.length);
  });

  it("cổng trời không che ô nào người chơi tới được", () => {
    const m = data.vat.find((v) => v.v === "cong")!;
    const { neo, o } = data.khung.cong!;
    const [fx, fy, w, h] = o[0]!;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++)
        if (sheet.alpha(fx + i, fy + j) === 255)
          expect(
            toi(
              Math.floor((m.x + (i - neo[0]) * 2) / TILE),
              Math.floor((m.y + (j - neo[1]) * 2) / TILE),
            ),
          ).toBe(false);
  });

  it("bóng nằm dưới mọi cảnh báo đòn; mọi thứ khác xếp theo hàng như thực thể", () => {
    expect(ISLAND_SHADOW_DEPTH).toBeLessThan(WARN_DEPTH);
    expect(data.vat.filter((v) => v.z === "bong")).toHaveLength(DAO.length);
    for (const v of data.vat)
      if (v.z !== "bong") expect(Math.abs(v.z - v.y)).toBeLessThanOrEqual(120);
  });
});

describe("đảo đi lên được (mục 105)", () => {
  const dung = DAO.filter((d) => d.len.length > 0);
  it("ba đảo có mặt đứng được liền một khối, chỗ lên xuống nằm trên ô đứng được và hướng ra ngoài đảo", () => {
    expect(dung.map((d) => d.ten)).toEqual(["A", "B", "C"]);
    for (const d of dung) {
      const o = (x: number, y: number) => (O_CHU[d.luoi[y]?.[x] ?? " "] ?? null) !== null;
      const all = d.luoi
        .flatMap((h, y) => [...h].map((_, x) => [x, y] as const))
        .filter(([x, y]) => o(x, y));
      for (const h of d.luoi) expect(h).toHaveLength(d.luoi[0]!.length);
      const seen = new Set<string>([all[0]!.join()]);
      const q = [all[0]!];
      while (q.length) {
        const [x, y] = q.pop()!;
        for (const [a, b] of [
          [x - 1, y],
          [x + 1, y],
          [x, y - 1],
          [x, y + 1],
        ] as const)
          if (o(a, b) && !seen.has(`${a},${b}`)) {
            seen.add(`${a},${b}`);
            q.push([a, b]);
          }
      }
      expect(seen.size, d.ten).toBe(all.length);
      for (const g of d.len) {
        expect(o(g.x, g.y), `${d.ten} ${g.cach}`).toBe(true);
        if (g.dx || g.dy) expect(o(g.x + g.dx, g.y + g.dy), `${d.ten} ${g.cach}`).toBe(false);
      }
      expect(d.nhun[0], "đảo đứng được chỉ nhún rất nhẹ").toBeLessThanOrEqual(2);
    }
  });

  it("cầu xích bắt đầu ở mép đảo B và tới ô đất người chơi tới được", () => {
    const B = DAO.find((d) => d.ten === "B")!;
    const g = B.len.find((l) => l.cach === "cau")!;
    const m = data.vat.find((v) => v.v === "cau")!;
    const [, , w] = data.khung.cau!.o[0]!;
    const mep = (B.x + g.x + 1) * TILE;
    expect(m.x).toBeGreaterThan(mep - TILE);
    expect(m.x).toBeLessThanOrEqual(mep + LIP_MAX);
    expect(Math.floor(m.y / TILE)).toBe(B.y + g.y);
    expect(toi(Math.floor((m.x + w * 2) / TILE), Math.floor(m.y / TILE))).toBe(true);
  });

  it("bậc mây đi liền từ đảo B lên đảo A, mỗi bước chưa tới một ô", () => {
    const b = VAT_DAT.filter((v) => v.v === "bac_may");
    const A = DAO[0]!;
    const B = DAO[1]!;
    expect(B.y - b[0]!.y).toBeLessThan(1);
    expect(b.at(-1)!.y - (A.y + A.luoi.length)).toBeLessThan(1);
    for (let i = 1; i < b.length; i++)
      expect(Math.hypot(b[i]!.x - b[i - 1]!.x, b[i]!.y - b[i - 1]!.y)).toBeLessThan(1);
  });
});

describe("công tắc", () => {
  it("chưa duyệt thì chỉ `?kycanh=1` mới vẽ; bậc Thấp và bản đồ khác không bao giờ", () => {
    expect(KY_CANH_APPROVED).toEqual([]);
    expect(kyCanhWanted("", "thien_mon_ha", "high")).toBe(false);
    expect(kyCanhWanted("?kycanh=1", "thien_mon_ha", "high")).toBe(true);
    expect(kyCanhWanted("?kycanh=1", "thien_mon_ha", "mid")).toBe(true);
    expect(kyCanhWanted("?kycanh=0", "thien_mon_ha", "high")).toBe(false);
    expect(kyCanhWanted("?kycanh=1", "thien_mon_ha", "low")).toBe(false);
    for (const id of ["lac_ha", "constructor", ""])
      expect(kyCanhWanted("?kycanh=1", id, "high")).toBe(false);
  });

  it("WorldScene: dựng cùng lớp hình, chạy mỗi khung, gỡ khi đổi bản đồ", () => {
    const s = fs.readFileSync(new URL("../../src/scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(s).toContain("this.startKyCanh(id);");
    expect(s).toContain("this.kyCanh?.step(this.time.now, getQuality().reducedMotion);");
    const go = s.slice(s.indexOf("private destroyTiledVisual()"));
    expect(go.slice(0, go.indexOf("\n  }\n"))).toMatch(
      /groundSeq\+\+[\s\S]*this\.kyCanh\?\.destroy\(\)/,
    );
  });
});

describe("lớp vẽ", () => {
  const vat = (o: Partial<KyCanhVat>): KyCanhVat => ({ v: "a", x: 0, y: 0, z: 0, ...o });
  it("đảo nhún trong biên độ, bóng đứng yên trên đất, khung lặp vòng", () => {
    for (let t = 0; t < 20; t += 0.37) {
      const d = dangCua(vat({ nhun: [2, 7, 0], cap: 8 }), 6, t);
      expect(Math.abs(d.dy)).toBeLessThanOrEqual(2);
      expect(d.dx).toBe(0);
      expect(d.khung).toBe(Math.floor(t * 8) % 6);
      const b = dangCua(vat({ nhun: [6, 7, 0], z: "bong" }), 1, t);
      expect([b.dx, b.dy]).toEqual([0, 0]);
      expect(b.mo).toBeGreaterThan(0.8);
      expect(b.mo).toBeLessThanOrEqual(1);
    }
    expect(dangCua(vat({ nhun: [2, 8, 0] }), 1, 2).dy).toBeCloseTo(2);
  });

  function dung() {
    const ims: Record<string, unknown>[] = [];
    const xoa = vi.fn();
    const cam = { worldView: { x: 900, y: 300, right: 1700, bottom: 900 } };
    const tex = { has: () => false, add: vi.fn() };
    const scene = {
      textures: { get: () => tex, remove: xoa },
      cameras: { main: cam },
      add: {
        image: (x: number, y: number) => {
          const im: Record<string, unknown> = {
            x,
            y,
            getBounds: () => ({ x, y, right: x + 10, bottom: y + 10 }),
          };
          for (const f of [
            "setOrigin",
            "setScale",
            "setFlipX",
            "setDepth",
            "setAlpha",
            "setBlendMode",
            "setFrame",
            "destroy",
          ])
            im[f] = vi.fn(() => im);
          im.setPosition = vi.fn((a: number, b: number) => Object.assign(im, { x: a, y: b }));
          ims.push(im);
          return im;
        },
      },
    };
    return { l: new KyCanhLayer(scene as never, "k", data), ims, cam, xoa };
  }

  it("ngoài khung nhìn không đụng hình nào; giảm chuyển động thì đứng ở dáng gốc; gỡ thì huỷ hết hình và texture", () => {
    const { l, ims, cam, xoa } = dung();
    expect(l.count).toBe(data.vat.length);
    const goi = () =>
      ims.reduce((n, i) => n + (i.setPosition as ReturnType<typeof vi.fn>).mock.calls.length, 0);
    cam.worldView = { x: 3000, y: 2000, right: 3400, bottom: 2400 };
    l.step(1000, false);
    expect(goi()).toBe(0);
    cam.worldView = { x: 900, y: 300, right: 1700, bottom: 900 };
    l.step(1000, false);
    expect(ims.some((im, i) => im.y !== data.vat[i]!.y)).toBe(true);
    l.step(1100, true);
    ims.forEach((im, i) => expect([im.x, im.y]).toEqual([data.vat[i]!.x, data.vat[i]!.y]));
    const n = goi();
    l.step(1200, true);
    expect(goi()).toBe(n);
    l.destroy();
    for (const im of ims) expect(im.destroy).toHaveBeenCalledTimes(1);
    expect(xoa).toHaveBeenCalledWith("k");
  });
});
