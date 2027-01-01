import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { decodePNG } from "../../../scripts/avatar/surface.mjs";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { dichChuyenBytesByTier } from "../../../scripts/check-perf-budget.mjs";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { DICH, kiemGoi, TO } from "../../../scripts/dich-chuyen/dong-goi.mjs";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { dauBanDo, KHUNG } from "../../../scripts/dich-chuyen/tru-tran.mjs";
import { WARN_DEPTH } from "../fx/telegraph-layer";
import { ISLAND_SHADOW_DEPTH } from "../ground/sky-island";
import { dauLuoi, dauMau, veDauDichChuyen } from "./dau-ban-do";
import { TRU_DUNG_MS, TRU_KHUNG_NHE, TRU_MO_MS, TRU_TO, truKhung, type TruTo } from "./tru-art";
import { TRU_BE_DEPTH, TRU_CHO_MS, TruLayer } from "./tru-layer";

const TOS = Object.keys(TRU_TO) as TruTo[];

describe("gói hình trụ dịch chuyển", () => {
  it("khớp mã vẽ; ô, số khung và neo khớp tệp thật", () => {
    expect(kiemGoi()).toEqual([]);
    expect(Object.keys(TO)).toEqual(TOS);
    for (const t of TOS) {
      const { w, h, count, neo } = TRU_TO[t];
      const s = decodePNG(fs.readFileSync(path.join(DICH, `${t}.png`)));
      expect([s.w, s.h], t).toEqual([w * count, h]);
      const [x, y] = TO[t].hop;
      expect(neo, t).toEqual([KHUNG.cx - x, KHUNG.cy - y]);
    }
  });

  it("ngân sách VRAM: bậc Cao cả gói, Thấp / Vừa đúng số khung nhẹ", () => {
    const b = (ds: [TruTo, number][]) => ds.reduce((a, [t, n]) => a + TRU_TO[t].w * TRU_TO[t].h * 4 * n, 0); // prettier-ignore
    const nhe = b(Object.entries(TRU_KHUNG_NHE).map(([t, k]) => [t as TruTo, k.length]));
    const du = b(TOS.map((t) => [t, TRU_TO[t].count]));
    expect(dichChuyenBytesByTier(path.dirname(DICH))).toEqual({ low: nhe, mid: nhe, high: du, ultra: du }); // prettier-ignore
  });
});

describe("chọn khung trụ", () => {
  it("chưa mở đứng yên; đã mở chạy nhịp; đang dùng chạy một lượt rồi về nhịp", () => {
    expect(truKhung(false, 999, 0, true, false)).toEqual({ to: "tru-chua", k: 0, be: 0 });
    const nhip = Array.from({ length: 8 }, (_, i) => truKhung(true, i * TRU_MO_MS, null, true, false)); // prettier-ignore
    expect(nhip.map((h) => [h.to, h.k, h.be])).toEqual(nhip.map((_, i) => ["tru-mo", i, 1 + i]));
    const dung = Array.from({ length: 9 }, (_, i) => truKhung(true, 5000 + i * TRU_DUNG_MS, 5000, true, false)); // prettier-ignore
    expect(dung.slice(0, 8).map((h) => [h.to, h.k, h.be])).toEqual(dung.slice(0, 8).map((_, i) => ["tru-dung", i, 9 + i])); // prettier-ignore
    expect(dung[8]!.to).toBe("tru-mo");
  });

  it("bậc nhẹ hoặc giảm chuyển động: một khung, không có cảnh đang dùng", () => {
    for (const [du, it] of [
      [false, false],
      [true, true],
    ] as const)
      // prettier-ignore
      expect(truKhung(true, 5100, 5000, du, it)).toEqual({ to: "tru-mo", k: 0, be: 1 });
  });
});

describe("lớp vẽ trụ", () => {
  const P = [
    { id: "a", name: "A", x: 500, y: 600 },
    { id: "b", name: "B", x: 1500, y: 900 },
  ];
  function dung(ok = true) {
    const ims = new Set<Record<string, any>>();
    const kho = new Set<string>();
    const scene = {
      sys: { isActive: () => true },
      textures: {
        exists: (k: string) => kho.has(k),
        remove: (k: string) => {
          for (const i of ims) expect(i.texture.key).not.toBe(k);
          kho.delete(k);
        },
      },
      add: {
        image: (x: number, y: number, key: string, f: number) => {
          const im: Record<string, any> = { x, y, texture: { key }, frame: { name: `${f}` } };
          im.setOrigin = (a: number, b: number) => ((im.o = [a, b]), im);
          im.setDepth = (d: number) => ((im.depth = d), im);
          im.setFrame = (k: number) => ((im.frame = { name: `${k}` }), im);
          im.setTexture = (k: string, n: number) => {
            expect(kho.has(k), k).toBe(true);
            Object.assign(im, { texture: { key: k }, frame: { name: `${n}` } });
            return im;
          };
          im.destroy = () => ims.delete(im);
          ims.add(im);
          return im;
        },
      },
    };
    const nap = vi.fn(async (_s: unknown, s: { key: string }, con: () => boolean) => {
      await Promise.resolve();
      if (!con() || !ok) return false;
      kho.add(s.key);
      return true;
    });
    const l = new TruLayer(scene as never, P, nap as never);
    const o = (x: number) => [...ims].filter((i) => i.x === x);
    return { l, ims, kho, nap, o };
  }
  const cho = () => new Promise((r) => setTimeout(r, 0));

  it("bệ nằm dưới thân và vùng báo đòn, trụ xếp theo chân; đã mở / chưa mở khác tờ", async () => {
    const c = dung();
    c.l.step(0, ["a"], true, false, 0, 0);
    await cho();
    c.l.step(0, ["a"], true, false, 0, 0);
    expect(TRU_BE_DEPTH).toBeGreaterThan(ISLAND_SHADOW_DEPTH);
    expect(TRU_BE_DEPTH).toBeLessThan(WARN_DEPTH);
    expect(c.o(500).map((i) => [i.texture.key, i.depth])).toEqual([["dich-chuyen:be", TRU_BE_DEPTH], ["dich-chuyen:tru-mo", 600]]); // prettier-ignore
    expect(c.o(1500)[1]).toMatchObject({ texture: { key: "dich-chuyen:tru-chua" }, depth: 900 });
    expect(c.o(500)[1]!.o).toEqual([19 / 38, 85 / 88]);
  });

  it("chọn đi rồi tới nơi: đúng trụ đích chạy cảnh đang dùng; máy chủ từ chối thì hết hạn, đi bộ tới sau không chạy", async () => {
    const c = dung();
    const b = (now: number, x: number, y: number) => {
      c.l.step(now, ["a", "b"], true, false, x, y);
      return [c.o(500)[1]?.texture.key, c.o(1500)[1]?.texture.key];
    };
    b(0, 500, 600);
    await cho();
    c.l.diToi("b", 100);
    expect(b(150, 500, 600)).toEqual(["dich-chuyen:tru-mo", "dich-chuyen:tru-mo"]);
    expect(b(300, 1500, 900)).toEqual(["dich-chuyen:tru-mo", "dich-chuyen:tru-dung"]);
    expect(b(300 + 8 * TRU_DUNG_MS, 1500, 900)[1]).toBe("dich-chuyen:tru-mo");
    c.l.diToi("a", 5000);
    b(5001 + TRU_CHO_MS, 1500, 900);
    expect(b(9000, 500, 600)[0]).toBe("dich-chuyen:tru-mo");
  });

  it("đổi bậc: bỏ tờ cũ, bậc nhẹ không nạp tờ đang dùng; huỷ thì trả hết; lần nạp dở không dựng hình", async () => {
    const c = dung();
    c.l.step(0, [], true, false, 0, 0);
    await cho();
    expect(c.kho.size).toBe(4);
    c.l.step(1, [], false, false, 0, 0);
    await cho();
    c.l.step(2, ["a"], false, false, 0, 0);
    expect([...c.kho].sort()).toEqual(["dich-chuyen:be:nhe", "dich-chuyen:tru-chua:nhe", "dich-chuyen:tru-mo:nhe"]); // prettier-ignore
    expect(c.ims.size).toBe(4);
    c.l.destroy();
    expect([c.kho.size, c.ims.size]).toEqual([0, 0]);
    c.l.step(3, [], true, false, 0, 0);
    c.l.destroy();
    await cho();
    expect([c.kho.size, c.ims.size]).toEqual([0, 0]);
  });

  it("nạp hỏng thì không dựng hình, không thử lại mỗi khung", async () => {
    const c = dung(false);
    for (let i = 0; i < 5; i++) {
      c.l.step(i, ["a"], true, false, 0, 0);
      await cho();
    }
    expect([c.nap.mock.calls.length, c.ims.size]).toEqual([4, 0]);
  });
});

describe("dấu trên Sơn Hà Đồ", () => {
  it("lưới khớp từng điểm ảnh với bản vẽ đưa duyệt", () => {
    for (const mo of [true, false])
      for (const to of [true, false]) {
        const s = dauBanDo(mo, to);
        const g = dauLuoi(mo, to);
        expect([g[0]!.length, g.length]).toEqual([s.w, s.h]);
        g.forEach((h, y) =>
          [...h].forEach((o, x) => {
            const that = s.alpha(x, y) ? `#${s.rgb(x, y).toString(16).padStart(6, "0")}` : undefined; // prettier-ignore
            expect(dauMau(o), `${mo} ${to} ${x},${y}`).toBe(that);
          }),
        );
      }
  });

  it("phóng theo bội số nguyên, bắt điểm ảnh, tâm đúng chỗ, phủ đủ ô có màu", () => {
    for (const [u, k] of [[1, 1], [1.4, 1], [2, 2], [2.6, 3], [0.4, 1]] as const) {
      const r: number[][] = [];
      const ctx = { fillStyle: "", fillRect: (...a: number[]) => void r.push(a) };
      const o = veDauDichChuyen(ctx as never, 100.3, 50.7, true, true, u);
      expect([o.w, o.h]).toEqual([15 * k, 15 * k]);
      expect(Math.abs(o.x + o.w / 2 - 100.3)).toBeLessThanOrEqual(0.5);
      expect(r.flat().every(Number.isInteger)).toBe(true);
      const co = dauLuoi(true, true).join("").replaceAll(".", "").length;
      expect(r.reduce((a, [, , w, h]) => a + w! * h!, 0)).toBe(co * k * k);
    } // prettier-ignore
  });
});
