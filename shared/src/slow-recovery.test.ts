import { describe, expect, it } from "vitest";
import { SLOW_RECOVERY, slowRecovery } from "./game";

describe("hồi phục chậm (mục 130)", () => {
  it("từ Luyện Khí tầng 5 trở lên; dưới đó giữ luật cũ", () => {
    expect(slowRecovery(0, 8)).toBe(false);
    expect(slowRecovery(1, 3)).toBe(false);
    expect(slowRecovery(1, 4)).toBe(true);
    expect(slowRecovery(2, 0)).toBe(true);
  });
  it("số theo quyết định của người dùng", () => {
    expect(SLOW_RECOVERY).toMatchObject({
      townHpPct: 0.02,
      townCalmMs: 10_000,
      meditateHpPct: 0.05,
      meditateMpPct: 0.05,
      meditateCalmMs: 8_000,
    });
  });
});
