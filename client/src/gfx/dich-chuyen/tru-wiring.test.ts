// Canh chỗ nối trụ dịch chuyển ở `WorldScene.ts` (#3527): cảnh Phaser không dựng được trong vitest nên canh bằng cấu trúc mã.
import fs from "node:fs";
import { describe, expect, it } from "vitest";

const src = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
const doan = (tu: string, den: string) => {
  const i = src.indexOf(tu);
  const j = src.indexOf(den, i + 1);
  return i >= 0 && j > i ? src.slice(i, j) : "";
};

describe("nối trụ dịch chuyển vào cảnh", () => {
  it("dựng lúc mở cảnh VÀ mỗi lần đổi bản đồ, luôn bỏ trụ của bản đồ cũ trước", () => {
    expect(src.split("this.startTru();")).toHaveLength(3);
    expect(doan("this.map = newMap;", "this.attachRoom(room);")).toContain("this.startTru();");
    const dung = doan("  private startTru() {", "  private dropTru() {");
    expect(dung.indexOf("this.dropTru();")).toBeLessThan(dung.indexOf("waypoints.length === 0"));
    expect(dung).toContain("this.dropTru();");
    expect(src).toMatch(/SHUTDOWN, \(\) => \{[^]{0,400}this\.dropTru\(\);/);
  });

  it("mỗi khung hình gọi `step`; chọn đích thì báo lớp vẽ SAU khi gửi máy chủ", () => {
    expect(doan("  update(_t: number, deltaMs: number) {", "this.syncBossBar(this.time.now);")).toContain("this.truLayer.step("); // prettier-ignore
    const chon = doan("  private openWaypoints() {", "  private startTru() {");
    expect(chon.indexOf("this.room.send(WAYPOINT_MSG.go")).toBeGreaterThan(0);
    expect(chon.indexOf("this.truLayer?.diToi(id")).toBeGreaterThan(chon.indexOf("this.room.send(WAYPOINT_MSG.go")); // prettier-ignore
  });
});
