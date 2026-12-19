// Chia lát `placeScenery` (L2 của #2146): `SceneryJob` chạy theo ngân sách thời gian mỗi khung và cho ĐÚNG kết quả của `placeScenery`; catalog + hình tạm; cờ `?scenery=1`.
import { describe, expect, it } from "vitest";
import { getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { SceneryJob } from "./scenery-job";
import { buildZones, buildZonesGen } from "./scenery-grid";
import { npcSpotsOf, placeScenery, placeSceneryGen } from "./scenery-place";
import { sceneryViolations } from "./scenery-check";
import { sanitizeScenery } from "./scenery-data";
import { sampleCatalog } from "./scenery-fixture";
import { DEFAULT_SCENERY_LIMITS } from "./scenery-types";
import { sceneryEnabled, sceneryMode, tempCatalog } from "./scenery-temp";
import type { Tier } from "../quality";

adoptTiledMapFiles();
const TIERS: Tier[] = ["low", "mid", "high", "ultra"];

/** Đồng hồ giả: mỗi lần đọc tiến `tick` ms. */
const fakeClock = (tick: number) => {
  let t = 0;
  return { now: () => (t += tick), reads: () => t / tick };
};

describe("SceneryJob: chạy theo ngân sách, cho đúng kết quả placeScenery", () => {
  const id = "kiem_trach";
  const map = getMap(id)!;
  const cat = sampleCatalog(id);
  const npcs = npcSpotsOf(id);

  it("chia thành NHIỀU lát (>= số hàng của bản đồ) và kết quả y hệt placeScenery (cùng băm, cùng danh sách) ở cả bốn bậc", () => {
    for (const tier of TIERS) {
      const c = fakeClock(1);
      const job = new SceneryJob(map, cat, tier, npcs, c.now);
      let calls = 0;
      while (!job.step(2)) calls++;
      expect(calls, tier).toBeGreaterThan(20); // nhiều khung, không phải một
      expect(job.steps, tier).toBeGreaterThanOrEqual(map.def.h);
      const direct = placeScenery(map, cat, tier, npcs);
      expect(job.result!.fingerprint, tier).toBe(direct.fingerprint);
      expect(job.result!.objects.length).toBe(direct.objects.length);
      expect(job.result!.floor.length).toBe(direct.floor.length);
      expect(sceneryViolations(map, job.result!, cat, tier, npcs), tier).toEqual([]);
    }
  });

  it("lượt VẬT CHẶN (lượt tốn nhất) cũng chia theo hàng: catalog chỉ có cây (không thảm / cảnh / cụm) thì số lát = số hàng bản đồ + 1 + lát dựng vùng", () => {
    for (const mid of ["kiem_trach", "lac_ha", "han_van"]) {
      const m = getMap(mid)!;
      const { catalog } = tempCatalog(mid);
      const job = new SceneryJob(m, catalog, "mid", npcSpotsOf(mid), fakeClock(1).now);
      while (!job.step(1e9));
      // số hàng + 1 (lát cuối) + các lát dựng vùng (mỗi 16 hàng một lát + một lát trước phần tìm đường)
      expect(job.steps, mid).toBe(m.def.h + 1 + Math.floor(m.def.h / 16) + 1);
    }
  });

  it("ngân sách lớn hơn thì ít lần gọi hơn; ngân sách rất lớn xong trong MỘT lần gọi", () => {
    const run = (budget: number) => {
      const c = fakeClock(0.1);
      const job = new SceneryJob(map, cat, "mid", npcs, c.now);
      let n = 1;
      while (!job.step(budget)) n++;
      return n;
    };
    const small = run(0.5);
    const big = run(5);
    expect(small).toBeGreaterThan(big);
    expect(run(1e9)).toBe(1);
  });

  it("luôn chạy >= 1 lát mỗi lần gọi (ngân sách 0 / âm / NaN không bỏ đói)", () => {
    for (const budget of [0, -5, Number.NaN]) {
      const job = new SceneryJob(map, cat, "low", npcs, fakeClock(1).now);
      const before = job.steps;
      job.step(budget);
      expect(job.steps, String(budget)).toBeGreaterThan(before);
    }
    // và vẫn xong
    const job = new SceneryJob(map, cat, "low", npcs, fakeClock(1).now);
    let guard = 0;
    while (!job.step(0) && guard++ < 100000);
    expect(job.done).toBe(true);
  });

  it("đồng hồ trả NaN: dừng sau một lát (không vòng vô hạn)", () => {
    const job = new SceneryJob(map, cat, "low", npcs, () => Number.NaN);
    job.step(10);
    expect(job.steps).toBe(1);
    expect(job.done).toBe(false);
  });

  it("sau khi xong: step trả true ngay, không chạy thêm lát, kết quả giữ nguyên; `ms` cộng dồn không âm", () => {
    const job = new SceneryJob(map, cat, "mid", npcs, fakeClock(1).now);
    while (!job.step(1000));
    const r = job.result;
    const steps = job.steps;
    expect(job.step(1000)).toBe(true);
    expect(job.steps).toBe(steps);
    expect(job.result).toBe(r);
    expect(job.ms).toBeGreaterThanOrEqual(0);
  });

  it("chưa xong thì result = null và done = false", () => {
    const job = new SceneryJob(map, cat, "mid", npcs, fakeClock(1).now);
    job.step(0);
    expect(job.result).toBeNull();
    expect(job.done).toBe(false);
  });
});

describe("dựng vùng chia lát (buildZonesGen): lát đầu của SceneryJob không còn nặng", () => {
  it("chia theo hàng (mỗi 16 hàng một lát) rồi một lát trước phần tìm đường; kết quả y hệt chạy một mạch (buildZones)", () => {
    for (const id of ["kiem_trach", "lac_ha", "hac_phong"]) {
      const map = getMap(id)!;
      const npcs = npcSpotsOf(id);
      const g = buildZonesGen(map, npcs);
      let yields = 0;
      let r = g.next();
      while (!r.done) {
        yields++;
        r = g.next();
      }
      expect(yields, id).toBe(Math.floor(map.def.h / 16) + 1);
      expect(Array.from(r.value), id).toEqual(Array.from(buildZones(map, npcs)));
    }
  });

  it("lát nặng nhất của cả việc rải (đồng hồ thật, Node) nhỏ hơn nhiều tổng: không còn lát đầu ~9 ms dồn một cục ở kiem_trach", () => {
    const id = "kiem_trach";
    // Tỉ lệ (lát nặng nhất / tổng) của MỘT lượt chạy. Máy tải (cả bộ `npm test` chạy song song, GC) chỉ làm tỉ lệ XẤU đi (một lát bị đứng giữa chừng), không bao giờ
    // tốt đi: lấy lượt TỐT NHẤT thì nhiễu mất, còn lỗi thật (dựng một mạch = một lát chiếm gần hết, hoặc lát đầu ~40 %) thì lượt nào cũng xấu. Chạy tới khi MỘT lượt đạt (tối đa 25 lượt):
    // lúc yên thường đạt ngay lượt đầu; tải 15-19 từng làm cả 5 lượt cố định đều xấu (min 0,408 > 0,35, I báo 19/12) trong khi chạy riêng 3 / 3 xanh.
    const MAX_REPS = 25;
    const ratios: number[] = [];
    let slices = 0;
    for (let rep = 0; rep < MAX_REPS && !(Math.min(...ratios) < 0.35); rep++) {
      const g = placeSceneryGen(getMap(id)!, tempCatalog(id).catalog, "mid", npcSpotsOf(id));
      const times: number[] = [];
      for (;;) {
        const t0 = performance.now();
        const r = g.next();
        times.push(performance.now() - t0);
        if (r.done) break;
      }
      ratios.push(Math.max(...times) / times.reduce((a, b) => a + b, 0));
      slices = times.length;
    }
    // đo được 12-26 % khi chạy yên; trước khi chia lát lát đầu ~9 / ~22 ms = 40 % và là lát duy nhất > 5 ms
    expect(Math.min(...ratios)).toBeLessThan(0.35);
    expect(slices).toBeGreaterThan(getMap(id)!.def.h);
  });
});

describe("SceneryJob.maxMs: lần gọi lâu nhất trong một khung", () => {
  const id = "lac_ha";
  const map = getMap(id)!;
  const cat = sampleCatalog(id);
  const npcs = npcSpotsOf(id);

  it("bằng lần gọi lâu nhất (không phải tổng): ngân sách nhỏ chia nhiều lần gọi, mỗi lần ngắn; ngân sách lớn xong trong MỘT lần gọi dài", () => {
    const small = new SceneryJob(map, cat, "high", npcs, fakeClock(1).now);
    while (!small.step(3)) {
      /* chạy hết */
    }
    const big = new SceneryJob(map, cat, "high", npcs, fakeClock(1).now);
    expect(big.step(1e9)).toBe(true);
    expect(small.maxMs).toBeGreaterThan(0);
    expect(small.maxMs).toBeLessThan(small.ms); // nhiều lần gọi: lần lâu nhất < tổng
    expect(big.maxMs).toBe(big.ms); // một lần gọi: lần lâu nhất = tổng
    expect(small.maxMs).toBeLessThan(big.maxMs / 5); // chia lát thật sự làm khung ngắn đi
  });

  it("mới tạo thì 0; không âm khi đồng hồ chạy lùi", () => {
    const job = new SceneryJob(map, cat, "high", npcs, fakeClock(1).now);
    expect(job.maxMs).toBe(0);
    let t = 100;
    const back = new SceneryJob(map, cat, "high", npcs, () => (t -= 5));
    back.step(1);
    expect(back.maxMs).toBe(0);
  });
});

describe("SceneryJob.tryStep: không bao giờ ném lỗi (dữ liệu lạ làm bộ rải hỏng giữa chừng)", () => {
  const id = "lac_ha";
  const map = getMap(id)!;
  const npcs = npcSpotsOf(id);

  it("việc bình thường: running rồi done, kết quả y hệt step", () => {
    const job = new SceneryJob(map, sampleCatalog(id), "high", npcs, fakeClock(1).now);
    let r = job.tryStep(2);
    let calls = 0;
    while (r === "running" && calls++ < 100000) r = job.tryStep(2);
    expect(r).toBe("done");
    expect(job.error).toBeNull();
    expect(job.result!.fingerprint).toBe(
      placeScenery(map, sampleCatalog(id), "high", npcs).fingerprint,
    );
    expect(job.tryStep(2)).toBe("done"); // gọi tiếp sau khi xong: vẫn done
  });

  it("bộ rải ném lỗi giữa chừng: trả failed (không ném), error có lý do, gọi tiếp vẫn failed, không có kết quả", () => {
    // bản đồ giả mà đọc `tiles` ném lỗi: bộ rải ném ngay ở lát đầu
    const broken = {
      def: map.def,
      get tiles(): never {
        throw new Error("ô hỏng");
      },
    } as unknown as typeof map;
    const job = new SceneryJob(broken, sampleCatalog(id), "high", npcs, fakeClock(1).now);
    let r: string = "";
    expect(() => (r = job.tryStep(2))).not.toThrow();
    expect(r).toBe("failed");
    expect(job.error).toMatch(/ô hỏng/);
    expect(job.result).toBeNull();
    expect(job.tryStep(2)).toBe("failed");
    expect(job.done).toBe(false);
  });

  it("`step` thường vẫn ném lỗi như cũ (chỉ `tryStep` nuốt): bên gọi cũ không đổi hành vi", () => {
    const broken = {
      def: map.def,
      get tiles(): never {
        throw new Error("ô hỏng");
      },
    } as unknown as typeof map;
    const job = new SceneryJob(broken, sampleCatalog(id), "high", npcs, fakeClock(1).now);
    expect(() => job.step(2)).toThrow(/ô hỏng/);
  });
});

describe("catalog + hình tạm", () => {
  it("tempCatalog đi qua sanitizeScenery; chỉ có cây chặn; có khuôn 1x1 / 2x2 / 3x3 ưu tiên 1; hình tạm khớp id", () => {
    const { catalog, looks } = tempCatalog("kiem_trach");
    expect(catalog.kinds.every((k) => k.group === "cay" && k.blocks)).toBe(true);
    const p1 = catalog.kinds.filter((k) => k.priority === 1);
    for (const [w, d] of [
      [1, 1],
      [2, 2],
      [3, 3],
    ])
      expect(
        p1.some((k) => k.w === w && k.d === d),
        `${w}x${d}`,
      ).toBe(true);
    expect(
      p1.filter((k) => k.w === 1).reduce((n, k) => n + k.frames.length, 0),
    ).toBeGreaterThanOrEqual(3);
    for (const k of catalog.kinds) {
      const look = looks.get(k.id)!;
      expect(look, k.id).toBeDefined();
      expect(look.tints.length, k.id).toBe(k.frames.length);
      expect(look.scale).toBeGreaterThanOrEqual(1);
    }
    // cổ thụ đủ cao để vào bộ mờ che người (>= 3 ô = 96 px: khung 32 px x 2 x scale)
    for (const k of catalog.kinds.filter((x) => x.w > 1))
      expect(32 * 2 * looks.get(k.id)!.scale).toBeGreaterThanOrEqual(96);
    for (const k of catalog.kinds.filter((x) => x.w === 1))
      expect(32 * 2 * looks.get(k.id)!.scale).toBeLessThan(96);
  });

  it('`groups: ["cay"]` bỏ yêu cầu phủ đá; mặc định (cả hai nhóm) thì báo ô đá chưa có khuôn và thiếu khuôn 1x1 mặc định', () => {
    const m = getMap("kiem_trach")!;
    const { catalog } = tempCatalog("kiem_trach");
    const set = placeScenery(m, catalog, "mid", npcSpotsOf("kiem_trach"));
    const dflt = sceneryViolations(m, set, catalog, "mid", npcSpotsOf("kiem_trach")).join("\n");
    expect(dflt).toMatch(/V2 ô chặn .* không có khuôn nào phủ/);
    expect(dflt).toMatch(/V5 catalog: thiếu cảnh chặn 1x1 ưu tiên 1 cho ô T\.Rock/);
    expect(
      sceneryViolations(m, set, catalog, "mid", npcSpotsOf("kiem_trach"), { groups: ["cay"] }),
    ).toEqual([]);
    // nhóm cây vẫn phải phủ: bỏ hết loài 1x1 thì `groups: ["cay"]` vẫn báo
    const noSmall = { ...catalog, kinds: catalog.kinds.filter((k) => k.w > 1) };
    const set2 = placeScenery(m, noSmall, "mid", npcSpotsOf("kiem_trach"));
    expect(
      sceneryViolations(m, set2, noSmall, "mid", npcSpotsOf("kiem_trach"), {
        groups: ["cay"],
      }).join("\n"),
    ).toMatch(/V2 ô chặn|V5 catalog: thiếu cây 1x1/);
  });

  it("catalog tạm (dựng trực tiếp, không qua sanitize trong gói) HỢP LỆ như dữ liệu thật: tuần tự hoá rồi `sanitizeScenery` cho ra đúng catalog đó", () => {
    for (const mid of ["kiem_trach", "lac_ha", "bi_canh_linh_hu"]) {
      const { catalog } = tempCatalog(mid);
      const raw = {
        version: 1,
        mapId: mid,
        frames: Object.fromEntries(catalog.frames),
        // `group` suy ra từ id khi đọc tệp
        kinds: catalog.kinds.map(({ group: _g, ...rest }) => rest),
        clusters: [],
        far: [],
        fx: [],
      };
      const r = sanitizeScenery(raw, mid, DEFAULT_SCENERY_LIMITS);
      expect(r.ok, mid).toBe(true);
      if (r.ok) expect(r.catalog).toEqual(catalog);
    }
  });

  it("nhớ theo bản đồ (cùng đối tượng), khác bản đồ thì khác id", () => {
    expect(tempCatalog("lac_ha")).toBe(tempCatalog("lac_ha"));
    expect(tempCatalog("lac_ha").catalog.kinds[0]!.id.startsWith("lac_ha.")).toBe(true);
    expect(tempCatalog("han_van").catalog.kinds[0]!.id.startsWith("han_van.")).toBe(true);
  });

  it("rải bằng catalog tạm trên 13 bản đồ thật x 4 bậc: sceneryViolations rỗng (mọi ô cây có đúng một khuôn), có cổ thụ", async () => {
    const { DUNGEON_MAPS, MAPS } = await import("@tien-gioi/shared");
    for (const d of [...MAPS, ...DUNGEON_MAPS]) {
      const m = getMap(d.id)!;
      const { catalog } = tempCatalog(d.id);
      const npcs = npcSpotsOf(d.id);
      for (const tier of TIERS) {
        const set = placeScenery(m, catalog, tier, npcs);
        expect(
          sceneryViolations(m, set, catalog, tier, npcs, { groups: ["cay"] }),
          `${d.id}/${tier}`,
        ).toEqual([]);
      }
      const hi = placeScenery(m, catalog, "high", npcs);
      expect(hi.objects.filter((p) => p.kind.w > 1).length, d.id).toBeGreaterThan(0);
      // chỉ cây: không có vật không chặn nào (chưa có hình cho thảm / cảnh)
      expect(hi.floor).toHaveLength(0);
    }
  });
});

describe("sceneryMode: chế độ cờ ?scenery (PR1 của L5, mặc định TẮT)", () => {
  it("`1` = tường minh (dev: lùi hình tạm), `auto` = đường người chơi (chỉ gói thật), còn lại TẮT (kể cả `0`, không cờ)", () => {
    expect(sceneryMode("?scenery=1")).toBe("explicit");
    expect(sceneryMode("?a=1&scenery=1&b=2")).toBe("explicit");
    expect(sceneryMode("?scenery=auto")).toBe("auto");
    for (const off of [
      "",
      "?debug=1",
      "?scenery=0",
      "?scenery=",
      "?scenery=true",
      "?scenery=2",
      "?scenery=AUTO",
      "?SCENERY=1",
    ])
      expect(sceneryMode(off), off).toBe("off");
  });
  it("`sceneryEnabled` bật ở cả hai chế độ bật và tắt ở `off`", () => {
    expect(sceneryEnabled("?scenery=auto")).toBe(true);
    expect(sceneryEnabled("?scenery=1")).toBe(true);
    expect(sceneryEnabled("?scenery=0")).toBe(false);
  });
});

describe("sceneryEnabled: cờ ?scenery=1 (mặc định TẮT)", () => {
  it("chỉ ?scenery=1 mới bật", () => {
    expect(sceneryEnabled("")).toBe(false);
    expect(sceneryEnabled("?debug=1")).toBe(false);
    expect(sceneryEnabled("?scenery=1")).toBe(true);
    expect(sceneryEnabled("?a=1&scenery=1")).toBe(true);
    for (const bad of ["?scenery=0", "?scenery=true", "?scenery=", "?scenery=2", "?SCENERY=1"])
      expect(sceneryEnabled(bad), bad).toBe(false);
  });
});
