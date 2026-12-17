// Nối cảnh quan (L2 của #2146) vào `WorldScene`: canh nối dây bằng đọc nguồn (đột biến bỏ một dòng nối phải đỏ ở đây hoặc ở E2E `e2e:canh-quan`).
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

describe("nối cảnh quan ở WorldScene", () => {
  it("`startScenery` chạy CUỐI `buildTiledVisual` (sau `buildOccluders`), và chỉ khi cờ `?scenery=1` bật", () => {
    const tiled = src.slice(
      src.indexOf("  private buildTiledVisual(): boolean {"),
      src.indexOf("  private startScenery()"),
    );
    expect(tiled).toMatch(/this\.buildOccluders\(\);\s*this\.startScenery\(\);\s*return true;/);
    expect(body("startScenery")).toMatch(/sceneryEnabled\(window\.location\.search\)/);
    expect(body("startScenery")).toMatch(/return;/);
  });

  it("`update` gọi `stepScenery` sau `stepOcclusion`; mỗi khung có ngân sách thời gian (`SceneryJob.step(SCENERY_BUDGET_MS)`)", () => {
    const upd = src.slice(src.indexOf("  update(_t: number, deltaMs: number) {"));
    const a = upd.indexOf("this.stepOcclusion(deltaMs);");
    const b = upd.indexOf("this.stepScenery();");
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(body("stepScenery")).toMatch(/run\.job\.step\(SCENERY_BUDGET_MS\)/);
    expect(src).toMatch(/const SCENERY_BUDGET_MS = 1\.5;/);
  });

  it("`applyScenery` CHỈ thay cây khi các khuôn phủ ĐÚNG số ô `T.Tree` (ô chặn không được trống hình), đọc ô từ `map.tiles` và KHÔNG ghi vào đó", () => {
    const f = body("applyScenery");
    expect(f).toMatch(/covered !== treeCells/);
    expect(f).toMatch(/st\.state = "kept"/);
    expect(f).toMatch(/for \(const t of this\.map\.tiles\) if \(t === T\.Tree\)/);
    expect(f, "đồ hoạ KHÔNG đổi va chạm: không ghi vào map.tiles").not.toMatch(
      /map\.tiles\s*(\[[^\]]*\])?\s*=[^=]/,
    );
    expect(f).toMatch(/this\.buildOccluders\(\)/); // cổ thụ vào bộ mờ che người (L3)
  });

  it("cây mặc định đã thay được ẨN rồi huỷ DẦN theo lô (không huỷ một lúc); `destroyTiledVisual` dọn việc dở dang và cây chờ huỷ", () => {
    expect(body("applyScenery")).toMatch(
      /tr\.setVisible\(false\);\s*this\.retiringTrees\.push\(tr\)/,
    );
    expect(body("stepScenery")).toMatch(/SCENERY_RETIRE_PER_FRAME/);
    const d = body("destroyTiledVisual");
    expect(d).toMatch(/this\.sceneryRun = undefined/);
    expect(d).toMatch(/this\.scenery = undefined/);
    expect(d).toMatch(/this\.retiringTrees = \[\]/);
  });

  it("bỏ việc rải khi đã đổi bản đồ giữa chừng hoặc lớp hình đã gỡ", () => {
    expect(body("stepScenery")).toMatch(/this\.map\.def\.id !== run\.mapId \|\| !this\.visualMap/);
  });
});
