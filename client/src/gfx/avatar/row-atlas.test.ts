import { describe, expect, it } from "vitest";
import { RowAtlas, type RowSlot } from "./row-atlas";

/** Khung 48x64 trên trang 1024x1024: lưới 21 cột x 16 dòng (cỡ đề xuất ở `docs/THIET_KE_NGOAI_HINH.md` mục 4.2 / 7). */
const mk = (maxPages = 1, over: Partial<ConstructorParameters<typeof RowAtlas>[0]> = {}) =>
  new RowAtlas({ cellW: 48, cellH: 64, pageW: 1024, pageH: 1024, maxPages, ...over });

/** Bộ sinh số giả ngẫu nhiên tất định (mulberry32): test không dùng `Math.random`. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function overlap(a: RowSlot, b: RowSlot): boolean {
  return (
    a.page === b.page && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  );
}

describe("RowAtlas (xếp hàng hoạt ảnh vào trang dùng chung)", () => {
  it("lưới ô theo cỡ khung: 48x64 -> 21x16; 40x52 -> 25x19; trang nhỏ hơn một ô hoặc số lạ thì ném", () => {
    expect(mk().cols).toBe(21);
    expect(mk().lines).toBe(16);
    expect(mk().cellsPerPage).toBe(336);
    const b = mk(1, { cellW: 40, cellH: 52 });
    expect([b.cols, b.lines]).toEqual([25, 19]);
    expect(() => mk(1, { pageW: 30 })).toThrow(RangeError);
    expect(() => mk(1, { cellW: 0 })).toThrow(RangeError);
    expect(() => mk(1, { cellH: Number.NaN })).toThrow(RangeError);
  });

  it("một trang 1024 chứa đúng 48 hàng walk (6 khung); hàng thứ 49 sang trang mới hoặc null khi hết trang", () => {
    const one = mk(1);
    for (let i = 0; i < 48; i++) expect(one.acquire(`r${i}`, 6, i)).not.toBeNull();
    expect(one.acquire("r48", 6, 48)).toBeNull(); // mọi hàng đều đang được dùng
    expect(one.stats()).toMatchObject({ pages: 1, rows: 48, pinned: 48, cellsUsed: 288 });
    const two = mk(2);
    for (let i = 0; i < 48; i++) two.acquire(`r${i}`, 6, i);
    const r = two.acquire("r48", 6, 48)!;
    expect(r.slot.page).toBe(1);
    expect(r.slot).toMatchObject({ x: 0, y: 0, w: 288, h: 64 });
    expect(two.stats().pages).toBe(2);
  });

  it("cùng khoá: dùng lại cùng chỗ (fresh=false), đếm tham chiếu; thả hết thì hàng vẫn nằm làm bộ nhớ đệm", () => {
    const a = mk();
    const first = a.acquire("k", 6, 1)!;
    expect(first.fresh).toBe(true);
    const again = a.acquire("k", 6, 2)!;
    expect(again.fresh).toBe(false);
    expect(again.slot).toBe(first.slot);
    expect(a.refsOf("k")).toBe(2);
    a.release("k");
    a.release("k");
    a.release("k"); // thừa: bỏ qua, không âm
    a.release("khong-co");
    expect(a.refsOf("k")).toBe(0);
    expect(a.has("k")).toBe(true);
    expect(a.acquire("k", 6, 3)!.fresh).toBe(false);
  });

  it("toạ độ px = ô x cỡ khung; hàng đặt liền nhau trên một dòng rồi xuống dòng", () => {
    const a = mk();
    expect(a.acquire("a", 6, 0)!.slot).toMatchObject({ line: 0, col: 0, x: 0, y: 0, w: 288 });
    expect(a.acquire("b", 4, 0)!.slot).toMatchObject({ line: 0, col: 6, x: 288, y: 0, w: 192 });
    expect(a.acquire("c", 5, 0)!.slot).toMatchObject({ line: 0, col: 10, x: 480, y: 0, w: 240 });
    expect(a.acquire("d", 6, 0)!.slot).toMatchObject({ line: 0, col: 15, x: 720, y: 0 }); // 15 + 6 = 21
    expect(a.acquire("e", 2, 0)!.slot).toMatchObject({ line: 1, col: 0, x: 0, y: 64, w: 96 });
  });

  it("đầu vào xấu: cells không nguyên / < 1 / > số cột, maxPages 0 thì null và không đổi gì", () => {
    const a = mk();
    for (const bad of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 22, 1e9]) {
      expect(a.acquire("x", bad, 0)).toBeNull();
    }
    expect(a.stats().rows).toBe(0);
    expect(mk(0).acquire("x", 4, 0)).toBeNull();
    expect(mk(Number.NaN).acquire("x", 4, 0)).toBeNull();
    expect(mk(1.5).acquire("x", 4, 0)).toBeNull();
    // khoá "lạ" chỉ là chuỗi
    expect(a.acquire("__proto__", 4, 0)!.fresh).toBe(true);
    expect(a.acquire("constructor", 4, 0)!.fresh).toBe(true);
    expect(a.has("toString")).toBe(false);
  });

  it("tính chất: 2000 lượt acquire / release ngẫu nhiên không bao giờ chồng chỗ, không ra ngoài trang, chỗ luôn khớp bản đồ", () => {
    const rand = rng(81);
    const a = mk(3);
    const widths = [2, 4, 5, 6];
    const held: string[] = [];
    for (let i = 0; i < 2000; i++) {
      const roll = rand();
      if (roll < 0.55 || held.length === 0) {
        const key = `k${Math.floor(rand() * 400)}`;
        const r = a.acquire(key, widths[Math.floor(rand() * widths.length)], i);
        if (r) held.push(key);
      } else {
        const j = Math.floor(rand() * held.length);
        a.release(held[j]);
        held.splice(j, 1);
      }
      if (i % 50 === 0) {
        const slots: RowSlot[] = [];
        for (let k = 0; k < 400; k++) {
          const s = a.get(`k${k}`);
          if (s) slots.push(s);
        }
        // gom lỗi vào một chuỗi (hàng trăm nghìn lệnh `expect` làm test chậm)
        const bad: string[] = [];
        for (const s of slots) {
          if (s.x + s.w > 1024 || s.y + s.h > 1024 || s.page >= 3)
            bad.push(`ngoài trang ${JSON.stringify(s)}`);
        }
        for (let x = 0; x < slots.length; x++)
          for (let y = x + 1; y < slots.length; y++)
            if (overlap(slots[x], slots[y]))
              bad.push(`chồng ${JSON.stringify([slots[x], slots[y]])}`);
        expect(bad).toEqual([]);
        expect(a.stats().cellsUsed).toBe(slots.reduce((n, s) => n + s.cells, 0));
      }
    }
  });

  describe("hết chỗ: gỡ hàng không ai dùng, ít mới nhất trước", () => {
    /** Một trang đầy 48 hàng walk, mốc dùng = chỉ số; thả hết tham chiếu. */
    function fullAtlas(): RowAtlas {
      const a = mk(1);
      for (let i = 0; i < 48; i++) a.acquire(`r${i}`, 6, i);
      for (let i = 0; i < 48; i++) a.release(`r${i}`);
      return a;
    }

    it("gỡ đúng hàng cũ nhất, trả khoá đã gỡ, các hàng khác nguyên vẹn và dùng lại đúng chỗ đó", () => {
      const a = fullAtlas();
      const oldSlot = a.get("r0")!;
      const before = new Map<string, RowSlot>();
      for (let i = 1; i < 48; i++) before.set(`r${i}`, a.get(`r${i}`)!);
      const r = a.acquire("moi", 6, 100)!;
      expect(r.fresh).toBe(true);
      expect(r.evicted).toEqual(["r0"]);
      expect(r.slot).toMatchObject({ page: oldSlot.page, x: oldSlot.x, y: oldSlot.y });
      expect(a.has("r0")).toBe(false);
      for (const [k, s] of before) expect(a.get(k)).toBe(s);
    });

    it("`touch` đẩy hàng ra khỏi vị trí cũ nhất: hàng được dùng gần đây sống sót", () => {
      const a = fullAtlas();
      a.touch("r0", 500);
      const r = a.acquire("moi", 6, 501)!;
      expect(r.evicted).toEqual(["r1"]);
      expect(a.has("r0")).toBe(true);
    });

    it("hàng đang được tham chiếu KHÔNG BAO GIỜ bị gỡ, dù là cũ nhất", () => {
      const a = fullAtlas();
      a.acquire("r0", 6, 0); // giữ lại, mốc dùng vẫn cũ nhất
      const r = a.acquire("moi", 6, 100)!;
      expect(r.evicted).toEqual(["r1"]);
      expect(a.has("r0")).toBe(true);
      expect(a.refsOf("r0")).toBe(1);
    });

    it("tất cả đang dùng: null và KHÔNG đổi gì (nguyên tử)", () => {
      const a = mk(1);
      for (let i = 0; i < 48; i++) a.acquire(`r${i}`, 6, i);
      const snap = JSON.stringify([...Array(48).keys()].map((i) => a.get(`r${i}`)));
      const statsBefore = a.stats();
      expect(a.acquire("moi", 6, 99)).toBeNull();
      expect(a.has("moi")).toBe(false);
      expect(JSON.stringify([...Array(48).keys()].map((i) => a.get(`r${i}`)))).toBe(snap);
      expect(a.stats()).toEqual(statsBefore);
    });

    it("hàng rảnh nhưng bị hàng đang dùng chắn (không đủ ô liền) thì null, không gỡ oan hàng rảnh", () => {
      const a = mk(1, { pageW: 288, pageH: 64 }); // đúng MỘT dòng 6 ô
      a.acquire("giua", 2, 0); // ô 0-1, đang dùng
      a.acquire("p1", 2, 1); // ô 2-3
      a.acquire("p2", 2, 2); // ô 4-5
      a.release("p1");
      a.release("p2");
      // 4 ô rảnh liền (2..5) nhưng cần 5 ô: bị "giua" chắn ở ô 0-1
      expect(a.acquire("lon", 5, 9)).toBeNull();
      expect(a.has("p1") && a.has("p2")).toBe(true);
      // cần 4 ô thì vừa: gỡ cả hai hàng rảnh
      const r = a.acquire("vua", 4, 10)!;
      expect(r.evicted.sort()).toEqual(["p1", "p2"]);
      expect(r.slot).toMatchObject({ col: 2, cells: 4 });
    });

    it("hàng rộng cần nhiều ô: chọn đoạn có hàng mới nhất bị gỡ là CŨ nhất, không gỡ hàng mới dùng", () => {
      const a = mk(1, { pageW: 288, pageH: 128 }); // 2 dòng x 6 ô
      // dòng 0: hai hàng 3 ô, đều mới; dòng 1: hai hàng 3 ô, một cũ một mới
      a.acquire("a0", 3, 90);
      a.acquire("a1", 3, 91);
      a.acquire("b0", 3, 1);
      a.acquire("b1", 3, 80);
      for (const k of ["a0", "a1", "b0", "b1"]) a.release(k);
      const r = a.acquire("rong", 6, 100)!; // phải gỡ CẢ một dòng: dòng 1 (mới nhất 80) tốt hơn dòng 0 (mới nhất 91)
      expect(r.evicted.sort()).toEqual(["b0", "b1"]);
      expect(r.slot).toMatchObject({ line: 1, col: 0 });
      expect(a.has("a0") && a.has("a1")).toBe(true);
    });

    it("cùng 'mới nhất' thì chọn đoạn gỡ ÍT hàng hơn (dù đoạn nhiều hàng đứng trước)", () => {
      const a = mk(1, { pageW: 288, pageH: 128 });
      a.acquire("y0", 2, 10); // dòng 0: ba hàng 2 ô (quét trước)
      a.acquire("y1", 2, 10);
      a.acquire("y2", 2, 10);
      a.acquire("x", 6, 10); // dòng 1: một hàng 6 ô
      for (const k of ["y0", "y1", "y2", "x"]) a.release(k);
      const r = a.acquire("moi", 4, 20)!; // dòng 0: phải gỡ 2 hàng; dòng 1: gỡ 1 hàng
      expect(r.evicted).toEqual(["x"]);
      expect(r.slot).toMatchObject({ line: 1, col: 0 });
      expect(a.has("y0") && a.has("y1") && a.has("y2")).toBe(true);
    });
  });

  it("thêm trang trước khi gỡ: còn trang được phép thì KHÔNG gỡ hàng rảnh", () => {
    const a = mk(2);
    for (let i = 0; i < 48; i++) a.acquire(`r${i}`, 6, i);
    for (let i = 0; i < 48; i++) a.release(`r${i}`);
    const r = a.acquire("moi", 6, 100)!;
    expect(r.evicted).toEqual([]);
    expect(r.slot.page).toBe(1);
    expect(a.has("r0")).toBe(true);
  });

  it("trim: chỉ gỡ hàng không ai dùng VÀ quá hạn (so sánh nghiêm ngặt); hàng đang dùng giữ nguyên", () => {
    const a = mk();
    a.acquire("cu", 4, 0);
    a.acquire("moi", 4, 90);
    a.acquire("dung", 4, 0); // đang dùng, mốc cũ
    a.release("cu");
    a.release("moi");
    expect(a.trim(100, 100)).toEqual([]); // cu: 100 - 0 = 100, KHÔNG quá hạn
    expect(a.trim(101, 100)).toEqual(["cu"]);
    expect(a.has("cu")).toBe(false);
    expect(a.has("moi") && a.has("dung")).toBe(true);
    expect(a.trim(1e9, 100)).toEqual(["moi"]);
    expect(a.has("dung")).toBe(true);
  });

  it("shrink: bỏ trang trống Ở CUỐI (giữ chỉ số các trang còn lại); trang trống ở giữa thì giữ", () => {
    const a = mk(3);
    for (let i = 0; i < 48 * 3; i++) a.acquire(`r${i}`, 6, i);
    expect(a.stats().pages).toBe(3);
    // thả và gỡ cả trang giữa (r48..r95) lẫn trang cuối (r96..r143)
    for (let i = 48; i < 144; i++) a.release(`r${i}`);
    a.trim(1e9, 0);
    expect(a.stats()).toMatchObject({ pages: 3, rows: 48 });
    expect(a.shrink()).toEqual([2, 1]); // trang 2 rồi trang 1 đều trống ở cuối
    expect(a.stats().pages).toBe(1);
    expect(a.get("r0")!.page).toBe(0);
    expect(a.shrink()).toEqual([]);
    // sau khi bỏ, hàng mới lại có chỗ ở trang mới (trang 0 vẫn đầy r0..r47 đang dùng)
    expect(a.acquire("t", 6, 1001)!.slot.page).toBe(1);
  });

  it("trang trống ở giữa không bị bỏ", () => {
    const a = mk(3);
    for (let i = 0; i < 48 * 3; i++) a.acquire(`r${i}`, 6, i);
    for (let i = 48; i < 96; i++) a.release(`r${i}`);
    a.trim(1e9, 0); // gỡ trang giữa
    expect(a.shrink()).toEqual([]); // trang cuối còn người dùng
    expect(a.stats().pages).toBe(3);
  });

  it("clear: gỡ hết, trả mọi khoá; dùng lại được từ đầu", () => {
    const a = mk(2);
    a.acquire("a", 4, 0);
    a.acquire("b", 6, 0);
    expect(a.clear().sort()).toEqual(["a", "b"]);
    expect(a.stats()).toEqual({ pages: 0, rows: 0, pinned: 0, cellsUsed: 0, cellsTotal: 0 });
    expect(a.acquire("a", 4, 1)!.slot).toMatchObject({ page: 0, x: 0, y: 0 });
  });

  it("stats: đếm trang, hàng, hàng ghim, ô dùng / tổng", () => {
    const a = mk(2);
    a.acquire("a", 6, 0);
    a.acquire("b", 4, 0);
    a.release("b");
    expect(a.stats()).toEqual({ pages: 1, rows: 2, pinned: 1, cellsUsed: 10, cellsTotal: 336 });
  });
});

describe("RowAtlas: gỡ có điều kiện (`canEvict`) và `fits` (#2458)", () => {
  const isCast = (k: string): boolean => k.includes("cast_");
  /** Trang một dòng 12 ô, ba hàng 4 ô đã THẢ (rảnh, nằm làm bộ đệm): hai hàng thường và một hàng niệm chiêu ở giữa. */
  const full = () => {
    const a = mk(1, { pageW: 48 * 12, pageH: 64 });
    a.acquire("A|walk-right", 4, 1);
    a.acquire("A|cast_thrust-right", 4, 2);
    a.acquire("B|idle-down", 4, 3);
    for (const k of ["A|walk-right", "A|cast_thrust-right", "B|idle-down"]) a.release(k);
    return a;
  };

  it("không có `canEvict`: gỡ hàng rảnh CŨ nhất (hành vi cũ, kể cả hàng đi / đứng)", () => {
    const a = full();
    const got = a.acquire("C|walk-up", 4, 10)!;
    expect(got.evicted).toEqual(["A|walk-right"]);
  });

  it("có `canEvict`: chỉ gỡ hàng được phép; hàng rảnh khác chắn như hàng đang dùng, nên cũ hơn mà không được gỡ thì bị bỏ qua", () => {
    const a = full();
    const got = a.acquire("C|cast_slam-right", 4, 10, isCast)!;
    expect(got.evicted).toEqual(["A|cast_thrust-right"]);
    expect(a.has("A|walk-right")).toBe(true);
    expect(a.has("B|idle-down")).toBe(true);
    expect(got.slot).toMatchObject({ col: 4, cells: 4 });
  });

  it("không có hàng nào được phép gỡ thì `null` và KHÔNG đổi gì (nguyên tử)", () => {
    const a = full();
    a.acquire("A|cast_thrust-right", 4, 5); // ghim lại hàng niệm chiêu duy nhất
    const before = a.stats();
    expect(a.acquire("C|cast_slam-right", 4, 10, isCast)).toBeNull();
    expect(a.stats()).toEqual(before);
    expect(a.has("A|walk-right")).toBe(true);
  });

  it("`fits` chạy thử đúng như `acquire` mà không đổi gì: ô trống / thêm trang / gỡ được hàng cho phép; hết thì false", () => {
    const empty = mk(1, { pageW: 48 * 12, pageH: 64 });
    expect(empty.fits(4)).toBe(true); // chưa có trang: thêm được trang
    const a = full();
    const before = a.stats();
    expect(a.fits(4)).toBe(true); // gỡ hàng rảnh bất kỳ
    expect(a.fits(4, isCast)).toBe(true); // gỡ được hàng niệm chiêu rảnh
    a.acquire("A|cast_thrust-right", 4, 5); // ghim lại
    expect(a.fits(4, isCast)).toBe(false); // chỉ còn hàng thường rảnh: không được gỡ
    expect(a.fits(4)).toBe(true);
    expect(a.stats().rows).toBe(before.rows);
    const hasRoom = mk(1, { pageW: 48 * 12, pageH: 64 });
    hasRoom.acquire("A|walk-right", 4, 1);
    expect(hasRoom.fits(4, isCast)).toBe(true); // còn ô trống: không cần gỡ gì
    expect(hasRoom.fits(9, isCast)).toBe(false); // không đủ ô liền nhau mà hàng duy nhất đang dùng
    expect(hasRoom.fits(0)).toBe(false);
    expect(hasRoom.fits(13)).toBe(false); // rộng hơn cả dòng
    expect(mk(0).fits(4)).toBe(false); // không trang nào được phép
  });
});

describe("RowAtlas.lastPageFill (#2594): tỉ lệ ô đã dùng của trang CUỐI", () => {
  it("0 khi chưa có trang; chỉ tính trang cuối (trang trước đầy không làm tăng); tăng theo số ô; về 0 khi gỡ hết", () => {
    // trang 4 cột x 1 dòng (hàng 2 ô): hai hàng đầy một trang, hàng thứ ba sang trang mới
    const a = new RowAtlas({ cellW: 10, cellH: 10, pageW: 40, pageH: 10, maxPages: 3 });
    expect(a.lastPageFill()).toBe(0);
    expect(a.acquire("r0", 2, 0)).not.toBeNull();
    expect(a.lastPageFill()).toBe(0.5);
    expect(a.acquire("r1", 2, 0)).not.toBeNull();
    expect(a.lastPageFill()).toBe(1);
    expect(a.acquire("r2", 2, 0)).not.toBeNull(); // trang 1 mới
    expect(a.pageCount).toBe(2);
    expect(a.lastPageFill()).toBe(0.5); // trang 0 đầy nhưng KHÔNG phải trang cuối
    expect(a.acquire("r3", 1, 0)).not.toBeNull(); // 1 ô nữa vào trang 1
    expect(a.lastPageFill()).toBe(0.75);
    a.release("r2");
    a.release("r3");
    a.trim(1e9, 0);
    expect(a.lastPageFill()).toBe(0);
    a.shrink();
    expect(a.pageCount).toBe(1);
    expect(a.lastPageFill()).toBe(1); // trang 0 còn r0 + r1
  });
});
