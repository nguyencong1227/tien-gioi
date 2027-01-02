// Nền tự nhiên (QUYET_DINH_M3 mục 100): mảnh khớp mép, biên không theo lưới ô, hình không lệch quá xa va chạm, vẽ chia lát, chỉ hiện khi được duyệt / có cờ.
import { afterEach, describe, expect, it, vi } from "vitest";
import { getMap, T, TILE } from "@tien-gioi/shared";
import { GROUND_CHUNK, GroundPainter, Mat } from "./ground-paint";
import fs from "node:fs";
import { mapArtId, mapPackId } from "../packs";
import { GROUND_APPROVED_MAPS, groundHalf, groundWanted } from "./ground-gate";
import {
  GROUND_DEPTH,
  GROUND_SPARE,
  GroundLayer,
  groundChunkBytes,
  wantedChunks,
} from "./ground-layer";
import { halve } from "./ground-chunk";
import { VIEW_MAX_H, VIEW_MAX_W } from "../scale";
import { createGround } from "./ground-pack";
import { GROUND_PALETTES } from "./ground-palette";

const map = getMap("trieu_khu")!;
const make = (tiles: ArrayLike<number> = map.tiles, w = map.def.w, h = map.def.h) =>
  new GroundPainter(tiles, w, h, 7, GROUND_PALETTES.trieu_khu!);
const paint = (p: GroundPainter, x: number, y: number, s: number) => {
  const o = new Uint8ClampedArray(s * s * 4);
  p.paint(x, y, s, o);
  return o;
};

it("đất quanh tảng đá không lan ra ngoài biên: ngoài đó đá đứng chỗ khác (#3910)", () => {
  const co = new Uint8Array(20 * 20).fill(T.Grass);
  const da = co.slice();
  for (let y = 6; y < 12; y++) for (let x = 0; x < 5; x++) da[y * 20 + x] = T.Rock;
  const [a, b] = [make(co, 20, 20), make(da, 20, 20)];
  const ngoai = [-3 * TILE, 8 * TILE, 48] as const;
  expect(paint(b, ...ngoai)).toEqual(paint(a, ...ngoai));
  const trong = [2 * TILE, 8 * TILE, 48] as const;
  expect(paint(b, ...trong)).not.toEqual(paint(a, ...trong));
});

/** Cảnh giả: đếm texture / hình còn sống (`live`, `at`), khung nhìn `view` dời được. */
function fakeScene() {
  vi.stubGlobal(
    "ImageData",
    class {
      data: Uint8ClampedArray;
      constructor(w: number, h: number) {
        this.data = new Uint8ClampedArray(w * h * 4);
      }
    },
  );
  const live = new Set<string>();
  const sizes = new Set<number>();
  /** Mọi texture đã tạo, mang bản chép điểm ảnh như `CanvasTexture` thật của Phaser. */
  const texs: Record<string, unknown>[] = [];
  const at = new Map<object, string>();
  const view = { x: 0, y: 0, width: 200, height: 200 };
  const scene = {
    cameras: { main: { worldView: view } },
    textures: {
      createCanvas: (key: string, w: number) => {
        sizes.add(w);
        expect(live.has(key)).toBe(false);
        live.add(key);
        const data = new Uint8ClampedArray(4);
        const copy = { imageData: { data }, data, pixels: data, buffer: data.buffer };
        const tex = { key, context: { putImageData: () => {} }, refresh: () => {}, ...copy };
        texs.push(tex);
        return tex;
      },
      remove: (key: string) => live.delete(key),
    },
    add: {
      graphics: () => {
        const g = new Proxy({} as Record<string, () => unknown>, {
          get: (_, k) => (k === "destroy" ? () => at.delete(g) : () => g),
        });
        at.set(g, "nước");
        return g;
      },
      image: () => {
        const im = {
          setOrigin: () => im,
          setDepth: (d: number) => (expect(d).toBe(GROUND_DEPTH), im),
          setPosition: (x: number, y: number) => (at.set(im, `${x},${y}`), im),
          setScale: () => im,
          setVisible: () => im,
          destroy: () => at.delete(im),
        };
        return im;
      },
    },
  };
  return { scene: scene as never, view, live, at, sizes, texs };
}

describe("GroundPainter", () => {
  it("hai mảnh kề nhau khớp TUYỆT ĐỐI ở vùng chung (không lộ đường ghép), kể cả khóm cỏ / sỏi nằm vắt mép", () => {
    const p = make();
    const s = 128;
    const a = paint(p, 1500, 500, s);
    const b = paint(p, 1500 + 61, 500 + 37, s);
    let diff = 0;
    for (let y = 37; y < s; y++)
      for (let x = 61; x < s; x++)
        for (let c = 0; c < 4; c++)
          if (a[(y * s + x) * 4 + c] !== b[((y - 37) * s + x - 61) * 4 + c]) diff++;
    expect(diff).toBe(0);
  });

  it("vẽ chia lát ra đúng ảnh như vẽ một lần", () => {
    const p = make();
    const whole = paint(p, 2000, 3200, 96);
    const out = new Uint8ClampedArray(96 * 96 * 4);
    const job = p.begin(2000, 3200, 96, out);
    let n = 1;
    while (!job.step(() => true)) n++;
    expect(n).toBeGreaterThan(20);
    expect(out).toEqual(whole);
  });

  it("biên của một dải đường THẲNG trong dữ liệu vẫn uốn lượn, rộng hẹp thay đổi, mà không đứt", () => {
    const w = 20;
    const h = 40;
    const tiles = Array.from({ length: w * h }, (_, i) =>
      i % w === 9 || i % w === 10 ? T.Dirt : T.Grass,
    );
    const S = 640;
    const m = make(tiles, w, h).materials(0, 0, S);
    const left: number[] = [];
    const width: number[] = [];
    for (let y = 0; y < S; y++) {
      const xs: number[] = [];
      for (let x = 0; x < S; x++) if (m[y * S + x] === Mat.Dirt) xs.push(x);
      left.push(xs[0]!);
      width.push(xs.length);
    }
    expect(Math.max(...left) - Math.min(...left)).toBeGreaterThan(TILE / 2);
    expect(Math.max(...width) - Math.min(...width)).toBeGreaterThan(TILE / 4);
    expect(Math.min(...width)).toBeGreaterThan(TILE); // đường hai ô không bị thắt mất
  });

  it("mép giữa đường, cát và đá lát cũng có răng như mép cỏ, không trơn như cắt (#3970)", () => {
    const W = 16;
    const H = 16;
    /** Độ gãy của mép dọc giữa hai loại nền: trung bình |sai phân bậc hai| của số điểm ảnh loại `l` theo hàng (đường cong trơn ~ 0). */
    const jagged = (l: number, r: number, mat: Mat) => {
      const tiles = Array.from({ length: W * H }, (_, i) => (i % W < W / 2 ? l : r));
      const S = W * TILE;
      const m = make(tiles, W, H).materials(0, 0, S);
      const edge = Array.from({ length: S }, (_, y) => {
        let n = 0;
        for (let x = 0; x < S; x++) if (m[y * S + x] === mat) n++;
        return n;
      });
      let sum = 0;
      for (let y = 1; y < S - 1; y++) sum += Math.abs(edge[y - 1]! - 2 * edge[y]! + edge[y + 1]!);
      return sum / (S - 2);
    };
    const grass = jagged(T.Dirt, T.Grass, Mat.Dirt);
    const got = {
      "đường / cát": jagged(T.Dirt, T.Sand, Mat.Dirt),
      "đường / đá lát": jagged(T.Dirt, T.Stone, Mat.Dirt),
      "cát / đá lát": jagged(T.Sand, T.Stone, Mat.Sand),
    };
    for (const [k, v] of Object.entries(got))
      expect(v, `${k} ${v.toFixed(2)}, mép cỏ ${grass.toFixed(2)}`).toBeGreaterThan(grass * 0.6);
  });

  it("mép cát và đá lát tự uốn thêm, không chỉ lượn theo xê dịch chung (hết cung tròn)", () => {
    const W = 32;
    const S = W * TILE;
    /** Vị trí mép dọc theo từng hàng, san phẳng 8 điểm ảnh cho mất răng nhỏ. */
    const edge = (l: number, r: number, mat: Mat) => {
      const tiles = Array.from({ length: W * W }, (_, i) => (i % W < W / 2 ? l : r));
      const m = make(tiles, W, W).materials(0, 0, S);
      return Array.from({ length: S / 8 }, (_, j) => {
        let n = 0;
        for (let i = j * 8 * S; i < (j + 1) * 8 * S; i++) if (m[i] === mat) n++;
        return n / 8;
      });
    };
    /** Độ uốn riêng: độ lệch chuẩn của hiệu với mép cỏ / đường (cùng xê dịch chung), px. */
    const ref = edge(T.Dirt, T.Grass, Mat.Dirt);
    const own = (l: number, r: number, mat: Mat) => {
      const d = edge(l, r, mat).map((v, i) => v - ref[i]!);
      const tb = d.reduce((a, b) => a + b) / d.length;
      return Math.sqrt(d.reduce((a, b) => a + (b - tb) ** 2, 0) / d.length);
    };
    const got = {
      "đường / cát": own(T.Dirt, T.Sand, Mat.Dirt),
      "đường / đá lát": own(T.Dirt, T.Stone, Mat.Dirt),
      "cát / cỏ": own(T.Sand, T.Grass, Mat.Sand),
    };
    for (const [k, v] of Object.entries(got)) {
      expect(v, k).toBeGreaterThan(3);
      expect(v, k).toBeLessThan(TILE / 4);
    }
  });

  it("dải cát / đá lát rộng một ô không bị uốn đứt", () => {
    const W = 48;
    const S = W * TILE;
    for (const [t, mat] of [
      [T.Sand, Mat.Sand],
      [T.Stone, Mat.Stone],
    ] as const) {
      const tiles = Array.from({ length: W * W }, (_, i) => (i % 8 === 4 ? t : T.Grass));
      const m = make(tiles, W, W).materials(0, 0, S);
      let cut = 0;
      for (let y = 0; y < S; y++)
        for (let c = 0; c < W / 8; c++) {
          let n = 0;
          for (let x = c * 8 * TILE; x < (c + 1) * 8 * TILE; x++) if (m[y * S + x] === mat) n++;
          if (n < 4) cut++;
        }
      expect(cut / (S * (W / 8)), `loại ${mat}`).toBeLessThan(0.02);
    }
  });

  it("hình bám va chạm: giữa ô nước vẽ là nước, giữa ô cạn vẽ là cạn ở >= 97 % số ô sát bờ", () => {
    const S = 1024;
    const ox = 32 * 40;
    const m = make().materials(ox, 0, S);
    let shore = 0;
    let off = 0;
    for (let ty = 1; ty < S / TILE - 1; ty++)
      for (let tx = 1; tx < S / TILE - 1; tx++) {
        const at = (x: number, y: number) => map.tileAt(x + ox / TILE, y) === T.Water;
        const wet = at(tx, ty);
        if (
          [at(tx - 1, ty), at(tx + 1, ty), at(tx, ty - 1), at(tx, ty + 1)].every((v) => v === wet)
        )
          continue;
        shore++;
        const px = (ty * TILE + TILE / 2) * S + tx * TILE + TILE / 2;
        if ((m[px] === Mat.Water) !== wet) off++;
      }
    expect(shore).toBeGreaterThan(100);
    expect(off / shore).toBeLessThan(0.03);
  });

  it("vũng nước 1-2 ô (#3910) ở mọi bản đồ: vẽ gần đủ cỡ ô chặn, không còn là đốm mờ, không tràn quá nửa ô", () => {
    let vung = 0;
    for (const id of Object.keys(GROUND_PALETTES)) {
      const g = getMap(id);
      if (!g) continue;
      const { w, h, seed } = g.def;
      const wet = (x: number, y: number) =>
        x >= 0 && y >= 0 && x < w && y < h && g.tiles[y * w + x] === T.Water;
      const quanh = (x: number, y: number) =>
        [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => wet(a!, b!)); // prettier-ignore
      let p: GroundPainter | undefined;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          if (!wet(x, y)) continue;
          const ke = quanh(x, y);
          if (ke.length > 1 || (ke[0] && quanh(ke[0][0]!, ke[0][1]!).length > 1)) continue;
          // ô kề chéo nước khác thì mép hai vũng nhập nhau, không đo được cỡ riêng
          if ([-1, 1].some((i) => wet(x + i, y - 1) || wet(x + i, y + 1))) continue;
          vung++;
          p ??= new GroundPainter(g.tiles, w, h, seed, GROUND_PALETTES[id]!);
          const S = TILE * 2;
          const m = p.materials(x * TILE - TILE / 2, y * TILE - TILE / 2, S);
          let trong = 0;
          let vien = 0;
          for (let i = 0; i < S * S; i++) {
            if (m[i] !== Mat.Water) continue;
            const [px, py] = [i % S, Math.floor(i / S)];
            if (px >= S / 4 && px < (S * 3) / 4 && py >= S / 4 && py < (S * 3) / 4) trong++;
            else if (ke.length === 0 && (px === 0 || py === 0 || px === S - 1 || py === S - 1))
              vien++;
          }
          expect(trong / TILE ** 2, `${id} ô ${x},${y}`).toBeGreaterThan(0.45);
          expect(vien, `${id} ô ${x},${y}`).toBe(0);
        }
    }
    expect(vung).toBeGreaterThan(20);
  });
});

describe("GroundLayer", () => {
  it("chỉ xin khi có cờ hoặc vùng đã duyệt; `diahinh=0` luôn tắt; vùng chưa có bảng màu thì không dựng", () => {
    expect(groundWanted("?diahinh=1", "trieu_khu")).toBe(true);
    expect(groundWanted("", "trieu_khu")).toBe(GROUND_APPROVED_MAPS.includes("trieu_khu"));
    expect(groundWanted("", "constructor")).toBe(false);
    for (const id of GROUND_APPROVED_MAPS) {
      expect(GROUND_PALETTES[id], id).toBeDefined();
      expect(groundWanted("", id)).toBe(true);
      expect(groundWanted("?diahinh=0", id)).toBe(false);
    }
    expect(createGround({} as never, map, "constructor")).toBeNull();
    expect(createGround({} as never, map, "trieu_khu")).toBeInstanceOf(GroundLayer);
  });

  it("nạp lười: cảnh chỉ `import()` chunk nền, không import tĩnh bộ vẽ; chunk về muộn thì kiểm `groundSeq`", () => {
    const src = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
    const tinh = [...src.matchAll(/^import (?!type )[^;]*?from "([^"]*gfx\/ground\/[^"]*)";/gm)];
    expect(tinh.map((m) => m[1])).toEqual(["../gfx/ground/ground-gate"]);
    expect(src).toMatch(/import\("\.\.\/gfx\/ground\/ground-pack"\)/);
    expect(src).toMatch(/if \(seq !== this\.groundSeq \|\| !this\.sys\.isActive\(\)\) return;/);
    expect(src).toMatch(/this\.groundSeq\+\+;\s*this\.ground\?\.destroy\(\);/);
  });

  it("chọn mảnh: phủ kín khung nhìn, mảnh đang thấy đứng trước, không ra ngoài bản đồ", () => {
    const c = wantedChunks({ x: 300, y: 10, width: 700, height: 300 }, 4096, 3584);
    const seen = c.filter((v) => v.seen).map((v) => `${v.cx},${v.cy}`);
    expect(seen.sort()).toEqual(["1,0", "1,1", "2,0", "2,1", "3,0", "3,1"]);
    expect(c.slice(0, 6).every((v) => v.seen)).toBe(true);
    expect(c.every((v) => v.cx >= 0 && v.cy >= 0)).toBe(true);
    expect(
      wantedChunks({ x: 3900, y: 3400, width: 900, height: 900 }, 4096, 3584).every(
        (v) => v.cx < 16 && v.cy < 14,
      ),
    ).toBe(true);
  });

  it("bậc Thấp: nửa độ phân giải, một phần tư bộ nhớ", () => {
    const out = new Uint8ClampedArray(4);
    halve(
      new Uint8ClampedArray([0, 10, 20, 255, 40, 10, 20, 255, 80, 10, 20, 255, 120, 10, 60, 255]),
      2,
      out,
    );
    expect([...out]).toEqual([60, 10, 30, 255]);
    expect(groundChunkBytes(false)).toBe(groundChunkBytes(true) * 4);
  });

  it("bộ nhớ ở khung nhìn lớn nhất không vượt mức khai trong perf-budget.json (`static.ground`), mức khai không thừa quá 10 %", () => {
    const budget = JSON.parse(
      fs.readFileSync(new URL("../../../perf-budget.json", import.meta.url), "utf8"),
    ) as { static: { ground: { maxMbByTier: Record<string, number> } } };
    let n = 0;
    for (let d = 0; d < GROUND_CHUNK; d += 8) {
      const view = { x: 2048 + d, y: 2048 + d, width: VIEW_MAX_W, height: VIEW_MAX_H };
      n = Math.max(n, wantedChunks(view, 16384, 16384).length + GROUND_SPARE);
    }
    for (const tier of ["low", "mid", "high", "ultra"] as const) {
      const mb = (n * groundChunkBytes(groundHalf(tier))) / 1048576;
      const max = budget.static.ground.maxMbByTier[tier]!;
      expect(mb, tier).toBeLessThanOrEqual(max);
      expect(max, tier).toBeLessThan(mb * 1.1);
    }
  });

  it("không giữ bản chép điểm ảnh của Phaser trong heap JS (#3373: ~260 KB mỗi mảnh ở bậc Cao)", () => {
    const { scene, texs } = fakeScene();
    const g = new GroundLayer(scene, map, GROUND_PALETTES.trieu_khu!);
    g.step(() => 0);
    expect(texs.length).toBe(g.count);
    expect(texs.length).toBeGreaterThan(0);
    for (const t of texs)
      expect([t.imageData, t.data, t.pixels, t.buffer]).toEqual([null, null, null, null]);
    g.destroy();
    vi.unstubAllGlobals();
  });

  it("đổi bậc đồ hoạ giữa chừng: bỏ hết mảnh cũ rồi vẽ lại đúng độ phân giải; cùng độ phân giải thì giữ nguyên", () => {
    const { scene, live, at, sizes } = fakeScene();
    const g = new GroundLayer(scene, map, GROUND_PALETTES.trieu_khu!);
    g.step(() => 0);
    const n = g.count;
    expect(n).toBeGreaterThan(0);
    g.setHalf(false);
    expect(g.count).toBe(n);
    g.setHalf(true);
    expect([g.count, live.size, at.size]).toEqual([0, 0, 0]);
    sizes.clear();
    g.step(() => 0);
    expect(g.count).toBe(n);
    expect([...sizes]).toEqual([(GROUND_CHUNK + 2) / 2]);
    g.destroy();
    vi.unstubAllGlobals();
    const src = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(src).toMatch(
      /onQualityChange\(\(\) => \{[^}]*this\.ground\?\.setHalf\(groundHalf\(getQuality\(\)\.tier\)\);/,
    );
    expect(src).toContain(
      "createGround(this, this.skyGroundMap(), groundId, groundHalf(getQuality().tier))",
    );
    expect((["low", "mid", "high", "ultra"] as const).map(groundHalf)).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });

  it("nước động: bật thì có đúng một lớp nét, tắt / huỷ nền thì gỡ; nước đóng băng không có", () => {
    const { scene, at } = fakeScene();
    const water = () => [...at.values()].filter((v) => v === "nước").length;
    const g = new GroundLayer(scene, map, GROUND_PALETTES.trieu_khu!);
    g.stepWaves(0, true);
    g.stepWaves(500, true);
    expect(water()).toBe(1);
    g.stepWaves(600, false);
    expect(water()).toBe(0);
    g.stepWaves(700, true);
    g.destroy();
    expect(water()).toBe(0);
    const ice = new GroundLayer(scene, map, GROUND_PALETTES.han_van!);
    expect(GROUND_PALETTES.han_van!.ice).toBe(true);
    ice.stepWaves(0, true);
    expect(water()).toBe(0);
    vi.unstubAllGlobals();
  });

  it("bảng màu mọi vùng: id có thật, nước khác hẳn cát để người chơi thấy chỗ bị chặn", () => {
    const far = (a: number, b: number) =>
      Math.hypot((a >> 16) - (b >> 16), ((a >> 8) & 255) - ((b >> 8) & 255), (a & 255) - (b & 255));
    for (const [id, p] of Object.entries(GROUND_PALETTES)) {
      expect(getMap(id), id).toBeDefined();
      for (const land of [p.sand.base, p.dirt.base, p.grass.base])
        expect(far(p.water.base, land), id).toBeGreaterThan(30);
      expect(far(p.dirt.base, p.grass.base), id).toBeGreaterThan(30);
    }
  });

  it("camera đổi hướng khi mảnh ở vành đang vẽ dở: không vẽ hai lần một mảnh, không bỏ rơi hình / texture", () => {
    const { scene, view, live, at } = fakeScene();
    const g = new GroundLayer(scene, map, GROUND_PALETTES.trieu_khu!);
    // giữa mảnh (2, 2), lệch phải: xong mảnh nhìn thấy thì vẽ dở mảnh (3, 2)
    Object.assign(view, { x: 562, y: 540 });
    let t = 0;
    for (let i = 0; i < 5000 && g.count === 0; i++) g.step(() => t++);
    g.step(() => t++);
    expect([g.count, g.missing]).toEqual([1, 0]);
    // lệch trái: mảnh (1, 2) nay đứng trước mảnh đang dở, cả hai đều ngoài khung nhìn
    view.x = 517;
    for (let i = 0; i < 2; i++) g.step(() => 0);
    expect(g.count).toBe(9);
    expect([live.size, at.size]).toEqual([9, 9]);
    g.destroy();
    expect(live.size + at.size).toBe(0);
    vi.unstubAllGlobals();
  });

  it("đi khắp bản đồ thì số texture có trần, khung nhìn luôn được phủ, huỷ thì gỡ hết", () => {
    const { scene, view, live, at } = fakeScene();
    const g = new GroundLayer(scene, map, GROUND_PALETTES.trieu_khu!);
    for (const x of [0, 1024, 2048, 3072]) {
      view.x = x;
      for (let i = 0; i < 3; i++) g.step(() => 0); // đồng hồ đứng: không bao giờ hết giờ
      expect(g.missing).toBe(0);
      expect([...at.values()]).toContain(`${x - 1},-1`);
    }
    expect(live.size).toBeLessThanOrEqual(16);
    expect(new Set(at.values()).size).toBe(at.size); // không hai mảnh chồng một chỗ
    g.destroy();
    expect(live.size + at.size).toBe(0);
    expect(GROUND_CHUNK % TILE).toBe(0);
    vi.unstubAllGlobals();
  });
});

describe("mục 104: nền tự nhiên bật mặc định", () => {
  const LH = "bi_canh_linh_hu";
  afterEach(() => vi.unstubAllGlobals());

  it("mọi vùng có bảng màu đều đã duyệt và ngược lại: không cờ thì vẽ, `diahinh=0` tắt", () => {
    expect([...GROUND_APPROVED_MAPS].sort()).toEqual(Object.keys(GROUND_PALETTES).sort());
    for (const id of GROUND_APPROVED_MAPS) {
      expect(groundWanted("", id), id).toBe(true);
      expect(groundWanted("?diahinh=0", id), id).toBe(false);
    }
  });

  it("vùng ẩn mượn hình chưa được duyệt: chỉ cờ tường minh mới vẽ", () => {
    expect(mapArtId("han_mai_lu")).toBe("han_van");
    expect(groundWanted("", "han_van", "han_mai_lu")).toBe(false);
    expect(groundWanted("?diahinh=1", "han_van", "han_mai_lu")).toBe(true);
    const scene = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf-8");
    expect(scene).toContain("this.startGround(mapArtId(id), id);");
    expect(scene).toContain("groundWanted(window.location.search, groundId, mapId)");
  });

  it("bí cảnh Linh Hư dùng gói hình RIÊNG (#2933), không mượn vùng khác dù bật hay tắt nền", () => {
    for (const search of ["", "?diahinh=0", "?diahinh=1"]) {
      vi.stubGlobal("location", { search });
      expect(mapPackId(LH), search).toBe(`map:${LH}`);
    }
  });
});
