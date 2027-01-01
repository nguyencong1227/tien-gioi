// Kiểm đơn vị cho tuỳ chọn `--tran-linh-thu` của `bench.ts` và báo cáo `bench-tran-linh-thu.ts` (#3639).
import { describe, expect, it } from "vitest";
import { DEFAULT_MAP_ID, TRAN_PORTAL_PX, getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { pickBenchTranSpot, runBench } from "./bench";
import {
  BENCH_BUDGETS,
  evaluateTranLinhThuBudgets,
  formatTranLinhThuReport,
  runTranLinhThuMatrix,
} from "../../scripts/bench-tran-linh-thu";

adoptTiledMapFiles();

describe("bench --tran-linh-thu (#3639)", () => {
  it("không làm thay đổi kết quả mặc định khi không truyền cờ", () => {
    const map = getMap(DEFAULT_MAP_ID)!;
    const base = runBench(10, 2, 1, "hunt", map, false);
    const explicitOff = runBench(10, 2, 1, "hunt", map, false, { tranLinhThu: false });
    expect(base.tranZones).toBeUndefined();
    expect(explicitOff.tranZones).toBeUndefined();
    expect(explicitOff.monsters).toBe(base.monsters);
    expect(explicitOff.patchBytes).toBe(base.patchBytes);
    expect(explicitOff.eventKbNear).toBe(base.eventKbNear);
  });

  it("pickBenchTranSpot luôn trả vị trí ngoài trấn, không kẹt và cách cổng >= TRAN_PORTAL_PX", () => {
    const map = getMap(DEFAULT_MAP_ID)!;
    for (let i = 0; i < 30; i++) {
      const spot = pickBenchTranSpot(map, i, map.townPx.x, map.townPx.y);
      expect(map.inTown(spot.x, spot.y)).toBe(false);
      expect(map.circleBlocked(spot.x, spot.y, 12)).toBe(false);
      for (const pt of map.portals) {
        expect(Math.hypot(spot.x - pt.x, spot.y - pt.y)).toBeGreaterThanOrEqual(TRAN_PORTAL_PX);
      }
    }
  });

  it("khi bật cờ, gói trận pháp không phình theo số trận, mỗi client chỉ tăng tuyến tính (#3642)", () => {
    const map = getMap(DEFAULT_MAP_ID)!;
    // Dùng 130 s để ngay cả với 10 người (hạn 600 s sau #3655, các trận hết hạn cách nhau 60 s)
    // có ít nhất 2 trận hết hạn & đặt lại (vượt cửa sổ 60 s → replaces >= 1, broadcasts >= 2).
    const r10 = runBench(10, 130, 1, "crowd", map, false, { tranLinhThu: true });
    const r50 = runBench(50, 130, 1, "crowd", map, false, { tranLinhThu: true });
    expect(r10.tranZones!.replaces).toBeGreaterThanOrEqual(1);
    expect(r10.tranZones!.broadcasts).toBeGreaterThanOrEqual(2);
    expect(r50.tranZones!.broadcasts).toBeGreaterThan(r10.tranZones!.broadcasts);
    expect(r50.tranZones!.maxPacketBytes).toBeLessThan(200);
    // 5 lần số người: tần suất ~5x, gói không đổi (gửi cả danh sách thì ~25x)
    expect(r50.tranZones!.bytesPerTickPerClient).toBeLessThan(
      r10.tranZones!.bytesPerTickPerClient * 10,
    );
  });

  it("evaluateTranLinhThuBudgets và formatTranLinhThuReport đối chiếu đúng ngân sách AGENTS.md", () => {
    const map = getMap(DEFAULT_MAP_ID)!;
    const rows = runTranLinhThuMatrix(2, 1, [10], map);
    const md = formatTranLinhThuReport(rows, 2, map.def.name, map.def.id);
    expect(md).toContain("TRAN_PHAP_DELTA_MSG");
    expect(md).toContain("Đối chiếu ngân sách AGENTS.md");
    // Giả lập ca 100 người đông vượt ngưỡng 600 byte/tick khi cộng TranZones
    const fake100 = {
      mode: "crowd" as const,
      players: 100,
      off: rows[1]!.off,
      on: {
        ...rows[1]!.on,
        avgMs: 2.1,
        p95Ms: 3.4,
        patchBytes: 390,
        tranZones: {
          events: 40,
          broadcasts: 40,
          replaces: 20,
          avgPacketBytes: 8000,
          maxPacketBytes: 8200,
          avgZonesPerPacket: 99.5,
          bytesPerTickPerClient: 266.7,
          kbPerSecPerClient: 5.21,
          serverEgressKbPerSec: 521,
        },
      },
    };
    const checks = evaluateTranLinhThuBudgets([fake100]);
    const patchCheck = checks.find((c) => c.label.startsWith("Patch state 100 người"));
    const totalCheck = checks.find((c) => c.label.startsWith("Tổng patch + TRAN_PHAP_DELTA_MSG"));
    expect(BENCH_BUDGETS.crowdBytesPerTick100).toBe(600);
    expect(patchCheck?.passed).toBe(true);
    expect(totalCheck?.passed).toBe(false);
  });
});
