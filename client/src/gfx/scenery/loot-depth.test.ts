import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  GOC_BAO_DON,
  laNguonBaoDon,
  LootDepth,
  nguoiTruocQuai,
  TEN_CAO,
  chonNhan,
} from "./loot-depth";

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
  it("nhãn NPC (#3363): mái, quầy hàng đứng trước chạm vào chữ thì nhãn nổi lên trên; vật sau lưng, vật chỉ chạm thân dưới hay ở ngoài bề rộng chữ thì giữ `y`", () => {
    const quay = [{ x: 180, baseY: 210, w: 100, h: 50 }]; // hộp: x 130..230, y 160..210; chữ: y 115..171
    expect(new LootDepth(quay).nhan(100, 200, 40)).toBe(210.5);
    expect(new LootDepth(quay).nhan(100, 200, 30)).toBe(200);
    expect(new LootDepth([{ ...quay[0]!, baseY: 199 }]).nhan(100, 200, 40)).toBe(200);
    expect(new LootDepth([{ ...quay[0]!, h: 39 }]).nhan(100, 200, 40)).toBe(200);
  });
  it("tên của mình (#3989): khung riêng, theo thân mỗi khung SAU khi quái đã nâng độ sâu, mất cùng thân", () => {
    const s = readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(s).toMatch(
      /if \(isMe\) \{\s*this\.cameras\.main\.startFollow\([^;]*;\s*this\.tachNhanMinh\(e\);/,
    );
    expect(s).toMatch(/e\.root\.once\("destroy", \(\) => nhan\.destroy\(\)\)/);
    expect(s).toMatch(/this\.syncMonsters\(k\);\s*this\.xepNhanMinh\(\);/);
    expect(s).toMatch(/this\.lootDepth\?\.nhan\(x, y, e\.label!\.width \/ 2\)/);
    expect(s).toMatch(
      /e\.nhan\.setPosition\(x, y\)\.setAlpha\(alpha\)\.setDepth\(Math\.max\(depth, tren\)\)/,
    );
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
    // cây, đá của lớp hình và nhà khu dân cư (`nha`)
    expect(s).toMatch(
      /this\.lootDepth = new LootDepth\(\s*\[\.\.\.standing\.map\(occluderOfImage\), \.\.\.nha\.map\(\(c\) => c\.o\)\]/,
    );
    expect(s).toMatch(/this\.occ = undefined;[^\n]*\n\s*this\.lootDepth = undefined;/);
    expect(s).not.toMatch(/setDepth\(l\.y - 2\)/);
    // viền cảnh báo đòn: chỉ khi có cây phủ, ngay trên tán cây
    expect(s).toMatch(
      /canopyDepth: \(x, y, r\) =>\s*this\.lootDepth\?\.phu\(x, y, r\) \? visualOverDepth\(this\.map\.worldH\) \+ 0\.005 : null/,
    );
  });
});

describe("LootDepth.unit: trùm / quái đang gồng không khuất sau cây (#2938)", () => {
  it("chỗ trống và cây đứng SAU quái: giữ độ sâu theo y", () => {
    expect(new LootDepth([]).unit(100, 200, 16, 32)).toBe(200);
    expect(new LootDepth([cay(100, 199)]).unit(100, 200, 16, 32)).toBe(200);
  });
  it("cây đứng trước: lên ngay trên cây đứng trước nhất", () => {
    const d = new LootDepth([cay(100, 250), cay(100, 220)]);
    expect(d.unit(100, 200, 16, 32)).toBe(250.5);
  });
  it("hộp là hình quái (rộng x cao phía trên chân), không phải hộp đồ rơi", () => {
    const d = new LootDepth([cay(100, 270)]); // tán: x 68..132, y 206..270
    expect(d.unit(150, 230, 19, 32)).toBe(270.5);
    expect(d.unit(150, 230, 18, 32)).toBe(230);
    expect(d.unit(100, 203, 16, 32)).toBe(270.5);
    expect(d.unit(100, 202, 16, 32)).toBe(202);
  });
});

describe("laNguonBaoDon: tìm con đang gồng theo gốc vùng báo (#2938)", () => {
  it("đúng trong dung sai mỗi trục, ngoài thì không", () => {
    expect(laNguonBaoDon(100, 100, 100 + GOC_BAO_DON, 100 - GOC_BAO_DON)).toBe(true);
    expect(laNguonBaoDon(100, 100, 101 + GOC_BAO_DON, 100)).toBe(false);
    expect(laNguonBaoDon(100, 100, 100, 101 + GOC_BAO_DON)).toBe(false);
  });
});

describe("người đứng trước quái đã được nâng (#3919)", () => {
  const quai = { x: 100, y: 100, z: 150.5 };
  const z = (x: number, y: number, me = y) => nguoiTruocQuai(me, x, y, quai, 20, 16);
  it("đứng trước và chồng hình: ngay trên quái", () => {
    expect(z(110, 112)).toBeCloseTo(150.51);
    expect(z(100, 100)).toBeCloseTo(150.51);
  });
  it("đứng sau quái, hoặc không chồng hình: giữ nguyên", () => {
    expect(z(110, 99)).toBe(99);
    expect(z(136, 112)).toBe(112);
    expect(z(100, 148)).toBe(148);
  });
  it("vốn đã ở trên quái: không hạ xuống", () => {
    expect(z(110, 112, 200)).toBe(200);
  });
});

describe("chonNhan: tên đồ rơi chồng nhau (#3969)", () => {
  const mon = (x: number, y: number, bac: number, width = 60) => {
    const m = {
      root: { x, y },
      bac,
      hien: false,
      label: { width, setVisible: (v: boolean) => (m.hien = v) },
    };
    return m;
  };
  it("đè nhau thì chỉ món hiếm hơn còn tên, bất kể thứ tự rơi", () => {
    const [thuong, cam] = [mon(0, 0, 0), mon(10, 5, 4)];
    for (const ds of [
      [thuong, cam],
      [cam, thuong],
    ]) {
      chonNhan(ds);
      expect([thuong.hien, cam.hien]).toEqual([false, true]);
    }
  });
  it("món sắp nhặt luôn có tên, kể cả cạnh món hiếm hơn", () => {
    const [thuong, cam] = [mon(0, 0, 0), mon(10, 5, 4)];
    chonNhan([cam, thuong], thuong);
    expect([thuong.hien, cam.hien]).toEqual([true, false]);
    chonNhan([cam, thuong]); // đi xa ra: trả tên cho món hiếm
    expect([thuong.hien, cam.hien]).toEqual([false, true]);
  });
  it("không chạm nhau theo một trục thì cả hai đều hiện", () => {
    const ds = [mon(0, 0, 0), mon(60, 0, 1), mon(0, TEN_CAO, 2)];
    chonNhan(ds);
    expect(ds.map((m) => m.hien)).toEqual([true, true, true]);
  });
  it("tên đã ẩn không làm ẩn tên khác", () => {
    const ds = [mon(0, 0, 3), mon(40, 0, 2), mon(80, 0, 1)];
    chonNhan(ds);
    expect(ds.map((m) => m.hien)).toEqual([true, false, true]);
  });
});
