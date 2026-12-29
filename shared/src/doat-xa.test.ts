import { describe, expect, it } from "vitest";
import { doatXaViolations } from "./doat-xa";

// Luật của khung được kiểm ở ky-ngo.test.ts; đây chỉ canh đoạt xá vẫn đi qua khung đó.
describe("doatXaViolations", () => {
  it("bảng rỗng hợp lệ, bảng sai bị khung chung bắt", () => {
    expect(doatXaViolations([])).toEqual([]);
    const sai = {
      id: "x",
      title: "",
      noi: "duong" as const,
      minRealm: 0,
      maxRealm: 0,
      weight: 1,
      cooldownPlayMs: 1,
      text: "a",
      choices: [],
    };
    expect(doatXaViolations([sai]).length).toBeGreaterThan(0);
  });
});
