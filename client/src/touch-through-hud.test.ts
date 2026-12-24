// Canh CSS (#2715, tiếp #326): ở chế độ cảm ứng kiểu JOYSTICK, thân các bảng HUD và hàng nút menu phải TRONG SUỐT với chạm, chỉ nút / mục tương tác bắt chạm,
// để vùng joystick nổi (nửa trái, 55vw x 65vh) không bị lề / khe giữa các nút nuốt chạm. Kiểm thật bằng Chrome ở `client/scripts/snap-touch.mjs`
// (ca "vùng joystick: ... bị thân bảng KHÔNG tương tác nuốt chạm"); test này giữ cho quy tắc CSS không bị gỡ nhầm (Chrome đỏ chỉ khi có người chạy snap-touch).
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const css = readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "style.css"),
  "utf8",
);
const TOUCH = 'html[data-input="touch"]:not([data-touch-scheme="dpad"])';

/** Thân khai báo của quy tắc đầu tiên có bộ chọn khớp `re` (bộ chọn có thể xuống dòng) */
function ruleBody(re: RegExp): string {
  const m = re.exec(css);
  if (!m) return "";
  const open = css.indexOf("{", m.index + m[0].length - 1);
  return css.slice(open + 1, css.indexOf("}", open));
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NONE_RULE = new RegExp(`${escape(TOUCH)}\\s*:is\\(([^)]*)\\)\\s*\\{`);
const AUTO_RULE = new RegExp(
  `${escape(TOUCH)}\\s*:is\\(([^)]*)\\)\\s*:is\\(button, \\.qt-item\\)\\s*\\{`,
);

describe("cảm ứng joystick: thân HUD và hàng nút menu xuyên chạm (#2715)", () => {
  it("quy tắc 'trong suốt với chạm' có mặt cho cột HUD trái, thanh nhanh và HÀNG NÚT MENU (#hud-menu, #hud-menu-items)", () => {
    const m = NONE_RULE.exec(css);
    expect(m, "mất quy tắc pointer-events: none của chế độ cảm ứng joystick").not.toBeNull();
    const list = m![1]!;
    for (const sel of ["#hud-col-left > *", "#quickbar", "#hud-menu", "#hud-menu-items"])
      expect(list, `thiếu ${sel}`).toContain(sel);
    expect(ruleBody(NONE_RULE)).toMatch(/pointer-events:\s*none/);
  });

  it("nút trong cột trái, thanh nhanh và menu vẫn bắt chạm (pointer-events: auto) ", () => {
    const m = AUTO_RULE.exec(css);
    expect(m, "mất quy tắc trả lại pointer-events: auto cho nút").not.toBeNull();
    for (const sel of ["#hud-col-left", "#quickbar", "#hud-menu"])
      expect(m![1], `thiếu ${sel}`).toContain(sel);
    expect(ruleBody(AUTO_RULE)).toMatch(/pointer-events:\s*auto/);
  });

  it("D-pad không bị đụng: quy tắc chỉ áp khi KHÔNG phải data-touch-scheme=dpad (không có vùng joystick thì thân bảng giữ nguyên)", () => {
    expect(css).not.toMatch(/html\[data-input="touch"\]\s*:is\([^)]*#hud-menu/);
  });
});

describe("cảm ứng joystick: hộp menu THẢ XUỐNG ở màn hẹp bắt chạm trọn hộp (#2811)", () => {
  // Hộp thả xuống (nền đặc, viền, khe 4 px) phủ lên cảnh: nếu `#hud-menu-items` vẫn `pointer-events: none` thì chạm vào viền / khe lọt xuống canvas và menu tự đóng
  // (đo ở Chrome thật). Hàng nút NẰM NGANG (>= 670 px) thì ngược lại, vẫn trong suốt (#2715): ngoại lệ CHỈ ở `@media (max-width: 669px)` và CHỈ khi `.open`.
  const EXC = new RegExp(
    `@media \\(max-width: 669px\\) \\{\\s*${escape(TOUCH)}\\s*#hud-menu\\.open #hud-menu-items\\s*\\{([^}]*)\\}`,
  );

  it("có ngoại lệ pointer-events: auto cho hộp ĐANG MỞ, giới hạn ở màn hẹp (<= 669 px) và chế độ joystick", () => {
    const m = EXC.exec(css);
    expect(m, "mất ngoại lệ cho hộp menu thả xuống ở màn hẹp (#2811)").not.toBeNull();
    expect(m![1]).toMatch(/pointer-events:\s*auto/);
  });

  it("ngoại lệ KHÔNG áp ở bề rộng của hàng nút nằm ngang: quy tắc `auto` cho #hud-menu-items duy nhất nằm TRONG khối @media (max-width: 669px) đó", () => {
    const all = [...css.matchAll(/#hud-menu-items\s*\{[^}]*pointer-events:\s*auto/g)];
    expect(all.length, "#hud-menu-items không được `auto` ở mọi bề rộng").toBe(1);
    const m = EXC.exec(css)!;
    expect(all[0]!.index).toBeGreaterThan(m.index);
    expect(all[0]!.index).toBeLessThan(m.index + m[0].length);
  });

  it("quy tắc `none` của hộp vẫn có ở MỌI bề rộng (hàng nút ngang >= 670 px vẫn xuyên chạm, #2715): nằm NGOÀI mọi khối @media", () => {
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, ""); // bỏ chú thích (có chứa dấu ngoặc nhọn)
    const m = NONE_RULE.exec(bare);
    expect(m, "mất quy tắc pointer-events: none").not.toBeNull();
    expect(m![1]).toContain("#hud-menu-items");
    const before = bare.slice(0, m!.index);
    const depth = (before.match(/\{/g)?.length ?? 0) - (before.match(/\}/g)?.length ?? 0);
    expect(depth, "quy tắc `none` không được nằm trong @media").toBe(0);
  });
});
