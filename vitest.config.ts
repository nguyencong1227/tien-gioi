import { defineConfig } from "vitest/config";
import { WeightedSequencer } from "./vitest.sequencer";

export default defineConfig({
  test: {
    include: [
      "shared/**/*.test.ts",
      "server/**/*.test.ts",
      "client/**/*.test.ts",
      "tools/**/*.test.ts",
      "vitest.sequencer.test.ts",
    ],
    sequence: {
      sequencer: WeightedSequencer,
    },
    environment: "node",
    setupFiles: ["./vitest.yield.ts"],
    // Colyseus gọi process.send() (tích hợp pm2) nếu chạy trong tiến trình con: dùng worker thread thay vì fork
    // (worker_threads KHÔNG cho --expose-gc qua execArgv → muốn force GC thì expose gc tại runtime trong chính test).
    pool: "threads",
    // Test tích hợp (server Colyseus thật, nhiều tab / phòng) chạy chậm hơn nhiều khi CI hoặc máy dùng chung đang tải nặng: 5 giây mặc
    // định làm test đỏ giả (WorldRoom.dungeon.test.ts quá hạn dù thường chỉ ~1 giây). Treo thật vẫn đỏ, chỉ muộn hơn; mỗi `waitFor` có hạn riêng.
    testTimeout: 15_000,
    hookTimeout: 15_000,
    // Trên CI: bật thêm reporter hanging-process để phát hiện timer/socket chưa đóng nếu có test bị treo
    reporters: process.env.CI ? ["default", "hanging-process"] : ["default"],
  },
});
