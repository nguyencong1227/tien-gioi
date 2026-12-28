import { describe, expect, it } from "vitest";
import { pollUntil } from "./e2e-kit";

/**
 * Đồng hồ giả deterministic: `now()` đọc `clock`, `sleep(ms)` tiến `clock`. Không cần Chrome / timer thật → kết quả KHÔNG phụ thuộc tải máy.
 */
function fakeClock() {
  const state = { clock: 0 };
  const now = () => state.clock;
  const sleep = async (ms: number) => {
    state.clock += ms;
  };
  return { now, sleep };
}

describe("e2e-kit: pollUntil — bù thời gian ev bloque (jank), #3161", () => {
  it("ev bloque lâu (jank) rồi thoả: KHÔNG hết hạn (thời gian bloque KHÔNG tính vào hạn)", async () => {
    const { now, sleep } = fakeClock();
    let calls = 0;
    // Lượt 1: ev bloque 300ms (mô phỏng trang jank làm `Runtime.evaluate` chờ lâu), điều kiện chưa thoả.
    // Lượt 2: thoả. Hạn 200ms: KHÔNG bù bloque thì bloque 300 > hạn → thoát "hết thời gian chờ" OAN; bù bloque thì về bình thường.
    const ev = async () => {
      calls++;
      if (calls === 1) {
        sleep(300); // bloque 300ms (clock tiến trong lúc bloque)
        return false;
      }
      return true;
    };
    // clock: bloque 300 → 300, sleep 50 → 350; budgetUsed = 350 - 0 - 300(blocked) = 50 < 200 → lượt 2 thoả → về.
    await expect(pollUntil(ev, 200, 50, { now, sleep })).resolves.toBeUndefined();
    expect(calls).toBe(2);
  });

  it("đột biến răng: điều kiện KHÔNG bao giờ thoả, KHÔNG jank → vẫn hết hạn (KHÔNG treo, test CÓ răng)", async () => {
    const { now, sleep } = fakeClock();
    const ev = async () => {
      sleep(5); // ev nhanh, luôn false, KHÔNG jank
      return false;
    };
    await expect(pollUntil(ev, 100, 20, { now, sleep })).rejects.toThrow(/Hết thời gian chờ/);
  });

  it("ev bloque THẬT liên tục (kết nối treo, KHÔNG phải jank ngắn): ném TRẦN GIỜ TƯỜNG, KHÔNG ăn hết timeout job (~25 phút, A.1 #3330)", async () => {
    const { now, sleep } = fakeClock();
    let calls = 0;
    // ev bloque 1000ms mỗi lượt (mô phỏng CDP treo, KHÔNG phải jank luồng chính vài giây). Hạn 100ms, trần cứng mặc định 3× = 300ms.
    // KHÔNG có trần cứng: bù bloque nên hạn mềm KHÔNG bao giờ hết (elapsed - blockedMs ≈ 0) → vòng chạy ~150 lượt ≈ giờ thật vô hạn, ăn hết job timeout.
    // CÓ trần cứng: sau ~1 lượt bloque (clock 1000 > 300) lượt kế ném "vượt trần giờ tường" — sớm, rõ, là lỗi hạ tầng.
    const ev = async () => {
      calls++;
      sleep(1000); // bloque thật 1000ms
      return false;
    };
    await expect(pollUntil(ev, 100, 20, { now, sleep })).rejects.toThrow(/vượt trần giờ tường/);
    expect(calls).toBeLessThanOrEqual(3); // KHÔNG chạy hàng trăm lượt
  });
});
