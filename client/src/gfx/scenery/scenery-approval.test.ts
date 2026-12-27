// Cảnh quan chờ người dùng duyệt (#2612): bản đồ trong danh sách giữ cây mặc định, chỉ `?scenery=1` mới xem được.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { MAPS } from "@tien-gioi/shared";
import { SCENERY_PENDING_MAPS, sceneryAwaitingApproval } from "./scenery-approval";

const scene = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf-8");

describe("cảnh quan chờ duyệt", () => {
  it("mục 104: mọi bản đồ đã duyệt, không còn bản đồ nào chờ", () => {
    expect(SCENERY_PENDING_MAPS).toEqual([]);
    for (const m of MAPS) expect(sceneryAwaitingApproval(m.id), m.id).toBe(false);
  });

  it("`startScenery` chặn ở chế độ KHÔNG tường minh, trước khi xin gói", () => {
    const i = scene.indexOf("  private startScenery() {");
    const body = scene.slice(i, scene.indexOf("\n  }\n", i));
    const gate = body.search(
      /if \(!explicit && sceneryAwaitingApproval\(artId\)\) \{\s*drop\("[^"]+"\);\s*return;\s*\}/,
    );
    expect(gate).toBeGreaterThan(0);
    expect(gate).toBeLessThan(body.indexOf("packs().fileUrl("));
  });
});
