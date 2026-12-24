// Cảnh quan chờ người dùng duyệt (#2612): ba bản đồ mới giữ cây mặc định, chỉ `?scenery=1` mới xem được.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { getMap } from "@tien-gioi/shared";
import { SCENERY_PENDING_MAPS, sceneryAwaitingApproval } from "./scenery-approval";

const scene = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf-8");

describe("cảnh quan chờ duyệt", () => {
  it("đúng ba bản đồ mới của #2607, đều là bản đồ có thật", () => {
    expect([...SCENERY_PENDING_MAPS].sort()).toEqual([
      "liet_ho_hoang",
      "linh_vien_son",
      "u_hung_linh",
    ]);
    for (const id of SCENERY_PENDING_MAPS) expect(getMap(id), id).toBeDefined();
  });

  it("bản đồ đã duyệt không nằm trong danh sách", () => {
    for (const id of ["lac_ha", "hac_phong", "han_van", "kiem_trach", "u_hon_dien"])
      expect(sceneryAwaitingApproval(id), id).toBe(false);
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
