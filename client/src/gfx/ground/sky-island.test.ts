import { T, TILE } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { WARN_DEPTH } from "../fx/telegraph-layer";
import { HU_GROUND_DEPTH } from "../fx/hu-layer";
import { PROP_FLAT_DEPTH } from "../map-props";
import { GROUND_PALETTES } from "./ground-palette";
import {
  ISLAND_SHADOW_DEPTH,
  LIP_MAX,
  paintIsland,
  paintIslandShadow,
  type IslandArt,
  type IslandDef,
} from "./sky-island";

/** Đáy / đầu vách: đo bản đúng và bản bỏ chuyển tối rồi đặt giữa. */
const RATIO = 0.9;
/** Bóng làm nền tối đi ít nhất bấy nhiêu: đo bản nhạt cũ và bản nay rồi đặt giữa. */
const SHADOW_MIN = 0.25;
/** Đảo rộng một ô: phần ô có bóng và phần là lõi, đo bản cũ và bản nay rồi đặt giữa. */
const PHU_MIN = 0.58;
const LOI_MIN = 0.12;
const ROWS = ["..ggg...", ".ggggggg", "gggddggg", ".ggddgg.", "...dd..."];
const def = (over: Partial<IslandDef> = {}): IslandDef => ({
  w: 8,
  h: 5,
  tiles: [...ROWS.join("")].map((c) => (c === "." ? null : c === "d" ? T.Dirt : T.Grass)),
  cliff: 100,
  seed: 7,
  ...over,
});
const pal = GROUND_PALETTES.thien_mon_ha!;
const alpha = (a: IslandArt, x: number, y: number) =>
  x < 0 || y < 0 || x >= a.w || y >= a.h ? 0 : a.data[(y * a.w + x) * 4 + 3]!;
const px = (a: IslandArt, x: number, y: number) => [
  ...a.data.subarray((y * a.w + x) * 4, (y * a.w + x) * 4 + 3),
];
const cells = (d: IslandDef) =>
  d.tiles.flatMap((t, i) => (t === null ? [] : [{ x: i % d.w, y: Math.floor(i / d.w) }]));
/** Khoảng cách (px) từ một điểm tới ô đứng được gần nhất. */
const away = (d: IslandDef, x: number, y: number) =>
  Math.min(
    ...cells(d).map((c) =>
      Math.hypot(
        Math.max(c.x * TILE - x, 0, x - (c.x + 1) * TILE + 1),
        Math.max(c.y * TILE - y, 0, y - (c.y + 1) * TILE + 1),
      ),
    ),
  );

describe("đảo bay: hình không nói dối về chỗ đứng (mục 105)", () => {
  // nhiều hạt giống: nhiễu ở mép khác nhau
  it.each([1, 2, 3, 7, 12, 40])(
    "seed %i: mọi ô đứng được phủ kín, gờ dư không quá LIP_MAX",
    (seed) => {
      const d = def({ seed });
      const a = paintIsland(d, pal);
      let hole = 0;
      for (const c of cells(d))
        for (let y = 0; y < TILE; y++)
          for (let x = 0; x < TILE; x++)
            if (!alpha(a, a.ox + c.x * TILE + x, a.oy + c.y * TILE + y)) hole++;
      expect(hole).toBe(0);
      // xét nửa trên của đảo (phía dưới là vách): không thò quá gờ
      let far = 0;
      for (let y = 0; y < a.oy + 2 * TILE; y++)
        for (let x = 0; x < a.w; x++)
          if (alpha(a, x, y)) far = Math.max(far, away(d, x - a.ox, y - a.oy));
      expect(far).toBeLessThanOrEqual(LIP_MAX);
      expect(far).toBeGreaterThan(6); // có gờ thật, không cắt sát ô
    },
  );

  it("ô đơn lẻ (góc lồi bốn phía) vẫn phủ kín", () => {
    const d = def({ w: 1, h: 1, tiles: [T.Grass], cliff: 40 });
    const a = paintIsland(d, pal);
    for (let i = 0; i < TILE * TILE; i++)
      expect(alpha(a, a.ox + (i % TILE), a.oy + Math.floor(i / TILE))).toBe(255);
  });

  it.each(["thien_mon_ha", "kiem_trach"])(
    "%s: mép là gờ dày hai tông, tách khỏi mặt đảo cùng màu nền",
    (id) => {
      const p = GROUND_PALETTES[id]!;
      const a = paintIsland(def(), p);
      const lum = (x: number, y: number) => px(a, x, y).reduce((q, r) => q + r, 0) / 3;
      const of = (c: number) => ((c >> 16) + ((c >> 8) & 255) + (c & 255)) / 3;
      const [light, dark] = [of(p.stone.light), of(p.stone.dark)];
      let thick = 0;
      let n = 0;
      // dọc mép trên của hai ô "gg" hàng đầu: từ ngoài vào là mực tối, cạnh sáng, rồi chân gờ tối
      for (let x = a.ox + 2 * TILE + 8; x < a.ox + 4 * TILE - 8; x += 4) {
        let y = 0;
        while (!alpha(a, x, y)) y++;
        const y0 = y;
        expect(lum(x, y)).toBeLessThan(dark);
        while (y < a.oy && lum(x, y) < light - 1) y++;
        expect(y, "cạnh sáng").toBeLessThan(a.oy);
        while (y < a.oy && lum(x, y) >= dark - 1) y++;
        expect(y, "chân gờ tối").toBeLessThan(a.oy);
        thick += y + 2 - y0;
        n++;
      }
      expect(thick / n).toBeGreaterThan(7);
    },
  );

  it("chỗ lên xuống mở gờ: đường chạy thông ra mép; không khai thì gờ đá chặn ngang", () => {
    const shut = paintIsland(def(), pal);
    const open = paintIsland(def({ gates: [{ x: 3, y: 4, dx: 0, dy: 1 }] }), pal);
    // đá xếp của gờ (đúng hai màu đá của bảng nền) trong bề ngang ô cổng
    const stones = (a: IslandArt) => {
      const set = new Set([pal.stone.base, pal.stone.dark]);
      let n = 0;
      for (let y = a.oy + 5 * TILE; y < a.oy + 5 * TILE + LIP_MAX; y++)
        for (let x = a.ox + 3 * TILE; x < a.ox + 4 * TILE; x++) {
          const [r, g, b] = px(a, x, y);
          if (set.has((r! << 16) | (g! << 8) | b!)) n++;
        }
      return n;
    };
    expect(stones(shut)).toBeGreaterThan(30);
    expect(stones(open)).toBe(0);
    // gờ phía bên kia đảo không đổi
    const top = open.oy - 4;
    for (let x = open.ox + 3 * TILE; x < open.ox + 4 * TILE; x++)
      expect(px(open, x, top)).toEqual(px(shut, x, top));
  });
});

describe("đảo bay: mặt đảo không lộ lưới ô", () => {
  const sum = (a: IslandArt, x: number, y: number) => px(a, x, y).reduce((q, r) => q + r, 0);
  // tuyết (kể cả cỏ, vệt trên tuyết) sáng hơn thân gờ và chân gờ của vùng
  const { base } = pal.stone;
  const GO = (base >> 16) + ((base >> 8) & 255) + (base & 255);
  const snow = (a: IslandArt, x: number, y: number) => sum(a, x, y) > GO + 6;

  it("góc lồi của ô được gờ bo tròn, chỉ vài px: giữa ô vẫn là mặt đảo", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const a = paintIsland(
        def({ w: 2, h: 2, tiles: new Array<number>(4).fill(T.Grass), seed }),
        pal,
      );
      const e = 2 * TILE - 1;
      for (const [x, y] of [
        [0, 0],
        [e, 0],
        [0, e],
        [e, e],
      ] as const) {
        expect(snow(a, a.ox + x, a.oy + y), `#${seed} ${x},${y}`).toBe(false);
        const [ix, iy] = [x ? e - 10 : 10, y ? e - 10 : 10];
        expect(snow(a, a.ox + ix, a.oy + iy), `#${seed} ${ix},${iy}`).toBe(true);
      }
    }
  });

  it("ô lên xuống không có vệt chân gờ chắn ngang", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const base = { w: 2, h: 2, tiles: new Array<number>(4).fill(T.Grass), seed };
      const a = paintIsland(def({ ...base, gates: [{ x: 1, y: 0, dx: 1, dy: 0 }] }), pal);
      for (let y = 0; y < TILE; y++)
        for (let x = TILE; x < 2 * TILE; x++)
          expect(snow(a, a.ox + x, a.oy + y), `#${seed} ${x},${y}`).toBe(true);
    }
  });
});

describe("đảo bay: vách và bóng", () => {
  const d = def();
  const a = paintIsland(d, pal);

  it("vách thuôn về đáy: hai bên nông hơn hẳn ở giữa, không vượt khung ảnh", () => {
    // đảo chữ nhật: mép dưới thẳng nên đo được bề dày vách theo cột
    let side = 0;
    let mid = 0;
    for (const seed of [1, 2, 3, 7, 12, 40]) {
      const b = paintIsland(
        def({ w: 8, h: 2, tiles: new Array<number>(16).fill(T.Grass), seed }),
        pal,
      );
      const deep = (x: number) => {
        let y = b.oy + 2 * TILE;
        while (alpha(b, x, y)) y++;
        return y - b.oy - 2 * TILE;
      };
      for (let i = 0; i < TILE; i += 2) {
        side += deep(b.ox + i) + deep(b.ox + 7 * TILE + i);
        mid += deep(b.ox + 3 * TILE + i) + deep(b.ox + 4 * TILE + i);
      }
      for (let x = 0; x < b.w; x++) expect(alpha(b, x, b.h - 1)).toBe(0);
    }
    // đo: thuôn 0,42; vách đều 0,73
    expect(side / mid).toBeLessThan(0.58);
  });

  it("đáy vách tối hơn đầu vách (đảo đọc ra khối)", () => {
    // so theo TỪNG CỘT (phần ba trên / phần ba dưới của vách), gộp nhiều hạt giống để sắc riêng từng khối đá triệt tiêu
    const sum = [0, 0];
    const cnt = [0, 0];
    for (const seed of [1, 2, 3, 7, 12, 40]) {
      const b = paintIsland(def({ seed }), pal);
      for (let x = b.ox + 3 * TILE; x < b.ox + 5 * TILE; x += 2) {
        const y0 = b.oy + 5 * TILE + LIP_MAX + 8;
        let y1 = y0;
        while (alpha(b, x, y1)) y1++;
        const third = Math.floor((y1 - 2 - y0) / 3);
        for (let i = 0; i < third; i++)
          for (const [k, y] of [y0 + i, y1 - 3 - i].entries()) {
            sum[k]! += px(b, x, y).reduce((p, q) => p + q, 0) / 3;
            cnt[k]!++;
          }
      }
    }
    expect(cnt[0]).toBeGreaterThan(1000);
    expect(sum[1]! / cnt[1]!).toBeLessThan((sum[0]! / cnt[0]!) * RATIO);
  });

  it("bóng: hai nấc trong suốt, không thủng lỗ ở lõi, nằm trong lòng đảo", () => {
    // đảo rộng, nhiều hạt giống: nhiễu ở mép không được ăn vào lõi
    for (let seed = 1; seed <= 12; seed++) {
      const s = paintIslandShadow(
        def({ w: 8, h: 6, tiles: new Array<number>(48).fill(T.Grass), seed }),
        pal,
      );
      const seen = new Set<number>();
      for (let i = 3; i < s.data.length; i += 4) seen.add(s.data[i]!);
      expect([...seen].every((v) => v === 0 || v === 60 || v === 112)).toBe(true);
      expect(seen.has(60)).toBe(true);
      let hole = 0;
      for (let y = TILE; y < 5 * TILE; y++)
        for (let x = TILE; x < 7 * TILE; x++) if (alpha(s, s.ox + x, s.oy + y) !== 112) hole++;
      expect(hole).toBe(0);
    }
  });

  it("bóng đọc được trên nước, cỏ của mọi vùng nhưng không thành mảng đen", () => {
    const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;
    const of = (c: number) => lum(c >> 16, (c >> 8) & 255, c & 255);
    for (const [id, p] of Object.entries(GROUND_PALETTES)) {
      const s = paintIslandShadow(
        def({ w: 5, h: 5, tiles: new Array<number>(25).fill(T.Grass) }),
        p,
      );
      const [r, g, b] = px(s, s.ox + 80, s.oy + 80) as [number, number, number];
      const a = alpha(s, s.ox + 80, s.oy + 80) / 255;
      for (const nen of [of(p.water.base), of(p.grass.base)]) {
        const giam = (a * (nen - lum(r, g, b))) / nen;
        expect(giam, id).toBeGreaterThan(SHADOW_MIN);
        expect(giam, id).toBeLessThan(0.45);
      }
    }
  });

  it("đảo hẹp vẫn có bóng đủ rộng và có lõi (đảo một ô từng ra bóng trống)", () => {
    for (const [w, h] of [
      [1, 1],
      [2, 1],
      [1, 2],
      [3, 1],
      [1, 4],
      [2, 2],
    ] as const)
      for (let seed = 1; seed <= 12; seed++) {
        const n = w * h;
        const s = paintIslandShadow(
          def({ w, h, tiles: new Array<number>(n).fill(T.Grass), seed }),
          pal,
        );
        // không chạm khung ảnh: chạm là bóng bị cắt thẳng cạnh
        for (let x = 0; x < s.w; x++) expect(alpha(s, x, 0) + alpha(s, x, s.h - 1)).toBe(0);
        for (let y = 0; y < s.h; y++) expect(alpha(s, 0, y) + alpha(s, s.w - 1, y)).toBe(0);
        let phu = 0;
        let loi = 0;
        for (let i = 3; i < s.data.length; i += 4) {
          if (s.data[i]) phu++;
          if (s.data[i] === 112) loi++;
        }
        expect(phu / (n * TILE * TILE), `${w}x${h} #${seed}`).toBeGreaterThan(PHU_MIN);
        expect(loi / (n * TILE * TILE), `${w}x${h} #${seed}`).toBeGreaterThan(LOI_MIN);
        // không phình thành khối đặc; đảo 2x2 đã tới đỉnh nên giữ đúng hình cũ
        expect(loi / (n * TILE * TILE), `${w}x${h} #${seed}`).toBeLessThan(
          n === 4 && w === 2 ? 0.43 : 0.72,
        );
      }
  });

  it("bóng nằm trên nền và vật phẳng, DƯỚI hiệu ứng chiêu và cảnh báo đòn", () => {
    expect(ISLAND_SHADOW_DEPTH).toBeGreaterThan(PROP_FLAT_DEPTH);
    expect(ISLAND_SHADOW_DEPTH).toBeLessThan(HU_GROUND_DEPTH);
    expect(ISLAND_SHADOW_DEPTH).toBeLessThan(WARN_DEPTH);
  });

  it("tất định: vẽ hai lần ra cùng một hình", () => {
    expect(Buffer.from(paintIsland(d, pal).data).equals(Buffer.from(a.data))).toBe(true);
  });
});
