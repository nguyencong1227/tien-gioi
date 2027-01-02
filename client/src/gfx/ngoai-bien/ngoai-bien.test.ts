import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { T, TILE } from "@tien-gioi/shared";
import { VIEW_MAX_W } from "../scale";
import { mirror } from "../ground/ground-mirror";
import { GROUND_OUT, wantedChunks } from "../ground/ground-layer";
import { GROUND_CHUNK } from "../ground/ground-paint";
import {
  BAND,
  FAR,
  LECH,
  NgoaiBien,
  OUT_TINT,
  mistAt,
  mistColor,
  muonO,
  outCells,
  outTint,
} from "./ngoai-bien";

describe("ngoài biên bản đồ (mục 149.2)", () => {
  it("soi quanh ô mép: không lặp hàng đá chặn biên, trong bản đồ giữ nguyên", () => {
    expect([-3, -2, -1, 0, 1].map((i) => mirror(i, 8))).toEqual([3, 2, 1, 0, 1]);
    expect([6, 7, 8, 9, 10].map((i) => mirror(i, 8))).toEqual([6, 7, 6, 5, 4]);
    expect(mirror(-99, 8)).toBe(7);
    expect(mirror(99, 8)).toBe(0);
  });

  it("chỉ dựng ô NGOÀI biên, trong dải, và không dựng gì khi khung nằm gọn giữa bản đồ", () => {
    const [w, h] = [40, 30];
    const v = { x: -900, y: -900, width: 1200, height: 1200 };
    const cells = outCells(v, w, h);
    expect(cells.length).toBeGreaterThan(100);
    for (const c of cells) {
      expect(c.x < 0 || c.y < 0 || c.x >= w || c.y >= h).toBe(true);
      expect(Math.min(c.x, c.y)).toBeGreaterThanOrEqual(-BAND);
      expect([c.mx, c.my]).toEqual([Math.abs(c.x), Math.abs(c.y)]);
      expect(c.flip).toBe(c.x < 0);
    }
    expect(new Set(cells.map((c) => `${c.x},${c.y}`)).size).toBe(cells.length);
    expect(outCells({ x: 320, y: 320, width: 300, height: 200 }, w, h)).toEqual([]);
  });

  it("góc đông nam: đủ ô cả hai phía, không quá dải", () => {
    const [w, h] = [40, 30];
    const cells = outCells(
      { x: w * TILE - 200, y: h * TILE - 200, width: 1200, height: 1200 },
      w,
      h,
    );
    expect(Math.max(...cells.map((c) => c.x))).toBe(w + BAND - 1);
    expect(Math.max(...cells.map((c) => c.y))).toBe(h + BAND - 1);
    expect(cells.some((c) => c.x >= w && c.y < h)).toBe(true);
    expect(cells.some((c) => c.x < w && c.y >= h)).toBe(true);
  });

  it("bản đồ hẹp hơn dải: không lặp mép", () => {
    for (const c of outCells({ x: -900, y: -900, width: 2000, height: 2000 }, 5, 5))
      expect(Math.max(Math.abs(c.x - 2), Math.abs(c.y - 2))).toBeLessThanOrEqual(6);
  });

  it("sương: trong suốt ở mép, tăng đều, đặc ở cuối dải; nền vẽ đủ tới chỗ sương đặc", () => {
    expect(mistAt(0)).toBe(0);
    expect(mistAt(1)).toBe(1);
    for (let t = 0.1; t <= 1; t += 0.1) expect(mistAt(t)).toBeGreaterThan(mistAt(t - 0.1));
    expect(GROUND_OUT * GROUND_CHUNK).toBeGreaterThanOrEqual(BAND * TILE);
    expect(BAND * TILE + FAR).toBeGreaterThan(VIEW_MAX_W / 2);
    const c = mistColor(0xffffff);
    expect(c >> 16).toBeLessThan(0x80);
  });

  it("mảnh nền: thêm đúng vành ngoài biên khi được phép, giữa bản đồ không thêm mảnh nào", () => {
    const W = 20 * GROUND_CHUNK;
    const goc = { x: -600, y: -600, width: 1000, height: 1000 };
    const g = wantedChunks(goc, W, W, 1, GROUND_OUT);
    expect(Math.min(...g.map((c) => c.cx))).toBe(-GROUND_OUT);
    expect(Math.min(...g.map((c) => c.cy))).toBe(-GROUND_OUT);
    expect(Math.min(...wantedChunks(goc, W, W).map((c) => c.cx))).toBe(0);
    const giua = { x: W / 2, y: W / 2, width: 1000, height: 1000 };
    expect(wantedChunks(giua, W, W, 1, GROUND_OUT)).toEqual(wantedChunks(giua, W, W));
  });
});

/** Cảnh giả: `image` / `rectangle` ghi lại thuộc tính, mọi hàm đặt trả về chính nó. */
function gia() {
  const made: any[] = [];
  const obj = (x: number, y: number, key: string, frame?: string) => {
    const o: any = { x, y, key, frame, visible: true, dead: false };
    o.setTexture = (k: string, f: string) => ((o.key = k), (o.frame = f), o);
    o.setPosition = (a: number, b: number) => ((o.x = a), (o.y = b), o);
    o.setVisible = (v: boolean) => ((o.visible = v), o);
    o.setTint = (t: number) => ((o.tint = t), o);
    o.setFlipX = (v: boolean) => ((o.flipX = v), o);
    o.setDepth = (d: number) => ((o.depth = d), o);
    for (const k of ["setOrigin", "setDisplaySize", "setAngle", "setScale"]) o[k] = () => o;
    o.destroy = () => (o.dead = true);
    made.push(o);
    return o;
  };
  const scene: any = {
    textures: { exists: () => true },
    add: { image: obj, rectangle: (x: number, y: number) => obj(x, y, "") },
  };
  return { scene, made };
}
const [W, H] = [40, 30];
const map: any = {
  def: { w: W, h: H },
  worldW: W * TILE,
  worldH: H * TILE,
  tiles: new Uint8Array(W * H).fill(T.Grass),
};
/** Hàng / cột ngoài biên mượn đồ của hàng / cột `i` (ngược của `muonO`). */
const sang = (i: number, n: number) => ((((i - 1 - LECH) % (n - 2)) + n - 2) % (n - 2)) + 1;
const cay = (cx: number, cy: number, cao = 96, visible = true): any => ({
  x: (cx + 0.5) * TILE,
  y: (cy + 1) * TILE,
  originX: 0.5,
  originY: 1,
  displayWidth: TILE,
  displayHeight: cao,
  scaleX: 1,
  scaleY: 1,
  flipX: false,
  visible,
  texture: { key: "cay" },
  frame: { name: "f" },
});
const khung = (x: number, y: number): any => ({
  x,
  y,
  width: 800,
  height: 600,
  right: x + 800,
  bottom: y + 600,
});

describe("lớp ngoài biên", () => {
  const dung = (trees: any[], v: any, map_ = map) => {
    const { scene, made } = gia();
    const nb = new NgoaiBien(scene, map_, 0xffffff);
    nb.step(v, { trees }, "");
    const thay = () => made.filter((o) => o.key === "cay" && o.visible && !o.dead);
    return { nb, made, thay };
  };

  it("cây sát mép tây mọc ra ngoài ở hàng khác (không đối xứng), nhuộm xỉn, nằm dưới mọi thực thể", () => {
    const { thay } = dung([cay(2, 8), cay(5, 8, 96, false), cay(20, 15)], khung(-300, 0));
    expect(thay()).toHaveLength(1);
    const t = thay()[0];
    // cột 2 của mảng BAND cột sát mép, dời nguyên ra ngoài
    expect([t.x, t.y]).toEqual([(1.5 - BAND) * TILE, (sang(8, H) + 1) * TILE]);
    expect(t.y).not.toBe(9 * TILE);
    expect(t.tint).toBe(outTint((BAND - 1.5) * TILE));
    expect(t.tint).not.toBe(0xffffff);
    expect(t.depth).toBeLessThan(-6);
  });

  it("vật rộng hai ô sát mép: hiện ngoài biên, không đè lên vạch biên", () => {
    const rong = (x: number) => ({ ...cay(0, 8), x: x * TILE });
    const dong = dung(
      [rong(W - 1 - BAND), rong(W - BAND), rong(W - 1)],
      khung(W * TILE - 500, 0),
    ).thay();
    expect(dong.map((t) => t.x / TILE).sort((a, b) => a - b)).toEqual([W + 1, W + BAND]);
    const tay = dung([rong(1), rong(BAND), rong(BAND + 1)], khung(-300, 0)).thay();
    expect(tay.map((t) => t.x / TILE).sort((a, b) => a - b)).toEqual([-BAND, -1]);
  });

  it("ô mượn: dời nguyên mảng sát mép, lệch dọc mép, không lấy vành đá, mỗi hàng đúng một lần", () => {
    const tay = Array.from({ length: H - 2 }, (_, i) => muonO({ x: -3, y: i + 1 }, W, H));
    expect(tay.every((m, i) => m.x === BAND - 2 && m.y !== i + 1 && m.y > 0 && m.y < H - 1)).toBe(
      true,
    );
    expect(new Set(tay.map((m) => m.y)).size).toBe(H - 2);
    expect(muonO({ x: 5, y: -2 }, W, H)).toEqual({ x: 5 + LECH, y: BAND - 1 });
    for (let i = 0; i < BAND; i++) {
      expect(muonO({ x: W + i, y: 5 }, W, H).x).toBe(W - 1 - BAND + i);
      expect(muonO({ x: 5, y: H + i }, W, H).y).toBe(H - 1 - BAND + i);
    }
  });

  /** Lớp đá giả: mỗi tảng `[x, y, rộng, cao, lật?]` mang các số ô liền nhau, hàng trước. */
  const lopDa = (...tang: [number, number, number, number, boolean?][]) => {
    const o = new Map<string, any>();
    const tiles = new Uint8Array(W * H).fill(T.Grass);
    tang.forEach(([x, y, r, c, flipX = false], n) => {
      for (let k = 0; k < r * c; k++) {
        const cx = x + (flipX ? r - 1 - (k % r) : k % r);
        const cy = y + Math.floor(k / r);
        tiles[cy * W + cx] = T.Rock;
        o.set(`${cx},${cy}`, {
          index: n * 100 + k,
          flipX,
          tileset: { image: { key: "da", has: () => true }, tileWidth: 16, tileHeight: 16 },
        });
      }
    });
    return { tiles, decor: { getTileAt: (x: number, y: number) => o.get(`${x},${y}`) } as any };
  };
  const veDa = (v: any, ...tang: Parameters<typeof lopDa>) => {
    const { tiles, decor } = lopDa(...tang);
    const { scene, made } = gia();
    new NgoaiBien(scene, { ...map, tiles }, 0xffffff).step(v, { trees: [], decor }, "");
    return made
      .filter((o) => o.key === "da" && o.visible)
      .map((o) => [o.frame, o.x / TILE, o.y / TILE, o.flipX]);
  };
  const [tayV, bacV] = [khung(-300, 0), khung(0, -300)];

  it("đá nhiều ô ra ngoài biên đủ mảnh, đúng thứ tự, kể cả tảng lật", () => {
    const y = sang(8, H);
    expect(veDa(tayV, [4, 8, 2, 2])).toEqual([
      ["o0", 3 - BAND, y, false],
      ["o1", 4 - BAND, y, false],
      ["o2", 3 - BAND, y + 1, false],
      ["o3", 4 - BAND, y + 1, false],
    ]);
    expect(veDa(tayV, [4, 8, 2, 1, true]).map((o) => [o[0], o[3]])).toEqual([
      ["o1", true],
      ["o0", true],
    ]);
    // mép bắc: nửa trên vẫn ở trên
    const bac = veDa(bacV, [LECH + 3, 4, 1, 2]);
    expect(bac).toEqual([
      ["o0", 3, 3 - BAND, false],
      ["o1", 3, 4 - BAND, false],
    ]);
  });

  it("tảng bị vạch biên hay vành đá cắt thì bỏ cả tảng, không để nửa tảng cạnh thẳng (#3935)", () => {
    for (const lat of [false, true]) {
      expect(veDa(tayV, [BAND, 8, 2, 2, lat])).toEqual([]);
      expect(veDa(tayV, [0, 8, 2, 2, lat])).toEqual([]);
    }
    expect(veDa(bacV, [LECH + 3, BAND - 1, 2, 3])).toEqual([]);
    // chỉ góc chéo chạm nước ngoài biên: vẫn bỏ cả bốn mảnh
    const { tiles, decor } = lopDa([4, 8, 2, 2]);
    tiles[(sang(8, H) + 1) * W + (BAND - 4)] = T.Water;
    const { scene, made } = gia();
    new NgoaiBien(scene, { ...map, tiles }, 0xffffff).step(tayV, { trees: [], decor }, "");
    expect(made.filter((o) => o.key === "da")).toEqual([]);
    // bản đồ cao 24 ô: phép vòng trùng khớp qua mép bắc, vẫn phải bỏ
    const thap = lopDa([LECH + 3, BAND, 1, 2]);
    const g = gia();
    const m24 = { ...map, def: { w: W, h: 24 }, worldH: 24 * TILE, tiles: thap.tiles };
    new NgoaiBien(g.scene, m24, 0xffffff).step(bacV, { trees: [], decor: thap.decor }, "");
    expect(g.made.filter((o) => o.key === "da" && o.y < 0)).toEqual([]);
    // hai hòn một ô đứng sát nhau không phải một tảng
    expect(veDa(tayV, [BAND, 8, 1, 1], [BAND + 1, 8, 1, 1])).toHaveLength(1);
  });

  it("chỗ nền soi sang là nước, đường, cát, sân thì không mọc cây; cổ thụ không lặp ra ngoài", () => {
    const v = khung(-300, 0);
    for (const t of [T.Water, T.Dirt, T.Sand, T.Stone]) {
      const tiles = new Uint8Array(W * H).fill(t);
      expect(dung([cay(2, 8)], v, { ...map, tiles }).thay()).toHaveLength(0);
    }
    expect(dung([{ ...cay(2, 8), displayWidth: 6 * TILE }], v).thay()).toHaveLength(0);
  });

  it("xỉn dần: ngay biên giữ màu, sâu vào thì hết mức", () => {
    expect([-5, 0].map(outTint)).toEqual([0xffffff, 0xffffff]);
    expect([2, 9].map((o) => outTint(o * TILE))).toEqual([OUT_TINT, OUT_TINT]);
    for (let d = TILE / 2; d <= 2 * TILE; d += TILE / 2)
      expect(outTint(d) >> 16).toBeLessThan(outTint(d - TILE / 2) >> 16);
  });

  it("tờ sương: dải cạnh và cột sát hai bên đều như nhau, kéo giãn không lem sang màu của góc", () => {
    let anh: any;
    const o: Record<string, number[]> = {};
    const { scene } = gia();
    scene.textures = {
      exists: () => false,
      createCanvas: () => ({
        getContext: () => ({
          createImageData: (w: number, h: number) => ({ w, h, data: new Uint8Array(w * h * 4) }),
          putImageData: (i: any) => (anh = i),
        }),
        add: (k: string, _: number, ...c: number[]) => (o[k] = c),
        refresh: () => {},
      }),
    };
    new NgoaiBien(scene, map, 0xffffff);
    const duc = (x: number, y: number) => anh.data[(y * anh.w + x) * 4 + 3];
    const [x0, , w, h] = o.canh!;
    expect(x0! + w!).toBeLessThan(anh.w);
    for (let y = 0; y < h!; y++)
      for (let x = x0! - 1; x <= x0! + w!; x++) expect(duc(x, y)).toBe(duc(x0!, y));
    // góc và cạnh gặp nhau: cùng độ đậm
    for (let y = 0; y < h!; y++) expect(Math.abs(duc(0, y) - duc(x0!, y))).toBeLessThan(6);
  });

  it("đường vẽ cũ: ô nền ngoài biên giữ nguyên màu, ô trang trí mới nhuộm xỉn", () => {
    const { scene, made } = gia();
    const lop = (key: string): any => ({
      getTileAt: () => ({
        index: 0,
        flipX: false,
        tileset: { image: { key, has: () => true }, tileWidth: TILE, tileHeight: TILE },
      }),
    });
    const nb = new NgoaiBien(scene, map, 0xffffff);
    nb.step(khung(-300, 64), { trees: [], ground: lop("nen"), decor: lop("do") }, "");
    const mau = (k: string) => [...new Set(made.filter((o) => o.key === k).map((o) => o.tint))];
    expect(mau("nen")).toEqual([0xffffff]);
    expect(mau("do")).toContain(OUT_TINT);
    expect(mau("do")).toContain(outTint(TILE / 2));
  });

  it("dưới mép nam: cây thấp vẫn mọc, cây cao lấn vào trong bản đồ thì bỏ", () => {
    const v = khung(200, H * TILE - 300);
    expect(
      dung([cay(10, H - 3, 40)], v)
        .thay()
        .map((t) => t.y),
    ).toEqual([(H + BAND - 1) * TILE]);
    expect(dung([cay(10, H - 1 - BAND, 40)], v).thay()).toHaveLength(1);
    expect(dung([cay(10, H - 1 - BAND, 200)], v).thay()).toHaveLength(0);
  });

  it("vào giữa bản đồ thì ẩn hết; quay lại dùng lại hình cũ; huỷ thì sạch", () => {
    const { nb, made, thay } = dung([cay(2, 8)], khung(-300, 0));
    const trees = [cay(2, 8)];
    const n = made.length;
    nb.step(khung(300, 200), { trees }, "");
    expect(thay()).toHaveLength(0);
    nb.step(khung(-300, 0), { trees }, "");
    expect(thay()).toHaveLength(1);
    expect(made.length).toBe(n);
    nb.destroy();
    expect(made.every((o) => o.dead)).toBe(true);
  });

  it("cảnh nối đủ: dựng theo mỗi lần dựng nền, gỡ cùng nền, chạy mỗi khung", () => {
    const s = fs.readFileSync("client/src/scenes/WorldScene.ts", "utf8");
    expect(s.match(/^ {4}this\.startNgoaiBien\(\);/gm)).toHaveLength(1);
    expect(s.match(/^ {4}this\.stepNgoaiBien\(\);/gm)).toHaveLength(1);
    expect(s).toMatch(/destroyTiledVisual\(\) \{[^}]*this\.ngoaiBien\?\.destroy\(\)/);
  });
});
