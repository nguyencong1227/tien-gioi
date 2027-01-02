import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { choNhanDo, datChoNhanDo, gopLinhThach } from "./nhan-do-cho";

const hop = (left: number, top: number, w: number, h: number) => ({
  left,
  top,
  right: left + w,
  bottom: top + h,
});
const HUD = hop(6, 6, 150, 120);
const NHIEM_VU = hop(6, 130, 86, 46);
const css = readFileSync(new URL("./hud-cung.css", import.meta.url), "utf-8");

describe("chỗ của thông báo nhận đồ ở bố cục vòng cung (#3919)", () => {
  it("màn ngang, cần nổi: dưới nhãn Nhiệm vụ, không chạm người giữa màn hay nút Cổng", () => {
    for (const [vw, vh] of [
      [844, 390],
      [740, 360],
      [640, 360],
      [568, 320],
    ] as const) {
      const c = choNhanDo(vw, vh, HUD, NHIEM_VU, null);
      expect(c.top).toBe(182);
      expect(c.left + c.rong).toBeLessThanOrEqual(Math.min(vw / 2 - 60, vw - 392));
      expect(c.dong).toBeGreaterThanOrEqual(2);
    }
  });

  it("màn dọc: dưới khung chat, dừng trên đầu người", () => {
    for (const [vw, vh, dong] of [
      [360, 640, 2],
      [390, 844, 3],
    ] as const) {
      const c = choNhanDo(vw, vh, HUD, NHIEM_VU, null);
      expect(c.top).toBe(198);
      expect(c.dong).toBe(dong);
      expect(c.top + c.dong * 30 - 4).toBeLessThanOrEqual(vh / 2 - 65);
    }
  });

  it("màn ngang, D-pad: sang phải bảng chỉ số, trên đầu người", () => {
    const c = choNhanDo(844, 390, HUD, NHIEM_VU, hop(14, 224, 152, 152));
    expect(c.left).toBe(HUD.right + 6);
    expect(c.top + c.dong * 30 - 4).toBeLessThanOrEqual(390 / 2 - 65);
    // nhãn Nhiệm vụ đã gập sang cột hai: nằm dưới nó
    const g = choNhanDo(568, 320, HUD, hop(160, 6, 86, 46), hop(14, 154, 152, 152));
    expect([g.left, g.top, g.dong]).toEqual([160, 58, 1]);
  });

  it("bảng nhiệm vụ mở dài: vẫn hiện một dòng, trong màn", () => {
    const c = choNhanDo(390, 844, HUD, hop(8, 131, 190, 420), null);
    expect(c.dong).toBe(1);
    expect(c.top).toBeLessThan(844 / 2);
    // cột hẹp, màn thấp: chỗ còn lại thấp hơn một dòng hai hàng chữ
    const n = choNhanDo(568, 320, HUD, hop(6, 130, 190, 180), null);
    expect(n.dong).toBe(1);
    expect(n.top + 26).toBeLessThanOrEqual(320 - 14);
  });

  it("màn ngang, cần nổi, cỡ nút Lớn: dòng hẹp lại theo nút Cổng dịch vào trong", () => {
    const vua = choNhanDo(640, 360, HUD, NHIEM_VU, null);
    const lon = choNhanDo(640, 360, HUD, NHIEM_VU, null, 1.15);
    expect(vua.left + vua.rong + 6).toBe(640 - 392);
    expect(lon.left + lon.rong + 6).toBeCloseTo(640 - 14 - 378 * 1.15);
  });

  it("số đo nút Cổng trong hud-cung.css còn đúng với hằng MEP_CONG", () => {
    expect(css).toMatch(/\[data-orient="landscape"\] #btn-portal \{\s*--dx: 310px;/);
    expect(css).toMatch(/--cx: calc\(max\(14px, [^;]*\+ 42px \* var\(--k\)\)/);
  });

  /** `feed` giả: mỗi dòng mang bậc hiếm, `remove` gỡ chính nó. */
  function dung(bac: number[], cung: boolean) {
    const con: { ten: string; dataset: { bac: string }; remove(): void }[] = [];
    bac.forEach((b, i) => {
      const e = {
        ten: `${i}:${b}`,
        dataset: { bac: `${b}` },
        remove: () => void con.splice(con.indexOf(e), 1),
      };
      con.push(e);
    });
    const style: Record<string, string> = { left: "6px", top: "182px", maxWidth: "100px" };
    const hopCua: Record<string, ReturnType<typeof hop>> = { hud: HUD, "quest-tracker": NHIEM_VU };
    const doc = {
      documentElement: {
        classList: { contains: () => cung },
        clientWidth: 844,
        clientHeight: 390,
      },
      getElementById: (id: string) => {
        const h = hopCua[id];
        if (!h) return null;
        const r = { ...h, width: h.right - h.left, height: h.bottom - h.top };
        return { getBoundingClientRect: () => r };
      },
    };
    datChoNhanDo(doc as unknown as Document, { style, children: con } as unknown as HTMLElement);
    return { style, con: con.map((e) => e.ten) };
  }

  it("hết chỗ thì bỏ bậc thấp nhất trước, cùng bậc thì bỏ dòng cũ", () => {
    expect(dung([0, 2, 1, 3, 1], true).con).toEqual(["1:2", "3:3", "4:1"]);
  });

  it("dòng vừa thêm luôn được giữ, kể cả khi bậc thấp nhất", () => {
    expect(dung([2, 3, 2, 0], true).con).toEqual(["1:3", "2:2", "3:0"]);
  });

  it("ngoài bố cục vòng cung: trả chỗ về style.css, giữ sáu dòng mới nhất", () => {
    const r = dung([4, 0, 0, 0, 0, 0, 0, 0], false);
    expect([r.style.left, r.style.top, r.style.maxWidth]).toEqual(["", "", ""]);
    expect(r.con).toEqual(["2:0", "3:0", "4:0", "5:0", "6:0", "7:0"]);
  });
});

describe("gopLinhThach: Linh thạch đến dồn chỉ chiếm một dòng (#3969)", () => {
  /** Dòng có `linhThach` là dòng Linh thạch, `undefined` là dòng món đồ. */
  function chay(dong: (number | undefined)[], them: number) {
    const con: { dataset: { linhThach?: string }; remove(): void }[] = [];
    for (const d of dong) {
      const e = {
        dataset: d === undefined ? {} : { linhThach: `${d}` },
        remove: () => void con.splice(con.indexOf(e), 1),
      };
      con.push(e);
    }
    const tong = gopLinhThach({ children: con } as unknown as HTMLElement, them);
    return [tong, con.map((e) => e.dataset.linhThach)];
  }
  it("cộng vào dòng cùng dấu và gỡ dòng cũ, không đụng dòng món đồ", () => {
    expect(chay([undefined, 12, undefined], 9)).toEqual([21, [undefined, undefined]]);
    expect(chay([-30], -20)).toEqual([-50, []]);
  });
  it("nhận và tiêu không trừ lẫn nhau; chưa có dòng nào thì giữ số vừa đến", () => {
    expect(chay([12], -30)).toEqual([-30, ["12"]]);
    expect(chay([undefined], 5)).toEqual([5, [undefined]]);
  });
  it("ui.ts ghi tổng đã cộng, có dấu chấm ngăn hàng nghìn", () => {
    const ui = readFileSync(new URL("./ui.ts", import.meta.url), "utf-8");
    expect(ui).toMatch(/const tong = gopLinhThach\(feed, amount\);/);
    expect(ui).toMatch(/item\.dataset\.linhThach = `\$\{tong\}`;/);
    expect(ui).toMatch(/\$\{tong\.toLocaleString\("vi-VN"\)\} \$\{CURRENCY_NAME\}/);
  });
});
