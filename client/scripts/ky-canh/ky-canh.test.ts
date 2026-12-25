// Kỳ cảnh Thiên Môn Hạ (#2964): tệp khớp mã sinh, đảo không phủ lên chỗ người chơi tới được, lối lên nối liền, công tắc và lớp vẽ.
import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { getMap, T, TILE } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { WARN_DEPTH } from "../../src/gfx/fx/telegraph-layer";
import { ISLAND_SHADOW_DEPTH, LIP_MAX } from "../../src/gfx/ground/sky-island";
import { KY_CANH_APPROVED, KY_CANH_MAPS, kyCanhWanted } from "../../src/gfx/ky-canh/ky-canh-gate";
import {
  DAT_DEPTH,
  dangCua,
  KyCanhLayer,
  type KyCanhVat,
} from "../../src/gfx/ky-canh/ky-canh-layer";
import { O_CHU } from "./bo-cuc";
import { BAN_DO, run, sinh } from "./gen-ky-canh";

adoptTiledMapFiles();
const MAPS = Object.keys(BAN_DO);
const SINH = new Map(MAPS.map((id) => [id, sinh(id)]));
const { data } = SINH.get("thien_mon_ha")!;
const { DAO, VAT_DAT } = BAN_DO.thien_mon_ha!;

/** Ô người chơi tới được: loang từ trấn qua mọi ô đi được. */
function loang(id: string): (x: number, y: number) => boolean {
  const map = getMap(id)!;
  const { w, h, town } = map.def;
  const chan = (i: number) => [T.Water, T.Tree, T.Rock].includes(map.tiles[i] as never);
  const seen = new Uint8Array(w * h);
  const q = [town.cy * w + town.cx];
  seen[q[0]!] = 1;
  while (q.length) {
    const i = q.pop()!;
    for (const k of [i - 1, i + 1, i - w, i + w])
      if (k >= 0 && k < seen.length && !seen[k] && !chan(k)) {
        seen[k] = 1;
        q.push(k);
      }
  }
  return (x, y) => seen[y * w + x] === 1;
}
const toi = loang("thien_mon_ha");

describe("tệp kỳ cảnh", () => {
  it("client/public/assets/ky-canh == bản sinh lại; công tắc biết đúng các bản đồ đã làm", () => {
    expect(run(true)).toEqual([]);
    expect([...KY_CANH_MAPS].sort()).toEqual([...MAPS].sort());
  });

  it.each(MAPS)(
    "%s: mọi vật có khung nằm trong tờ, khung không rỗng; tờ <= 1,2 MB bộ nhớ hình",
    (id) => {
      const { data, sheet } = SINH.get(id)!;
      expect(data.w * data.h * 4).toBeLessThan(1.2 * 1024 * 1024);
      for (const m of data.vat) {
        const k = data.khung[m.v]!;
        expect(k, m.v).toBeDefined();
        if (m.vong) expect(k.o, "vật bay vòng cần 16 hướng").toHaveLength(16);
        for (const [x, y, w, h] of k.o) {
          expect(x >= 0 && y >= 0 && x + w <= data.w && y + h <= data.h, m.v).toBe(true);
          let dac = 0;
          for (let j = y; j < y + h; j++)
            for (let i = x; i < x + w; i++) if (sheet.alpha(i, j)) dac++;
          expect(dac, m.v).toBeGreaterThan(20);
        }
      }
    },
  );
});

/** Vật được phép vươn ra ô đi được: cầu / kiếm làm lối lên từ bờ, và mây, sương, xích, vầng sáng. */
const NOI_BO = new Set(["cau", "kiem_bay", "may_lon", "may_nho", "suong", "vang", "xich"]);

describe("chỗ đặt", () => {
  it.each(MAPS)(
    "%s: không điểm đặc nào của vật đứng (đảo, cổng, kiếm...) nằm trên ô người chơi tới được",
    (id) => {
      const den = loang(id);
      const { town } = getMap(id)!.def;
      expect(den(town.cx, town.cy - town.r - 2), "phép loang không rỗng").toBe(true);
      const { data, sheet } = SINH.get(id)!;
      let n = 0;
      for (const m of data.vat) {
        if (typeof m.z !== "number" || NOI_BO.has(m.v)) continue;
        n++;
        const { neo, o } = data.khung[m.v]!;
        const [fx, fy, w, h] = o[0]!;
        const sai = new Set<string>();
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            if (sheet.alpha(fx + (m.lat ? w - 1 - i : i), fy + j) < 255) continue;
            const tx = Math.floor((m.x + (i - (m.lat ? w - neo[0] : neo[0])) * 2) / TILE);
            const ty = Math.floor((m.y + (j - neo[1]) * 2) / TILE);
            if (den(tx, ty)) sai.add(`${tx},${ty}`);
          }
        expect([...sai], `${m.v} ở ${m.x / TILE},${m.y / TILE}`).toEqual([]);
      }
      expect(n).toBeGreaterThan(10);
    },
  );

  it.each(MAPS)(
    "%s: bóng và hình sát đất nằm dưới mọi cảnh báo đòn; mọi thứ khác xếp theo hàng như thực thể",
    (id) => {
      const { data } = SINH.get(id)!;
      expect(ISLAND_SHADOW_DEPTH).toBeLessThan(WARN_DEPTH);
      expect(DAT_DEPTH).toBeLessThan(ISLAND_SHADOW_DEPTH);
      expect(data.vat.filter((v) => v.z === "bong")).toHaveLength(BAN_DO[id]!.DAO.length);
      for (const v of data.vat)
        if (typeof v.z === "number" && !v.vong)
          expect(Math.abs(v.z - v.y)).toBeLessThanOrEqual(120);
    },
  );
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
    // đổi bậc giữa chừng: xuống bậc Thấp thì gỡ
    expect(s.slice(s.indexOf("onQualityChange(() => {"))).toMatch(/^[^}]*this\.syncKyCanh\(\);/);
    const doi = s.slice(s.indexOf("private syncKyCanh()"));
    expect(doi.slice(0, doi.indexOf("\n  }\n"))).toMatch(
      /if \(!muon\) \{\s*this\.kyCanh\?\.destroy\(\)/,
    );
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

  it("kiếm bay vòng: mũi hướng theo chiều bay, nửa gần nằm trước tâm, nửa xa nằm sau", () => {
    const m = vat({ vong: [100, 40, 16, 0] });
    for (let t = 0; t < 16; t += 0.7) {
      const d = dangCua(m, 16, t);
      const e = dangCua(m, 16, t + 0.01);
      const bay = Math.atan2(e.dy - d.dy, e.dx - d.dx);
      const mui = (d.khung * Math.PI) / 8;
      const lech = Math.abs(Math.atan2(Math.sin(bay - mui), Math.cos(bay - mui)));
      expect(lech, `t=${t}`).toBeLessThan(Math.PI / 16 + 0.02);
      expect(d.dz! > 0).toBe(d.dy > 0);
    }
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
