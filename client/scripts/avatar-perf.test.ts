import { describe, expect, it } from "vitest";
// @ts-expect-error module .mjs thuần, không kèm .d.ts
import { parseAvatarStats, summarizeAvatarWindow } from "./avatar-perf.mjs";

const stats = (o: Record<string, number> = {}) => ({
  rowsReady: 10,
  rowsWaiting: 1,
  rowsPending: 2,
  pages: 2,
  pageCap: 4,
  composed: 100,
  uploads: 30,
  evicted: 5,
  composeMs: 40.5,
  ...o,
});

describe("parseAvatarStats (đọc stats() của controller, KHÔNG tin)", () => {
  it("đủ chín trường số hữu hạn thì trả đúng; thiếu một trường / không phải số / không phải JSON / null thì null", () => {
    expect(parseAvatarStats(JSON.stringify(stats()))).toEqual(stats());
    for (const k of Object.keys(stats())) {
      const o: Record<string, unknown> = stats();
      delete o[k];
      expect(parseAvatarStats(JSON.stringify(o)), `thiếu ${k}`).toBeNull();
      expect(parseAvatarStats(JSON.stringify({ ...o, [k]: "5" })), `${k} là chuỗi`).toBeNull();
    }
    for (const bad of ["null", "", "rác", "[]", "5", undefined, null, '{"rowsReady":null}'])
      expect(parseAvatarStats(bad as never), String(bad)).toBeNull();
    // JSON không biểu diễn được NaN / Infinity: chúng thành null và bị từ chối
    expect(parseAvatarStats('{"rowsReady":1e999}')).toBeNull();
  });
});

describe("summarizeAvatarWindow (số trong MỘT cửa sổ lấy mẫu)", () => {
  const PAGE = 1008 * 512 * 4;
  it("số cộng dồn lấy HIỆU cuối - đầu, trạng thái lấy ở cuối, uploads/giây chia theo cửa sổ, texture = số trang x bytes một trang", () => {
    const start = stats({ composed: 100, uploads: 30, evicted: 5, composeMs: 40 });
    const end = stats({
      composed: 112,
      uploads: 36,
      evicted: 6,
      composeMs: 52.5,
      pages: 3,
      rowsReady: 20,
    });
    const r = summarizeAvatarWindow(start, end, 5000, PAGE);
    expect(r).toMatchObject({
      rowsReady: 20,
      pages: 3,
      pageCap: 4,
      uploads: 6,
      uploadsPerSec: 1.2,
      composed: 12,
      composeMs: 12.5,
      evicted: 1,
      totalUploads: 36,
      totalComposed: 112,
      totalEvicted: 6,
      totalComposeMs: 52.5,
    });
    expect(r.textureMb).toBeCloseTo((3 * PAGE) / 1048576, 2);
  });

  it("bộ đếm lùi (dựng lại cảnh giữa chừng) không ra số ÂM: kẹp về 0", () => {
    const r = summarizeAvatarWindow(stats({ uploads: 50 }), stats({ uploads: 10 }), 5000, PAGE);
    expect(r.uploads).toBe(0);
    expect(r.uploadsPerSec).toBe(0);
  });

  it("thiếu số đầu hoặc cuối, hoặc cửa sổ không dương -> null (kịch bản báo lỗi, không xanh giả)", () => {
    expect(summarizeAvatarWindow(null, stats(), 5000, PAGE)).toBeNull();
    expect(summarizeAvatarWindow(stats(), null, 5000, PAGE)).toBeNull();
    expect(summarizeAvatarWindow(stats(), stats(), 0, PAGE)).toBeNull();
    expect(summarizeAvatarWindow(stats(), stats(), -1, PAGE)).toBeNull();
    expect(summarizeAvatarWindow(stats(), stats(), Number.NaN, PAGE)).toBeNull();
  });
});
