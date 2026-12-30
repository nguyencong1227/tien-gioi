// Sơn Hà Đồ với bản đồ mở rộng (mục 131): khu quái ngoài vùng lõi theo `outerZones`, điểm dịch chuyển có trong tổng quan.
import { readFileSync } from "node:fs";
import { GameMap, T, TILE, type MapDef } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { buildMapOverview } from "./map-overview";
import { waypointLabel } from "./map-render";

const N = 64;
// viền đá, ruột toàn cỏ: không phụ thuộc địa hình sinh theo seed
const tiles = Uint8Array.from({ length: N * N }, (_, i) =>
  i % N === 0 || i % N === N - 1 || i < N || i >= N * (N - 1) ? T.Rock : T.Grass,
);
const def = (them: Partial<MapDef> = {}): MapDef => ({
  id: "thu_mo_rong",
  name: "Thử",
  w: N,
  h: N,
  seed: 7,
  town: { cx: 16, cy: 16, r: 4 },
  tiles,
  monsterCap: { tho: 4 },
  core: { x: 0, y: 0, w: 32, h: 32 },
  ...them,
});
const dat = { x: 40 * TILE, y: 40 * TILE, w: 20 * TILE, h: 20 * TILE };

describe("khu quái trên Sơn Hà Đồ khi bản đồ có vùng lõi", () => {
  const ov = buildMapOverview(
    new GameMap(def({ outerZones: [{ monster: "lang", shape: "rect", ...dat, count: 5 }] })),
  );
  const loaiO = (tx: number, ty: number) => ov.zones[ov.zoneOfCell[ty * N + tx]! - 1]?.kindId;
  const cacLoai = (trong: (tx: number, ty: number) => boolean) => {
    const co = new Set<string>();
    for (let ty = 0; ty < N; ty++)
      for (let tx = 0; tx < N; tx++) {
        const k = loaiO(tx, ty);
        if (k && trong(tx, ty)) co.add(k);
      }
    return [...co].sort();
  };

  it("loài chỉ khai ở outerZones hiện đúng trong vùng đó", () => {
    expect(cacLoai((x, y) => x >= 40 && x < 60 && y >= 40 && y < 60)).toEqual(["lang"]);
  });
  it("ngoài lõi và ngoài mọi vùng mở rộng thì không có khu quái", () => {
    const ngoai = (x: number, y: number) =>
      (x >= 32 || y >= 32) && !(x >= 40 && x < 60 && y >= 40 && y < 60);
    expect(cacLoai(ngoai)).toEqual([]);
  });
  it("trong lõi vẫn theo monsterCap, không lẫn loài của vùng mở rộng", () => {
    expect(cacLoai((x, y) => x < 32 && y < 32)).toEqual(["tho"]);
  });
  it("điểm dịch chuyển có trong tổng quan", () => {
    const p = { id: "thu_a", name: "Trận Thử", x: 16 * TILE, y: 16 * TILE };
    expect(buildMapOverview(new GameMap(def({ waypoints: [p] }))).waypoints).toEqual([p]);
  });
  it("nhãn (chưa mở) chỉ hiện khi biết danh sách đã mở", () => {
    const w = { id: "thu_a", name: "Trận Thử" };
    expect(waypointLabel(w, [])).toBe("Trận Thử (chưa mở)");
    expect(waypointLabel(w, ["thu_a"])).toBe("Trận Thử");
    expect(waypointLabel(w, undefined)).toBe("Trận Thử");
  });
  it("cảnh truyền điểm đã mở cho lớp vẽ", () => {
    const src = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf-8");
    expect(src).toMatch(/openWaypoints: here \? this\.waypointIds : undefined,/);
  });
});
