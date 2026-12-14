import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gdIconHtml } from "./gd-icon";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf-8");

// Nút mắt hiện / ẩn mật khẩu: `aria-pressed` phải theo ô mật khẩu THẬT (trước đây cố định "false" ở index.html, bấm xong trình đọc màn hình vẫn đọc "chưa bấm").
// Client không có DOM trong vitest: dùng phần tử giả (đủ cho `type`, `innerHTML`, `setAttribute`, bộ nghe `click`) và gọi đúng hàm thật của `auth-ui.ts`.
function fakes(type = "password") {
  const input = { type } as { type: string };
  const attrs = new Map<string, string>();
  const listeners: Array<() => void> = [];
  const btn = {
    innerHTML: "",
    setAttribute: (k: string, v: string) => void attrs.set(k, v),
    addEventListener: (_ev: string, fn: () => void) => void listeners.push(fn),
  };
  return { input, btn, attrs, click: () => listeners.forEach((f) => f()) };
}

describe("auth-ui: nút mắt hiện / ẩn mật khẩu", () => {
  it("bấm: ô đổi password <-> text, `aria-pressed` = đang hiện, hình đổi mắt mở <-> mắt nhắm", async () => {
    const { setupPasswordToggle } = await import("./auth-ui");
    const f = fakes();
    setupPasswordToggle(f.input as never, f.btn as never);
    expect(f.attrs.get("aria-pressed")).toBe("false");
    f.click();
    expect(f.input.type).toBe("text");
    expect(f.attrs.get("aria-pressed")).toBe("true");
    expect(f.btn.innerHTML).toBe(gdIconHtml("mat-nham"));
    f.click();
    expect(f.input.type).toBe("password");
    expect(f.attrs.get("aria-pressed")).toBe("false");
    expect(f.btn.innerHTML).toBe(gdIconHtml("mat"));
  });

  it("lúc nối dây: `aria-pressed` lấy từ ô thật (ô đã ở dạng text thì nút ghi `true`), không tin giá trị tĩnh của index.html", async () => {
    const { setupPasswordToggle } = await import("./auth-ui");
    const f = fakes("text");
    setupPasswordToggle(f.input as never, f.btn as never);
    expect(f.attrs.get("aria-pressed")).toBe("true");
  });

  it('index.html: ba nút mắt khởi đầu `aria-pressed="false"` (ô mật khẩu mặc định ẩn) và nhãn nói việc nút làm khi bấm ("Hiện mật khẩu")', () => {
    const html = read("../index.html");
    for (const id of [
      "auth-login-pass-toggle",
      "auth-reg-pass-toggle",
      "auth-forgot-pass-toggle",
    ]) {
      const m = new RegExp(`<button[^>]*id="${id}"[^>]*>`).exec(html);
      expect(m, id).not.toBeNull();
      expect(m![0], id).toContain('aria-pressed="false"');
      expect(m![0], id).toContain('aria-label="Hiện mật khẩu"');
      expect(m![0], id).not.toContain("Hiện hoặc ẩn");
    }
    // cả ba ô mật khẩu mặc định là `type="password"`
    for (const id of ["auth-login-pass", "auth-reg-pass", "auth-forgot-pass"]) {
      const m = new RegExp(`<input[^>]*id="${id}"[^>]*>`).exec(html);
      expect(m![0], id).toContain('type="password"');
    }
  });

  it("initAuthUi nối dây cả ba cặp bằng setupPasswordToggle", () => {
    const src = read("./auth-ui.ts");
    for (const [a, b] of [
      ["loginPass", "loginPassToggle"],
      ["regPass", "regPassToggle"],
      ["forgotPass", "forgotPassToggle"],
    ])
      expect(src).toContain(`setupPasswordToggle(${a}, ${b});`);
  });
});
