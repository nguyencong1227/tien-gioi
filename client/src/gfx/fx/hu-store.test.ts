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

  it("manifest thật đọc đủ 134 tờ (HU-01..134) và không đổi giá trị", () => {
    const m = parseHuManifest(real)!;
    expect(Object.keys(m.sheets)).toHaveLength(134);
    expect(m.sheets.bach_kim_trao).toEqual(real.sheets.bach_kim_trao);
  });

  it("`tam`: chỉ nhận số nguyên 1..600; giá trị khác bị bỏ mà không mất tờ", () => {
    const doc = (tam: unknown) =>
      parseHuManifest({ version: 1, sheets: { thu_nghiem: { ...one, tam } } })!.sheets.thu_nghiem!;
    expect(doc(133).tam).toBe(133);
    for (const la of [0, -5, 1.5, 601, "133", null, Number.NaN])
      expect("tam" in doc(la), String(la)).toBe(false);
  });

  it("`dep`: chỉ nhận số trong [0,3; 1); giá trị khác bị bỏ mà không mất tờ", () => {
    const doc = (dep: unknown) =>
      parseHuManifest({ version: 1, sheets: { thu_nghiem: { ...one, dep } } })!.sheets.thu_nghiem!;
    expect(doc(0.6).dep).toBe(0.6);
    for (const la of [0, -1, 0.1, 1, 5, "0.6", null, Number.NaN])
      expect("dep" in doc(la), String(la)).toBe(false);
  });

  it("`yen`: chỉ nhận số nguyên trong 1..số khung - 1; giá trị khác bị bỏ mà không mất tờ", () => {
    const doc = (yen: unknown) =>
      parseHuManifest({ version: 1, sheets: { thu_nghiem: { ...one, yen } } })!.sheets.thu_nghiem!;
    expect(doc(one.frames - 1).yen).toBe(one.frames - 1);
    for (const la of [0, -1, 1.5, one.frames, "2", null, Number.NaN])
      expect("yen" in doc(la), String(la)).toBe(false);
  });

  it("cờ `dung` (vật đứng, #3332): chỉ nhận đúng `true`; giá trị khác bị bỏ mà không mất tờ", () => {
    const doc = (dung: unknown) =>
      parseHuManifest({ version: 1, sheets: { thu_nghiem: { ...one, dung } } })!.sheets.thu_nghiem!;
    expect(doc(true).dung).toBe(true);
    for (const la of [undefined, false, 1, "true", null, {}]) {
      expect(doc(la).ma).toBe("HU-01");
      expect("dung" in doc(la), String(la)).toBe(false);
    }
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

  it("byte RGBA: nguyên cỡ = w x frames x h x 4; bậc Thấp = 1/4; tổng 134 tờ khớp số của check:budget", () => {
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
    const nguyen = Object.values(m.sheets).reduce(
      (n, s) => n + huSheetBytes({ ...s, cat: undefined }),
      0,
    );
    expect(nguyen / 1048576).toBeCloseTo(93.97, 1);
    // tờ có bảng cắt (#3112): chỉ phần có hình
    expect(tong).toBeLessThan(nguyen * 0.65);
    expect(huSheetBytes({ ...e, cat: { w: 30, h: 20, o: [] } })).toBe(30 * 20 * 4);
    expect(huSheetBytes({ ...e, cat: { w: 30, h: 20, o: [] } }, HU_LOW_SCALE)).toBe(100 * 8 * 50);
  });

  it("bảng cắt `cat` (#3112): đúng thì giữ; hỏng kiểu nào cũng chỉ BỎ bảng (nạp tờ nguyên), không mất tờ", () => {
    const o = [
      [0, 0, 10, 8, 3, 2],
      [11, 0, 5, 20, 35, 20],
    ];
    const doc = (cat: unknown) =>
      parseHuManifest({
        version: 1,
        sheets: {
          a: {
            ma: "HU-x",
            w: 40,
            h: 40,
            frames: 2,
            shape: "cone",
            element: "kim",
            neo: [2, 2],
            cat,
          },
        },
      })!.sheets.a!;
    expect(doc({ w: 16, h: 20, o }).cat).toEqual({ w: 16, h: 20, o });
    const doi = (i: number, v: unknown) => [o[0], o[1]!.map((x, j) => (j === i ? v : x))];
    for (const [ten, cat] of Object.entries({
      thieu_khung: { w: 16, h: 20, o: [o[0]] },
      khong_mang: { w: 16, h: 20, o: "x" },
      rong_0: { w: 0, h: 20, o },
      qua_lon: { w: 9000, h: 20, o },
      ngoai_texture_x: { w: 15, h: 20, o },
      ngoai_texture_y: { w: 16, h: 19, o },
      ngoai_khung_x: { w: 16, h: 20, o: doi(4, 36) },
      ngoai_khung_y: { w: 16, h: 20, o: doi(5, 21) },
      am: { w: 16, h: 20, o: doi(0, -1) },
      le: { w: 16, h: 20, o: doi(2, 4.5) },
      thieu_so: { w: 16, h: 20, o: [o[0], o[1]!.slice(0, 5)] },
      chuoi: "cat",
      rong: null,
    })) {
      const s = doc(cat);
      expect(s, ten).toBeDefined();
      expect(s.cat, ten).toBeUndefined();
    }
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

describe("hu-store: ưu tiên BẢO VỆ tờ của mình khi kho đầy (bậc Thấp 2 tờ; A góp ý ở #2918)", () => {
  /** Nạp một tờ rồi chờ xong, qua `dung`. */
  async function nap(t: ReturnType<typeof dung>, id: string, prio: number) {
    t.store.request(id, prio);
    await t.xong(id);
    t.tick(10);
  }

  it("kho đầy toàn tờ của MÌNH: xin tờ của người khác bị TỪ CHỐI (không nạp, tờ của mình còn nguyên)", async () => {
    const t = dung({ cap: 2 });
    await nap(t, "a", HU_PRIO_OWN);
    await nap(t, "b", HU_PRIO_OWN);
    expect(t.store.request("x", HU_PRIO_OTHER)).toBe(false);
    expect(t.store.request("y", HU_PRIO_PREFETCH)).toBe(false);
    expect(t.goi).toEqual(["a", "b"]); // không nạp x, y: khỏi tốn băng thông rồi bỏ ngay
    expect(t.bo).toEqual([]);
    expect(t.store.has("a") && t.store.has("b")).toBe(true);
    expect(t.store.stats()).toMatchObject({ resident: 2, loading: 0, queued: 0 });
  });

  it("tờ của mình mới vào gỡ tờ của NGƯỜI KHÁC trước, kể cả khi tờ của mình cũ hơn (không theo LRU thuần)", async () => {
    const t = dung({ cap: 2 });
    await nap(t, "a", HU_PRIO_OWN); // cũ nhất
    await nap(t, "b", HU_PRIO_OTHER); // mới hơn
    await nap(t, "c", HU_PRIO_OWN);
    expect(t.bo).toEqual(["b"]);
    expect(t.store.has("a") && t.store.has("c") && !t.store.has("b")).toBe(true);
  });

  it("cùng ưu tiên thì vẫn là LRU (tờ của người khác vào gỡ tờ của người khác dùng lâu nhất)", async () => {
    const t = dung({ cap: 2 });
    await nap(t, "a", HU_PRIO_OTHER);
    await nap(t, "b", HU_PRIO_OTHER);
    t.store.get("a"); // a mới dùng
    await nap(t, "c", HU_PRIO_OTHER);
    expect(t.bo).toEqual(["b"]);
  });

  it("nâng ưu tiên tờ ĐÃ NẠP: xin lại với ưu tiên cao thì được bảo vệ khỏi tờ của người khác", async () => {
    const t = dung({ cap: 2 });
    await nap(t, "a", HU_PRIO_OTHER);
    await nap(t, "b", HU_PRIO_OTHER);
    expect(t.store.request("a", HU_PRIO_OWN)).toBe(true); // sẵn: nâng thành của mình
    t.tick(10);
    await nap(t, "c", HU_PRIO_OTHER);
    expect(t.bo).toEqual(["b"]);
    expect(t.store.has("a")).toBe(true);
    // ca phân biệt với LRU thuần: `c` vừa dùng gần nhất còn `a` cũ nhất; LRU thuần sẽ bỏ a, có ưu tiên thì bỏ c (người khác) và giữ a (của mình)
    t.store.get("c");
    t.tick(10);
    await nap(t, "d", HU_PRIO_OTHER);
    expect(t.store.has("a")).toBe(true);
    expect(t.bo).toEqual(["b", "c"]);
  });

  it("nâng ưu tiên tờ ĐANG NẠP: về xong mang ưu tiên cao nhất đã xin", async () => {
    const t = dung({ cap: 1 });
    t.store.request("a", HU_PRIO_OTHER); // đang nạp
    t.store.request("a", HU_PRIO_OWN); // nâng khi đang nạp
    await t.xong("a");
    expect(t.store.request("b", HU_PRIO_OTHER)).toBe(false);
    expect(t.goi).toEqual(["a"]); // b bị từ chối vì a nay là của mình
  });

  it("tờ của người khác đang nạp nhường chỗ cho tờ của mình xin sau; nếu của mình về trước thì của người khác về sau bị bỏ NGAY", async () => {
    // thứ tự về A: người khác về trước, của mình về sau -> gỡ tờ người khác
    {
      const t = dung({ cap: 1 });
      t.store.request("x", HU_PRIO_OTHER);
      t.store.request("y", HU_PRIO_OWN);
      expect(t.goi).toEqual(["x", "y"]);
      await t.xong("x");
      await t.xong("y");
      expect(t.bo).toEqual(["x"]);
      expect(t.store.has("y")).toBe(true);
    }
    // thứ tự về B: của mình về trước, người khác về sau -> tờ người khác bị bỏ ngay, tờ của mình còn
    {
      const t = dung({ cap: 1 });
      t.store.request("x", HU_PRIO_OTHER);
      t.store.request("y", HU_PRIO_OWN);
      await t.xong("y");
      await t.xong("x");
      expect(t.bo).toEqual(["x"]);
      expect(t.store.has("y") && !t.store.has("x")).toBe(true);
    }
  });

  it("tờ của mình đang GHIM: tờ của người khác vẫn bị từ chối, và tờ ghim không bao giờ bị bỏ", async () => {
    const t = dung({ cap: 1 });
    await nap(t, "a", HU_PRIO_OWN);
    t.store.pin("a", 500);
    expect(t.store.request("x", HU_PRIO_OTHER)).toBe(false);
    expect(t.goi).toEqual(["a"]);
    t.tick(600);
    t.store.tick();
    expect(t.store.has("a")).toBe(true);
  });

  it("BẤT BIẾN: 30 tờ của người khác xin / nạp liên tục KHÔNG gỡ được tờ nào của mình ở bậc Thấp, và không nạp thừa", async () => {
    const t = dung({ cap: 2 });
    await nap(t, "a", HU_PRIO_OWN);
    await nap(t, "b", HU_PRIO_OWN);
    for (let i = 0; i < 30; i++) {
      t.store.request(`khac${i}`, HU_PRIO_OTHER);
      t.tick(5);
    }
    expect(t.goi).toEqual(["a", "b"]);
    expect(t.bo).toEqual([]);
    expect(t.store.stats()).toMatchObject({ resident: 2, loading: 0, queued: 0, loads: 2 });
  });

  it("tờ của mình mới xin khi kho đầy toàn tờ của mình: vẫn được (gỡ tờ của mình dùng lâu nhất, như LRU)", async () => {
    const t = dung({ cap: 2 });
    await nap(t, "a", HU_PRIO_OWN);
    await nap(t, "b", HU_PRIO_OWN);
    await nap(t, "c", HU_PRIO_OWN);
    expect(t.bo).toEqual(["a"]);
  });
});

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
