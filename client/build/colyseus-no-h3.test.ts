import { describe, expect, it } from "vitest";
import { H3_STUB_CODE, colyseusNoH3 } from "./colyseus-no-h3";

const CONN = "/x/node_modules/colyseus.js/build/esm/Connection.mjs";
// Móc của plugin gọi trực tiếp (không cần dựng gói): ép kiểu về hàm thường vì `this` không dùng
const hooks = () =>
  colyseusNoH3() as unknown as {
    resolveId: (id: string, importer?: string) => string | null;
    load: (id: string) => string | null;
    buildEnd: () => void;
  };

describe("colyseus-no-h3: bỏ H3Transport khỏi gói client", () => {
  it("thay đúng lần nhập của Connection.mjs bằng khối rỗng ném lỗi", () => {
    const h = hooks();
    const id = h.resolveId("./transport/H3Transport.mjs", CONN);
    expect(id).toBe("\0tg-colyseus-no-h3");
    const code = h.load(id!);
    expect(code).toBe(H3_STUB_CODE);
    expect(code).toMatch(/H3TransportTransport/);
    expect(code).toMatch(/throw new Error/);
  });

  it("không đụng nhập nào khác (importer khác, tệp khác)", () => {
    const h = hooks();
    expect(h.resolveId("./transport/H3Transport.mjs", "/x/src/other.ts")).toBeNull();
    expect(h.resolveId("./transport/WebSocketTransport.mjs", CONN)).toBeNull();
    expect(h.resolveId("./transport/H3Transport.mjs", undefined)).toBeNull();
    expect(h.load("/x/anything.ts")).toBeNull();
  });

  it("dựng xong mà chưa thay được lần nhập nào thì build ĐỎ (không vô hiệu im lặng)", () => {
    const h = hooks();
    expect(() => h.buildEnd()).toThrow(/không còn thấy/);
    const h2 = hooks();
    h2.resolveId("./transport/H3Transport.mjs", CONN);
    expect(() => h2.buildEnd()).not.toThrow();
  });
});
