import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LootDepth } from "./loot-depth";

const cay = (x: number, baseY: number, h = 64, w = 64) => ({ x, baseY, w, h });

describe("LootDepth: đồ rơi sau vật cảnh (#2777)", () => {
  it("chỗ trống giữ độ sâu theo y như trước", () => {
    expect(new LootDepth([]).at(100, 200)).toBe(198);
    expect(new LootDepth([cay(400, 210)]).at(100, 200)).toBe(198);
  });
  it("đồ ngay sau gốc cây được nâng lên trên cây đó", () => {
    expect(new LootDepth([cay(100, 230)]).at(100, 200)).toBe(230.5);
  });
  it("đồ TRƯỚC gốc cây không đổi", () => {
    expect(new LootDepth([cay(100, 190)]).at(100, 200)).toBe(198);
  });
  it("cây thấp đứng xa phía trước không chạm tới món đồ thì không nâng", () => {
    expect(new LootDepth([cay(100, 300)]).at(100, 200)).toBe(198);
  });
  it("vòng sáng chạm mép tán hoặc chỉ phần dưới bị che cũng nâng; vừa ra khỏi hộp thì thôi", () => {
    const d = new LootDepth([cay(100, 270)]); // tán: x 68..132, y 206..270
    expect(d.at(58, 230)).toBe(270.5);
    expect(d.at(57, 230)).toBe(228);
    expect(d.at(142, 230)).toBe(270.5);
    expect(d.at(143, 230)).toBe(228);
    expect(d.at(100, 194)).toBe(270.5);
    expect(d.at(100, 193)).toBe(191);
  });
  it("nhiều vật che chồng nhau: trên vật đứng trước nhất, không phụ thuộc thứ tự", () => {
    const a = [cay(100, 220), cay(110, 250, 128), cay(90, 235)];
    expect(new LootDepth(a).at(100, 200)).toBe(250.5);
    expect(new LootDepth([...a].reverse()).at(100, 200)).toBe(250.5);
  });
  it("`phu`: vùng bán kính r có chạm hộp cây không, đúng ở cả bốn mép", () => {
    const d = new LootDepth([cay(100, 270)]); // hộp: x 68..132, y 206..270
    for (const [x, y, co] of [
      [100, 240, true],
      [49, 240, true],
      [48, 240, false],
      [151, 240, true],
      [152, 240, false],
      [100, 187, true],
      [100, 186, false],
      [100, 289, true],
      [100, 290, false],
    ] as const)
      expect(d.phu(x, y, 20), `${x},${y}`).toBe(co);
  });
  it("cảnh nối phép này: dùng mọi cây / đá của lớp hình, bỏ khi gỡ nền, không còn đặt thẳng `l.y - 2`", () => {
    const s = readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(s).toContain("this.lootDepth = new LootDepth(this.visualTrees.map(occluderOfImage)");
    expect(s).toMatch(/this\.occ = undefined;[^\n]*\n\s*this\.lootDepth = undefined;/);
    expect(s).not.toMatch(/setDepth\(l\.y - 2\)/);
    // viền cảnh báo đòn: chỉ khi có cây phủ, ngay trên tán cây
    expect(s).toMatch(
      /canopyDepth: \(x, y, r\) =>\s*this\.lootDepth\?\.phu\(x, y, r\) \? visualOverDepth\(this\.map\.worldH\) \+ 0\.005 : null/,
    );
  });
});
