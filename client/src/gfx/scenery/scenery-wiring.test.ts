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

  it("`update` gọi `stepScenery` sau `stepOcclusion`; mỗi khung có ngân sách thời gian (`SceneryJob.tryStep(SCENERY_BUDGET_MS)`, không bao giờ ném lỗi)", () => {
    const upd = src.slice(src.indexOf("  update(_t: number, deltaMs: number) {"));
    const a = upd.indexOf("this.stepOcclusion(deltaMs);");
    const b = upd.indexOf("this.stepScenery();");
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(body("stepScenery")).toMatch(/run\.job\.tryStep\(SCENERY_BUDGET_MS\)/);
    expect(body("stepScenery"), "không gọi `step` trần (sẽ ném lỗi ra vòng cập nhật)").not.toMatch(
      /run\.job\.step\(/,
    );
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

  it("số đo `maxStepMs` (lần gọi bộ rải lâu nhất trong một khung) được chép từ job cả lúc đang rải lẫn lúc thay cây, cho E2E", () => {
    expect(body("stepScenery")).toMatch(/st\.maxStepMs = run\.job\.maxMs;/);
    expect(body("applyScenery")).toMatch(/st\.maxStepMs = job\.maxMs;/);
    expect(body("startScenery")).toMatch(/maxStepMs: 0,/);
  });

  it("rải bị lỗi (`failed`) thì bỏ việc, GIỮ cây mặc định, ghi lý do (điều kiện của A, #2164)", () => {
    const f = body("stepScenery");
    expect(f).toMatch(/r === "failed"/);
    expect(f).toMatch(
      /r === "failed"\) \{\s*(?:\/\/[^\n]*\s*)?this\.sceneryRun = undefined;\s*st\.state = "kept";\s*st\.error = [^;]+;\s*return;\s*\}/,
    );
  });

  it("`startScenery` đọc `scenery.json` của gói `map:<id>` (thiếu thì catalog tạm, hỏng / rỗng thì catalog tạm), bỏ lần tải dở khi đã dựng lại", () => {
    const f = body("startScenery");
    expect(f).toMatch(/packs\(\)\.fileUrl\(mapPackId\(id\), sceneryPackPath\(id\)\)/);
    expect(f).toMatch(/if \(!url\) \{\s*this\.beginScenery\(id, tempCatalog\(id\), "temp"\);/);
    expect(f).toMatch(/sceneryFromPackJson\(raw, id\)/);
    expect(f).toMatch(/data\.catalog\.kinds\.length > 0\) this\.beginScenery\(id, data, "pack"\)/);
    expect(f).toMatch(/else this\.beginScenery\(id, tempCatalog\(id\), "temp-fallback"\)/);
    expect(f).toMatch(/seq !== this\.scenerySeq/);
    expect(f, "KHÔNG kéo sanitizeScenery vào gói client (điều kiện của A)").not.toMatch(
      /sanitizeScenery/,
    );
    expect(src, "WorldScene không import sanitizeScenery").not.toMatch(
      /import[^;]*sanitizeScenery/,
    );
    // rời bản đồ cũng vô hiệu lần tải dở
    expect(body("destroyTiledVisual")).toMatch(/this\.scenerySeq\+\+/);
  });

  it("`applyScenery` chỉ vẽ loại cây (thảm / cảnh chưa có hình) và dựng sprite trong try / catch: lỗi thì huỷ phần đã tạo, giữ cây mặc định", () => {
    const f = body("applyScenery");
    expect(f).toMatch(/p\.kind\.group !== "cay"\) continue/);
    expect(f).toMatch(
      /try \{\s*this\.createSceneryTrees\(set, looks, key, fresh\);\s*\} catch \(e\) \{/,
    );
    expect(f).toMatch(
      /\} catch \(e\) \{\s*(?:\/\/[^\n]*\s*)?for \(const im of fresh\) im\.destroy\(\);\s*st\.state = "kept";\s*st\.error = [^;]+;\s*return;\s*\}/,
    );
    expect(body("createSceneryTrees")).toMatch(/p\.kind\.group !== "cay"\) continue/);
  });

  it("bỏ việc rải khi đã đổi bản đồ giữa chừng hoặc lớp hình đã gỡ", () => {
    expect(body("stepScenery")).toMatch(/this\.map\.def\.id !== run\.mapId \|\| !this\.visualMap/);
  });
});
