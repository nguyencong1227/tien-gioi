// Canh chỗ nối trận pháp ở `WorldScene.ts` (#3508): cảnh Phaser không dựng được trong vitest nên canh bằng cấu trúc mã, như `spectacle-wiring.test.ts`.
import fs from "node:fs";
import { describe, expect, it } from "vitest";

const src = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
const doan = (tu: string, den: string) => {
  const i = src.indexOf(tu);
  const j = src.indexOf(den, i + 1);
  return i >= 0 && j > i ? src.slice(i, j) : "";
};

describe("nối trận pháp vào cảnh", () => {
  it("vào phòng: xoá sổ TRƯỚC khi nhận tin (phòng không có trận thì máy chủ không gửi gì)", () => {
    const vao = doan("this.tranZones.reset(this.time.now);", "reg(AMBUSH_MSG.offer");
    expect(vao).toContain("reg(TRAN_PHAP_ZONES_MSG,");
    expect(vao).toContain("this.tranZones.nhan(m, this.time.now);");
    expect(vao).toContain("this.napTranLayer();");
    expect(src.indexOf("this.tranZones.reset(")).toBeLessThan(src.indexOf("replayEarlyMessages(this.room, handlers)")); // prettier-ignore
  });

  it("một chỗ nghe DUY NHẤT cho tin trận: vừa báo trận pháp đang bật (công thức), vừa vẽ; danh sách rỗng thì chưa tải hình", () => {
    expect(src.match(/reg\(TRAN_PHAP_ZONES_MSG,/g)).toHaveLength(1);
    const vaoPhong = doan("this.tranZones.reset(this.time.now);", "reg(AMBUSH_MSG.offer");
    const nghe = doan("reg(TRAN_PHAP_ZONES_MSG,", "reg(TRAN_PHAP_DELTA_MSG,");
    expect(nghe).toContain("setTranLive(true);");
    expect(nghe).toMatch(/this\.tranZones\.nhan\(m, this\.time\.now\);\s+veTran\(\);/);
    expect(vaoPhong).toContain(
      "if (!this.tranZones.conHan(this.time.now).next().done) this.napTranLayer();",
    );
    expect(src.indexOf("setTranLive(false);")).toBeLessThan(
      src.indexOf("reg(TRAN_PHAP_ZONES_MSG,"),
    );
  });

  it("nghe tin thay đổi: ảnh chụp chỉ tới lúc vào phòng nên thiếu chỗ này thì không thấy trận mới đặt", () => {
    expect(src.match(/reg\(TRAN_PHAP_DELTA_MSG,/g)).toHaveLength(1);
    expect(doan("reg(TRAN_PHAP_DELTA_MSG,", "reg(AMBUSH_MSG.offer")).toMatch(
      /this\.tranZones\.nhanDoi\(m, this\.time\.now\);\s+veTran\(\);/,
    );
  });

  it("mỗi khung hình gọi `step` với bậc, giảm chuyển động và vị trí của mình", () => {
    expect(doan("  update(_t: number, deltaMs: number) {", "this.syncBossBar(this.time.now);")).toContain(
      "this.tranLayer.step(this.time.now, q.tier, q.reducedMotion, this.predX, this.predY);",
    ); // prettier-ignore
  });

  it("lớp vẽ nạp lười (không import thẳng) và được dọn khi đóng cảnh", () => {
    expect(src).toContain('import("../gfx/tran-phap/tran-layer")');
    expect(src).not.toMatch(/import \{[^}]*\} from "\.\.\/gfx\/tran-phap\/tran-layer"/);
    expect(src).toMatch(/SHUTDOWN, \(\) => \{[^]{0,400}this\.tranLayer\?\.destroy\(\);/);
  });
});
