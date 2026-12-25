// THANG HÀO NHOÁNG (#2842): số khớp tài liệu + mã hình của I, bậc / tầng cao hơn không bao giờ nhỏ hơn ở MỌI chiêu và cả bốn bậc chất lượng, luật máy yếu / đông người /
// giảm chuyển động / lv hỏng. Hàm thuần nên chạy không cần Phaser.
import { LEARNABLE_SKILLS, SKILL_TIER_MAX } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import type { Tier } from "../quality";
import {
  SPECTACLE_BAC,
  SPECTACLE_HAT_NGUOI_KHAC,
  spectacleBacOf,
  spectacleLayerCount,
  spectacleLevelOf,
  spectacleOf,
  type Spectacle,
  type SpectacleProfile,
} from "./spectacle";

const url = (p: string) => new URL(p, import.meta.url);
const M: any = await import(/* @vite-ignore */ url("../../../scripts/hieu-ung/thang-bac.mjs").href);

const TIERS: Tier[] = ["low", "mid", "high", "ultra"];
const HO_SO: Record<Tier, number> = { low: 0, mid: 1, high: 2, ultra: 2 };
const TANG = Array.from({ length: SKILL_TIER_MAX }, (_, i) => i + 1);
const prof = (o: Partial<SpectacleProfile> = {}): SpectacleProfile => ({
  tier: "high",
  shake: true,
  flashes: true,
  reducedMotion: false,
  mine: true,
  ...o,
});
const def = (reqRealm: number) => ({ reqRealm });

describe("bậc từ cảnh giới học (mục 1)", () => {
  it("1 Luyện Khí, 2 Trúc Cơ, 3 Kim Đan + Nguyên Anh, 4 Hóa Thần + Luyện Hư, 5 Hợp Thể trở lên", () => {
    const mong = [1, 1, 2, 3, 3, 4, 4, 5, 5, 5];
    for (let r = 0; r <= 9; r++)
      expect(spectacleBacOf(r), `reqRealm ${r}`).toBe(r === 0 ? 1 : mong[r]);
  });
  it("giá trị hỏng (NaN, vô cực, dưới 1) về bậc 1; số hữu hạn quá 9 là bậc 5", () => {
    for (const bad of [Number.NaN, -3, Number.NEGATIVE_INFINITY, Infinity, 0])
      expect(spectacleBacOf(bad), String(bad)).toBe(1);
    for (const lon of [10, 99, 1e9]) expect(spectacleBacOf(lon), String(lon)).toBe(5);
  });
  it("MỌI chiêu học được rơi vào đúng một bậc 1..5 và bậc không giảm khi reqRealm tăng", () => {
    const xep = [...LEARNABLE_SKILLS].sort((a, b) => a.reqRealm - b.reqRealm);
    let truoc = 1;
    for (const s of xep) {
      const b = spectacleBacOf(s.reqRealm);
      expect([1, 2, 3, 4, 5], s.id).toContain(b);
      expect(b, s.id).toBeGreaterThanOrEqual(truoc);
      truoc = b;
    }
  });
});

describe("tầng chiêu từ tin `fx` `cast` (`lv?`): thiếu / hỏng coi là 1, kẹp 1..SKILL_TIER_MAX", () => {
  it("số nguyên trong khoảng giữ nguyên, ngoài khoảng bị kẹp", () => {
    for (const t of TANG) expect(spectacleLevelOf(t)).toBe(t);
    expect(spectacleLevelOf(0)).toBe(1);
    expect(spectacleLevelOf(-5)).toBe(1);
    expect(spectacleLevelOf(SKILL_TIER_MAX + 1)).toBe(SKILL_TIER_MAX);
    expect(spectacleLevelOf(10_000)).toBe(SKILL_TIER_MAX);
  });
  it("thiếu hoặc hỏng (undefined, null, NaN, vô cực, số lẻ, chuỗi, đối tượng) là 1", () => {
    for (const bad of [
      undefined,
      null,
      Number.NaN,
      Infinity,
      -Infinity,
      2.5,
      "3",
      "",
      {},
      [],
      true,
    ])
      expect(spectacleLevelOf(bad), String(bad)).toBe(1);
  });
});

describe("bảng số khớp tài liệu và mã hình của I (`thang-bac.mjs`)", () => {
  it("bảng cỡ / hạt / dư ảnh của năm bậc là bảng BAC của I", () => {
    expect(M.BAC).toHaveLength(5);
    for (const r of M.BAC) {
      const mine = SPECTACLE_BAC[r.bac as 1 | 2 | 3 | 4 | 5];
      expect(mine.co, `bậc ${r.bac}`).toBe(r.co);
      expect([...mine.hat], `bậc ${r.bac}`).toEqual(r.hat);
      expect(mine.duAnh, `bậc ${r.bac}`).toBe(r.duAnh);
    }
  });
  it("mọi (bậc, hồ sơ, tầng): lớp, cỡ, hạt đúng `lopCua` của I (chiêu của mình, bật chớp, không giảm chuyển động)", () => {
    for (const tier of TIERS)
      for (let bac = 1; bac <= 5; bac++)
        for (const tang of TANG) {
          // reqRealm đại diện của bậc: 1, 2, 3, 5, 7
          const rr = [1, 2, 3, 5, 7][bac - 1]!;
          const s = spectacleOf(def(rr), tang, prof({ tier }));
          const L = M.lopCua(bac, HO_SO[tier], tang);
          const nhan = `${tier} bậc ${bac} tầng ${tang}`;
          expect(s.bac, nhan).toBe(bac);
          expect(s.co, nhan).toBe(L.co);
          expect(s.hat, nhan).toBe(L.hat);
          expect(s.quang, nhan).toBe(L.quang);
          expect(s.vanh, nhan).toBe(L.vanh);
          expect(s.duAnh, nhan).toBe(L.duAnh);
          expect(s.tran, nhan).toBe(L.tran);
          expect(s.chop, nhan).toBe(L.chop);
          expect(s.dap, nhan).toBe(L.dap);
          expect(s.vanhTang, nhan).toBe(L.vanhTang);
        }
  });
  it("mục 2: rung màn 120 ms / 0,002 ở bậc 4 và 200 ms / 0,004 ở bậc 5, bậc 1-3 không rung", () => {
    const rung = (rr: number) => spectacleOf(def(rr), 1, prof()).rung;
    expect(rung(1)).toBeNull();
    expect(rung(2)).toBeNull();
    expect(rung(3)).toBeNull();
    expect(rung(5)).toEqual({ ms: 120, bien: 0.002 });
    expect(rung(7)).toEqual({ ms: 200, bien: 0.004 });
  });
});

describe("bất biến: hào nhoáng không bao giờ GIẢM khi bậc hoặc tầng tăng (mục 5), mọi chiêu x bốn bậc chất lượng", () => {
  const dac = (s: Spectacle) => ({
    co: s.co,
    hat: s.hat,
    lop: spectacleLayerCount(s),
    rung: s.rung ? s.rung.ms * s.rung.bien : 0,
  });
  const khongGiam = (a: Spectacle, b: Spectacle, nhan: string) => {
    const [x, y] = [dac(a), dac(b)];
    expect(y.co, `${nhan} cỡ`).toBeGreaterThanOrEqual(x.co);
    expect(y.hat, `${nhan} hạt`).toBeGreaterThanOrEqual(x.hat);
    expect(y.lop, `${nhan} lớp`).toBeGreaterThanOrEqual(x.lop);
    expect(y.rung, `${nhan} rung`).toBeGreaterThanOrEqual(x.rung);
  };
  const CO_PHEP: Partial<SpectacleProfile>[] = [
    {},
    { mine: false },
    { shake: false },
    { flashes: false },
    { reducedMotion: true },
    { mine: false, shake: false, flashes: false, reducedMotion: true },
  ];
  it("tăng tầng (cùng chiêu) và tăng cảnh giới học (cùng tầng)", () => {
    const xep = [...LEARNABLE_SKILLS].sort((a, b) => a.reqRealm - b.reqRealm);
    for (const tier of TIERS)
      for (const co of CO_PHEP) {
        const p = prof({ tier, ...co });
        for (const tang of TANG)
          for (let i = 1; i < xep.length; i++)
            khongGiam(
              spectacleOf(xep[i - 1]!, tang, p),
              spectacleOf(xep[i]!, tang, p),
              `${tier} ${JSON.stringify(co)} tầng ${tang} ${xep[i - 1]!.id} -> ${xep[i]!.id}`,
            );
        for (const s of xep)
          for (let t = 2; t <= SKILL_TIER_MAX; t++)
            khongGiam(
              spectacleOf(s, t - 1, p),
              spectacleOf(s, t, p),
              `${tier} ${JSON.stringify(co)} ${s.id} tầng ${t - 1} -> ${t}`,
            );
      }
  });
  it("cỡ tăng NGẶT theo bậc ở cả bốn bậc chất lượng, kể cả bậc Thấp (máy yếu vẫn thấy hơn kém)", () => {
    for (const tier of TIERS)
      for (const mine of [true, false]) {
        const co = [1, 2, 3, 5, 7].map((r) => spectacleOf(def(r), 1, prof({ tier, mine })).co);
        for (let i = 1; i < co.length; i++)
          expect(co[i]!, `${tier} mine ${mine}`).toBeGreaterThan(co[i - 1]!);
      }
  });
});

describe("luật máy yếu, đông người, giảm chuyển động", () => {
  it("bậc Thấp: bớt lớp phụ nhưng từ bậc 2 vẫn còn quầng; vành tầng vẫn có", () => {
    for (const rr of [2, 3, 5, 7]) {
      const s = spectacleOf(def(rr), 6, prof({ tier: "low" }));
      expect(s.quang, `reqRealm ${rr}`).toBe(true);
      expect([s.vanh, s.tran, s.chop, s.dap, s.duAnh], `reqRealm ${rr}`).toEqual([
        false,
        false,
        false,
        false,
        0,
      ]);
      expect(s.vanhTang).toBe(true);
    }
    expect(spectacleOf(def(1), 1, prof({ tier: "low" })).quang).toBe(false);
  });
  it("bậc Vừa trở lên có đủ lớp theo bậc", () => {
    for (const tier of ["mid", "high", "ultra"] as Tier[]) {
      const s = spectacleOf(def(7), 1, prof({ tier }));
      expect([s.quang, s.vanh, s.tran, s.chop, s.dap, s.duAnh]).toEqual([
        true,
        true,
        true,
        true,
        true,
        3,
      ]);
    }
  });
  it("chiêu của người khác: không rung, không chớp, hạt nhân 0,7 (làm tròn xuống)", () => {
    for (const tier of TIERS)
      for (const rr of [1, 3, 5, 7]) {
        const minh = spectacleOf(def(rr), 3, prof({ tier }));
        const khac = spectacleOf(def(rr), 3, prof({ tier, mine: false }));
        expect(khac.rung, `${tier} ${rr}`).toBeNull();
        expect(khac.chop, `${tier} ${rr}`).toBe(false);
        expect(khac.hat, `${tier} ${rr}`).toBe(Math.floor(minh.hat * SPECTACLE_HAT_NGUOI_KHAC));
        expect(khac.hat).toBeLessThanOrEqual(minh.hat);
        expect(khac.co).toBe(minh.co); // cỡ không đổi: vẫn thấy hơn kém
      }
  });
  it("tắt rung / tắt chớp theo hồ sơ chất lượng", () => {
    const a = spectacleOf(def(7), 1, prof({ shake: false }));
    expect(a.rung).toBeNull();
    expect(a.chop).toBe(true);
    const b = spectacleOf(def(7), 1, prof({ flashes: false }));
    expect(b.chop).toBe(false);
    expect(b.rung).not.toBeNull();
  });
  it("giảm chuyển động: không dư ảnh, không rung, không chớp; quầng, vành, trận, cỡ, hạt giữ nguyên", () => {
    const thuong = spectacleOf(def(7), 4, prof());
    const nhe = spectacleOf(def(7), 4, prof({ reducedMotion: true }));
    expect([nhe.duAnh, nhe.rung, nhe.chop]).toEqual([0, null, false]);
    expect([nhe.quang, nhe.vanh, nhe.tran, nhe.dap, nhe.vanhTang]).toEqual([
      true,
      true,
      true,
      true,
      true,
    ]);
    expect([nhe.co, nhe.hat]).toEqual([thuong.co, thuong.hat]);
  });
  it("lv hỏng cho kết quả của tầng 1, lv quá lớn cho kết quả của tầng tối đa", () => {
    const p = prof();
    expect(spectacleOf(def(5), undefined, p)).toEqual(spectacleOf(def(5), 1, p));
    expect(spectacleOf(def(5), Number.NaN, p)).toEqual(spectacleOf(def(5), 1, p));
    expect(spectacleOf(def(5), 999, p)).toEqual(spectacleOf(def(5), SKILL_TIER_MAX, p));
  });
  it("hạt đúng công thức mục 3: làm tròn XUỐNG của hạt gốc x (1 + 0,08 x (tầng - 1))", () => {
    // bậc 3 Cao: 26 hạt; tầng 6: 26 x 1,4 = 36,4 -> 36; Thấp: 10 x 1,4 = 14
    expect(spectacleOf(def(3), 6, prof()).hat).toBe(36);
    expect(spectacleOf(def(3), 6, prof({ tier: "low" })).hat).toBe(14);
    expect(spectacleOf(def(3), 1, prof({ tier: "mid" })).hat).toBe(20);
  });
});
