// Lưới địa hình + đi thử của bản thử 3D (#1815): hàm thuần, chạy trong Node (không cần WebGL).
import { describe, expect, it } from "vitest";
import { PLAYER_RADIUS, TICK_MS } from "@tien-gioi/shared/src/game";
import { DEFAULT_MAP, T, TILE } from "@tien-gioi/shared/src/map";
import {
  TILE_COLOR,
  TILE_HEIGHT,
  WATER_LEVEL,
  buildTerrain,
  cornerHeight,
  hash2,
  heightAtPx,
} from "./terrain";
import { TRIAL_SPEED, Walker } from "./walker";

const map = DEFAULT_MAP;
const { w, h } = map.def;
const mesh = buildTerrain(map);

describe("buildTerrain: lưới địa hình từ GameMap", () => {
  it("mỗi ô 4 đỉnh + 2 tam giác, MỘT lưới cho cả bản đồ; chỉ số nằm trong số đỉnh", () => {
    expect(mesh.positions.length).toBe(w * h * 12);
    expect(mesh.colors.length).toBe(w * h * 12);
    expect(mesh.indices.length).toBe(w * h * 6);
    let max = 0;
    for (const i of mesh.indices) max = Math.max(max, i);
    expect(max).toBe(w * h * 4 - 1);
  });

  it("quy đổi 1 ô = 1 đơn vị: X trong [0, w], Z trong [0, h], mọi số hữu hạn", () => {
    for (let i = 0; i < mesh.positions.length; i += 3) {
      const x = mesh.positions[i]!;
      const y = mesh.positions[i + 1]!;
      const z = mesh.positions[i + 2]!;
      expect(Number.isFinite(y)).toBe(true);
      expect(x >= 0 && x <= w && z >= 0 && z <= h).toBe(true);
    }
  });

  it("mọi tam giác quay mặt LÊN (+Y): nếu ngược thì mặt đất bị cắt mặt sau, màn hình trống", () => {
    const p = mesh.positions;
    for (let i = 0; i < mesh.indices.length; i += 3) {
      const a = mesh.indices[i]! * 3;
      const b = mesh.indices[i + 1]! * 3;
      const c = mesh.indices[i + 2]! * 3;
      // Thành phần Y của (b - a) x (c - a)
      const ny =
        (p[b + 2]! - p[a + 2]!) * (p[c]! - p[a]!) - (p[b]! - p[a]!) * (p[c + 2]! - p[a + 2]!);
      expect(ny).toBeGreaterThan(0);
    }
  });

  it("mặt đất LIỀN: hai ô kề nhau dùng chung độ cao ở cạnh chung", () => {
    const yOf = (tx: number, ty: number, v: number) =>
      mesh.positions[(ty * w + tx) * 12 + v * 3 + 1]!;
    for (let ty = 0; ty < h; ty++)
      for (let tx = 0; tx + 1 < w; tx++) {
        expect(yOf(tx, ty, 1)).toBe(yOf(tx + 1, ty, 0));
        expect(yOf(tx, ty, 3)).toBe(yOf(tx + 1, ty, 2));
      }
  });

  it("màu theo LOẠI ô (lệch sáng tối đa ±6 %; nước và đá lát đúng màu bảng)", () => {
    for (let t = 0; t < w * h; t++) {
      const type = map.tiles[t] as T;
      const [r, g, b] = TILE_COLOR[type];
      const exact = type === T.Water || type === T.Stone;
      for (let v = 0; v < 4; v++) {
        const c = t * 12 + v * 3;
        const k = mesh.colors[c]! / r;
        if (exact) expect(k).toBeCloseTo(1, 5);
        else expect(k > 0.93 && k < 1.07).toBe(true);
        expect(mesh.colors[c + 1]! / g).toBeCloseTo(k, 4);
        expect(mesh.colors[c + 2]! / b).toBeCloseTo(k, 4);
      }
    }
  });

  it("dựng hai lần ra y hệt (tất định, không Math.random): ảnh chụp so được", () => {
    const again = buildTerrain(map);
    expect(again.positions).toEqual(mesh.positions);
    expect(again.colors).toEqual(mesh.colors);
  });
});

describe("độ cao", () => {
  it("giữa vùng nước nằm DƯỚI mặt nước, đất đi được nằm TRÊN mặt nước", () => {
    let water = 0;
    for (let ty = 1; ty + 1 < h; ty++)
      for (let tx = 1; tx + 1 < w; tx++) {
        const t = map.tiles[ty * w + tx] as T;
        const cx = (tx + 0.5) * TILE;
        const cy = (ty + 0.5) * TILE;
        if (t === T.Water) {
          // Ô nước mà cả tám ô quanh cũng là nước: mọi góc đều ở đáy
          let all = true;
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++)
              if (map.tiles[(ty + dy) * w + tx + dx] !== T.Water) all = false;
          if (!all) continue;
          water++;
          expect(heightAtPx(map, cx, cy)).toBeCloseTo(TILE_HEIGHT[T.Water], 5);
        }
      }
    expect(water).toBeGreaterThan(0);
    expect(TILE_HEIGHT[T.Water]).toBeLessThan(WATER_LEVEL);
    for (const t of [T.Grass, T.TallGrass, T.Dirt, T.Stone, T.Sand])
      expect(TILE_HEIGHT[t] - 0.06).toBeGreaterThan(WATER_LEVEL);
  });

  it("heightAtPx tại góc ô = cornerHeight; giữa trấn (đá lát) phẳng", () => {
    expect(heightAtPx(map, 10 * TILE, 7 * TILE)).toBeCloseTo(cornerHeight(map, 10, 7), 6);
    const { x, y } = map.townPx;
    expect(heightAtPx(map, x, y)).toBeCloseTo(TILE_HEIGHT[T.Stone], 6);
    expect(heightAtPx(map, x + 9, y - 5)).toBeCloseTo(TILE_HEIGHT[T.Stone], 6);
  });

  it("ngoài bản đồ thì kẹp về mép, không NaN", () => {
    expect(Number.isFinite(heightAtPx(map, -500, -500))).toBe(true);
    expect(Number.isFinite(heightAtPx(map, map.worldW + 500, map.worldH + 500))).toBe(true);
  });

  it("hash2 nằm trong [0, 1) và tất định", () => {
    for (let i = -50; i < 50; i++) {
      const v = hash2(i, i * 7 + 3);
      expect(v >= 0 && v < 1).toBe(true);
      expect(hash2(i, i * 7 + 3)).toBe(v);
    }
  });
});

describe("Walker: đi thử cùng luật máy chủ", () => {
  it("một bước TICK_MS đi đúng speed * TICK_MS / 1000; đi chéo không nhanh hơn", () => {
    const { x, y } = map.townPx;
    const a = new Walker(map, x, y);
    a.advance(TICK_MS, 1, 0);
    expect(a.x - x).toBeCloseTo((TRIAL_SPEED * TICK_MS) / 1000, 6);
    const b = new Walker(map, x, y);
    b.advance(TICK_MS, 1, 1);
    expect(Math.hypot(b.x - x, b.y - y)).toBeCloseTo((TRIAL_SPEED * TICK_MS) / 1000, 6);
  });

  it("khung hình lẻ: chưa đủ một bước thì chưa đi, trả hệ số nội suy; đủ thì đi đúng một bước", () => {
    const { x, y } = map.townPx;
    const a = new Walker(map, x, y);
    expect(a.advance(TICK_MS * 0.4, 1, 0)).toBeCloseTo(0.4, 6);
    expect(a.x).toBe(x);
    expect(a.advance(TICK_MS * 0.8, 1, 0)).toBeCloseTo(0.2, 6);
    expect(a.x - x).toBeCloseTo((TRIAL_SPEED * TICK_MS) / 1000, 6);
    expect(a.prevX).toBe(x);
  });

  it("khựng dài (tab ẩn) bị kẹp 250 ms: không bắn một tràng bước", () => {
    const { x, y } = map.townPx;
    const a = new Walker(map, x, y);
    a.advance(60000, 1, 0);
    expect(a.x - x).toBeLessThanOrEqual((TRIAL_SPEED * 250) / 1000 + 1e-6);
  });

  it("đi 60 giây về mỗi hướng: không bao giờ đứng trong ô chặn (va chạm của GameMap)", () => {
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
    ] as const) {
      const a = new Walker(map, map.townPx.x, map.townPx.y);
      for (let i = 0; i < 1200; i++) {
        a.advance(TICK_MS, dx, dy);
        expect(map.circleBlocked(a.x, a.y, PLAYER_RADIUS)).toBe(false);
      }
    }
  });
});
