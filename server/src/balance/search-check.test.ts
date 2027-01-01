// Đo thời gian TÌM quái bằng mã server thật (#406 mục 7): tìm đường, thợ săn, bảng đối chiếu, độ nhạy.
import { describe, expect, it } from "vitest";
import { MONSTER_BY_ID, TILE, getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { ASSUME } from "./simulate";
import {
  SEARCH_KILLS,
  SEARCH_KILLS_BOSS,
  SEARCH_OPTIMISM_LIMIT,
  SEARCH_SEEDS,
  SEARCH_SEEDS_BOSS,
  SEARCH_VIEWS,
  gridOf,
  newGrid,
  planPath,
  searchCases,
  breakEvenMangSec,
  searchCalibrated,
  searchCheck,
  searchRun,
  sweepOf,
  searchSensitivity,
  slackOf,
  viewOfScreen,
  type SearchRow,
} from "./search-check";

// Đo trên bản đồ Tiled người chơi thật sự đứng, cùng nguồn với bảng `docs/CAN_BANG.md` (#3226); không nhận thì `getMap` trả bản sinh theo seed.
adoptTiledMapFiles();

/** Lưới từ hình vẽ: '#' chặn, '.' đi được. */
function grid(rows: string[]) {
  const h = rows.length,
    w = rows[0].length;
  const free = new Uint8Array(w * h);
  rows.forEach((r, y) => [...r].forEach((c, x) => (free[y * w + x] = c === "#" ? 0 : 1)));
  return newGrid(w, h, free);
}
const centre = (g: { w: number }, cell: number) => ({
  x: ((cell % g.w) + 0.5) * TILE,
  y: (Math.floor(cell / g.w) + 0.5) * TILE,
});

describe("planPath: đường đi ngắn nhất trên lưới ô", () => {
  it("đi vòng qua tường, không bao giờ bước lên ô chặn, mỗi bước sang ô kề", () => {
    const g = grid(["..#..", "..#..", "..#..", "..#..", "....."]);
    const goal = 0 * g.w + 4;
    const r = planPath(g, 0.5 * TILE, 0.5 * TILE, new Set([goal]))!;
    expect(r).not.toBeNull();
    expect(r.cells[0]).toBe(0);
    expect(r.cells.at(-1)).toBe(goal);
    for (const c of r.cells) expect(g.free[c]).toBe(1);
    for (let i = 1; i < r.cells.length; i++) {
      const a = centre(g, r.cells[i - 1]),
        b = centre(g, r.cells[i]);
      expect(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))).toBe(TILE);
    }
    // 8 bước thẳng + 2 bước chéo: xuống cột 0, chéo qua khe, dọc đáy, chéo lên cột 4 rồi lên hàng 0 (đường chim bay chỉ 4 ô)
    expect(r.length).toBeCloseTo(8 + 2 * Math.SQRT2, 9);
  });

  it("đường thẳng thì độ dài đúng bằng số ô; đi chéo tính căn 2", () => {
    const g = grid(["......", "......", "......"]);
    expect(planPath(g, 0.5 * TILE, 0.5 * TILE, new Set([5]))!.length).toBe(5);
    const diag = planPath(g, 0.5 * TILE, 0.5 * TILE, new Set([2 * g.w + 2]))!;
    expect(diag.length).toBeCloseTo(2 * Math.SQRT2, 9);
  });

  it("không cắt góc tường: hai ô chéo mà hai ô kề theo trục bị chặn thì không đi được", () => {
    const g = grid([".#", "#."]);
    expect(planPath(g, 0.5 * TILE, 0.5 * TILE, new Set([1 * g.w + 1]))).toBeNull();
  });

  it("không tới được thì trả null; ô xuất phát cũng là đích thì độ dài 0", () => {
    const g = grid([".#.", ".#.", ".#."]);
    expect(planPath(g, 0.5 * TILE, 0.5 * TILE, new Set([2]))).toBeNull();
    expect(planPath(g, 0.5 * TILE, 0.5 * TILE, new Set([0]))!.length).toBe(0);
  });

  it("gọi nhiều lần liên tiếp trên cùng lưới cho cùng kết quả (bộ nhớ nháp được tái dùng đúng)", () => {
    const g = grid(["..#..", "..#..", "..#..", "..#..", "....."]);
    const a = planPath(g, 0.5 * TILE, 0.5 * TILE, new Set([4]))!;
    planPath(g, 4.5 * TILE, 4.5 * TILE, new Set([0]));
    const b = planPath(g, 0.5 * TILE, 0.5 * TILE, new Set([4]))!;
    expect(b).toEqual(a);
  });

  it("trên bản đồ thật: từ trấn tới một ô trống xa, đường đi hợp lệ và không dài quá 2,5 lần đường chim bay", () => {
    for (const id of ["lac_ha", "hac_phong", "am_suong", "han_van"]) {
      const map = getMap(id)!;
      const g = gridOf(map);
      const sx = map.townPx.x,
        sy = map.townPx.y;
      // ô trống đầu tiên cách trấn >= 1000 px theo hàng ngang
      let goal = -1;
      for (let c = 0; c < g.free.length && goal < 0; c++) {
        if (!g.free[c]) continue;
        const p = centre(g, c);
        if (Math.hypot(p.x - sx, p.y - sy) >= 1000) goal = c;
      }
      const r = planPath(g, sx, sy, new Set([goal]))!;
      expect(r, id).not.toBeNull();
      for (const c of r.cells) expect(g.free[c], id).toBe(1);
      const straight = Math.hypot(centre(g, goal).x - sx, centre(g, goal).y - sy) / TILE;
      expect(r.length, id).toBeGreaterThanOrEqual(straight - 1);
      expect(r.length, id).toBeLessThan(straight * 2.5);
    }
  });
});

describe("vùng nhìn theo fitZoom của client (B, review #459)", () => {
  it("ba cỡ màn hình chuẩn: máy tính 1280x720 nhìn 1138x640, điện thoại ngang 844x390 nhìn 1125x520, dọc 390x844 nhìn 508x1100", () => {
    const size = (v: { hw: number; hh: number }) => [Math.round(v.hw * 2), Math.round(v.hh * 2)];
    expect(size(SEARCH_VIEWS.pc)).toEqual([1138, 640]);
    expect(size(SEARCH_VIEWS.phone)).toEqual([1125, 520]);
    expect(size(SEARCH_VIEWS.phonePortrait)).toEqual([508, 1100]);
    expect(SEARCH_VIEWS.all.hw).toBe(Infinity);
  });

  it("không bao giờ vượt vùng nhìn của server (1900 x 1100 px): màn hình rất lớn cũng bị kẹp", () => {
    for (const [w, h] of [
      [1280, 720],
      [1920, 1080],
      [3840, 2160],
      [844, 390],
      [390, 844],
      [320, 568],
    ]) {
      const v = viewOfScreen(w, h);
      expect(v.hw * 2, `${w}x${h}`).toBeLessThanOrEqual(1900 + 1e-6);
      expect(v.hh * 2, `${w}x${h}`).toBeLessThanOrEqual(1100 + 1e-6);
    }
  });
});

describe("bản đồ đem đo", () => {
  it("getMap là bản dựng từ tệp Tiled (Âm Sương có vùng sinh Thạch Quy), không phải bản sinh theo seed", () => {
    expect(getMap("am_suong")!.spawnZonesOf("thach_quy").length).toBeGreaterThan(0);
  });
});

describe("searchRun: thợ săn bất tử trong World thật", () => {
  it("cùng hạt giống cho đúng cùng kết quả; hạt giống khác cho kết quả khác", () => {
    const a = searchRun("am_suong", "suong_ho", 3, 0, 6, 1);
    const b = searchRun("am_suong", "suong_ho", 3, 0, 6, 1);
    const c = searchRun("am_suong", "suong_ho", 3, 0, 6, 2);
    expect(b).toEqual(a);
    expect(c.searches).not.toEqual(a.searches);
    expect(a.searches).toHaveLength(6);
    for (const x of a.searches) {
      expect(Number.isFinite(x)).toBe(true);
      expect(x).toBeGreaterThanOrEqual(0);
    }
  });

  it("hạ đủ số lần yêu cầu ở mọi mức nhìn, kể cả quái thưa (trùm 2 con) và nhìn hẹp", () => {
    for (const view of Object.values(SEARCH_VIEWS)) {
      const r = searchRun("am_suong", "hac_giao", 3, 0, 3, 1, view);
      expect(r.searches).toHaveLength(3);
      expect(r.simSeconds).toBeLessThan(3 * 3600);
    }
  });

  it("không kẹt: trùm thưa ở Âm Sương (hạt giống từng làm thợ săn đứng ì tới giới hạn 3 giờ vì đích không tới được / dao động giữa hai con) hạ đủ 6 lần trong vài phút mô phỏng", () => {
    for (const seed of [2, 3, 5, 10])
      for (const view of [SEARCH_VIEWS.pc, SEARCH_VIEWS.phone]) {
        const r = searchRun("am_suong", "hac_giao", 3, 0, 6, seed, view);
        expect(r.searches, `seed ${seed}`).toHaveLength(6);
        expect(r.simSeconds, `seed ${seed}`).toBeLessThan(1800);
      }
  });

  it("biết hết bản đồ không bao giờ chậm hơn nhìn hẹp ở loài thưa (cùng hạt giống)", () => {
    const mean = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
    // Trung bình trên 4 hạt giống (không phải một): một hạt giống duy nhất đổi quỹ đạo mỗi khi bảng rơi của Xích Mãng thêm / bớt một dòng (mỗi dòng gọi thêm `Math.random`),
    // nên thêm sách chiêu vào Xích Mãng từng làm hạt giống 1 đỏ (15,1 > 14,3) dù hạt 2-8 đều chênh 1,5-4 lần. Cách đo 4 hạt: ~11 (biết hết) so với ~16-24 (nhìn hẹp).
    const of = (v: (typeof SEARCH_VIEWS)[keyof typeof SEARCH_VIEWS]) =>
      mean([1, 2, 3, 4].flatMap((seed) => searchRun("lac_ha", "mang", 3, 0, 6, seed, v).searches));
    const all = of(SEARCH_VIEWS.all);
    expect(all).toBeLessThan(of(SEARCH_VIEWS.pc));
    expect(all).toBeLessThan(of(SEARCH_VIEWS.phone));
    expect(all).toBeLessThan(of(SEARCH_VIEWS.phonePortrait));
  });
});

describe("bảng đối chiếu thời gian tìm quái", () => {
  const cases = searchCases();
  let rows: SearchRow[] | null = null;
  const getRows = () => (rows ??= cases.map((c) => searchCheck(c)));

  it("có đủ 16 dòng: mọi loài có giả định ở mọi bản đồ thường có quái đó, kể cả Kim Đan và Nguyên Anh (M7.10)", () => {
    expect(cases).toHaveLength(16);
    const key = (c: { mapId: string; monsterId: string }) => `${c.mapId}/${c.monsterId}`;
    for (const k of [
      "lac_ha/tho",
      "lac_ha/lang",
      "lac_ha/ho",
      "lac_ha/mang",
      "hac_phong/lang",
      "hac_phong/ho",
      "hac_phong/mang",
      "am_suong/suong_ho",
      "am_suong/thach_quy",
      "am_suong/doc_thiem",
      "am_suong/hac_giao",
      "han_van/han_lang",
      "han_van/phong_nha",
      "han_van/cot_tuong",
      "han_van/doc_tuoc",
      "han_van/thien_han_vuong",
    ])
      expect(cases.map(key), k).toContain(k);
  });

  it("mô hình KHÔNG lạc quan: thợ săn biết hết bản đồ (cận dưới) không đo quá 1,25x giả định ở dòng nào", () => {
    for (const r of getRows()) {
      expect(r.ratio, `${r.mapId} ${r.monsterId}`).toBeLessThanOrEqual(SEARCH_OPTIMISM_LIMIT);
      expect(r.mean, `${r.mapId} ${r.monsterId}`).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(r.mean)).toBe(true);
      expect(r.n).toBe(
        MONSTER_BY_ID[r.monsterId].boss
          ? SEARCH_SEEDS_BOSS * SEARCH_KILLS_BOSS
          : SEARCH_SEEDS * SEARCH_KILLS,
      );
      expect(r.assumed).toBe(ASSUME.searchSec[r.monsterId]);
    }
  }, 60_000);

  it("độ vụng: trung vị của các dòng loài THƯỜNG (trùm không góp), nhân và cộng; chỉ trùm bị thay giả định (bản đồ chậm hơn); ASSUME.searchSec được KHÔI PHỤC", () => {
    // dòng giả: giữ cho phép tính kiểm được bằng tay (bảng thật kiểm ở can-bang-sync.test.ts)
    const row = (
      monsterId: string,
      assumed: number,
      mean: number,
      mapId = "lac_ha",
    ): SearchRow => ({
      mapId,
      mapName: mapId,
      monsterId,
      cap: 1,
      assumed,
      mean,
      median: mean,
      p90: mean,
      n: 1,
      ratio: mean / assumed,
    });
    const rows = [
      row("tho", 6, 1.5), // nhân 4, cộng 4.5
      row("lang", 8, 4), // nhân 2, cộng 4
      row("ho", 12, 3), // nhân 4, cộng 9
      row("mang", 90, 20), // trùm: không góp vào độ vụng
      row("mang", 90, 25, "hac_phong"),
      row("hac_giao", 90, 30, "am_suong"),
    ];
    const before = { ...ASSUME.searchSec };
    expect(slackOf(rows, "nhan")).toBe(4);
    expect(slackOf(rows, "cong")).toBe(4.5);
    const nhan = searchCalibrated(rows, 4, "nhan");
    expect(nhan.searchSec).toEqual({ mang: 100, hac_giao: 120 });
    const cong = searchCalibrated(rows, 4.5, "cong");
    expect(cong.searchSec).toEqual({ mang: 29.5, hac_giao: 34.5 });
    expect(cong.pace.mangRatio).toHaveLength(3);
    // Xích Mãng tìm nhanh hơn (29,5 so với 100 giây) thì sinh lợi hơn bãi mới
    expect(Math.max(...cong.pace.mangRatio)).toBeGreaterThan(Math.max(...nhan.pace.mangRatio));
    expect({ ...ASSUME.searchSec }).toEqual(before);
  });

  it("độ vụng trên số đo thật (ba cỡ gộp): nhân > 1 và cộng > 0, nghĩa là mô hình chừa chỗ cho người thật", () => {
    const pooled = [SEARCH_VIEWS.pc, SEARCH_VIEWS.phonePortrait].flatMap((v) =>
      cases.filter((c) => !MONSTER_BY_ID[c.monsterId].boss).map((c) => searchCheck(c, v)),
    );
    expect(slackOf(pooled, "nhan")).toBeGreaterThan(1);
    expect(slackOf(pooled, "cong")).toBeGreaterThan(0);
  }, 120_000); // chạy riêng ~18 s; cả bộ test song song trên máy chung (nhiều dev + CI) đã quá 60 s một lần: trần nới 2x, thước đo không đổi

  it("ngưỡng hoà vốn của Xích Mãng: mô hình (90 giây) đạt nên ngưỡng không cao hơn; đạt ở ngưỡng, KHÔNG đạt ngay dưới ngưỡng; khôi phục ASSUME.searchSec", () => {
    const before = { ...ASSUME.searchSec };
    const be = breakEvenMangSec();
    expect(be).toBeGreaterThan(1);
    expect(be).toBeLessThanOrEqual(ASSUME.searchSec.mang);
    expect({ ...ASSUME.searchSec }).toEqual(before);
    const ratioAt = (t: number) => {
      ASSUME.searchSec.mang = t;
      try {
        return Math.max(...searchSensitivity([]).model.mangRatio);
      } finally {
        Object.assign(ASSUME.searchSec, before);
      }
    };
    expect(ratioAt(be + 0.01)).toBeLessThanOrEqual(1.5);
    expect(ratioAt(be - 1)).toBeGreaterThan(1.5);
    // giới hạn khác thì ngưỡng khác: chặt hơn (1,2x) cần thời gian tìm dài hơn
    expect(breakEvenMangSec(1.2)).toBeGreaterThan(be);
  }, 60_000);

  it("độ nhạy: thay giả định bằng số đo rồi KHÔI PHỤC ASSUME.searchSec; số đo nhanh hơn thì nhịp nhanh hơn", () => {
    const before = { ...ASSUME.searchSec };
    const s = searchSensitivity(getRows());
    expect({ ...ASSUME.searchSec }).toEqual(before);
    // số liệu mô hình khớp bảng Kim Đan sau nội dung (mục 30: 4,2 giờ tối ưu; #1333 sàn thưởng nhiệm vụ: 3,9 giờ; trước đó 5,2 giờ, 5,7 giờ bãi mới): chặn trôi mà không ai hay
    expect(s.model.kimDan / 60).toBeGreaterThan(3.8);
    expect(s.model.kimDan / 60).toBeLessThan(6);
    expect(s.model.kimDanNoMang).toBeGreaterThanOrEqual(s.model.kimDan);
    expect(s.measured.luyenKhi).toBeLessThan(s.model.luyenKhi);
    expect(s.measured.trucCo).toBeLessThan(s.model.trucCo);
    expect(s.measured.kimDan).toBeLessThan(s.model.kimDan);
    expect(s.model.mangRatio).toHaveLength(3);
    for (const r of [...s.model.mangRatio, ...s.measured.mangRatio]) {
      expect(Number.isFinite(r)).toBe(true);
      expect(r).toBeGreaterThanOrEqual(0);
    }
  }, 60_000);
});

it("bản đồ đã nới (mục 131): thợ săn chỉ quét trong vùng lõi, nơi `spawnMonster` rải quái", () => {
  adoptTiledMapFiles();
  const map = getMap("lac_ha")!;
  expect(map.worldW).toBeGreaterThan(map.corePx.w);
  for (const id of ["tho", "lang", "ho", "mang"]) {
    const w = map.worldW / TILE;
    const dich = [...sweepOf(map, MONSTER_BY_ID[id]!).goal].filter((g) => g >= 0);
    expect(dich.length, id).toBeGreaterThan(5);
    for (const g of dich)
      expect(map.inCore((g % w) * TILE, Math.floor(g / w) * TILE), `${id} ${g}`).toBe(true);
  }
});
