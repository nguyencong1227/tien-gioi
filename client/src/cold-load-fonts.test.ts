import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// B, 19/12 (nightly Bench 50415661478: Slow 4G lạnh 6033 ms > trần 6000 ms): màn đăng nhập có dòng phụ `#login .sub` chữ NGHIÊNG, nên trình duyệt tải thêm hai phông Noto Serif nghiêng
// (latin 47,9 KB + vietnamese 18,3 KB = ~66 KB, ~320 ms ở Slow 4G) ngay trong cửa sổ tải đầu, tranh băng thông với Phaser / cảnh / bản đồ trên đường vào game. Bỏ chữ nghiêng ở màn đăng nhập
// hạ Slow 4G lạnh 6019 -> 5597 ms (đo cục bộ `measure-4g.mjs --runs=3`, cùng cây). Chữ nghiêng TRONG game (lời hệ thống của chat, ...) vẫn nghiêng thật: phông tải lúc cần, sau khi vào game.
const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
const fontsCss = readFileSync(new URL("./fonts.css", import.meta.url), "utf-8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf-8");

/** Mọi luật CSS có bộ chọn bắt đầu bằng `#login` (kể cả trong `@media`): [bộ chọn, thân]. */
function loginRules(): [string, string][] {
  const out: [string, string][] = [];
  const re = /(?:^|\n)\s*(#login[^{]*)\{([^}]*)\}/g;
  for (let m = re.exec(css); m; m = re.exec(css)) out.push([m[1]!.trim(), m[2]!]);
  return out;
}

describe("tải lạnh: màn đăng nhập không kéo phông nghiêng vào cửa sổ tải đầu", () => {
  it("không luật `#login ...` nào đặt chữ nghiêng (phần tử hiện ở khung hình đầu mà dùng nghiêng thì kéo hai phông nghiêng ~66 KB về trên mạng chậm)", () => {
    const rules = loginRules();
    expect(rules.length, "đọc được các luật #login").toBeGreaterThan(5);
    const bad = rules.filter(([, body]) => /font-style\s*:\s*(italic|oblique)/.test(body));
    expect(
      bad.map(([sel]) => sel),
      "luật #login có chữ nghiêng",
    ).toEqual([]);
  });

  it("phông nghiêng VẪN được khai (chữ nghiêng trong game không bị giả lập), nhưng KHÔNG preload ở index.html (chỉ hai phông thường)", () => {
    expect(fontsCss).toMatch(/font-style:\s*italic;[\s\S]*?noto-serif-latin-wght-italic\.woff2/);
    expect(fontsCss).toMatch(
      /font-style:\s*italic;[\s\S]*?noto-serif-vietnamese-wght-italic\.woff2/,
    );
    const preloads = [...html.matchAll(/rel="preload"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
    expect(preloads.filter((h) => /font/.test(h!)).sort()).toEqual([
      "/fonts/noto-serif-latin-wght-normal.woff2",
      "/fonts/noto-serif-vietnamese-wght-normal.woff2",
    ]);
  });
});
