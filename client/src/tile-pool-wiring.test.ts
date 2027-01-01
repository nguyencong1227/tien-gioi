// Dây nối lớp ô cắt mảnh (bản thử) trong WorldScene: nguồn khoá bằng chuỗi (cảnh Phaser không dựng được trong vitest). Đột biến `void 0` đúng dòng nối phải ĐỎ ca tương ứng.
// A (01/01/2027): bản thử sau cờ, MẶC ĐỊNH TẮT, chỉ bản đồ > 192x168, CHƯA nối vào bản đồ nào.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const src = fs.readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");
const here = path.dirname(new URL(import.meta.url).pathname);

describe("WorldScene: lớp ô cắt mảnh sau cờ", () => {
  it("chỉ rẽ sang pool khi tilePoolWanted (cờ ?tilepool=1 VÀ bản đồ lớn); còn lại đường đầy đủ như cũ", () => {
    expect(src).toContain(
      "const pooled = tilePoolWanted(window.location.search, vm.width, vm.height);",
    );
    expect(src).toMatch(/if \(pooled\) \{\s*const pool = new TilePoolLayer\(/);
    // đường đầy đủ vẫn còn nguyên sau nhánh pool
    expect(src).toMatch(
      /return true;\s*\}\s*const tm = this\.make\.tilemap\(\{\s*data: visualRows\(data, vm\.width, vm\.height\)/,
    );
  });

  it("chỉ MỘT nơi tạo TilePoolLayer (trong buildTiledVisual); không có cờ nào khác bật nó", () => {
    expect(src.match(/new TilePoolLayer\(/g)).toHaveLength(1);
    const walk = (d: string): string[] =>
      fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(d, e.name);
        return e.isDirectory() ? walk(p) : [p];
      });
    const users = walk(here)
      .filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"))
      .filter((f) => fs.readFileSync(f, "utf8").includes("new TilePoolLayer("))
      .map((f) => path.relative(here, f));
    expect(users).toEqual(["scenes/WorldScene.ts"]);
  });

  it("mỗi khung gọi stepTilePool (ngay sau stepScenery); lần đầu prefill, sau đó chia ngân sách cho các lớp", () => {
    expect(src).toMatch(/this\.stepScenery\(\);\s*this\.stepTilePool\(\);/);
    const body = src.slice(src.indexOf("private stepTilePool(): void {"));
    const fn = body.slice(0, body.indexOf("\n  }\n"));
    expect(fn).toContain("if (this.tilePools.length === 0) return;");
    expect(fn).toContain("p.prefill(view)");
    expect(fn).toContain("const share = 1 / this.tilePools.length;");
    expect(fn).toContain("p.step(view, share)");
  });

  it("dựng lại / gỡ bản đồ: quên các lớp cắt mảnh và lần nạp đầu", () => {
    const body = src.slice(src.indexOf("private destroyTiledVisual() {"));
    const fn = body.slice(0, body.indexOf("\n  }\n"));
    expect(fn).toContain("for (const l of this.visualLayers) l.destroy();");
    expect(fn).toContain("this.tilePools = [];");
    expect(fn).toContain("this.tilePoolPrefilled = false;");
  });
});
