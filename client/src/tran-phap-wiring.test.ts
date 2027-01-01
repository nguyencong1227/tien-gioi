// Dây nối trận pháp trong WorldScene (mục 121 B5): nguồn khoá bằng chuỗi vì cảnh Phaser không dựng được trong vitest (mẫu `ky-ngo-ui.test.ts`).
// Đột biến `void 0` đúng dòng nối phải ĐỎ ca tương ứng.
import fs from "node:fs";
import { describe, expect, it } from "vitest";

const src = fs.readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");

describe("WorldScene nối trận pháp", () => {
  it("ảnh chụp và thay đổi đi vào sổ bằng đồng hồ máy này; cờ bật nhờ ảnh chụp", () => {
    expect(src).toContain("this.tranBook.setSnapshot(m, performance.now());");
    expect(src).toContain("this.tranBook.applyDelta(m, performance.now());");
    expect(src).toMatch(/reg\(TRAN_PHAP_ZONES_MSG,[^]*?setTranLive\(true\);/);
  });

  it("vào phòng mới: dọn sổ và chip của phòng cũ", () => {
    expect(src).toMatch(
      /setTranLive\(false\);\s*this\.tranBook\.clear\(\);\s*this\.tranChip\.hide\(\);/,
    );
  });

  it("mỗi khung gọi stepTran; stepTran vẽ vòng + cập nhật chip, sổ trống thì thoát sớm", () => {
    expect(src).toMatch(/this\.stepTransientFx\(this\.time\.now\);\s*this\.stepTran\(\);/);
    const body = src.slice(src.indexOf("private stepTran(): void {"));
    const fn = body.slice(0, body.indexOf("\n  }\n"));
    expect(fn).toContain("if (this.tranBook.isEmpty() && !this.tranRing) return;");
    expect(fn).toContain("this.tranRing.step(live, now,");
    expect(fn).toContain("this.tranChip.sync(live.find((t) => t.zone.owner === key));");
  });

  it("nút Thu gửi qua sendAmbush (không gửi khi đang nối lại) bằng TRAN_PHAP_MSG", () => {
    expect(src).toContain("new TranChip((m) => this.sendAmbush(TRAN_PHAP_MSG, m))");
  });

  it("đóng cảnh: gỡ vòng, ẩn chip, dọn sổ", () => {
    expect(src).toMatch(
      /this\.tranRing\?\.destroy\(\);\s*this\.tranRing = undefined;\s*this\.tranChip\.hide\(\);\s*this\.tranBook\.clear\(\);/,
    );
  });
});
