import { describe, expect, it } from "vitest";
import { runMultiRoomLoadTest } from "./multi-room-load.js";
import { MAPS } from "@tien-gioi/shared";
import { WorldRoom } from "../src/rooms/WorldRoom.js";

describe("multi-room-load (Refs #1470)", () => {
  it("đo đạc đa phòng thu thập số đo thật và phản ứng với tải (không viết cứng hằng số)", async () => {
    // 1. Chạy đo bình thường trong 2 giây
    const rep = await runMultiRoomLoadTest(2);
    // Mọi bản đồ thường đã đăng ký (kể cả Triều Khư / U Hồn Điện từ #1673) + 1 bí cảnh + 4 đấu trường
    expect(rep.worldRoomCount).toBe(MAPS.length);
    expect(rep.roomCount).toBeGreaterThanOrEqual(MAPS.length + 5);
    expect(rep.rssBaseMb).toBeGreaterThan(50);
    expect(rep.rssAllRoomsMb).toBeGreaterThan(50);

    // Số tick đo thật từ mẫu thực thi. Chỉ kiểm `avg > 0` và `max >= p95` (luôn đúng: phần tử cuối của
    // mảng đã sắp xếp tăng dần >= phần tử ở chỉ số p95). KHÔNG kiểm `p95 >= avg` — trung bình có thể bị
    // một vài tick spike (GC / lập lịch dưới tải full-suite) kéo lên trên giá trị p95, khiến ca đỏ oan
    // (fulltest l141: avg 0,46 > p95 0,33 khi hầu hết tick ~0,3 ms). Răng perf thật nằm ở phần đột biến
    // busy-wait bên dưới (tickP95Ms >= 4,5 khi chèn delay 5ms vào update).
    expect(rep.tickAvgMs).toBeGreaterThan(0);
    expect(rep.tickMaxMs).toBeGreaterThanOrEqual(rep.tickP95Ms);

    // Toàn bộ các phòng (world, bí cảnh, đấu trường) đều có số đo băng thông và patch thật
    expect(rep.rooms.length).toBe(MAPS.length + 2);
    expect(rep.rooms.filter((r) => r.type === "world").map((r) => r.mapId)).toEqual(
      MAPS.map((d) => d.id),
    );
    for (const r of rep.rooms) {
      expect(r.botsCount).toBeGreaterThan(0);
      expect(r.avgBytePerTick).toBeGreaterThanOrEqual(0);
      expect(r.rxKbPerSec).toBeGreaterThanOrEqual(0);
    }

    // 2. Ca đột biến kiểm chứng: chèn busy-wait 5ms vào update của WorldRoom thì tick đo được phải tăng
    const origUpdate = (WorldRoom.prototype as any).update;
    try {
      (WorldRoom.prototype as any).update = function (dtMs: number) {
        const start = performance.now();
        while (performance.now() - start < 5) {
          // bận 5ms
        }
        return origUpdate.call(this, dtMs);
      };

      const repWithLoad = await runMultiRoomLoadTest(2);
      expect(
        repWithLoad.tickP95Ms,
        "p95 phải tăng lên tương ứng khi chèn tải delay 5ms",
      ).toBeGreaterThanOrEqual(4.5);
    } finally {
      (WorldRoom.prototype as any).update = origUpdate;
    }
  }, 120_000); // Nâng từ 60s: ca chạy `runMultiRoomLoadTest(2)` HAI lần (thường + chèn busy-wait kiểm răng), mỗi lần
  // dựng đầy đủ đa phòng Colyseus thật + bots + 2s tick — dưới contention full-suite npm test (CPU+RAM+I/O, load 22-28)
  // tường trình timeout >60s (A, #2031; tái hiện trong npm test đầy, riêng lẻ ~31s). Chỉ nới giới hạn wall-clock — các
  // assertion (kể cả mutation tickP95>=4.5) KHÔNG đổi, nên răng test giữ nguyên; timeout cao hơn KHÔNG che regression
  // perf (tick-time được kiểm bởi mutation busy-wait). Đo: baseline 31.67s, dưới tải CPU ~20 = 38s, full-suite tải 22-28 >60s.
});
