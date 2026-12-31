import fs from "node:fs";
import { describe, expect, it } from "vitest";
import type { TheCucMsg } from "@tien-gioi/shared";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { PHU as PHU_DUYET, phuMau } from "../../../scripts/the-cuc/do-the-cuc.mjs";
import {
  mauHaiLop,
  mauNhan,
  PHU,
  PHU_DAT_DEPTH,
  PHU_CHUYEN_MS,
  PHU_VAO_MS,
  PhuChuyen,
  phuCan,
  PhuTroi,
} from "./phu-troi";

const tin = (o: object = {}): TheCucMsg => ({ id: "x", loai: "huyet_nguyet", title: "", bao: "", mapId: "lac_ha", phase: "dang_dien", leftMs: 1, ...o }); // prettier-ignore

describe("màu trời của thế cục", () => {
  it("bảng màu và phép nhân khớp bản đưa duyệt", () => {
    expect(PHU).toEqual(PHU_DUYET);
    for (const p of Object.values(PHU))
      for (const c of [0xffffff, 0x86a866, 0x4070a0]) {
        const m = mauNhan(p, 1);
        for (const s of [16, 8, 0]) {
          const nhan = (((c >> s) & 255) * ((m >> s) & 255)) / 255;
          expect(Math.abs(nhan - ((phuMau(c, p, 0) >> s) & 255))).toBeLessThanOrEqual(1);
        }
      }
    expect(mauNhan(PHU.huyet_nguyet, 0)).toBe(0xffffff);
  });

  it("hai lớp nhân nhau ra đúng màu duyệt; lớp trên cùng nhạt hơn hẳn lớp sát đất", () => {
    for (const p of Object.values(PHU))
      for (const t of [0, 0.3, 1]) {
        const { dat, tren } = mauHaiLop(p, t);
        for (const s of [16, 8, 0]) {
          const [d, l] = [(dat >> s) & 255, (tren >> s) & 255];
          expect(Math.abs((d * l) / 255 - ((mauNhan(p, t) >> s) & 255))).toBeLessThanOrEqual(1);
          if (t === 1) expect(l).toBeGreaterThan(d);
        }
      }
    // Trên nền / bệ / cổng, dưới vùng chiêu và vùng báo đòn
    expect(PHU_DAT_DEPTH).toBeGreaterThan(-5);
    expect(PHU_DAT_DEPTH).toBeLessThan(-4.5);
  });

  it("chỉ đúng bản đồ, đúng lúc đang diễn ra, đúng loại có màu trời", () => {
    expect(phuCan(tin(), "lac_ha")).toBe("huyet_nguyet");
    expect(phuCan(tin({ loai: "le_hoi" }), "lac_ha")).toBe("le_hoi");
    expect(phuCan(tin(), "uy_van")).toBeNull();
    expect(phuCan(tin({ phase: "bao_truoc" }), "lac_ha")).toBeNull();
    for (const loai of ["thu_trieu", "bao_vat"]) expect(phuCan(tin({ loai }), "lac_ha")).toBeNull();
    expect(phuCan(null, "lac_ha")).toBeNull();
  });

  it("chuyển dần; đang có sẵn lúc vào phòng thì đủ màu ngay; đổi sự kiện thì nhạt hết màu cũ trước", () => {
    const c = new PhuChuyen(0);
    c.step("huyet_nguyet", 100, 16);
    expect(c.muc).toBe(1);
    let t = PHU_VAO_MS;
    c.step("le_hoi", t, PHU_CHUYEN_MS / 2);
    expect([c.loai, c.muc]).toEqual(["huyet_nguyet", 0.5]);
    c.step("le_hoi", (t += 1), PHU_CHUYEN_MS / 2);
    c.step("le_hoi", (t += 1), PHU_CHUYEN_MS / 4);
    expect([c.loai, c.muc]).toEqual(["le_hoi", 0.25]);
    c.vao(t);
    expect([c.loai, c.muc]).toEqual([null, 0]);
  });
});

describe("lớp phủ", () => {
  function dung() {
    const ims = new Set<Record<string, any>>();
    const scene = {
      cameras: { main: { width: 800, height: 600, displayWidth: 400, displayHeight: 300 } },
      textures: { exists: () => true },
      add: {
        image: (_x: number, _y: number, key: string) => {
          const im: Record<string, any> = { key };
          for (const f of ["ScrollFactor", "Origin", "BlendMode", "Tint", "Alpha", "Depth", "Position", "DisplaySize"])
            im[`set${f}`] = (...a: unknown[]) => ((im[f] = a.length > 1 ? a : a[0]), im);
          im.destroy = () => ims.delete(im);
          ims.add(im);
          return im;
        },
      },
    }; // prettier-ignore
    return { l: new PhuTroi(scene as never, 0), o: () => [...ims] };
  }

  it("phủ kín khung nhìn theo thu phóng, đứng yên theo màn hình; hết sự kiện thì gỡ hết", () => {
    const { l, o } = dung();
    l.step(null, "lac_ha", 1, 16, 900, true);
    expect(o()).toEqual([]);
    l.step(tin(), "lac_ha", 10, 16, 900, true);
    expect(o()).toMatchObject([
      { BlendMode: "MULTIPLY", Tint: mauHaiLop(PHU.huyet_nguyet, 1).dat, ScrollFactor: 0, Depth: PHU_DAT_DEPTH, Position: [400, 300] },
      { BlendMode: "MULTIPLY", Tint: mauHaiLop(PHU.huyet_nguyet, 1).tren, ScrollFactor: 0, Depth: 900, Position: [400, 300] },
      { Tint: PHU.huyet_nguyet.vien, Alpha: PHU.huyet_nguyet.mep, ScrollFactor: 0, Depth: 900.5 },
    ]); // prettier-ignore
    for (const im of o()) expect(im.DisplaySize[0] >= 400 && im.DisplaySize[1] >= 300).toBe(true);
    l.step(tin(), "lac_ha", 20, 16, 900, false);
    expect(o()).toHaveLength(2);
    l.step(null, "lac_ha", 5000, PHU_CHUYEN_MS, 900, true);
    expect(o()).toEqual([]);
  });
});

describe("nối vào cảnh", () => {
  const src = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
  it("nạp lười khi có tin, bước mỗi khung, đổi phòng và đóng cảnh đều dọn", () => {
    expect(src).toContain('import("../gfx/the-cuc/phu-troi")');
    expect(src).toMatch(/resetTheCuc\(\);\s+this\.vaoPhongLuc = this\.time\.now;\s+this\.phuTroi\?\.vao\(this\.time\.now\);/); // prettier-ignore
    expect(src).toMatch(/setTheCuc\(m\);\s+this\.napPhuTroi\(\);/);
    expect(src).toMatch(/ {2}update\(_t: number, deltaMs: number\) \{[^]*?this\.stepPhuTroi\(deltaMs\);[^]*?this\.syncBossBar\(this\.time\.now\);/); // prettier-ignore
    expect(src).toMatch(/SHUTDOWN, \(\) => \{[^]{0,400}this\.phuTroi\?\.destroy\(\);/);
  });
});
