// Nối hiệu ứng thêm của gói cảnh quan (#2628, `?sceneryfx`, mặc định BẬT từ mục 98) vào `WorldScene`: canh nối dây bằng đọc nguồn (mẫu `scenery-wiring.test.ts`); đột biến bỏ một dòng nối phải đỏ ở đây
// hoặc ở E2E `e2e:canh-quan`.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const src = fs.readFileSync(
  fileURLToPath(new URL("../../scenes/WorldScene.ts", import.meta.url)),
  "utf-8",
);
const body = (name: string): string => {
  const i = src.indexOf(`  private ${name}(`);
  expect(i, `thiếu hàm ${name}`).toBeGreaterThan(0);
  return src.slice(i, src.indexOf("\n  }\n", i));
};

describe("nối hiệu ứng thêm của cảnh quan ở WorldScene (#2628)", () => {
  it("`startSceneryFx` CHỈ chạy khi cờ `?sceneryfx` bật (mặc định bật, `=0` tắt), lấy số bộ hạt theo bậc từ `planSceneryFx(set.fx, bậc)`, và để `sceneryFx = null` khi không có bộ nào", () => {
    const f = body("startSceneryFx");
    expect(f).toMatch(/this\.sceneryFx = null;/);
    expect(f).toMatch(
      /if \(typeof window === "undefined" \|\| !sceneryFxEnabled\(window\.location\.search\)\) return;/,
    );
    expect(f).toMatch(/planSceneryFx\(set\.fx, getQuality\(\)\.tier\)/);
    expect(f).toMatch(/if \(emitters\.length > 0\) this\.sceneryFx = \{/);
    // cờ kiểm TRƯỚC khi gán sceneryFx: cờ tắt thì không bao giờ dựng
    expect(f.indexOf("sceneryFxEnabled(")).toBeLessThan(f.indexOf("this.sceneryFx = {"));
  });

  it("`applyScenery` dựng hiệu ứng ngay đầu hàm, TRƯỚC nhánh `kept` (hiệu ứng không phụ thuộc việc thay cây)", () => {
    const f = body("applyScenery");
    const a = f.indexOf("this.startSceneryFx(set, st);");
    const b = f.indexOf("covered !== treeCells");
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
  });

  it("`emitWeather` vẫn tôn trọng `weatherPaused`, KHÔNG còn `return` sớm làm mất hiệu ứng khi thời tiết gốc không phát, và gọi `emitSceneryFx` sau thời tiết gốc", () => {
    const f = body("emitWeather");
    expect(f).toMatch(/if \(this\.weatherPaused\) return;/);
    expect(f, "thời tiết gốc không được `return` sớm (sẽ bỏ qua hiệu ứng thêm)").not.toMatch(
      /if \(!plan\) return;/,
    );
    const a = f.indexOf("this.weatherPaused");
    const b = f.indexOf("this.emitSceneryFx(now, prof);");
    expect(b).toBeGreaterThan(a);
    expect(f.indexOf("this.fx.play(plan.recipe")).toBeLessThan(b);
  });

  it("`emitSceneryFx` đi đúng đường thời tiết: `planWeather` với hồ sơ `weather` + `reducedMotion`, mốc phát riêng từng bộ, `fx.play(recipe)`; không có `sceneryFx` thì thoát ngay", () => {
    const f = body("emitSceneryFx");
    expect(f).toMatch(/const s = this\.sceneryFx;\s*if \(!s\) return;/);
    expect(f).toMatch(/planWeather\(\s*s\.emitters\[i\]!,\s*prof\.weather,\s*prof\.reducedMotion,/);
    expect(f).toMatch(/s\.nextAt\[i\]/);
    expect(f).toMatch(/this\.fx\.play\(plan\.recipe, plan\.x, plan\.y, \{ area: plan\.area \}\);/);
    expect(
      f,
      "không hẹn giờ riêng (setInterval / setTimeout): phát theo nhịp khung như thời tiết gốc",
    ).not.toMatch(/setInterval|setTimeout|delayedCall/);
  });

  it("dựng lại / đổi bản đồ và bắt đầu rải lại đều BỎ hiệu ứng cũ (`sceneryFx = null`)", () => {
    expect(body("destroyTiledVisual")).toMatch(/this\.sceneryFx = null;/);
    expect(body("startScenery")).toMatch(/this\.sceneryFx = null;/);
  });

  it("số liệu chẩn đoán `scenery.fx` có `emitters` + `played` và `played` tăng mỗi lần phát", () => {
    expect(src).toMatch(/fx\?: \{ emitters: readonly FxEmitter\[\]; played: number \};/);
    expect(body("startSceneryFx")).toMatch(/st\.fx = \{ emitters, played: 0 \};/);
    expect(body("emitSceneryFx")).toMatch(/this\.scenery\.fx\.played\+\+/);
  });
});
