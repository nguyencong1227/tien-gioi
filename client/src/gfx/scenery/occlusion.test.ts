// Mờ khi che người (L3 của #2146, D8 của A ở #2155): hình học che khuất, lưới thô, bộ làm mờ có độ trễ giữ, sàn alpha, giảm chuyển động.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  FADE_ALPHA,
  FADE_FLOOR,
  FADE_HOLD_MS,
  OCCLUDER_CELL_PX,
  OCCLUDER_INSET,
  OccluderGrid,
  OcclusionFader,
  occluderMinTiles,
  occludes,
  type OccSubject,
  type Occluder,
} from "./occlusion";

/** Cổ thụ cao 5 ô (160 px), rộng 96 px, gốc ở (320, 320). */
const TREE: Occluder = { x: 320, baseY: 320, w: 96, h: 160 };
const subj = (x: number, y: number, w = 32, h = 48): OccSubject => ({ x, y, w, h });

describe("occludes: thực thể ĐỨNG SAU và hình phủ giao hình vật che", () => {
  it("đứng sau gốc, trong chiều cao tán: bị che; đứng TRƯỚC hoặc ngang gốc thì không", () => {
    expect(occludes(TREE, subj(320, 280))).toBe(true); // sau gốc 40 px
    expect(occludes(TREE, subj(320, 200))).toBe(true); // sau 120 px, vẫn trong tán 160 px
    expect(occludes(TREE, subj(320, 319.9))).toBe(true); // sát sau gốc
    expect(occludes(TREE, subj(320, 320))).toBe(false); // ngang gốc: vẽ sau vật che
    expect(occludes(TREE, subj(320, 340))).toBe(false); // trước gốc
  });

  it("sau tán quá cao (chân thực thể cách gốc >= chiều cao tán + chiều cao hình): không che", () => {
    // đỉnh tán ở y = 160; hình thực thể cao 48 phía trên chân: chân ở y = 160 vẫn chạm (đỉnh hình 112 < 160?) -> kiểm biên
    expect(occludes(TREE, subj(320, 161))).toBe(true);
    expect(occludes(TREE, subj(320, 160))).toBe(false); // chân đúng ở mép trên tán: hình nằm hoàn toàn trên tán
    expect(occludes(TREE, subj(320, 100))).toBe(false);
  });

  it("theo chiều ngang: giao hình thu hai bên (inset), ngoài thì không", () => {
    const half = 96 / 2 - 96 * OCCLUDER_INSET; // nửa bề rộng hiệu dụng
    expect(occludes(TREE, subj(320 + half + 10, 280))).toBe(true); // hình rộng 32 vẫn chạm mép trong
    expect(occludes(TREE, subj(320 + half + 17, 280))).toBe(false); // hình rời hẳn
    expect(occludes(TREE, subj(320 - half - 17, 280))).toBe(false);
  });
});

describe("OccluderGrid: truy vấn chỉ vùng quanh thực thể", () => {
  const trees: Occluder[] = [];
  for (let i = 0; i < 400; i++)
    trees.push({ x: 64 + (i % 20) * 200, baseY: 200 + Math.floor(i / 20) * 200, w: 96, h: 160 });
  const grid = new OccluderGrid(trees, OCCLUDER_CELL_PX, 20 * 200 + 200);
  const out = new Int32Array(trees.length);

  it("khớp vét cạn: mọi vật che thật sự chạm vùng đều có trong kết quả, không trùng", () => {
    for (const [x0, y0, x1, y1] of [
      [0, 0, 64, 64],
      [300, 400, 700, 900],
      [1000, 1000, 1100, 1100],
      [3900, 3900, 4100, 4100],
    ] as const) {
      const n = grid.query(x0, y0, x1, y1, out);
      const got = new Set(Array.from(out.subarray(0, n)));
      expect(got.size, "không trùng").toBe(n);
      trees.forEach((o, i) => {
        const hits = o.x - o.w / 2 < x1 && x0 < o.x + o.w / 2 && o.baseY - o.h < y1 && y0 < o.baseY;
        if (hits)
          expect(got.has(i), `vật ${i} chạm vùng [${x0},${y0},${x1},${y1}] mà thiếu`).toBe(true);
      });
    }
  });

  it("vùng nhỏ chỉ trả vài vật (không quét cả bản đồ): <= 12 trong 400", () => {
    expect(grid.query(900, 900, 940, 940, out)).toBeLessThanOrEqual(12);
  });

  it("vùng ngoài bản đồ / toạ độ âm không ném lỗi", () => {
    expect(() => grid.query(-500, -500, -100, -100, out)).not.toThrow();
    expect(grid.query(1e6, 1e6, 1e6 + 10, 1e6 + 10, out)).toBe(0);
  });

  it("không có vật che nào: query trả 0", () => {
    expect(new OccluderGrid([]).query(0, 0, 100, 100, new Int32Array(0))).toBe(0);
  });
});

describe("OcclusionFader", () => {
  const mk = (opts = {}) => {
    const alphas: Record<number, number> = {};
    const calls: [number, number][] = [];
    const grid = new OccluderGrid([TREE]);
    const f = new OcclusionFader(
      [TREE],
      grid,
      (i, a) => {
        alphas[i] = a;
        calls.push([i, a]);
      },
      opts,
    );
    return { f, alphas, calls };
  };
  const behind = [subj(320, 280)];
  const clear = [subj(320, 400)];

  it("thực thể sau tán: mờ dần về FADE_ALPHA trong ~150 ms rồi dừng; không gọi apply khi alpha không đổi", () => {
    const { f, alphas, calls } = mk();
    let now = 1000;
    for (let k = 0; k < 20; k++, now += 16) f.update(now, 16, behind, 1, false);
    expect(alphas[0]).toBeCloseTo(FADE_ALPHA, 5);
    const n = calls.length;
    f.update(now, 16, behind, 1, false);
    expect(calls.length).toBe(n); // đã ở đích: không gọi thêm
    expect(f.activeCount).toBe(1);
    // đơn điệu giảm
    for (let i = 1; i < calls.length; i++) expect(calls[i]![1]).toBeLessThan(calls[i - 1]![1]);
  });

  it("ĐỘ TRỄ GIỮ >= 400 ms: ngừng bị che rồi vẫn mờ tới hết hạn mới sáng lại (chống nháy ở mép tán)", () => {
    const { f, alphas } = mk();
    let now = 0;
    for (let k = 0; k < 20; k++, now += 16) f.update(now, 16, behind, 1, false); // mờ hẳn, lần cuối bị che ~ now-16
    const last = now - 16;
    // 390 ms sau lần cuối: vẫn mờ
    for (let t = now; t < last + FADE_HOLD_MS - 10; t += 16) f.update(t, 16, clear, 1, false);
    expect(alphas[0]).toBeCloseTo(FADE_ALPHA, 5);
    // sau hạn giữ: sáng lại dần về 1, rồi rời tập hoạt động
    for (let t = last + FADE_HOLD_MS; t < last + FADE_HOLD_MS + 600; t += 16)
      f.update(t, 16, clear, 1, false);
    expect(alphas[0]).toBe(1);
    expect(f.activeCount).toBe(0);
  });

  it("quay lại sau tán trong thời gian giữ thì KHÔNG sáng (ra vào mép tán không nháy)", () => {
    const { f, alphas } = mk();
    let now = 0;
    for (let k = 0; k < 20; k++, now += 16) f.update(now, 16, behind, 1, false);
    for (let k = 0; k < 10; k++, now += 16) f.update(now, 16, clear, 1, false); // 160 ms ngoài
    for (let k = 0; k < 10; k++, now += 16) f.update(now, 16, behind, 1, false); // vào lại
    expect(alphas[0]).toBeCloseTo(FADE_ALPHA, 5);
  });

  it("thực thể đứng TRƯỚC tán không làm mờ gì; không subject thì không có gì hoạt động", () => {
    const { f, calls } = mk();
    for (let k = 0; k < 10; k++) f.update(k * 16, 16, clear, 1, false);
    f.update(200, 16, [], 0, false);
    expect(calls).toHaveLength(0);
    expect(f.activeCount).toBe(0);
  });

  it("giảm chuyển động: đổi alpha TỨC THÌ (một lần gọi) cả khi mờ lẫn khi sáng", () => {
    const { f, calls } = mk();
    f.update(0, 16, behind, 1, true);
    expect(calls).toEqual([[0, FADE_ALPHA]]);
    f.update(FADE_HOLD_MS + 100, 16, clear, 1, true);
    expect(calls[calls.length - 1]).toEqual([0, 1]);
    expect(f.activeCount).toBe(0);
  });

  it("SÀN: cấu hình fadeAlpha < 0,35 vẫn không mờ dưới 0,35; số hỏng về mặc định", () => {
    for (const fa of [0, 0.1, -1]) {
      const { f, alphas } = mk({ fadeAlpha: fa });
      f.update(0, 1000, behind, 1, true);
      expect(alphas[0], `fadeAlpha ${fa}`).toBe(FADE_FLOOR);
    }
    for (const fa of [Number.NaN, 5, Number.POSITIVE_INFINITY]) {
      const { f, alphas } = mk({ fadeAlpha: fa });
      f.update(0, 1000, behind, 1, true);
      expect(alphas[0], `fadeAlpha ${fa}`).toBe(FADE_ALPHA);
    }
  });

  it("nhiều thực thể (người của mình + quái) cùng sau MỘT tán: mờ một lần; thực thể thứ hai rời thì tán vẫn mờ vì thực thể kia", () => {
    const { f, alphas } = mk();
    const both = [subj(310, 280), subj(335, 250)];
    let now = 0;
    for (let k = 0; k < 20; k++, now += 16) f.update(now, 16, both, 2, false);
    expect(alphas[0]).toBeCloseTo(FADE_ALPHA, 5);
    for (let k = 0; k < 60; k++, now += 16) f.update(now, 16, [both[0]!], 1, false);
    expect(alphas[0]).toBeCloseTo(FADE_ALPHA, 5); // vẫn có một thực thể sau tán
  });

  it("`count` giới hạn số subject đọc (mảng dùng lại, phần thừa bị bỏ qua)", () => {
    const { f, calls } = mk();
    f.update(0, 16, [subj(400, 400), subj(320, 280)], 1, true); // subject thứ hai không được đọc
    expect(calls).toHaveLength(0);
  });

  it("reset trả mọi vật che về 1 và dọn tập hoạt động", () => {
    const { f, alphas } = mk();
    f.update(0, 16, behind, 1, true);
    f.reset();
    expect(alphas[0]).toBe(1);
    expect(f.activeCount).toBe(0);
  });

  it("dtMs âm / NaN / rất lớn không làm alpha ra ngoài [FADE_FLOOR, 1]", () => {
    const { f, alphas } = mk();
    for (const dt of [-50, Number.NaN, 1e9, 0]) {
      f.update(100, dt as number, behind, 1, false);
      expect(alphas[0] ?? 1).toBeGreaterThanOrEqual(FADE_FLOOR);
      expect(alphas[0] ?? 1).toBeLessThanOrEqual(1);
    }
  });

  it("quy mô thật: 3000 vật che + 60 thực thể, chỉ các vật bị che thành hoạt động; đi xa thì hết hoạt động", () => {
    const trees: Occluder[] = [];
    for (let i = 0; i < 3000; i++)
      trees.push({ x: 32 + (i % 60) * 64, baseY: 64 + Math.floor(i / 60) * 64, w: 64, h: 96 });
    const applied: number[] = [];
    const f = new OcclusionFader(trees, new OccluderGrid(trees, OCCLUDER_CELL_PX, 4000), (i) =>
      applied.push(i),
    );
    const subjects: OccSubject[] = Array.from({ length: 60 }, (_, i) =>
      subj(100 + i * 60, 800 + (i % 7) * 20),
    );
    let now = 0;
    for (let k = 0; k < 30; k++, now += 16) f.update(now, 16, subjects, subjects.length, false);
    expect(f.activeCount).toBeGreaterThan(0);
    expect(f.activeCount).toBeLessThan(400); // không phải cả 3000
    const far = subjects.map((s) => ({ ...s, y: 3900 })); // đứng trước mọi tán
    for (let t = now; t < now + 2000; t += 16) f.update(t, 16, far, far.length, false);
    expect(f.activeCount).toBe(0);
    for (let i = 0; i < 3000; i++) expect(f.alphaOf(i)).toBe(1);
  });
});

describe("occluderMinTiles: ngưỡng cao để thành vật che", () => {
  it("mặc định 3 ô (D4 của A); ?occ=N (2..8) hạ ngưỡng để kiểm thử; ?occ=0 tắt; giá trị hỏng về mặc định", () => {
    expect(occluderMinTiles("")).toBe(3);
    expect(occluderMinTiles("?debug=1")).toBe(3);
    expect(occluderMinTiles("?occ=2")).toBe(2);
    expect(occluderMinTiles("?occ=8")).toBe(8);
    expect(occluderMinTiles("?occ=0")).toBeNull();
    for (const bad of ["?occ=1", "?occ=9", "?occ=abc", "?occ=2.5", "?occ="])
      expect(occluderMinTiles(bad), bad).toBe(3);
  });
});

describe("hằng số của A (D8, #2155)", () => {
  it("sàn 0,35, độ trễ giữ >= 400 ms, ô lưới 4x4 ô (128 px), alpha mờ nằm trên sàn", () => {
    expect(FADE_FLOOR).toBe(0.35);
    expect(FADE_ALPHA).toBeGreaterThanOrEqual(FADE_FLOOR);
    expect(FADE_ALPHA).toBeLessThan(1);
    expect(FADE_HOLD_MS).toBeGreaterThanOrEqual(400);
    expect(OCCLUDER_CELL_PX).toBe(128);
  });
});

describe("nối dây ở WorldScene (D8: người chơi của mình + mục tiêu khoá + MỌI quái; KHÔNG người chơi khác)", () => {
  const src = fs.readFileSync(
    fileURLToPath(new URL("../../scenes/WorldScene.ts", import.meta.url)),
    "utf-8",
  );
  const body = (name: string): string => {
    const i = src.indexOf(`  private ${name}(`);
    expect(i, `thiếu hàm ${name}`).toBeGreaterThan(0);
    const j = src.indexOf("\n  }\n", i);
    return src.slice(i, j);
  };

  it("`update` gọi `stepOcclusion` NGAY SAU `syncMonsters` (vị trí quái đã cập nhật)", () => {
    const upd = src.slice(src.indexOf("  update(_t: number, deltaMs: number) {"));
    const a = upd.indexOf("this.syncMonsters(k);");
    const b = upd.indexOf("this.stepOcclusion(deltaMs);");
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(b - a).toBeLessThan(80);
  });

  it("`stepOcclusion` đưa vào: người của mình, mục tiêu khoá là người, mọi quái; KHÔNG duyệt `this.players` của người khác", () => {
    const f = body("stepOcclusion");
    expect(f).toMatch(/add\(this\.players\.get\(this\.sid\)\)/);
    expect(f).toMatch(/lockedTargetId/);
    expect(f).toMatch(/for \(const m of this\.monsters\.values\(\)\) add\(m\)/);
    expect(f, "người chơi khác KHÔNG được làm mờ (đông người sẽ nháy)").not.toMatch(
      /this\.players\.(values|forEach|entries)/,
    );
    expect(f).toMatch(/reducedMotion/);
  });

  it("`buildOccluders` chạy cuối `buildTiledVisual` (sau khi có sprite cây); `destroyTiledVisual` bỏ bộ mờ; tween làm mờ chuyển gọi `reapply`", () => {
    const tiled = src.slice(
      src.indexOf("  private buildTiledVisual(): boolean {"),
      src.indexOf("  private buildOccluders()"),
    );
    expect(tiled).toMatch(/this\.buildOccluders\(\);\s*(this\.startScenery\(\);\s*)?return true;/);
    expect(body("destroyTiledVisual")).toMatch(/this\.occ = undefined/);
    expect(src).toMatch(/this\.occ\?\.fader\.reapply\(\)/);
  });
});
