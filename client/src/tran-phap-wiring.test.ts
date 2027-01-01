// Dây nối CHIP "Thu" của trận pháp trong WorldScene (mục 121 B5): sổ trận `tranZones` và lớp vẽ `tranLayer` là của M (#3670, `gfx/tran-phap/`); chip chỉ ĐỌC sổ đó.
// Nguồn khoá bằng chuỗi vì cảnh Phaser không dựng được trong vitest (mẫu `ky-ngo-ui.test.ts`). Đột biến `void 0` đúng dòng nối phải ĐỎ ca tương ứng.
import fs from "node:fs";
import { describe, expect, it } from "vitest";

const src = fs.readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");

describe("WorldScene nối chip Thu trận", () => {
  it("mỗi khung gọi stepTran; stepTran đọc sổ của M theo đạo hiệu (chữ thường) và đồng hồ time.now", () => {
    expect(src).toMatch(/this\.stepTransientFx\(this\.time\.now\);\s*this\.stepTran\(\);/);
    const body = src.slice(src.indexOf("private stepTran(): void {"));
    const fn = body.slice(0, body.indexOf("\n  }\n"));
    expect(fn).toContain("this.me()?.name.toLowerCase()");
    expect(fn).toContain("this.tranZones.conHan(now)");
    expect(fn).toContain("if (z.owner === key)");
    expect(fn).toContain("left: z.het - now");
    expect(fn).toContain("this.tranChip.sync(mine);");
  });

  it("nút Thu gửi qua sendAmbush (không gửi khi đang nối lại) bằng TRAN_PHAP_MSG", () => {
    expect(src).toContain("new TranChip((m) => this.sendAmbush(TRAN_PHAP_MSG, m))");
  });

  it("vào phòng mới và đóng cảnh: ẩn chip", () => {
    expect(src).toMatch(/setTranLive\(false\);\s*this\.tranChip\.hide\(\);/);
    expect(src).toMatch(/offQuality\(\);\s*this\.tranChip\.hide\(\);/);
  });

  it("KHÔNG còn sổ / vòng trùng của B: chỉ một nơi nghe tin trận (handlers giữ một hàm mỗi loại tin)", () => {
    expect(src).not.toContain("tranBook");
    expect(src).not.toContain("TranPhapRing");
    expect(src.match(/reg\(TRAN_PHAP_ZONES_MSG,/g)).toHaveLength(1);
    expect(src.match(/reg\(TRAN_PHAP_DELTA_MSG,/g)).toHaveLength(1);
  });
});
