/**
 * Ca canh hoa văn trận (#1829 M5). Gọi THẬT `PersistLayer` (chỉ import KIỂU của Phaser) với một Graphics giả ghi lại MỌI lệnh: cờ tắt thì chuỗi lệnh không có gì của hoa văn;
 * cờ bật thì chuỗi lệnh = chuỗi cờ tắt + đúng khối lệnh của `veHoaVanTran` (không đổi lệnh nào của hình đang dùng).
 */
import { describe, expect, it } from "vitest";
import {
  HOA_VAN,
  HOA_VAN_DOAN,
  HOA_VAN_QUAY_PHUONG_VI,
  HOA_VAN_QUAY_VONG,
  HOA_VAN_R_MIN,
  hoaVanCham,
  hoaVanSoDiem,
  hoaVanSoDuong,
  veHoaVanTran,
  type HoaVanGraphics,
} from "./hoa-van-tran";
import { PersistLayer } from "./persist-layer";
import type { PersistPlan } from "./persist-fx";

type Cmd = [string, ...number[]];

/** Graphics giả: mọi hàm đều ghi tên + tham số số (đối tượng / mảng ghi độ dài) rồi trả chính nó. */
function recorder(): { g: any; log: Cmd[] } {
  const log: Cmd[] = [];
  const g: any = new Proxy(
    {},
    {
      get: (_t, name: string) => {
        return (...args: unknown[]) => {
          log.push([
            name,
            ...args.map((x) => (typeof x === "number" ? x : Array.isArray(x) ? x.length : -1)),
          ]);
          return g;
        };
      },
    },
  );
  return { g, log };
}

const plan = (kind: PersistPlan["kind"], over: Partial<PersistPlan> = {}): PersistPlan =>
  ({
    id: 7,
    kind,
    by: "a",
    x: 100,
    y: 100,
    r: 80,
    ms: 6000,
    tint: 0x66ccff,
    mine: false,
    armMs: kind === "trap" ? 500 : 0,
    tickMs: 800,
    ...over,
  }) as PersistPlan;

/** Chuỗi lệnh của MỘT khung vẽ ở `at` ms sau khi dựng. */
function frame(
  p: PersistPlan,
  o: { tuLam: boolean; budget?: number; reduced?: boolean; at?: number },
): Cmd[] {
  const { g, log } = recorder();
  const layer = new PersistLayer({ add: { graphics: () => g } } as any, {
    emitterBudget: () => o.budget ?? 24,
    reduced: () => o.reduced ?? false,
    inView: () => true,
    anchor: () => null,
    tuLam: () => o.tuLam,
  });
  layer.add(p, 1000);
  log.length = 0;
  layer.update(1000 + (o.at ?? 1500));
  return log;
}

const paths = (log: Cmd[]) =>
  log.filter((c) => c[0] === "strokePath" || c[0] === "fillPath").length;
const has = (log: Cmd[], name: string) => log.some((c) => c[0] === name);

describe("hoa văn trận (M5)", () => {
  it("cờ TẮT: vùng / bẫy / tượng / hào quang không có lệnh nào của hoa văn (moveTo / lineTo / closePath / fillPath)", () => {
    for (const kind of ["zone", "trap", "totem", "aura"] as const) {
      const log = frame(plan(kind), { tuLam: false });
      expect(log.length, kind).toBeGreaterThan(3);
      for (const n of ["moveTo", "lineTo", "closePath", "fillPath"])
        expect(has(log, n), kind + n).toBe(false);
    }
  });

  it.each(["zone", "trap"] as const)(
    "cờ bật, %s: chuỗi lệnh = chuỗi cờ tắt + ĐÚNG khối lệnh của veHoaVanTran (hình đang dùng không đổi một lệnh)",
    (kind) => {
      const p = plan(kind);
      const off = frame(p, { tuLam: false });
      const on = frame(p, { tuLam: true });
      expect(on.slice(0, off.length)).toEqual(off);
      const { g, log } = recorder();
      veHoaVanTran(g, kind, p.r, p.tint, 1, 1500 * 0.0009);
      expect(log.length).toBeGreaterThan(0);
      expect(on.slice(off.length)).toEqual(log);
      expect(paths(on) - paths(off)).toBe(hoaVanSoDuong(kind, p.r));
    },
  );

  it("cờ bật nhưng KHÔNG vẽ hoa văn: bậc Thấp (không detail), tượng, hào quang, bẫy CHƯA kích hoạt", () => {
    const same = (p: PersistPlan, o: { budget?: number; at?: number }) =>
      expect(frame(p, { tuLam: true, ...o })).toEqual(frame(p, { tuLam: false, ...o }));
    same(plan("zone"), { budget: 4 });
    same(plan("trap"), { budget: 4 });
    same(plan("totem"), {});
    same(plan("aura"), {});
    same(plan("trap"), { at: 200 }); // armMs 500: chưa kích hoạt
    expect(has(frame(plan("trap"), { tuLam: true, at: 600 }), "fillPath")).toBe(true);
  });

  it("giảm chuyển động: hoa văn đứng yên (mọi khung cùng một chuỗi lệnh hoa văn)", () => {
    const pat = (at: number) => {
      const o = { reduced: true, at };
      return frame(plan("zone"), { tuLam: true, ...o }).slice(
        frame(plan("zone"), { tuLam: false, ...o }).length,
      );
    };
    expect(pat(1500)).toEqual(pat(2600));
    const move = (at: number) => frame(plan("zone"), { tuLam: true, at });
    expect(move(1500)).not.toEqual(move(2600));
  });

  it("đang mờ dần (cuối đời): hoa văn mờ theo thân; vòng nổ của bẫy vẫn là lệnh cuối", () => {
    const end = frame(plan("zone"), { tuLam: true, at: 5990 });
    const alphas = end
      .filter((c) => c[0] === "lineStyle" || c[0] === "fillStyle")
      .map((c) => c[c.length - 1]!);
    for (const a of alphas) expect(a).toBeLessThan(0.2);
  });

  describe("hình học", () => {
    const pts = (kind: "zone" | "trap", r: number, spin: number) => {
      const { g, log } = recorder();
      veHoaVanTran(g as HoaVanGraphics, kind, r, 0xff0000, 1, spin);
      return log;
    };

    it.each([
      ["zone", 40],
      ["zone", 80],
      ["zone", 220],
      ["trap", 30],
      ["trap", 64],
    ] as const)("%s r=%d: mọi điểm / cung nằm TRONG vòng viền, ở mọi góc quay", (kind, r) => {
      for (const spin of [0, 0.3, 1.7, 5.2, 40]) {
        const log = pts(kind, r, spin);
        for (const c of log) {
          if (c[0] === "moveTo" || c[0] === "lineTo")
            expect(Math.hypot(c[1]!, c[2]!)).toBeLessThanOrEqual(r + 1e-9);
        }
        expect(paths(log)).toBe(hoaVanSoDuong(kind, r));
        expect(log.filter((c) => c[0] === "moveTo" || c[0] === "lineTo")).toHaveLength(
          hoaVanSoDiem(kind, r),
        );
        // KHÔNG dùng arc (Phaser WebGL chia mỗi arc thành ~100 điểm); nét đứt là đường gấp khúc nằm đúng trên vòng trong, dài đúng `cung`
        expect(log.some((c) => c[0] === "arc")).toBe(false);
        const ri = r * HOA_VAN[kind].vong;
        let i = log.findIndex((c) => c[0] === "beginPath");
        for (let k = 0; k < HOA_VAN[kind].net; k++) {
          const dash = log.slice(i + 1, i + 2 + HOA_VAN_DOAN);
          expect(dash.map((c) => c[0])).toEqual(["moveTo", ...Array(HOA_VAN_DOAN).fill("lineTo")]);
          for (const c of dash) expect(Math.hypot(c[1]!, c[2]!)).toBeCloseTo(ri, 9);
          const a0 = Math.atan2(dash[0]![2]!, dash[0]![1]!);
          const a1 = Math.atan2(dash[HOA_VAN_DOAN]![2]!, dash[HOA_VAN_DOAN]![1]!);
          const span = (((a1 - a0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          expect(span).toBeCloseTo(HOA_VAN[kind].cung, 9);
          expect(log[i + 2 + HOA_VAN_DOAN]![0]).toBe("strokePath");
          i += 3 + HOA_VAN_DOAN;
        }
        // lệch khỏi cung thật (độ võng của một đoạn) dưới 1 px
        expect(ri * (1 - Math.cos(HOA_VAN[kind].cung / HOA_VAN_DOAN / 2))).toBeLessThan(1);
      }
    });

    it("chiều quay: vòng nét đứt quay NGƯỢC, hình vuông + chấm phương vị quay XUÔI và chậm hơn (nit của A ở #1906)", () => {
      expect(HOA_VAN_QUAY_VONG).toBeLessThan(0);
      expect(HOA_VAN_QUAY_PHUONG_VI).toBeGreaterThan(0);
      expect(HOA_VAN_QUAY_PHUONG_VI).toBeLessThan(Math.abs(HOA_VAN_QUAY_VONG));
      // vẽ thật ở một góc quay nhỏ: điểm đầu nét đứt thứ nhất lệch về góc ÂM, đỉnh đầu của hình vuông lệch về góc DƯƠNG, đúng theo hai hằng số
      const spin = 0.2;
      const log = pts("zone", 80, spin);
      const moves = log.filter((c) => c[0] === "moveTo");
      const ang = (c: Cmd) => Math.atan2(c[2]!, c[1]!);
      expect(ang(moves[0]!)).toBeCloseTo(spin * HOA_VAN_QUAY_VONG, 9);
      expect(ang(moves[HOA_VAN.zone.net]!)).toBeCloseTo(spin * HOA_VAN_QUAY_PHUONG_VI, 9);
    });

    it("nét đứt thật sự đứt (tổng cung < 60 % vòng), chấm phương vị 2,5-5 px", () => {
      for (const k of ["zone", "trap"] as const)
        expect((HOA_VAN[k].net * HOA_VAN[k].cung) / (2 * Math.PI)).toBeLessThan(0.6);
      expect(hoaVanCham(10)).toBe(2.5);
      expect(hoaVanCham(60)).toBeCloseTo(3.6, 10);
      expect(hoaVanCham(500)).toBe(5);
    });

    it("chi phí có trần: vùng thêm 11 đường, bẫy thêm 8 đường mỗi khung", () => {
      expect(hoaVanSoDuong("zone", 80)).toBe(11);
      expect(hoaVanSoDuong("trap", 80)).toBe(8);
      expect(hoaVanSoDiem("zone", 80)).toBe(44);
      expect(hoaVanSoDiem("trap", 80)).toBe(32);
      expect(hoaVanSoDiem("zone", 10)).toBe(0);
    });

    it("vùng quá nhỏ / số liệu hỏng / độ đậm 0: không vẽ gì", () => {
      expect(pts("zone", HOA_VAN_R_MIN - 0.1, 0)).toEqual([]);
      expect(hoaVanSoDuong("zone", HOA_VAN_R_MIN - 0.1)).toBe(0);
      expect(pts("zone", NaN, 0)).toEqual([]);
      expect(pts("zone", 80, Infinity)).toEqual([]);
      const { g, log } = recorder();
      veHoaVanTran(g, "zone", 80, 0xff0000, 0, 0);
      veHoaVanTran(g, "zone", 80, 0xff0000, NaN, 0);
      expect(log).toEqual([]);
    });
  });
});
