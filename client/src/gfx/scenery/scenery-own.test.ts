// Bản đồ VẼ RIÊNG (QUYET_DINH_M3 mục 96 điểm 5): nhiều dáng mỗi màu (`shapes`), cảnh không chặn được vẽ (`free`), khóm cỏ cao (`tall`), xê dịch cây (`jitter`).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { getMap } from "@tien-gioi/shared";
import { sanitizeScenery } from "./scenery-data";
import { sampleRaw } from "./scenery-fixture";
import { sceneryFromPackJson } from "./scenery-pack";
import { npcSpotsOf, placeScenery } from "./scenery-place";
import { treeJitter } from "./scenery-sprite";
import { planTallTiles, type TileGrid } from "./scenery-tile";
import {
  DEFAULT_SCENERY_LIMITS,
  type PlacedScenery,
  type SceneryFrame,
  type ScenerySet,
} from "./scenery-types";

const ID = "ho_lam_hai";
const doc = (id: string) =>
  JSON.parse(
    fs.readFileSync(
      fileURLToPath(new URL(`../../../public/packs/map-${id}/scenery.json`, import.meta.url)),
      "utf8",
    ),
  );
const raw = doc(ID);
const set = (r: unknown, id: string): ScenerySet => {
  const d = sceneryFromPackJson(r, id)!;
  return placeScenery(getMap(id)!, d.catalog, "high", npcSpotsOf(id));
};
/** Tỉ lệ cặp cây 1x1 kề nhau (phải / dưới) cùng hệt một hình (loài, khung, lật). */
function trungKe(s: ScenerySet): number {
  const o = new Map<string, string>();
  for (const p of s.objects)
    if (p.kind.group === "cay" && p.kind.w === 1)
      o.set(`${p.x},${p.y}`, `${p.kind.id}#${p.variant}${p.flip}`);
  let cap = 0;
  let trung = 0;
  for (const [k, v] of o) {
    const [x, y] = k.split(",").map(Number) as [number, number];
    for (const b of [o.get(`${x + 1},${y}`), o.get(`${x},${y + 1}`)]) {
      if (b === undefined) continue;
      cap++;
      if (b === v) trung++;
    }
  }
  return trung / cap;
}

describe.each([
  [ID, 5, 20],
  ["u_hung_linh", 4, 20],
  ["liet_ho_hoang", 5, 20],
  ["linh_vien_son", 5, 20],
  ["hac_phong", 3, 10],
  ["am_suong", 3, 10],
  ["han_van", 3, 10],
  ["lang_hoang", 3, 10],
  ["kiem_trach", 3, 10],
  ["trieu_khu", 3, 10],
  ["u_hon_dien", 3, 10],
  ["uy_van", 3, 10],
  ["ma_xa_hoang", 3, 10],
  ["thien_mon_ha", 3, 10],
  ["bi_canh_linh_hu", 2, 5],
] as const)("rải nhiều dáng (%s thật)", (id, loaiDong, canhItNhat) => {
  const raw = doc(id);
  const s = set(raw, id);

  it("cây kề nhau hiếm khi cùng hình: dưới 5 %", () => {
    expect(trungKe(s)).toBeLessThan(0.05);
  });

  it("loài cây đông (từ 60 cây) dùng đủ MỌI dáng và màu của nó", () => {
    const dem = new Map<string, { n: number; v: Set<number>; so: number }>();
    for (const p of s.objects) {
      if (p.kind.group !== "cay") continue;
      const d = dem.get(p.kind.id) ?? { n: 0, v: new Set<number>(), so: p.kind.frames.length };
      d.n++;
      d.v.add(p.variant);
      dem.set(p.kind.id, d);
    }
    const dong = [...dem].filter(([, d]) => d.n >= 60);
    expect(dong.length).toBeGreaterThanOrEqual(loaiDong);
    for (const [loai, d] of dong) expect(d.v.size, loai).toBe(d.so);
  });

  it("cảnh không chặn có `free` được giữ lại; bỏ khoá thì không vẽ (bản đồ chưa vẽ riêng giữ như cũ)", () => {
    const n = s.floor.filter((p) => p.kind.free).length;
    expect(n).toBeGreaterThan(canhItNhat);
    const cu = JSON.parse(JSON.stringify(raw));
    for (const k of cu.kinds) delete k.free;
    expect(set(cu, id).floor.filter((p) => p.kind.group === "canh" && !p.kind.blocks)).toHaveLength(
      0,
    );
  });
});

describe("noFlip: vùng gió vẽ mọi thứ ngả một hướng", () => {
  const lat = (s: ScenerySet) => [...s.objects, ...s.floor].filter((p) => p.flip).length;
  it("Hắc Phong không lật vật nào; bỏ khoá thì lật khoảng một nửa, chỗ và loài không đổi", () => {
    const co = set(doc("hac_phong"), "hac_phong");
    expect(lat(co)).toBe(0);
    const r = doc("hac_phong");
    delete r.noFlip;
    const khong = set(r, "hac_phong");
    const tong = khong.objects.length + khong.floor.length;
    expect(lat(khong) / tong).toBeGreaterThan(0.35);
    const cho = (s: ScenerySet) => s.objects.map((p) => `${p.kind.id}@${p.x},${p.y}`);
    expect(cho(co)).toEqual(cho(khong));
  });
  it("bản đồ không có khoá vẫn lật như cũ", () => {
    expect(lat(set(raw, ID))).toBeGreaterThan(100);
  });
});

it.each([
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
  "hac_phong",
  "am_suong",
  "han_van",
  "lang_hoang",
  "kiem_trach",
  "trieu_khu",
  "u_hon_dien",
  "uy_van",
  "ma_xa_hoang",
  "thien_mon_ha",
])("%s: không cây nào phủ tán lên cổng", (id) => {
  const m = getMap(id)!;
  expect(m.portals.length).toBeGreaterThan(0);
  for (const c of m.portals) {
    // tâm cổng nằm đúng mép hai ô: cả hai cột đều là chỗ cổng hiện
    const [x0, x1, cy] = [Math.floor((c.x - 1) / 32), Math.floor(c.x / 32), Math.floor(c.y / 32)];
    const che = set(doc(m.def.id), m.def.id).objects.filter(
      ({ kind: k, x, y }) =>
        x1 >= x && x0 < x + k.w && y + k.d - 1 > cy && y + k.d - k.height <= cy,
    );
    expect(che.map((p) => `${p.kind.id}@${p.x},${p.y}`)).toEqual([]);
  }
});

describe("sanitizeScenery: khoá của bản đồ vẽ riêng", () => {
  const M = "kiem_trach";
  const loi = (sua: (r: Record<string, any>) => void): string => {
    const r = JSON.parse(JSON.stringify(sampleRaw(M)));
    sua(r);
    const k = sanitizeScenery(r, M, DEFAULT_SCENERY_LIMITS);
    return k.ok ? "" : k.error;
  };
  it("tệp thật qua được và giữ đủ khoá", () => {
    const r = sanitizeScenery(raw, ID, DEFAULT_SCENERY_LIMITS);
    expect(r.ok && r.catalog.jitter).toBe(true);
    expect(r.ok && r.catalog.tall).toHaveLength(6);
    expect(r.ok && r.catalog.kinds.some((k) => k.shapes === 4 && k.frames.length === 12)).toBe(
      true,
    );
  });
  it("dữ liệu sai bị từ chối", () => {
    expect(loi(() => {})).toBe("");
    expect(loi((r) => (r.kinds[0].shapes = 5))).toMatch(/shapes/);
    expect(loi((r) => (r.kinds[0].shapes = 3))).toMatch(/frames/); // hai khung không chia hết cho ba dáng
    expect(loi((r) => (r.kinds[0].free = true))).toMatch(/free/); // cây
    expect(loi((r) => (r.tall = ["khong_co"]))).toMatch(/tall/);
    expect(loi((r) => (r.jitter = 1))).toMatch(/jitter/);
    expect(loi((r) => (r.noFlip = 1))).toMatch(/noFlip/);
  });
});

describe("planTallTiles", () => {
  const G: TileGrid = {
    firstgid: 10,
    columns: 22,
    baseRows: 28,
    margin: 1,
    spacing: 2,
    imageW: 396,
    imageH: 1008,
  };
  const F = new Map<string, SceneryFrame>(
    [0, 1, 2].map((i) => [`t${i}`, { x: 1 + 18 * i, y: 1 + 18 * 28, w: 16, h: 16 }]),
  );
  const ten = ["t0", "t1", "t2"];
  it("đúng các ô cỏ cao, không ô nào trùng khóm với ô bên trái hay bên trên", () => {
    // roll hằng = ca xấu nhất: mọi ô đều muốn cùng một khóm
    const t = planTallTiles(
      ten,
      F,
      G,
      6,
      5,
      (x, y) => !(x === 2 && y === 2),
      () => 0.5,
    );
    expect(t).toHaveLength(29);
    const o = new Map(t.map((q) => [`${q.x},${q.y}`, q.gid]));
    for (const q of t) {
      expect(o.get(`${q.x - 1},${q.y}`)).not.toBe(q.gid);
      expect(o.get(`${q.x},${q.y - 1}`)).not.toBe(q.gid);
    }
  });
  it("thiếu lưới, thiếu tên hoặc có khung ngoài lưới: rỗng (giữ bụi mặc định cả bản đồ)", () => {
    const moi = () => true;
    expect(planTallTiles(undefined, F, G, 2, 2, moi, () => 0)).toEqual([]);
    expect(planTallTiles(ten, F, null, 2, 2, moi, () => 0)).toEqual([]);
    const hong = new Map(F).set("t1", { x: 20, y: 505, w: 16, h: 16 });
    expect(planTallTiles(ten, hong, G, 2, 2, moi, () => 0)).toEqual([]);
  });
});

it("cỏ cao của vùng gió không lật (`noFlip`), và WorldScene truyền khoá của gói xuống", () => {
  const F = new Map<string, SceneryFrame>([["t0", { x: 1, y: 505, w: 16, h: 16 }]]);
  const G: TileGrid = {
    firstgid: 10,
    columns: 22,
    baseRows: 28,
    margin: 1,
    spacing: 2,
    imageW: 396,
    imageH: 1008,
  };
  const lat = (noFlip?: boolean) =>
    planTallTiles(
      ["t0"],
      F,
      G,
      4,
      4,
      () => true,
      () => 0.001,
      noFlip,
    ).filter((t) => t.flip).length;
  expect(lat()).toBe(16);
  expect(lat(true)).toBe(0);
  const src = fs.readFileSync(
    fileURLToPath(new URL("../../scenes/WorldScene.ts", import.meta.url)),
    "utf8",
  );
  expect(src).toMatch(/noFlip: tc\.catalog\.noFlip/);
  expect(src).toMatch(/hash01\(seed, x, y, 0x72\),\s*extra\.noFlip,/);
});

describe("treeJitter", () => {
  const cay = (x: number, y: number, w = 1, group = "cay") =>
    ({ kind: { group, w, d: w }, x, y, variant: 0, flip: false }) as unknown as PlacedScenery;
  it("số chẵn, trong khung -6..6 / -8..0, có đổi theo ô, tất định", () => {
    const thay = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const [dx, dy] = treeJitter(cay(i, i * 3));
      expect(Math.abs(dx)).toBeLessThanOrEqual(6);
      expect(dy <= 0 && dy >= -8).toBe(true);
      expect(Math.abs(dx % 2) + Math.abs(dy % 2)).toBe(0);
      expect(treeJitter(cay(i, i * 3))).toEqual([dx, dy]);
      thay.add(`${dx},${dy}`);
    }
    expect(thay.size).toBeGreaterThan(15);
  });
  it("cây nhiều ô và đá đứng yên", () => {
    expect(treeJitter(cay(3, 4, 2))).toEqual([0, 0]);
    expect(treeJitter(cay(3, 4, 1, "canh"))).toEqual([0, 0]);
  });
});
