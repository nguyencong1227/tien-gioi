import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có kiểu
import { DEFAULT_HOST, assertListenHost, isAllowedListenHost, parseIpv4 } from "./host-guard.mjs";

describe("host-guard: chỉ nghe ở địa chỉ Tailscale", () => {
  it("mặc định là 100.109.206.6 và được phép", () => {
    expect(DEFAULT_HOST).toBe("100.109.206.6");
    expect(isAllowedListenHost(DEFAULT_HOST)).toBe(true);
  });

  it("toàn dải Tailscale 100.64.0.0/10 được phép, sát hai đầu dải thì không", () => {
    for (const ok of ["100.64.0.0", "100.64.0.1", "100.100.100.100", "100.127.255.255"])
      expect(isAllowedListenHost(ok), ok).toBe(true);
    for (const bad of ["100.63.255.255", "100.128.0.0", "99.109.206.6", "101.109.206.6"])
      expect(isAllowedListenHost(bad), bad).toBe(false);
  });

  it("TỪ CHỐI 0.0.0.0, ::, ::1, tên miền, LAN, địa chỉ công cộng, chuỗi rỗng và giá trị không phải chuỗi", () => {
    for (const bad of [
      "0.0.0.0",
      "::",
      "::1",
      "[::]",
      "",
      " ",
      "localhost",
      "tiengioi.hethongtm.site",
      "192.168.1.5",
      "10.0.0.1",
      "172.16.0.1",
      "8.8.8.8",
      "100.109.206.6 ",
      " 100.109.206.6",
      "100.109.206.6:8091",
      "100.109.206.06",
      "100.109.206.256",
      "100.109.206",
      "100.109.206.6.1",
    ])
      expect(isAllowedListenHost(bad), JSON.stringify(bad)).toBe(false);
    for (const bad of [undefined, null, 1006, {}, [], true])
      expect(isAllowedListenHost(bad as never), String(bad)).toBe(false);
  });

  it("máy cục bộ (127.x) CHỈ khi gọi rõ allowLoopback", () => {
    expect(isAllowedListenHost("127.0.0.1")).toBe(false);
    expect(isAllowedListenHost("127.0.0.1", { allowLoopback: false })).toBe(false);
    expect(isAllowedListenHost("127.0.0.1", { allowLoopback: true })).toBe(true);
    expect(isAllowedListenHost("127.0.0.1", { allowLoopback: "true" as never })).toBe(false);
    // allowLoopback KHÔNG mở thêm địa chỉ nào khác
    expect(isAllowedListenHost("0.0.0.0", { allowLoopback: true })).toBe(false);
    expect(isAllowedListenHost("::", { allowLoopback: true })).toBe(false);
  });

  it("assertListenHost ném lỗi tiếng Việt có tên địa chỉ bị từ chối", () => {
    expect(() => assertListenHost("0.0.0.0")).toThrow(/Không được nghe ở "0\.0\.0\.0"/);
    expect(() => assertListenHost("::")).toThrow(/Tailscale/);
    expect(() => assertListenHost(DEFAULT_HOST)).not.toThrow();
  });

  it("parseIpv4 chặt: đúng bốn phần thập phân 0-255 không số 0 đứng đầu", () => {
    expect(parseIpv4("1.2.3.4")).toEqual([1, 2, 3, 4]);
    expect(parseIpv4("0.0.0.0")).toEqual([0, 0, 0, 0]);
    for (const bad of [
      "1.2.3",
      "1.2.3.4.5",
      "01.2.3.4",
      "1.2.3.-4",
      "a.b.c.d",
      "1.2.3.256",
      "1..3.4",
      "",
    ])
      expect(parseIpv4(bad), bad).toBeNull();
  });
});
