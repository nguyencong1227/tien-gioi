import { describe, expect, it } from "vitest";
import { MAPS, getMap, isDungeonMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import {
  DEFAULT_DEV_C_PORT,
  aggregateProcessTicks,
  normalWorldMapIds,
  parseEnvLocalPort,
  resolveDevPort,
  spawnSpotsForMap,
  summarizeMs,
} from "./perf-m131-server";

describe("perf-m131-server (hàm thuần đo tải 20 bot mỗi bản đồ thường, #3575)", () => {
  it("parseEnvLocalPort đọc đúng PORT trong .env.local, bỏ qua chú thích và dòng sai", () => {
    expect(parseEnvLocalPort("# PORT=2567\nPORT=2587\nCLIENT_PORT=5193\n")).toBe(2587);
    expect(parseEnvLocalPort("CLIENT_PORT=5193\n")).toBeNull();
    expect(parseEnvLocalPort("PORT=abc")).toBeNull();
    expect(parseEnvLocalPort(null)).toBeNull();
  });

  it("resolveDevPort ưu tiên cliPort > envPort > .env.local > 2587 và CHẶN TUYỆT ĐỐI cổng production 2567", () => {
    expect(resolveDevPort({ envLocalText: "PORT=2587" })).toBe(2587);
    expect(resolveDevPort({ envPort: "2597", envLocalText: "PORT=2587" })).toBe(2597);
    expect(resolveDevPort({ cliPort: 2607, envPort: "2597", envLocalText: "PORT=2587" })).toBe(
      2607,
    );
    expect(resolveDevPort({})).toBe(DEFAULT_DEV_C_PORT);

    // ĐỘT BIẾN: bất kỳ nguồn nào đưa cổng 2567 đều bị hàng rào chặn
    expect(() => resolveDevPort({ cliPort: 2567 })).toThrow(/2567/);
    expect(() => resolveDevPort({ envPort: "2567" })).toThrow(/2567/);
    expect(() => resolveDevPort({ envLocalText: "PORT=2567" })).toThrow(/2567/);
    expect(() => resolveDevPort({ cliPort: 0 })).toThrow(/không hợp lệ/);
  });

  it("normalWorldMapIds bao phủ MỌI bản đồ thế giới thường và không chứa bí cảnh", () => {
    const ids = normalWorldMapIds();
    const expected = MAPS.filter((d) => !isDungeonMap(d.id)).map((d) => d.id);
    expect(ids).toEqual(expected);
    expect(ids).toContain("lac_ha");
    expect(ids.length).toBeGreaterThanOrEqual(15);
  });

  it("aggregateProcessTicks gom tổng thời gian MỌI phòng trong từng cửa sổ 50 ms và bỏ 2 cửa sổ rìa", () => {
    // 5 cửa sổ (0..4): cửa sổ đầu (0) và cuối (4) bị cụt chỉ 1 phòng; 3 cửa sổ giữa (1..3) đủ 3 phòng
    // Nếu KHÔNG gom theo cửa sổ (đột biến chỉ tính từng phòng): TB sẽ là ~1.0 ms thay vì 3.0 ms
    const samples = [
      { roomId: "r1", atMs: 10, ms: 0.5 }, // bucket 0 (rìa -> bỏ)
      { roomId: "r1", atMs: 55, ms: 1.0 },
      { roomId: "r2", atMs: 60, ms: 1.0 },
      { roomId: "r3", atMs: 65, ms: 1.0 }, // bucket 1 = 3.0 ms
      { roomId: "r1", atMs: 105, ms: 1.2 },
      { roomId: "r2", atMs: 110, ms: 1.3 },
      { roomId: "r3", atMs: 115, ms: 1.5 }, // bucket 2 = 4.0 ms
      { roomId: "r1", atMs: 155, ms: 0.8 },
      { roomId: "r2", atMs: 160, ms: 0.6 },
      { roomId: "r3", atMs: 165, ms: 0.6 }, // bucket 3 = 2.0 ms
      { roomId: "r1", atMs: 205, ms: 0.4 }, // bucket 4 (rìa -> bỏ)
    ];
    const agg = aggregateProcessTicks(samples, 50);
    expect(agg.process).toEqual({ avgMs: 3, p95Ms: 4, maxMs: 4, count: 3 });
    expect(agg.perRoom.count).toBe(11);
    expect(agg.perRoom.maxMs).toBe(1.5);
    expect(agg.process.avgMs).toBeGreaterThan(agg.perRoom.avgMs * 2);
    expect(aggregateProcessTicks([])).toEqual({
      process: { avgMs: 0, p95Ms: 0, maxMs: 0, count: 0 },
      perRoom: { avgMs: 0, p95Ms: 0, maxMs: 0, count: 0 },
    });
    expect(summarizeMs([1, 2, 3, 4, 5])).toEqual({ avgMs: 3, p95Ms: 5, maxMs: 5, count: 5 });
  });

  it("spawnSpotsForMap tạo đủ 20 vị trí hợp lệ (có cả trong trấn và ngoài vùng an toàn) trên mọi bản đồ thường", () => {
    adoptTiledMapFiles();
    for (const id of normalWorldMapIds()) {
      const gm = getMap(id)!;
      const spots = spawnSpotsForMap(gm, 20);
      expect(spots, id).toHaveLength(20);
      expect(spots.filter((s) => s.inTown).length, `${id} trong trấn`).toBeGreaterThanOrEqual(4);
      expect(spots.filter((s) => !s.inTown).length, `${id} ngoài trấn`).toBeGreaterThanOrEqual(10);
      for (const sp of spots) {
        expect(sp.x, `${id}.x`).toBeGreaterThanOrEqual(0);
        expect(sp.y, `${id}.y`).toBeGreaterThanOrEqual(0);
        expect(sp.x, `${id}.x`).toBeLessThan(gm.worldW);
        expect(sp.y, `${id}.y`).toBeLessThan(gm.worldH);
      }
    }
  });
});
