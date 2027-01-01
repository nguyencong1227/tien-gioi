// Kiểm logic thuần của cửa sổ mảnh (`tile-window.ts`): luật bật (mặc định TẮT), chọn mảnh ở giữa / mép / góc, chia lại chỗ không ghi lại mảnh còn cần, mảnh trong khung nhìn.
import { describe, expect, it } from "vitest";
import {
  POOL_CHUNK,
  POOL_MIN_CELLS,
  assignSlots,
  chunkGrid,
  chunkInView,
  tilePoolWanted,
  wantedChunks,
  type Chunk,
} from "./tile-window";

const key = (c: Chunk) => `${c.cx},${c.cy}`;
const keys = (l: readonly Chunk[]) => l.map(key).sort();

describe("luật bật", () => {
  it("mặc định TẮT: không cờ, cờ 0 hoặc cờ lạ đều không bật, dù bản đồ lớn", () => {
    for (const s of ["", "?tilepool=0", "?tilepool=2", "?tilepool=true", "?x=1"])
      expect(tilePoolWanted(s, 384, 336), s).toBe(false);
  });

  it("bật khi có ?tilepool=1 VÀ bản đồ lớn hơn ngưỡng 192x168; bản đồ nhỏ giữ đường cũ", () => {
    expect(tilePoolWanted("?tilepool=1", 384, 336)).toBe(true);
    expect(tilePoolWanted("?tilepool=1&a=b", 288, 252)).toBe(true);
    // mọi bản đồ hiện có (<= 192x168) KHÔNG dùng pool kể cả khi cờ bật
    for (const [w, h] of [
      [96, 96],
      [128, 112],
      [128, 128],
      [160, 160],
      [192, 168],
    ] as const)
      expect(tilePoolWanted("?tilepool=1", w, h), `${w}x${h}`).toBe(false);
    expect(POOL_MIN_CELLS).toBe(192 * 168);
    expect(tilePoolWanted("?tilepool=1", 193, 168)).toBe(true); // lớn hơn một chút
  });
});

describe("chunkGrid", () => {
  it("làm tròn lên số mảnh mỗi chiều", () => {
    expect(chunkGrid(384, 336)).toEqual({ cols: 6, rows: 6 }); // 336 / 64 = 5,25 -> 6
    expect(chunkGrid(288, 252)).toEqual({ cols: 5, rows: 4 });
    expect(chunkGrid(64, 64)).toEqual({ cols: 1, rows: 1 });
  });
});

describe("wantedChunks", () => {
  const size = POOL_CHUNK * 32;
  it("giữa bản đồ: cửa sổ 3x3 quanh mảnh chứa tâm, mảnh chứa tâm đứng đầu", () => {
    const w = wantedChunks(3.5 * size, 2.5 * size, 6, 6);
    expect(w).toHaveLength(9);
    expect(w[0]).toEqual({ cx: 3, cy: 2 });
    expect(keys(w)).toEqual(keys([2, 3, 4].flatMap((cx) => [1, 2, 3].map((cy) => ({ cx, cy })))));
  });

  it("mép và góc: dịch vào trong, vẫn đủ 9 mảnh", () => {
    const corner = wantedChunks(10, 10, 6, 6);
    expect(keys(corner)).toEqual(
      keys([0, 1, 2].flatMap((cx) => [0, 1, 2].map((cy) => ({ cx, cy })))),
    );
    const far = wantedChunks(6 * size - 1, 6 * size - 1, 6, 6);
    expect(keys(far)).toEqual(keys([3, 4, 5].flatMap((cx) => [3, 4, 5].map((cy) => ({ cx, cy })))));
    expect(corner[0]).toEqual({ cx: 0, cy: 0 });
    expect(far[0]).toEqual({ cx: 5, cy: 5 });
  });

  it("tâm ngoài bản đồ được kẹp; bản đồ ít mảnh hơn cửa sổ thì lấy hết", () => {
    expect(wantedChunks(-500, 1e9, 6, 6)[0]).toEqual({ cx: 0, cy: 5 });
    expect(wantedChunks(100, 100, 2, 1)).toHaveLength(2);
  });

  it("dao động nhỏ quanh ranh mảnh không đổi cửa sổ quá một mảnh", () => {
    const a = keys(wantedChunks(3 * size - 1, 2 * size + 5, 6, 6));
    const b = keys(wantedChunks(3 * size + 1, 2 * size + 5, 6, 6));
    const common = a.filter((k) => b.includes(k)).length;
    expect(common).toBeGreaterThanOrEqual(6); // trượt đúng một cột: 6 / 9 mảnh dùng lại
  });
});

describe("assignSlots", () => {
  const grid = (cx0: number, cy0: number): Chunk[] =>
    [0, 1, 2].flatMap((dx) => [0, 1, 2].map((dy) => ({ cx: cx0 + dx, cy: cy0 + dy })));

  it("lần đầu (mọi chỗ trống): mỗi mảnh cần nhận một chỗ, theo thứ tự cần", () => {
    const wanted = wantedChunks(3 * 2048, 2 * 2048, 6, 6);
    const moves = assignSlots(Array(9).fill(null), wanted);
    expect(moves).toHaveLength(9);
    expect(new Set(moves.map((m) => m.slot)).size).toBe(9);
    expect(moves.map((m) => key(m.to))).toEqual(wanted.map(key));
  });

  it("không đổi cửa sổ: không ghi lại gì", () => {
    const held = wantedChunks(3 * 2048, 2 * 2048, 6, 6);
    expect(assignSlots(held, wantedChunks(3 * 2048, 2 * 2048, 6, 6))).toEqual([]);
  });

  it("trượt một cột: chỉ ba mảnh mới ghi, vào đúng ba chỗ của cột vừa rời", () => {
    const held = grid(1, 1); // cột 1..3
    const wanted = grid(2, 1); // cột 2..4
    const moves = assignSlots(held, wanted);
    expect(moves).toHaveLength(3);
    expect(keys(moves.map((m) => m.to))).toEqual(["4,1", "4,2", "4,3"]);
    for (const m of moves) expect(held[m.slot]!.cx).toBe(1); // tái dùng chỗ của cột 1
  });

  it("nhảy xa (dịch chuyển): cả chín chỗ được ghi lại, không chỗ nào giữ mảnh cũ", () => {
    const moves = assignSlots(grid(0, 0), grid(3, 3));
    expect(moves).toHaveLength(9);
    expect(new Set(moves.map((m) => m.slot)).size).toBe(9);
  });

  it("wanted nhiều hơn số chỗ: chỉ phần gần nhất được nhận", () => {
    const moves = assignSlots(Array(2).fill(null), wantedChunks(3 * 2048, 2 * 2048, 6, 6));
    expect(moves).toHaveLength(2);
    expect(moves[0]!.to).toEqual({ cx: 3, cy: 2 });
  });
});

describe("chunkInView", () => {
  const view = { x: 2000, y: 0, width: 1280, height: 720 };
  it("giao thì đúng, kề mép (không giao) thì sai", () => {
    expect(chunkInView({ cx: 0, cy: 0 }, view)).toBe(true); // 0..2048 giao 2000..3280
    expect(chunkInView({ cx: 1, cy: 0 }, view)).toBe(true);
    expect(chunkInView({ cx: 2, cy: 0 }, view)).toBe(false); // bắt đầu ở 4096
    expect(chunkInView({ cx: 0, cy: 1 }, view)).toBe(false); // bắt đầu ở y 2048
    expect(chunkInView({ cx: 1, cy: 0 }, { x: 0, y: 0, width: 2048, height: 10 })).toBe(false); // mép phải chạm 2048
  });
});
