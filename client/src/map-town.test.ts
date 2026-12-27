import { beforeAll, describe, expect, it } from "vitest";
import { GameMap, MAPS, TILE, getMap, type MapDef, type TownRect } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../shared/src/map-files";
import { NO_DECOR, decorAtTile } from "./gfx/map-decor";
import { styleOf } from "./gfx/map-style";
import { ZONE_TOWN, buildZones } from "./gfx/scenery/scenery-grid";
import { buildMapOverview } from "./map-overview";
import { drawTownZone } from "./map-render";
import { hasTown, huntPoint, townCell, townDist, zoneOutline } from "./map-town";

beforeAll(() => void adoptTiledMapFiles());

/** Trấn chữ L: hai hình chữ nhật kề nhau. */
const ZONE: TownRect[] = [
  { x: 40, y: 31, w: 27, h: 29 },
  { x: 28, y: 46, w: 12, h: 14 },
];
/** Lạc Hà thật, khai thêm vùng trấn. */
const lacHa = (zone?: TownRect[]) => {
  const goc = getMap("lac_ha")!.def;
  return new GameMap({
    ...goc,
    props: [],
    town: { cx: goc.town.cx, cy: goc.town.cy, r: goc.town.r, ...(zone ? { zone } : {}) },
  } as MapDef);
};

describe("hình dạng trấn cho phần vẽ (mục 114)", () => {
  it("mọi bản đồ chưa khai vùng: giống hệt công thức hình tròn cũ", () => {
    for (const { id } of MAPS) {
      const m = getMap(id)!;
      if (m.def.town.zone) continue;
      const t = m.townPx;
      expect(hasTown(m)).toBe(t.r > 0);
      for (let y = 0; y < m.def.h; y += 3)
        for (let x = 0; x < m.def.w; x += 3) {
          const d = Math.hypot((x + 0.5) * TILE - t.x, (y + 0.5) * TILE - t.y);
          expect(townCell(m, x, y)).toBe(t.r > 0 && d <= t.r);
        }
      for (const [g, nguy] of [
        [0.3, 0.1],
        [2.5, 0.45],
        [-1.2, 1],
      ] as const) {
        const r = Math.max(t.r + 48, m.dangerRadius(nguy) + 32);
        const kep = (v: number, max: number) => Math.min(max - 64, Math.max(64, v));
        expect(huntPoint(m, g, nguy)).toEqual({
          x: kep(t.x + Math.cos(g) * r, m.worldW),
          y: kep(t.y + Math.sin(g) * r, m.worldH),
        });
      }
    }
  });

  it("khai vùng: trong / ngoài khớp với luật chơi `inTown` ở mọi ô", () => {
    const m = lacHa(ZONE);
    let trong = 0;
    for (let y = 0; y < m.def.h; y++)
      for (let x = 0; x < m.def.w; x++) {
        const co = m.inTown((x + 0.5) * TILE, (y + 0.5) * TILE);
        if (co) trong++;
        expect(townCell(m, x, y), `${x},${y}`).toBe(co);
      }
    expect(trong).toBe(27 * 29 + 12 * 14);
    expect(townDist(m, 67 * TILE + 40, 40 * TILE)).toBe(40);
  });

  it("đường viền của hợp: kín, không có nét ở chỗ hai hình kề nhau, đoạn thẳng đã gộp", () => {
    const s = zoneOutline(ZONE);
    expect(s).toHaveLength(6); // chữ L có sáu cạnh
    const dai = s.reduce((n, [a, b, c, d]) => n + Math.abs(c - a) + Math.abs(d - b), 0);
    expect(dai).toBe(2 * (39 + 29));
    // mỗi đỉnh có đúng hai đoạn chạm vào
    const dinh = new Map<string, number>();
    for (const [a, b, c, d] of s)
      for (const k of [`${a},${b}`, `${c},${d}`]) dinh.set(k, (dinh.get(k) ?? 0) + 1);
    expect([...dinh.values()].every((n) => n === 2)).toBe(true);
    // chồng nhau cũng vậy
    expect(
      zoneOutline([
        { x: 0, y: 0, w: 4, h: 4 },
        { x: 2, y: 0, w: 4, h: 4 },
      ]),
    ).toHaveLength(4);
  });

  it("cảnh vật và trang trí theo vùng: lưới đánh dấu đúng vùng, trong trấn không rải trang trí", () => {
    const m = lacHa(ZONE);
    const z = buildZones(m, []);
    const kieu = styleOf("lac_ha");
    for (let y = 0; y < m.def.h; y++)
      for (let x = 0; x < m.def.w; x++) {
        const co = townCell(m, x, y);
        expect((z[y * m.def.w + x]! & ZONE_TOWN) !== 0).toBe(co);
        if (co) expect(decorAtTile(m, kieu, x, y)).toBe(NO_DECOR);
      }
  });

  it("bản đồ lớn / nhỏ mang vùng theo; bản đồ chưa khai thì không có", () => {
    expect(buildMapOverview(lacHa(ZONE)).town?.zone).toEqual(ZONE);
    expect(buildMapOverview(lacHa()).town).not.toHaveProperty("zone");
  });

  it("bản đồ: tô một lần cho cả vùng rồi viền đúng đường bao, đặt đúng gốc và tỉ lệ", () => {
    const log: string[] = [];
    const ghi =
      (ten: string) =>
      (...a: unknown[]) =>
        void log.push([ten, ...a].join(" "));
    const ctx = {
      beginPath: ghi("begin"),
      rect: ghi("rect"),
      fill: ghi("fill"),
      moveTo: ghi("M"),
      lineTo: ghi("L"),
      stroke: ghi("stroke"),
    };
    drawTownZone(ctx, [{ x: 2, y: 3, w: 4, h: 5 }], 100, 10, 2);
    expect(log).toEqual([
      ...["begin", "rect 104 16 8 10", "fill", "begin"],
      ...["M 104 16", "L 112 16", "M 104 26", "L 112 26"],
      ...["M 104 16", "L 104 26", "M 112 16", "L 112 26", "stroke"],
    ]);
  });

  it("mũi tên chỉ bãi săn: luôn ngoài trấn và đủ nguy hiểm, theo mọi hướng", () => {
    const m = lacHa(ZONE);
    for (const nguy of [0, 0.15, 0.4])
      for (let g = 0; g < 360; g += 15) {
        const p = huntPoint(m, (g * Math.PI) / 180, nguy);
        const mep =
          [p.x, p.y].some((v) => v === 64) || p.x === m.worldW - 64 || p.y === m.worldH - 64;
        expect(m.inTown(p.x, p.y), `${g}`).toBe(false);
        if (!mep) expect(m.dangerAt(p.x, p.y), `${g} ${nguy}`).toBeGreaterThanOrEqual(nguy);
      }
  });
});
