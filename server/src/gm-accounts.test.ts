import { describe, expect, it } from "vitest";
import { gmAccountsOf } from "./gm-accounts";

describe("GM_ACCOUNTS (mục 141)", () => {
  it("mặc định tắt, không cảnh báo", () => {
    for (const env of [{}, { GM_ACCOUNTS: "" }, { GM_ACCOUNTS: " , " }]) {
      const r = gmAccountsOf(env);
      expect(r.ids.size).toBe(0);
      expect(r.warnings).toEqual([]);
    }
  });

  it("cảnh báo chỉ nêu số lượng, không nêu ID", () => {
    const r = gmAccountsOf({ GM_ACCOUNTS: "tk-gia-1, tk-gia-2", AUTH_MODE: "account" });
    expect([...r.ids]).toEqual(["tk-gia-1", "tk-gia-2"]);
    expect(r.warnings.join()).toContain("2 tài khoản");
    expect(r.warnings.join()).not.toContain("tk-gia");
    expect(gmAccountsOf({ GM_ACCOUNTS: "tk-gia-1" }).warnings.join()).toContain("không ai là GM");
  });
});
