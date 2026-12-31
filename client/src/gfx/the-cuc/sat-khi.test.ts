import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { MONSTERS } from "@tien-gioi/shared";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { decodePNG } from "../../../scripts/avatar/surface.mjs";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { theCucBytesByTier } from "../../../scripts/check-perf-budget.mjs";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { DICH, kiemGoi, TO } from "../../../scripts/the-cuc/dong-goi.mjs";
import { WARN_DEPTH } from "../fx/telegraph-layer";
import { SAT_KHI_DEPTH, SAT_KHI_KEY, SAT_KHI_MS, SAT_KHI_TO, SatKhi, satKhiKhung } from "./sat-khi";
import { PHU_DAT_DEPTH } from "./phu-troi";
import { TheCucCanh, type TheCucKhung } from "./the-cuc-canh";

const thuong = MONSTERS.find((m) => !m.boss)!.id;
const trum = MONSTERS.find((m) => m.boss)!.id;
const quai = (monKind: string | undefined, x: number, visible = true) => ({ monKind, root: { x, y: 200, visible }, shadow: { y: 9 } }); // prettier-ignore

function canh() {
  const ims = new Set<Record<string, any>>();
  const kho = new Set<string>();
  const scene = {
    sys: { isActive: () => true },
    cameras: { main: { width: 800, height: 600, displayWidth: 800, displayHeight: 600 } },
    textures: { exists: (k: string) => k.startsWith("light-") || kho.has(k), remove: (k: string) => kho.delete(k) },
    add: {
      image: (_x: number, _y: number, key: string, k = 0) => {
        const im: Record<string, any> = { key, frame: { name: k } };
        for (const f of ["ScrollFactor", "Origin", "BlendMode", "Tint", "Alpha", "Depth", "Position", "DisplaySize", "Scale", "Visible"])
          im[`set${f}`] = (...a: unknown[]) => ((im[f] = a.length > 1 ? a : a[0]), im);
        im.setFrame = (n: number) => ((im.frame = { name: n }), im);
        im.destroy = () => ims.delete(im);
        ims.add(im);
        return im;
      },
    },
  }; // prettier-ignore
  return { scene, kho, khi: () => [...ims].filter((i) => i.key === SAT_KHI_KEY), ims };
}

describe("gói hình thế cục", () => {
  it("khớp mã vẽ; ô, số khung và neo khớp tệp thật; ngân sách tính đủ", () => {
    expect(kiemGoi()).toEqual([]);
    const { w, h, count, neo } = SAT_KHI_TO;
    const s = decodePNG(fs.readFileSync(path.join(DICH, "sat-khi.png")));
    expect([s.w, s.h]).toEqual([w * count, h]);
    // `satKhi` vẽ quanh (24, 34) trong khung gốc
    const [x, y] = TO["sat-khi"].hop;
    expect(neo).toEqual([24 - x, 34 - y]);
    const b = s.w * s.h * 4;
    expect(theCucBytesByTier(path.dirname(DICH))).toEqual({ low: b, mid: b, high: b, ultra: b });
  });
});

describe("sát khí", () => {
  it("chạy đủ khung, mỗi con lệch nhịp; đứng yên thì một khung", () => {
    const ks = Array.from({ length: 8 }, (_, i) => satKhiKhung(i * SAT_KHI_MS, 0, false));
    expect(ks).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(satKhiKhung(0, 1, false)).not.toBe(satKhiKhung(0, 0, false));
    expect(satKhiKhung(999, 5, true)).toBe(0);
  });

  it("chỉ quái thường đang thấy, ngang chân, dưới vùng báo đòn; hết thì trả bộ nhớ", async () => {
    const { scene, kho, khi } = canh();
    const nap = vi.fn(async () => {
      await Promise.resolve(); // hình về sau: trong lúc chờ không được xin lần nữa
      kho.add(SAT_KHI_KEY);
      return true;
    });
    const l = new SatKhi(scene as never, nap as never);
    l.step(0, [quai(thuong, 1)], 0, false);
    expect(nap).not.toHaveBeenCalled();
    const ds = [quai(thuong, 100), quai(trum, 200), quai(thuong, 300, false), quai(undefined, 350), quai("la", 360), quai(thuong, 400)]; // prettier-ignore
    l.step(1, ds, 0, false);
    l.step(1, ds, 1, false);
    expect(nap).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(kho.size).toBe(1));
    l.step(0.5, ds, SAT_KHI_MS, false);
    expect(khi().map((i) => [i.Position, i.Alpha, i.Visible, i.frame.name])).toEqual([
      [[100, 209], 0.5, true, 1],
      [[400, 209], 0.5, true, 4],
    ]);
    expect(khi()[0]!.Scale).toBe(2);
    expect(khi()[0]!.Depth).toBe(SAT_KHI_DEPTH);
    expect(SAT_KHI_DEPTH).toBeLessThan(WARN_DEPTH);
    expect(SAT_KHI_DEPTH).toBeGreaterThan(PHU_DAT_DEPTH);
    // một con đi mất: ảnh thừa ẩn, không dựng thêm
    l.step(1, ds.slice(5), 0, false);
    expect(khi().map((i) => i.Visible)).toEqual([true, false]);
    l.step(0, ds, 0, false);
    expect([khi().length, kho.size]).toEqual([0, 0]);
  });

  it("nạp hỏng thì nghỉ một lúc rồi mới thử lại", async () => {
    const { scene } = canh();
    const nap = vi.fn(async () => Promise.reject(new Error("mạng")));
    const l = new SatKhi(scene as never, nap as never);
    l.step(1, [], 0, false);
    await new Promise((r) => setTimeout(r));
    l.step(1, [], 14_000, false);
    expect(nap).toHaveBeenCalledTimes(1);
    l.step(1, [], 15_000, false);
    expect(nap).toHaveBeenCalledTimes(2);
  });
});

describe("gom lớp và nối vào cảnh", () => {
  it("sát khí theo huyết nguyệt, không theo lễ hội; bậc Thấp và giảm chuyển động đứng yên; Canvas2D vẫn có", () => {
    const { scene, kho, khi, ims } = canh();
    kho.add(SAT_KHI_KEY);
    const l = new TheCucCanh(scene as never, 0);
    const k = (loai: string, o: Partial<TheCucKhung> = {}): TheCucKhung => ({
      msg: { id: "x", loai, title: "", bao: "", mapId: "m", phase: "dang_dien", leftMs: 1 } as never,
      mapId: "m", now: SAT_KHI_MS, deltaMs: 16, depth: 900, thap: false, itDong: false, nhuom: true, quai: [quai(thuong, 1)], ...o,
    }); // prettier-ignore
    l.step(k("huyet_nguyet"));
    expect([khi().length, ims.size, khi()[0]!.frame.name]).toEqual([1, 4, 1]);
    l.step(k("huyet_nguyet", { itDong: true }));
    expect(khi()[0]!.frame.name).toBe(0);
    l.step(k("huyet_nguyet", { thap: true }));
    expect([khi()[0]!.frame.name, ims.size]).toEqual([0, 3]);
    l.step(k("huyet_nguyet", { nhuom: false }));
    expect([khi().length, ims.size]).toEqual([1, 1]);
    l.vao(10);
    l.step(k("le_hoi"));
    expect([khi().length, ims.size]).toEqual([0, 3]);
    l.vao(20);
    kho.add(SAT_KHI_KEY);
    l.step(k("huyet_nguyet"));
    expect(khi()).toHaveLength(1);
    l.destroy();
    expect([ims.size, kho.size]).toEqual([0, 0]);
  });

  it("`WorldScene`: nạp lười khi có tin, bước mỗi khung sau khi quái đã đặt chỗ, đổi phòng và đóng cảnh đều dọn", () => {
    const src = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(src).toContain('import("../gfx/the-cuc/the-cuc-canh")');
    expect(src).toMatch(/resetTheCuc\(\);\s+this\.vaoPhongLuc = this\.time\.now;\s+this\.theCucCanh\?\.vao\(this\.time\.now\);/); // prettier-ignore
    expect(src).toMatch(/setTheCuc\(m\);\s+this\.napTheCucCanh\(\);/);
    expect(src).toMatch(/ {2}update\(_t: number, deltaMs: number\) \{[^]*?this\.syncMonsters\(k\);[^]*?this\.stepTheCucCanh\(deltaMs\);[^]*?this\.syncBossBar\(this\.time\.now\);/); // prettier-ignore
    expect(src).toMatch(/SHUTDOWN, \(\) => \{[^]{0,400}this\.theCucCanh\?\.destroy\(\);/);
    expect(src).toMatch(
      /nhuom: getRendererKind\(\) !== "canvas",\s+quai: this\.monsters\.values\(\)/,
    );
  });
});
