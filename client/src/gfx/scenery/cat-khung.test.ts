import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { CatKhung, LE_CAT, O_CAT, datSau, type VatCat } from "./cat-khung";

const CAM = 1;
const cay = (x: number, y: number, w = 64, h = 96, originX = 0.5, originY = 1): VatCat => ({
  x,
  y,
  originX,
  originY,
  displayWidth: w,
  displayHeight: h,
  cameraFilter: 0,
});
const nhin = (x: number, y: number, w = 500, h = 900) => ({ x, y, right: x + w, bottom: y + h });
/** Giao thật giữa hình và khung nhìn. */
const cham = (t: VatCat, v: ReturnType<typeof nhin>) => {
  const l = t.x - t.displayWidth * t.originX;
  const u = t.y - t.displayHeight * t.originY;
  return l < v.right && l + t.displayWidth > v.x && u < v.bottom && u + t.displayHeight > v.y;
};

describe("CatKhung", () => {
  it("không bao giờ cắt hình chạm khung nhìn, và cắt phần lớn hình ở xa (camera đi khắp bản đồ)", () => {
    const rung: VatCat[] = [];
    for (let y = 0; y < 50; y++)
      for (let x = 0; x < 50; x++)
        rung.push(
          cay(x * 64, y * 64, 32 + ((x * 7) % 5) * 64, 64 + ((y * 5) % 4) * 64, (x % 3) / 2, 0.8),
        );
    const c = new CatKhung();
    for (let i = 0; i < 400; i++) {
      const v = nhin(-300 + ((i * 37) % 3100), -400 + ((i * 53) % 3000));
      c.step(rung, v, CAM);
      const ve = rung.filter((t) => !(t.cameraFilter & CAM));
      expect(rung.filter((t) => cham(t, v) && t.cameraFilter & CAM)).toEqual([]);
      const rong = nhin(v.x - O_CAT - LE_CAT, v.y - O_CAT - LE_CAT, 500 + 192, 900 + 192);
      expect(ve.every((t) => cham(t, rong))).toBe(true);
    }
  });

  it("khung nhìn trong cùng ô thì không đụng hình nào", () => {
    const t = cay(5000, 5000);
    const c = new CatKhung();
    c.step([t], nhin(0, 0), CAM);
    expect(t.cameraFilter).toBe(CAM);
    const ds = [t];
    c.step(ds, nhin(0, 0), CAM);
    t.cameraFilter = 0;
    c.step(ds, nhin(3, 3), CAM);
    expect(t.cameraFilter).toBe(0);
    c.step(ds, nhin(O_CAT + 1, 0), CAM);
    expect(t.cameraFilter).toBe(CAM);
  });

  it("thêm hình vào cùng mảng hoặc thay mảng thì tính lại dù camera đứng yên", () => {
    const ds = [cay(100, 100)];
    const c = new CatKhung();
    c.step(ds, nhin(0, 0), CAM);
    ds.push(cay(9000, 100));
    c.step(ds, nhin(0, 0), CAM);
    expect(ds.map((t) => t.cameraFilter)).toEqual([0, CAM]);
    const khac = [cay(9000, 100), cay(100, 100)];
    c.step(khac, nhin(0, 0), CAM);
    expect(khac.map((t) => t.cameraFilter)).toEqual([CAM, 0]);
  });
});

it("datSau chỉ gán khi độ sâu đổi", () => {
  const o = { depth: 5, setDepth: vi.fn() };
  datSau(o, 5);
  expect(o.setDepth).not.toHaveBeenCalled();
  datSau(o, 6);
  expect(o.setDepth).toHaveBeenCalledWith(6);
});

it("WorldScene cắt cây trước khi lọc danh sách vẽ của camera chính", () => {
  const ma = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
  expect(ma).toMatch(
    /cams\.getVisibleChildren = \(ds, cam\) => \{\s*if \(cam === cams\.main\) this\.catKhung\.step\(this\.visualTrees, cam\.worldView, cam\.id\);/,
  );
});
