import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { DAU_CHU_Y, netChu, NHAN_HIEU_Y, NHAN_TEN_Y, QUEST_MARK_Y } from "./npc-nhan";

const WS = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
const than = (ten: string) => {
  const a = WS.indexOf(`  private ${ten}(`);
  return WS.slice(a, WS.indexOf("\n  }\n", a));
};

describe("nhãn NPC (#3985)", () => {
  it("độ nét chữ bằng zoom camera, không dưới 1", () => {
    expect(netChu(1.5345)).toBe(1.5345);
    expect(netChu(3)).toBe(3);
    expect(netChu(0.767)).toBe(1);
    expect(netChu(0)).toBe(1);
  });

  it("chức danh trên đỉnh đầu cao nhất (-35), rồi tới tên, rồi tới dấu nhiệm vụ", () => {
    expect(NHAN_HIEU_Y).toBeLessThan(-35);
    expect(NHAN_HIEU_Y - NHAN_TEN_Y).toBeGreaterThanOrEqual(12);
    expect(QUEST_MARK_Y).toBeLessThan(NHAN_TEN_Y - 6);
    expect(DAU_CHU_Y).toBeLessThan(QUEST_MARK_Y);
  });

  it("cảnh đặt nhãn theo bảng này và vẽ lại chữ khi dựng NPC lẫn khi đổi zoom", () => {
    const dung = than("spawnNpcs");
    expect(dung).toContain(".text(0, NHAN_TEN_Y, npc.name");
    expect(dung).toContain(".text(0, NHAN_HIEU_Y, npc.title");
    expect(dung).toContain("this.netNhanNpc();");
    const khung = than("applyCameraFrame");
    expect(khung.indexOf("this.netNhanNpc();")).toBeGreaterThan(khung.indexOf("cam.setZoom("));
  });
});
