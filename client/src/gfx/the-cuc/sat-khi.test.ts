import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { MONSTERS } from "@tien-gioi/shared";
import { WARN_DEPTH } from "../fx/telegraph-layer";
import { PHU_DAT_DEPTH } from "./phu-troi";
import { SAT_KHI_DEPTH, SatKhi } from "./sat-khi";
import { canhGia, doi } from "./test-canh";
import { TheCucCanh, type TheCucKhung } from "./the-cuc-canh";
import { KHUNG_MS, khoaTo } from "./to-hinh";

const KEY = khoaTo("sat-khi", false);
const thuong = MONSTERS.find((m) => !m.boss)!.id;
const trum = MONSTERS.find((m) => m.boss)!.id;
const quai = (monKind: string | undefined, x: number, visible = true) => ({ monKind, root: { x, y: 200, visible }, shadow: { y: 9 } }); // prettier-ignore

describe("sát khí", () => {
  it("chỉ quái thường đang thấy, ngang chân, dưới vùng báo đòn; hết thì trả bộ nhớ", async () => {
    const { scene, taiGia, kho, o, nap } = canhGia();
    const l = new SatKhi(scene, taiGia);
    l.step(0, [quai(thuong, 1)], 0, false, false);
    expect(nap).toHaveLength(0);
    const ds = [quai(thuong, 100), quai(trum, 200), quai(thuong, 300, false), quai(undefined, 350), quai("la", 360), quai(thuong, 400)]; // prettier-ignore
    l.step(1, ds, 0, false, false);
    l.step(1, ds, 1, false, false);
    expect(nap).toHaveLength(1);
    await doi();
    l.step(0.5, ds, KHUNG_MS, false, false);
    expect(o(KEY).map((i) => [i.Position, i.Alpha, i.Visible, i.frame.name])).toEqual([
      [[100, 209], 0.5, true, 1],
      [[400, 209], 0.5, true, 4],
    ]);
    expect([o(KEY)[0]!.Scale, o(KEY)[0]!.Depth]).toEqual([2, SAT_KHI_DEPTH]);
    expect(SAT_KHI_DEPTH).toBeLessThan(WARN_DEPTH);
    expect(SAT_KHI_DEPTH).toBeGreaterThan(PHU_DAT_DEPTH);
    l.step(1, ds, KHUNG_MS, false, true); // giảm chuyển động
    expect(o(KEY).map((i) => i.frame.name)).toEqual([0, 0]);
    l.step(1, ds.slice(5), 0, false, false); // một con đi mất: ảnh thừa ẩn, không dựng thêm
    expect(o(KEY).map((i) => i.Visible)).toEqual([true, false]);
    l.step(0, ds, 0, false, false);
    expect([o(KEY).length, kho.size]).toEqual([0, 0]);
  });

  it("bậc Thấp chỉ giữ một khung; đổi bậc giữa chừng thì thay tờ", async () => {
    const { scene, taiGia, kho, nap, o } = canhGia();
    const l = new SatKhi(scene, taiGia);
    const buoc = async (thap: boolean) => {
      l.step(1, [quai(thuong, 1)], KHUNG_MS, thap, false);
      await doi();
      l.step(1, [quai(thuong, 1)], KHUNG_MS, thap, false);
    };
    await buoc(true);
    expect([nap.at(-1)!.pick, [...kho], o("")[0]!.frame.name]).toEqual([[0], [khoaTo("sat-khi", true)], 0]); // prettier-ignore
    await buoc(false);
    expect([nap.at(-1)!.pick, [...kho], o("")[0]!.frame.name]).toEqual([undefined, [KEY], 1]);
  });

  it("nạp hỏng thì nghỉ một lúc rồi mới thử lại", async () => {
    const nap = vi.fn(async () => Promise.reject(new Error("mạng")));
    const l = new SatKhi(canhGia().scene, nap as never);
    l.step(1, [], 0, false, false);
    await doi();
    l.step(1, [], 14_000, false, false);
    expect(nap).toHaveBeenCalledTimes(1);
    l.step(1, [], 15_000, false, false);
    expect(nap).toHaveBeenCalledTimes(2);
  });
});

describe("gom lớp và nối vào cảnh", () => {
  it("sát khí theo huyết nguyệt, đồ lễ theo lễ hội; Canvas2D vẫn có hình; đổi phòng và đóng cảnh gỡ hết", async () => {
    const { scene, taiGia, kho, o, ims } = canhGia();
    const l = new TheCucCanh(scene, 0, taiGia);
    const k = (loai: string, p: Partial<TheCucKhung> = {}): TheCucKhung => ({
      msg: { id: "x", loai, title: "", bao: "", mapId: "lac_ha", phase: "dang_dien", leftMs: 1 } as never,
      mapId: "lac_ha", now: KHUNG_MS, deltaMs: 5000, depth: 900, thap: false, itDong: false, nhuom: true, quai: [quai(thuong, 1)], ...p,
    }); // prettier-ignore
    const buoc = async (...a: Parameters<typeof k>) => {
      l.step(k(...a));
      await doi();
      l.step(k(...a));
    };
    await buoc("huyet_nguyet");
    expect([o(KEY).length, o("light-").length, o("the-cuc:").length]).toEqual([1, 3, 1]);
    await buoc("huyet_nguyet", { thap: true });
    expect([o(khoaTo("sat-khi", true)).length, o("light-").length]).toEqual([1, 2]);
    await buoc("huyet_nguyet", { nhuom: false });
    expect([o(KEY).length, o("light-").length]).toEqual([1, 0]);
    l.vao(10);
    await buoc("le_hoi");
    expect([o(KEY).length, o("light-").length, o("the-cuc:thap-den").length]).toEqual([0, 3, 1]);
    l.vao(20);
    expect(o("the-cuc:")).toEqual([]);
    await buoc("le_hoi");
    l.destroy();
    expect([ims.size, kho.size]).toEqual([0, 0]);
    l.vao(30);
    await buoc("huyet_nguyet", { quai: [] });
    l.destroy();
    expect(kho.size).toBe(0);
  });

  it("`WorldScene`: nạp lười khi có tin, bước mỗi khung sau khi quái đã đặt chỗ, đổi phòng và đóng cảnh đều dọn", () => {
    const src = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(src).toContain('import("../gfx/the-cuc/the-cuc-canh")');
    expect(src).toMatch(/resetTheCuc\(\);\s+veBieu\(null\);\s+this\.vaoPhongLuc = this\.time\.now;\s+this\.theCucCanh\?\.vao\(this\.time\.now\);/); // prettier-ignore
    expect(src).toMatch(/setTheCuc\(m\);\s+veBieu\(theCucNow\(\)\);\s+this\.napTheCucCanh\(\);/);
    expect(src).toMatch(/ {2}update\(_t: number, deltaMs: number\) \{[^]*?this\.syncMonsters\(k\);[^]*?this\.stepTheCucCanh\(deltaMs\);[^]*?this\.syncBossBar\(this\.time\.now\);/); // prettier-ignore
    expect(src).toMatch(/SHUTDOWN, \(\) => \{[^]{0,400}this\.theCucCanh\?\.destroy\(\);/);
    expect(src).toMatch(
      /nhuom: getRendererKind\(\) !== "canvas",\s+quai: this\.monsters\.values\(\)/,
    );
  });
});
