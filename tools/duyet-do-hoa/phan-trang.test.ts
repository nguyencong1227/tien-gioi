// Ô nhập số trang ở thanh phân trang của trang duyệt (#2841, QUYET_DINH_M3 mục 101): canh nối dây `app.js` (hàm thuần `trangDen` có test riêng ở `trang-thai.test.ts`).
// Kiểm giao diện thật ở Chrome: xem mô tả PR; ở đây giữ cho phần nối không bị gỡ nhầm và CSP không bị vi phạm.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const app = fs.readFileSync(path.join(dir, "app.js"), "utf8");
/** Mã không kể chú thích (đầu tệp có câu "KHÔNG dùng innerHTML": chú thích không được tính là vi phạm). */
const code = app.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const css = fs.readFileSync(path.join(dir, "style.css"), "utf8");

describe("trang duyệt: ô nhập số trang (#2841)", () => {
  it("thanh phân trang có ô số + nút Đến, dùng trangDen (kẹp / giữ trang) và Enter", () => {
    expect(app).toMatch(/import \{[^}]*\btrangDen\b[^}]*\} from "\.\/trang-thai\.js"/);
    expect(app).toContain('id: "phan-trang-so"');
    expect(app).toContain('inputmode: "numeric"'); // bàn phím số trên điện thoại
    expect(app).toMatch(/h\("button",\s*\{\s*type: "button",\s*text: "Đến"/);
    expect(app).toMatch(/trangDen\(oSo\.value, state\.trang, soTrang\)/);
    // Enter chuyển trang, nhưng Enter chốt chữ của bộ gõ (isComposing) thì không
    expect(app).toMatch(/e\.key !== "Enter" \|\| e\.isComposing/);
  });

  it("giữ CSP (script-src 'self'): app.js không dựng HTML từ chuỗi, không eval, không gắn sự kiện nội tuyến", () => {
    expect(code).not.toMatch(
      /innerHTML|insertAdjacentHTML|outerHTML|document\.write|\beval\(|new Function\(|setAttribute\(\s*["']on/,
    );
    expect(css).toMatch(/\.phan-trang-so\s*\{/);
  });
});
