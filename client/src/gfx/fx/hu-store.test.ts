// Kho tờ hình chiêu HU (#2869 L1): hằng khớp `perf-budget.json`, đọc manifest không tin, kho LRU (nạp lười, ưu tiên, ghim, lỗi thử lại, đổi trần, dọn), bất biến "không vượt trần".
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  HU_LOW_SCALE,
  HU_PRIO_OTHER,
  HU_PRIO_OWN,
  HU_PRIO_PREFETCH,
  HU_STORE_CAP_BY_TIER,
  HuStore,
  huSheetBytes,
  huSheetUrl,
  parseHuManifest,
  type HuSheetInfo,
} from "./hu-store";

const read = (rel: string) => fs.readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("hu-store: hằng khớp ngân sách", () => {
  it("trần số tờ + hệ số bậc Thấp KHỚP `static.huFx` của perf-budget.json và mặc định của check:budget", async () => {
    // @ts-expect-error mô-đun .mjs của kịch bản không có tệp khai báo kiểu
    const { DEFAULT_HU_FX_LIMITS } = (await import("../../../scripts/check-perf-budget.mjs")) as {
      DEFAULT_HU_FX_LIMITS: { capByTier: Record<string, number>; lowScale: number };
    };
    const b = JSON.parse(read("../../../perf-budget.json")).static.huFx;
    expect(b.capByTier).toEqual(HU_STORE_CAP_BY_TIER);
    expect(b.lowScale).toBe(HU_LOW_SCALE);
    expect(DEFAULT_HU_FX_LIMITS.capByTier).toEqual(HU_STORE_CAP_BY_TIER);
    expect(DEFAULT_HU_FX_LIMITS.lowScale).toBe(HU_LOW_SCALE);
  });
});

describe("hu-store: manifest không tin", () => {
  const real = JSON.parse(read("../../../public/assets/fx-hu/manifest.json"));
  const one = {
    ma: "HU-01",
    w: 84,
    h: 112,
    frames: 7,
    shape: "cone",
    element: "kim",
    neo: [4, 56],
  };

  it("manifest thật đọc đủ 93 tờ và không đổi giá trị", () => {
    const m = parseHuManifest(real)!;
    expect(Object.keys(m.sheets)).toHaveLength(93);
    expect(m.sheets.bach_kim_trao).toEqual(real.sheets.bach_kim_trao);
  });

  it("không đúng dạng thì `undefined`", () => {
    for (const x of [
      null,
      undefined,
      5,
      "x",
      [],
      {},
      { version: 2, sheets: {} },
      { version: 1 },
      { version: 1, sheets: [] },
    ])
      expect(parseHuManifest(x), JSON.stringify(x)).toBeUndefined();
  });

  it("bỏ TỪNG mục sai (id lạ / số ngoài khoảng / thiếu trường / khoá độc), giữ mục đúng", () => {
    const m = parseHuManifest({
      version: 1,
      sheets: {
        tot: one,
        "../x": one,
        Hoa: one,
        __proto__x: one,
        constructor: { ...one, w: 0 },
        w0: { ...one, w: 0 },
        w401: { ...one, w: 401 },
        f17: { ...one, frames: 17 },
        f_le: { ...one, frames: 7.5 },
        thieu: { ma: "HU-01", w: 10, h: 10, frames: 4 },
        nul: null,
        ma_so: { ...one, ma: 5 },
      },
    })!;
    expect(Object.keys(m.sheets)).toEqual(["tot"]);
    expect(Object.getPrototypeOf(m.sheets)).toBeNull(); // khoá "constructor" / "__proto__" không thành thuộc tính kế thừa
    expect(m.sheets.constructor).toBeUndefined();
  });

  it("`neo` bắt buộc và nằm trong khung; `pha` tuỳ chọn nhưng nếu có phải đúng (khoảng trong 0..frames-1, chiêu bay đủ `bay` + `trung`, không vừa bay vừa lặp)", () => {
    const m = parseHuManifest({
      version: 1,
      sheets: {
        tot: one,
        bay: { ...one, frames: 9, pha: { bay: [0, 3], trung: [4, 8] } },
        lap: { ...one, pha: { lap: [2, 5] } },
        khong_neo: { ma: "HU-01", w: 84, h: 112, frames: 7, shape: "cone", element: "kim" },
        neo_ngoai: { ...one, neo: [85, 56] },
        neo_am: { ...one, neo: [-1, 56] },
        neo_le: { ...one, neo: [4.5, 56] },
        neo_dai: { ...one, neo: [4, 56, 9] },
        pha_ngoai: { ...one, pha: { lap: [2, 7] } },
        pha_dao: { ...one, pha: { lap: [5, 2] } },
        bay_thieu: { ...one, pha: { bay: [0, 3] } },
        bay_va_lap: { ...one, frames: 9, pha: { bay: [0, 3], trung: [4, 8], lap: [1, 2] } },
        pha_rong: { ...one, pha: {} },
        pha_chuoi: { ...one, pha: "lap" },
      },
    })!;
    expect(Object.keys(m.sheets).sort()).toEqual(["bay", "lap", "tot"]);
    expect(m.sheets.tot!.neo).toEqual([4, 56]);
    expect(m.sheets.tot!.pha).toBeUndefined();
    expect(m.sheets.bay!.pha).toEqual({ bay: [0, 3], trung: [4, 8] });
    expect(m.sheets.lap!.pha).toEqual({ lap: [2, 5] });
  });

  it("đường dẫn chỉ dựng từ id hợp lệ; id lạ -> undefined (không ghép chuỗi tuỳ ý)", () => {
    expect(huSheetUrl("bach_kim_trao")).toBe("/assets/fx-hu/bach_kim_trao.png");
    for (const id of ["", "../x", "a/b", "A", "1a", "a.png", "a b", "x".repeat(70)])
      expect(huSheetUrl(id), id).toBeUndefined();
  });

  it("byte RGBA: nguyên cỡ = w x frames x h x 4; bậc Thấp = 1/4; tổng 93 tờ khớp số của check:budget", () => {
    const e: HuSheetInfo = {
      ma: "HU-x",
      w: 100,
      h: 50,
      frames: 8,
      shape: "cone",
      element: "kim",
      neo: [2, 25],
    };
    expect(huSheetBytes(e)).toBe(100 * 8 * 50 * 4);
    expect(huSheetBytes(e, HU_LOW_SCALE)).toBe(100 * 8 * 50);
    const m = parseHuManifest(real)!;
    const tong = Object.values(m.sheets).reduce((n, s) => n + huSheetBytes(s), 0);
    expect(tong / 1048576).toBeCloseTo(66.83, 1);
  });
});

/** Lời hứa điều khiển tay + đồng hồ giả. */
function dung(over: { cap?: number; maxConcurrent?: number; retryMs?: number } = {}) {
  let now = 1000;
  let cap = over.cap ?? 2;
  const pend = new Map<string, { ok: (v: string) => void; fail: () => void }>();
  const goi: string[] = [];
  const bo: string[] = [];
  const store = new HuStore<string>({
    capacity: () => cap,
    now: () => now,
    maxConcurrent: over.maxConcurrent,
    retryMs: over.retryMs,
    load: (id) => {
      goi.push(id);
      return new Promise<string>((ok, fail) =>
        pend.set(id, { ok: (v) => ok(v), fail: () => fail(new Error("loi")) }),
      );
    },
    unload: (id) => void bo.push(id),
  });
  const xong = async (id: string) => {
    pend.get(id)!.ok(`tex-${id}`);
    pend.delete(id);
    await Promise.resolve();
    await Promise.resolve();
  };
  const hong = async (id: string) => {
    pend.get(id)!.fail();
    pend.delete(id);
    await Promise.resolve();
    await Promise.resolve();
  };
  return {
    store,
    goi,
    bo,
    xong,
    hong,
    tick: (ms: number) => (now += ms),
    setCap: (c: number) => (cap = c),
  };
}

describe("hu-store: kho LRU", () => {
  it("nạp lười: chưa xin thì không nạp; xin xong thì `get` có tờ; xin lại tờ đã có trả sẵn", async () => {
    const t = dung();
    expect(t.goi).toEqual([]);
    expect(t.store.request("a")).toBe(false);
    expect(t.store.get("a")).toBeUndefined();
    await t.xong("a");
    expect(t.store.get("a")).toBe("tex-a");
    expect(t.store.request("a")).toBe(true);
    expect(t.goi).toEqual(["a"]);
  });

  it("xin trùng (đang nạp / đang chờ) chỉ nạp MỘT lần; id sai văn phạm bị bỏ", async () => {
    const t = dung({ maxConcurrent: 1 });
    t.store.request("a");
    t.store.request("a");
    t.store.request("b");
    t.store.request("b");
    t.store.request("../x");
    expect(t.goi).toEqual(["a"]);
    await t.xong("a");
    expect(t.goi).toEqual(["a", "b"]);
    expect(t.store.stats().queued).toBe(0);
  });

  it("quá trần thì BỎ tờ dùng lâu nhất; `get` tính là vừa dùng", async () => {
    const t = dung({ cap: 2 });
    t.store.request("a");
    await t.xong("a");
    t.tick(10);
    t.store.request("b");
    await t.xong("b");
    t.tick(10);
    t.store.get("a"); // a mới dùng, b cũ nhất
    t.tick(10);
    t.store.request("c");
    await t.xong("c");
    expect(t.bo).toEqual(["b"]);
    expect(t.store.has("a") && t.store.has("c") && !t.store.has("b")).toBe(true);
  });

  it("tờ đang GHIM không bị bỏ (kho tạm vượt trần), hết hạn ghim thì `tick` gỡ", async () => {
    const t = dung({ cap: 1 });
    t.store.request("a");
    await t.xong("a");
    t.store.pin("a", 500);
    t.tick(10);
    t.store.request("b");
    await t.xong("b");
    expect(t.store.stats().resident).toBe(2);
    expect(t.bo).toEqual([]);
    t.tick(600);
    t.store.tick();
    expect(t.bo).toEqual(["a"]);
    expect(t.store.stats().resident).toBe(1);
  });

  it("ưu tiên: của mình trước người khác trước tải sẵn; cùng ưu tiên thì ai xin trước; xin lại với ưu tiên cao hơn thì nâng", async () => {
    const t = dung({ maxConcurrent: 1, cap: 10 });
    t.store.request("dang", HU_PRIO_OTHER);
    t.store.request("pre", HU_PRIO_PREFETCH);
    t.store.request("khac1", HU_PRIO_OTHER);
    t.store.request("mot", HU_PRIO_OWN);
    t.store.request("khac2", HU_PRIO_OTHER);
    t.store.request("pre", HU_PRIO_OWN); // nâng: nay cùng ưu tiên với `mot`; GIỮ lượt xin ban đầu nên đứng TRƯỚC `mot` (xin sau)
    await t.xong("dang");
    await t.xong("pre");
    await t.xong("mot");
    await t.xong("khac1");
    await t.xong("khac2");
    expect(t.goi).toEqual(["dang", "pre", "mot", "khac1", "khac2"]);
  });

  it("nạp lỗi: nhớ `retryMs` (không gõ cửa lại), hết hạn thì thử lại được", async () => {
    const t = dung({ retryMs: 1000 });
    t.store.request("a");
    await t.hong("a");
    expect(t.store.stats().failed).toBe(1);
    t.store.request("a");
    expect(t.goi).toEqual(["a"]);
    t.tick(1001);
    t.store.request("a");
    expect(t.goi).toEqual(["a", "a"]);
    await t.xong("a");
    expect(t.store.get("a")).toBe("tex-a");
    expect(t.store.stats().failed).toBe(0);
  });

  it("đổi trần (đổi bậc đồ hoạ) rồi `tick`: gỡ phần dư, giữ tờ mới dùng nhất", async () => {
    const t = dung({ cap: 4 });
    for (const id of ["a", "b", "c", "d"]) {
      t.store.request(id);
      await t.xong(id);
      t.tick(10);
    }
    t.setCap(2);
    t.store.tick();
    expect(t.bo).toEqual(["a", "b"]);
    expect(t.store.has("c") && t.store.has("d")).toBe(true);
  });

  it("`clear` gỡ hết; tờ đang nạp dở khi `clear` bị gỡ ngay lúc về (không rò texture)", async () => {
    const t = dung();
    t.store.request("a");
    await t.xong("a");
    t.store.request("b");
    t.store.clear();
    expect(t.bo).toEqual(["a"]);
    await t.xong("b");
    expect(t.bo).toEqual(["a", "b"]);
    expect(t.store.stats().resident).toBe(0);
    expect(t.store.request("b")).toBe(false); // dùng lại được sau clear
  });

  it("BẤT BIẾN: xin lộn xộn 40 id, không ghim: số tờ giữ không bao giờ vượt trần (kể cả khi trần giảm giữa chừng)", async () => {
    const t = dung({ cap: 6, maxConcurrent: 3 });
    let seed = 12345;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 200; i++) {
      const id = `s${Math.floor(rnd() * 40)}`;
      t.tick(5);
      if (rnd() < 0.3) t.store.get(id);
      else t.store.request(id, rnd() < 0.3 ? HU_PRIO_OWN : HU_PRIO_OTHER);
      if (i === 120) {
        t.setCap(3);
        t.store.tick();
      }
      // hoàn tất mọi lần nạp đang treo
      for (const id2 of [...t.goi].filter((x, k, a) => a.lastIndexOf(x) === k)) {
        if ((t.store as unknown as { loading: Set<string> }).loading.has(id2)) await t.xong(id2);
      }
      expect(t.store.stats().resident, `vòng ${i}`).toBeLessThanOrEqual(i > 120 ? 3 : 6);
    }
    expect(t.store.stats().peak).toBeLessThanOrEqual(6);
  });
});
