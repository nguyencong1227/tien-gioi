// Bộ động tác mới của nhân vật lớp (#2832, #2833): chân trụ bám đất, vòng lặp khép kín, kiếm không chớp, mọi lớp đang có đều mặc được, thẻ NV-06 .. NV-22 khớp bản sinh.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_AO_TB } from "./ao-trang-bi.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { OUTFITS_TB2 } from "./ao-trang-bi-2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_CHOANG } from "./ao-choang.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import {
  composeFrame as ghep,
  frameLayers as lopKhung,
  LOOKS,
  OUTFIT_BAC,
  OUTFITS_NT,
} from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import {
  banChan,
  CHAY,
  chanToi,
  DI,
  DONG_TAC,
  lechVet,
  nacToc,
  NIEM,
  NIEM_CAO,
  tuThe,
  VET_CHEM,
  VET_NIEM,
} from "./dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { LEN_LE, vetLen } from "./fx-len.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MU } from "./mu.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_TOC_MOI } from "./dau-moi.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_HAI_KD, MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_HAI } from "./hai.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_SHOP } from "./shop.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MARKER, PART } from "./layers.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_PHU_KIEN } from "./phu-kien.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES, skeleton } from "./rig.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { decodePNG } from "./surface.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { khungThe, LE_CHIEU, THE, writeDongTac } from "./the-dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_TOC, phatTheoToc, TOC_LECH, tocLay } from "./toc.mjs";
import { parseManifest } from "../../../tools/duyet-do-hoa/tu-lam.mjs";

const S = SIZES.S;
const DIRS = ["down", "right", "up"] as const;
const ANIMS = [
  "idle",
  "walk",
  "run",
  "slash",
  "hurt",
  "die",
  "meditate",
  ...NIEM,
  ...NIEM_CAO,
] as const;
/** Động tác lặp mãi. */
const LAP = ANIMS.filter((a) => DONG_TAC[a].lap);
const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const moiKhung = (fn: (a: string, d: string, f: number) => void) => {
  for (const a of ANIMS)
    for (const d of DIRS) for (let f = 0; f < DONG_TAC[a].khung; f++) fn(a, d, f);
};
/** Hướng THẬT của khung (chiêu xoay vòng đổi hướng nhìn giữa chừng), `left` = lật `right`. */
const nhin = (P: { huong?: string }, d: string) =>
  (P.huong ?? d) === "left" ? "right" : (P.huong ?? d);
const khop = (a: string, d: string, f: number, g = "nam") => {
  const P = tuThe(a, f, d);
  return skeleton(S, g, nhin(P, d), a, f, P);
};
type Ve = [object, object, string, string, number, { huong?: string }];
const composeFrame = (...[s, look, d, a, f, P]: Ve) => ghep(s, look, P.huong ?? d, a, f, P);
const frameLayers = (...[s, look, d, a, f, P]: Ve) => lopKhung(s, look, nhin(P, d), a, f, P);

describe("chuyển động", () => {
  it("động học ngược: hai góc trả về đưa cổ chân tới ĐÚNG chỗ yêu cầu, gối gập ra trước", () => {
    for (const [z, y] of [
      [0.7, 1.8],
      [-0.7, 1.8],
      [0, 1.4],
      [0.9, 1.2],
    ]) {
      const { a, k } = chanToi(z, y);
      const r = Math.PI / 180;
      expect(Math.sin(a * r) + Math.sin((a - k) * r)).toBeCloseTo(z!, 5);
      expect(Math.cos(a * r) + Math.cos((a - k) * r)).toBeCloseTo(y!, 5);
      expect(k).toBeGreaterThan(0);
    }
  });

  it("bàn chân trụ lướt THẲNG ĐỀU ra sau và nằm trên đất; chân nhấc thì rời đất; vòng lặp khép kín", () => {
    for (const B of [DI, CHAY]) {
      const buoc = [0, 0.25, 0.5, 0.75].map((u) => banChan(u * B.tru * 0.999, B));
      for (const b of buoc) expect(b.y).toBe(0);
      const d = buoc.slice(1).map((b, i) => b.z - buoc[i]!.z);
      for (const x of d) expect(x).toBeCloseTo(d[0]!, 6);
      expect(d[0]).toBeLessThan(0);
      expect(banChan((1 + B.tru) / 2, B).y).toBeGreaterThan(0.3);
      expect(banChan(0.99999, B).z).toBeCloseTo(banChan(0, B).z, 2);
    }
  });

  it("đi: luôn có ít nhất một bàn chân chạm đất, hai chân thay nhau; chạy: có nhịp bay cả hai chân rời đất", () => {
    const dat = S.ground - S.footH;
    const thap = (a: string, f: number) => {
      const J = khop(a, "right", f);
      return [J.legR.ankle.y, J.legL.ankle.y].map((y: number) => dat - y);
    };
    for (let f = 0; f < DONG_TAC.walk.khung; f++)
      expect(Math.min(...thap("walk", f))).toBeCloseTo(0, 5);
    for (const a of ["walk", "run"])
      for (const chan of [0, 1])
        expect(Math.max(...Array.from({ length: 8 }, (_, f) => thap(a, f)[chan]!))).toBeGreaterThan(
          2,
        );
    const bay = Array.from({ length: 8 }, (_, f) => Math.min(...thap("run", f)));
    expect(Math.max(...bay)).toBeGreaterThan(1);
    expect(Math.min(...bay)).toBeLessThan(0.6);
  });

  it("không khung nào giật: đầu dời tối đa 2 px mỗi khung, kể cả từ khung cuối về khung đầu", () => {
    for (const a of LAP)
      for (const d of DIRS)
        for (let f = 0; f < DONG_TAC[a].khung; f++) {
          const p = khop(a, d, f).headAnchor;
          const q = khop(a, d, (f + 1) % DONG_TAC[a].khung).headAnchor;
          expect(Math.abs(p.x - q.x), `${a} ${d} ${f}`).toBeLessThanOrEqual(2);
          expect(Math.abs(p.y - q.y), `${a} ${d} ${f}`).toBeLessThanOrEqual(2);
        }
  });

  it("kiếm giữ MỘT góc và MỘT phía suốt vòng lặp (bộ cũ nhảy 45 độ và chớp trước / sau thân)", () => {
    for (const a of LAP)
      for (const d of DIRS) {
        const o = new Set(
          Array.from({ length: DONG_TAC[a].khung }, (_, f) => {
            const w = khop(a, d, f).weapon;
            return `${w.ang} ${w.z}`;
          }),
        );
        expect(o.size, `${a} ${d}`).toBe(1);
      }
  });

  it("hai giới chung bảng neo (đầu, tay, kiếm)", () => {
    moiKhung((a, d, f) => {
      const [n, u] = [khop(a, d, f), khop(a, d, f, "nu")];
      expect(u.headAnchor).toEqual(n.headAnchor);
      expect(u.weapon).toEqual(n.weapon);
      expect(u.armL.hand).toEqual(n.armL.hand);
    });
  });

  it("đủ mượt: mọi hướng có ít nhất sáu hình khác nhau (trúng đòn, đả tọa: bốn); đứng thở chớp mắt đúng một khung", () => {
    for (const a of ANIMS)
      for (const d of DIRS) {
        const n = DONG_TAC[a].khung;
        const hinh = new Set(
          Array.from({ length: n }, (_, f) =>
            composeFrame(S, LOOKS.nam, d, a, f, tuThe(a, f, d))
              .toPNG()
              .toString("base64"),
          ),
        );
        expect(hinh.size, `${a} ${d}`).toBeGreaterThanOrEqual(
          a === "hurt" || a === "meditate" ? 4 : 6,
        );
      }
    const nham = Array.from({ length: 8 }, (_, f) => tuThe("idle", f, "down").mat);
    expect(nham.filter((m) => m === 1)).toHaveLength(1);
  });
});

describe("đánh, trúng đòn, ngã, đả tọa (#2833)", () => {
  it("đánh xuống / ngang: khung có vệt giữ ĐÚNG tay và kiếm của bộ cũ nên vệt FX-01 vẫn bám mũi kiếm (hướng lên dùng cung mới)", () => {
    expect(Object.keys(VET_CHEM)).toHaveLength(3);
    for (const d of ["down", "right"])
      for (const [moi, cu] of [
        [3, 2],
        [4, 3],
      ]) {
        expect(VET_CHEM[moi!]).toBe(cu);
        expect(khop("slash", d, moi!).weapon).toEqual(skeleton(S, "nam", d, "slash", cu).weapon);
      }
  });

  it("đánh: lấy đà trước rồi mới bổ (nhìn ngang: tay kiếm lùi ra sau, vọt lên trước, thu về)", () => {
    const x = Array.from({ length: 7 }, (_, f) => khop("slash", "right", f).armR.hand.x);
    expect(x[1]!).toBeLessThan(x[0]!);
    expect(x[3]! - x[1]!).toBeGreaterThan(8);
    expect(x[6]!).toBeLessThan(x[3]! - 3);
  });

  it("trúng đòn: đầu bật ra sau rồi trở lại; ngã: thấp dần tới sát đất và nằm yên, mắt nhắm", () => {
    const x = Array.from({ length: 4 }, (_, f) => khop("hurt", "right", f).headAnchor.x);
    expect(Math.min(x[0]!, x[1]!)).toBeLessThan(x[3]! - 3);
    const y = Array.from({ length: 8 }, (_, f) => khop("die", "right", f).headAnchor.y);
    for (let f = 1; f < 7; f++) expect(y[f]!, `khung ${f}`).toBeGreaterThanOrEqual(y[f - 1]!);
    expect(y[7]! - y[0]!).toBeGreaterThan(15);
    expect(tuThe("die", 7, "down").mat).toBe(1);
  });

  it("kiếm không cắm xuyên đường chân khi ngã, không ra ngoài khung khi ngã và đả tọa", () => {
    const dai = 3.2 + S.blade;
    for (const a of ["die", "meditate"])
      for (const d of DIRS)
        for (let f = 0; f < DONG_TAC[a].khung; f++) {
          const w = khop(a, d, f).weapon;
          const [mx, my] = [Math.cos, Math.sin].map((h) => h((w.ang * Math.PI) / 4) * dai);
          expect(w.y + my!, `${a} ${d} ${f}`).toBeLessThanOrEqual(S.H);
          expect(w.x + mx!, `${a} ${d} ${f}`).toBeGreaterThan(0);
          expect(w.x + mx!, `${a} ${d} ${f}`).toBeLessThan(S.W);
        }
  });
});

describe("ra chiêu cử động cả người (QUYET_DINH_M3 mục 106 điểm 3)", () => {
  const CHIEU = [...NIEM, ...NIEM_CAO] as string[];
  const KHUNG = Array.from({ length: 10 }, (_, f) => f);
  const goc = (a: string) => a.replace(/_cao$/, "");
  /** Khớp trên MÀN HÌNH: cộng cả phần người dời khỏi chỗ đứng. */
  const that = (a: string, d: string, f: number) => {
    const { doi } = tuThe(a, f, d);
    const J = khop(a, d, f);
    return { dau: [J.headAnchor.x + doi.x, J.headAnchor.y + doi.y - doi.cao], doi, J };
  };
  const bien = (v: number[]) => Math.max(...v) - Math.min(...v);

  it("MỌI hướng, kể cả sau lưng: đầu và thân dời thấy rõ (bộ cũ nhìn từ sau: 1-2 px); bậc cao động tác lớn hơn bậc thường", () => {
    const tam = (a: string, d: string) => {
      const k = KHUNG.map((f) => that(a, d, f).dau);
      return Math.hypot(bien(k.map((p) => p[0]!)), bien(k.map((p) => p[1]!)));
    };
    for (const a of NIEM)
      for (const d of DIRS) {
        expect(tam(a, d), `${a} ${d}`).toBeGreaterThanOrEqual(6);
        expect(tam(`${a}_cao`, d), `${a} ${d} bậc cao`).toBeGreaterThan(tam(a, d));
      }
  });
  it("hạ trọng tâm (gối gập sâu) và hai tay vung rộng trong mọi động tác", () => {
    for (const a of CHIEU) {
      const P = KHUNG.map((f) => tuThe(a, f, "right"));
      expect(Math.max(...P.flatMap((p) => [p.legR.k, p.legL.k])), a).toBeGreaterThan(55);
      for (const tay of ["armR", "armL"])
        expect(
          bien(P.map((p) => p[tay].a)) + bien(P.map((p) => p[tay].s)),
          `${a} ${tay}`,
        ).toBeGreaterThan(70);
    }
  });
  it("bước tới theo ĐÚNG hướng nhìn: đỉnh đòn đâm, bổ, phóng cả người dời ít nhất 8 px về phía trước", () => {
    for (const a of ["cast_thrust", "cast_slam", "cast_raise", "cast_thrust_cao", "cast_slam_cao"])
      for (const d of DIRS) {
        const { doi, can } = tuThe(a, 4, d);
        const toi = { down: doi.y, up: -doi.y, right: doi.x + can }[d];
        expect(toi, `${a} ${d}`).toBeGreaterThanOrEqual(8);
      }
  });
  it("bậc cao rời đất thật rồi đáp xuống; quét bậc cao xoay đủ bốn phía và về đúng hướng cũ", () => {
    for (const a of NIEM_CAO) {
      const cao = KHUNG.map((f) => tuThe(a, f, "down").doi.cao);
      expect(Math.max(...cao), a).toBeGreaterThanOrEqual(8);
      expect(cao[0], a).toBe(0);
      expect(cao[9], a).toBeLessThanOrEqual(1);
    }
    for (const d of DIRS) {
      const h = KHUNG.map((f) => tuThe("cast_sweep_cao", f, d).huong);
      expect(new Set(h).size).toBe(4);
      expect([h[0], h[3], h[4], h[9]]).toEqual([d, d, d, d]);
    }
  });
  it("khung cuối về sát chỗ đứng và thế đứng, nối lại đứng yên không giật", () => {
    for (const a of CHIEU)
      for (const d of DIRS) {
        const c = that(a, d, 9).dau;
        const dung = khop("idle", d, 0).headAnchor;
        expect(Math.abs(c[0]! - dung.x), `${a} ${d}`).toBeLessThanOrEqual(7);
        expect(Math.abs(c[1]! - dung.y), `${a} ${d}`).toBeLessThanOrEqual(8);
      }
  });
  it("năm nhóm năm dáng khác hẳn: ở đỉnh đòn, hai nhóm bất kì lệch nhau nhiều điểm hình", () => {
    for (const ds of [NIEM, NIEM_CAO])
      for (const d of DIRS) {
        const hinh = ds.map((a: string) =>
          composeFrame(S, { ...LOOKS.nam, kiem: null }, d, a, 4, tuThe(a, 4, d)),
        );
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < i; j++) {
            let khac = 0;
            for (let k = 3; k < hinh[i].data.length; k += 4)
              if (!hinh[i].data[k] !== !hinh[j].data[k]) khac++;
            expect(khac, `${ds[i]} / ${ds[j]} ${d}`).toBeGreaterThan(d === "up" ? 60 : 90); // sau lưng: tóc và vạt che gần hết chân
          }
      }
  });
  it("vệt FX-02 .. FX-06 vẫn bám: kiếm cùng ô góc với bộ cũ, độ lệch đưa mũi kiếm / bàn tay cũ về đúng chỗ mới", () => {
    expect(VET_NIEM).toEqual({ 3: 1, 4: 2 });
    for (const a of CHIEU)
      for (const d of DIRS)
        for (const f of KHUNG) {
          const v = lechVet(a, f, d);
          if (f !== 3 && f !== 4) {
            expect(v).toBeNull();
            continue;
          }
          const [m, c] = [khop(a, d, f), skeleton(S, "nam", d, goc(a), v.cu)];
          const ten = `${a} ${d} ${f}`;
          if (goc(a) === "cast_raise") {
            expect(Math.abs(c.armL.hand.x + v.x - m.armL.hand.x), ten).toBeLessThanOrEqual(0.5);
            expect(Math.abs(c.armL.hand.y + v.y - m.armL.hand.y), ten).toBeLessThanOrEqual(0.5);
          } else if (goc(a) !== "cast_channel") {
            expect(v.khop, ten).toBe(true);
            expect(c.weapon.x + v.x, ten).toBe(m.weapon.x);
            if (goc(a) !== "cast_slam") expect(c.weapon.y + v.y, ten).toBe(m.weapon.y);
          }
        }
  });
  it("lưỡi kiếm không bị khung cắt cụt lúc ra đòn (trừ phần cắm xuống đất)", () => {
    for (const a of CHIEU)
      for (const d of DIRS)
        for (const f of KHUNG) {
          const { weapon } = frameLayers(S, LOOKS.nam, d, a, f, tuThe(a, f, d)).parts;
          const im = weapon.layer.paint();
          let mat = 0;
          for (let y = 0; y < im.h; y++)
            for (let x = 0; x < im.w; x++)
              if (im.alpha(x, y))
                if (x + weapon.x < 0 || x + weapon.x >= S.W || y + weapon.y < 0) mat++;
          expect(mat, `${a} ${d} ${f}`).toBeLessThanOrEqual(14);
        }
  });
  it("đòn chạm trễ không quá 65 ms so với bộ cũ (kết ấn, bậc cao 90), cả động tác dưới 0,75 giây", () => {
    for (const a of CHIEU) {
      const cu = goc(a) === "cast_channel" ? 125 : 1000 / 12;
      const { khung, ms } = DONG_TAC[a];
      expect(3 * ms - cu, a).toBeLessThanOrEqual(NIEM.includes(a) && cu < 100 ? 65 : 90);
      expect(khung * ms, a).toBeLessThan(750);
    }
  });
  it("ô thẻ duyệt đủ rộng: không khung nào chạm mép ô", () => {
    for (const a of CHIEU) {
      expect(LE_CHIEU[a]).toBeDefined();
      for (const d of DIRS)
        for (const f of KHUNG) {
          const o = khungThe("nam", a, f, d);
          for (let x = 0; x < o.w; x++)
            expect(o.alpha(x, 0) + o.alpha(x, o.h - 1), `${a} ${d} ${f}`).toBe(0);
          for (let y = 0; y < o.h; y++)
            expect(o.alpha(0, y) + o.alpha(o.w - 1, y), `${a} ${d} ${f}`).toBe(0);
        }
    }
  });
});

describe("chém lên, quét lên: vệt nằm trọn trước mặt, phía trên đầu (QUYET_DINH_M3 mục 106 điểm 4)", () => {
  const DON = [
    ["slash", "slash", VET_CHEM],
    ["cast_sweep", "cast_sweep", VET_NIEM],
    ["cast_sweep_cao", "cast_sweep", VET_NIEM],
  ] as [string, string, Record<string, number>][];
  /** Điểm vệt theo toạ độ khung thân. */
  const diem = (a: string, goc: string, f: number, cu: number) => {
    const fx = vetLen(S, goc, cu, khop(a, "up", f).headAnchor);
    expect(fx.cat, `${a} ${f} bị ô cắt`).toBe(0);
    const ra: [number, number][] = [];
    for (let y = 0; y < fx.h; y++)
      for (let x = 0; x < fx.w; x++)
        if (fx.tone[y * fx.w + x] >= 0) ra.push([x - LEN_LE[0], y - LEN_LE[1]]);
    return ra;
  };
  it("không điểm vệt nào chạm đầu, tóc, mũ: mọi kiểu tóc, mọi mũ, hai giới", () => {
    const looks = [
      ...[...MA_TOC, ...MA_TOC_MOI].map((toc) => ({ toc: Number(toc) })),
      ...Object.keys(MU).map((mu) => ({ mu })),
    ];
    for (const [a, goc, vet] of DON)
      for (const [f, cu] of Object.entries(vet)) {
        const vetDiem = diem(a, goc, Number(f), cu);
        for (const g of ["nam", "nu"])
          for (const l of looks) {
            const look = { ...LOOKS[g], ...l, kiem: null };
            const than = composeFrame(S, look, "up", a, Number(f), tuThe(a, Number(f), "up"));
            const cham = vetDiem.filter(([x, y]) => than.inside(x, y) && than.alpha(x, y));
            expect(cham.length, `${a} ${f} ${g} ${JSON.stringify(l)}`).toBe(0);
          }
      }
  });
  it("đủ rộng để thấy trọn: khung đỉnh đòn trùm quá hai bên đầu, phần lớn cao hơn đỉnh búi tóc, có chỗ sáng nhất", () => {
    for (const [a, goc, vet] of DON) {
      const v = diem(a, goc, 4, vet[4]!);
      const { x, y } = khop(a, "up", 4).headAnchor;
      expect(Math.min(...v.map((p) => p[0])), a).toBeLessThan(x - 14);
      expect(Math.max(...v.map((p) => p[0])), a).toBeGreaterThan(x + 12);
      expect(v.filter((p) => p[1] < y - 11).length / v.length, a).toBeGreaterThan(0.45);
      expect(v.length, a).toBeGreaterThan(130);
      expect(Array.from(vetLen(S, goc, vet[4], { x, y }).tone)).toContain(0);
    }
  });
  it("kiếm giơ bên đầu khi chém lên: lưỡi vẽ trên thân, mũi cao hơn vai, không nằm sau tóc", () => {
    for (const f of [3, 4]) {
      const J = khop("slash", "up", f);
      expect(J.weapon.ang, `khung ${f}`).toBe(6);
      expect(J.weapon.x - J.headAnchor.x, `khung ${f}`).toBeGreaterThanOrEqual(8);
      expect(J.weapon.y, `khung ${f}`).toBeLessThan(J.shC.y);
    }
  });
});

describe("áo dài phủ tự nhiên (QUYET_DINH_M3 mục 102.3)", () => {
  it("đi, chạy nhìn thẳng / sau lưng: chân nhấc không kéo gấu áo lên, gấu vẫn rộng gần bằng thân vạt", () => {
    for (const id of ["dao_bao", "phap_y", "kim_van", "tien_bao"])
      for (const g of ["nam", "nu"])
        for (const a of ["walk", "run"])
          for (const d of ["down", "up"])
            for (let f = 0; f < 8; f++) {
              const look = { ...LOOKS[g], outfit: id };
              const L = frameLayers(S, look, d, a, f, tuThe(a, f, d)).parts.outfit.layer;
              const rong = (y: number) => {
                let lo = S.W;
                let hi = -1;
                for (let x = 0; x < S.W; x++)
                  if (L.at(x, y) >= 0) {
                    lo = Math.min(lo, x);
                    hi = x;
                  }
                return hi < 0 ? 0 : hi - lo + 1;
              };
              let day = S.H - 1;
              while (rong(day) === 0) day--;
              // gấu co theo MỘT chân thì hàng cuối chỉ còn bề ngang một chân (đo được 0,07-0,6)
              expect(rong(day) / rong(day - 4), `${id} ${g} ${a} ${d} ${f}`).toBeGreaterThan(0.7);
            }
  });
  it("đứng, đi, chạy: gấu áo cách đất đúng bốn điểm, thấy bàn chân mà không thấy ống chân (mẫu hài, mục 115)", () => {
    for (const id of ["vai_tho", "dao_bao", "phap_y", "kim_van", "vu_y", "tien_bao"])
      for (const g of ["nam", "nu"])
        for (const d of DIRS)
          for (const a of ["idle", "walk", "run"])
            for (let f = 0; f < 8; f++) {
              const nhan = `${id} ${g} ${a} ${d} ${f}`;
              const { parts } = frameLayers(
                S,
                { ...LOOKS[g], outfit: id },
                d,
                a,
                f,
                tuThe(a, f, d),
              );
              const [ao, hai, than] = ["outfit", "boots", "body"].map((l) => parts[l].layer);
              const day = Math.floor(ao.ramp.findLastIndex((r: number) => r >= 0) / S.W);
              // nhịp bay của chạy: áo vải thô không với tới, hở thêm nhiều nhất một điểm
              expect([4, 5], nhan).toContain(S.ground - 1 - day);
              if (a !== "run") expect(S.ground - 1 - day, nhan).toBe(4);
              let [chan, ho] = [0, 0];
              for (let i = 0; i < ao.ramp.length; i++) {
                if (ao.ramp[i] >= 0) continue;
                if (hai.ramp[i] >= 0) chan++;
                else if (than.ramp[i] >= 0 && [PART.LEG_R, PART.LEG_L].includes(than.part[i])) ho++;
              }
              expect(chan, nhan).toBeGreaterThanOrEqual(12);
              expect(ho, `${nhan}: ống chân hở`).toBe(0);
            }
  });
  it("áo ngắn mặc với quần (võ phục, dạ hành...) giữ vạt ngắn; áo vải thô kéo dài che cổ chân", () => {
    const vat = (id: string, phu: boolean) => {
      const P = { ...tuThe("walk", 2, "down"), phu };
      const L = frameLayers(S, { ...LOOKS.nam, outfit: id }, "down", "walk", 2, P).parts.outfit
        .layer;
      return L.ramp.filter((r: number, i: number) => r >= 0 && L.part[i] === PART.SKIRT).length;
    };
    for (const id of ["9", "13", "22", "25"]) expect(vat(id, true), id).toBe(vat(id, false));
    expect(vat("vai_tho", true)).toBeGreaterThan(vat("vai_tho", false) + 15);
  });
  it("áo ngắn: ống quần nối liền tới hài ở mọi hướng, không trơ da chân, không đè lên hài", () => {
    for (const id of ["9", "13", "25"])
      for (const g of ["nam", "nu"])
        for (const d of [...DIRS, "down_right", "up_right"])
          for (const a of ["idle", "walk", "run", "slash", "cast_thrust", "cast_thrust_cao"])
            for (let f = 0; f < DONG_TAC[a].khung; f++) {
              const nhan = `${id} ${g} ${a} ${d} ${f}`;
              const { parts } = frameLayers(
                S,
                { ...LOOKS[g], outfit: id },
                d,
                a,
                f,
                tuThe(a, f, d),
              );
              const [ao, hai, than] = ["outfit", "boots", "body"].map((l) => parts[l].layer);
              let [ho, thay] = [0, 0];
              // hàng trên cùng của từng chiếc hài
              const mieng = new Map<number, [number, number[]]>();
              for (let i = 0; i < ao.ramp.length; i++) {
                const [x, y] = [i % S.W, Math.floor(i / S.W)];
                if (hai.ramp[i] >= 0) {
                  if (ao.ramp[i] < 0) thay++;
                  const m = mieng.get(hai.part[i]) ?? [y, []];
                  if (m[0] === y) m[1].push(x);
                  mieng.set(hai.part[i], m);
                } else if (ao.ramp[i] < 0 && than.ramp[i] >= 0)
                  if ([PART.LEG_R, PART.LEG_L].includes(than.part[i])) ho++;
              }
              expect(ho, `${nhan}: da chân`).toBe(0);
              expect(thay, `${nhan}: hài thấy được`).toBeGreaterThanOrEqual(12);
              for (const [y, xs] of mieng.values())
                expect(
                  xs.some((x) => ao.at(x, y - 1) >= 0 || ao.at(x, y) >= 0),
                  `${nhan}: ống quần rời hài`,
                ).toBe(true);
            }
  });
});

describe("mọi lớp đang có đều mặc được", () => {
  const CO_DINH = new Set<number>(Object.values(MARKER as Record<string, number[]>).flat());
  const kiem = (look: { hai?: string; [k: string]: unknown }, lop: string) => {
    for (const g of ["nam", "nu"])
      moiKhung((a, d, f) => {
        const { parts } = frameLayers(S, { ...LOOKS[g], ...look }, d, a, f, tuThe(a, f, d));
        const p = parts[lop];
        expect(p, lop).toBeDefined();
        const im = p.layer.paint();
        let dem = 0;
        for (let i = 0; i < im.data.length; i += 4) {
          if (!im.data[i + 3]) continue;
          dem++;
          const c = (im.data[i] << 16) | (im.data[i + 1] << 8) | im.data[i + 2];
          if (im.data[i + 3] !== 255 || !CO_DINH.has(c))
            throw new Error(`${lop} ${JSON.stringify(look)} ${g} ${a} ${d} ${f}: màu lẻ`);
        }
        // ngồi, ngã sấp nhìn từ trước thì thân che hết bàn chân
        if (!dem && lop === "boots" && d.startsWith("down") && tuThe(a, f, d).ngoi) return; // prettier-ignore
        if (dem < 6) throw new Error(`${lop} ${JSON.stringify(look)} ${g} ${a} ${d} ${f}: rỗng`);
      });
  };
  it("y phục: theo bậc, ngoại trang, theo trang bị, khởi đầu, shop", () => {
    for (const id of [
      ...OUTFIT_BAC,
      ...Object.keys(OUTFITS_NT),
      ...MA_AO_TB,
      ...Object.keys(OUTFITS_TB2),
      ...MA_OUTFIT_KD,
      ...MA_SHOP.outfit,
    ])
      kiem({ outfit: id }, "outfit");
  }, 60_000);
  it("thân, hài, áo choàng, phụ kiện", () => {
    kiem({}, "body");
    kiem({}, "boots");
    for (const m of [...MA_HAI, ...MA_HAI_KD]) kiem({ hai: m }, "boots");
    for (const m of [...MA_CHOANG, ...MA_SHOP.cloak]) kiem({ choang: m }, "cloak");
  }, 60_000);
  it("áo choàng phủ ngoài vạt áo: nhìn ngang, gấu áo không thò ra sau choàng (đi, chạy)", () => {
    for (const m of [...MA_CHOANG, ...MA_SHOP.cloak])
      for (const a of ["walk", "run"])
        for (let f = 0; f < 8; f++) {
          const look = { ...LOOKS.nam, choang: m };
          const { parts } = frameLayers(S, look, "right", a, f, tuThe(a, f, "right"));
          const trai = (lop: string, y: number) => {
            let x = 0;
            while (x < S.W && parts[lop].layer.at(x, y) < 0) x++;
            return x;
          };
          for (let y = 34; y < 44; y++)
            expect(trai("cloak", y), `${m} ${a} ${f} hàng ${y}`).toBeLessThanOrEqual(
              trai("outfit", y),
            );
        }
  });
  it("đồ đeo phất theo tóc: đi qua các nấc theo thứ tự độ lệch, không nhảy bậc", () => {
    const nac = [2, 3, 0, 4, 5, 6, 7].map((n) => phatTheoToc(n));
    for (let i = 1; i < nac.length; i++) {
      expect(nac[i]! - nac[i - 1]!).toBeGreaterThan(0);
      expect(nac[i]! - nac[i - 1]!).toBeLessThan(0.8);
    }
    expect(phatTheoToc(1)).toBe(1);
  });
  it("phụ kiện: dựng được ở mọi khung", () => {
    for (const m of MA_PHU_KIEN)
      moiKhung((a, d, f) => {
        const look = { ...LOOKS.nam, phuKien: m };
        expect(() => frameLayers(S, look, d, a, f, tuThe(a, f, d))).not.toThrow();
      });
  }, 60_000);
  it("thân và đạo bào không chạm mép trái / phải / trên của khung (không bị cắt)", () => {
    for (const g of ["nam", "nu"])
      moiKhung((a, d, f) => {
        const { parts } = frameLayers(S, LOOKS[g], d, a, f, tuThe(a, f, d));
        for (const lop of ["body", "outfit", "boots"]) {
          const L = parts[lop].layer;
          // đếm rồi mới `expect` một lần: gọi `expect` từng điểm làm ca này chạy vài giây khi máy bận
          let cham = 0;
          for (let y = 0; y < S.H; y++) for (const x of [0, S.W - 1]) if (L.at(x, y) >= 0) cham++;
          for (let x = 0; x < S.W; x++) if (L.at(x, 0) >= 0) cham++;
          // đế giày không thấp hơn đường chân
          // (quỳ, ngồi: vạt áo trải trên đất dùng nốt hàng cuối của khung, như bộ cũ)
          if (a !== "die" && a !== "meditate")
            for (let x = 0; x < S.W; x++) if (L.at(x, S.ground) >= 0) cham++;
          expect(cham, `${lop} ${g} ${a} ${d} ${f}`).toBe(0);
        }
      });
  });
});

describe("tóc lay nhiều nấc", () => {
  const dem = (L: { ramp: Int8Array }) => L.ramp.reduce((n, r) => n + (r >= 0 ? 1 : 0), 0);
  it("mọi kiểu tóc: đưa ngang không mất điểm nào ở mép ô, gốc tóc đứng yên, đuôi lệch đúng phía", () => {
    for (const ma of [...MA_TOC, ...MA_TOC_MOI].map(Number))
      for (const d of DIRS) {
        const goc = tocLay(S, d, 0, ma);
        for (let nac = 2; nac < TOC_LECH.length; nac++) {
          const L = tocLay(S, d, nac, ma);
          expect(dem(L), `tóc ${ma} ${d} nấc ${nac}`).toBe(dem(goc));
          for (let i = 0; i < L.w * 8; i++) expect(L.ramp[i]).toBe(goc.ramp[i]);
        }
      }
  });
  it("`nacToc` chọn nấc gần nhất, không vượt bảng", () => {
    expect(nacToc(0.3)).toBe(0);
    expect(TOC_LECH[nacToc(-1.2)]).toBe(-1);
    expect(TOC_LECH[nacToc(9)]).toBe(4);
    expect(TOC_LECH[nacToc(-9)]).toBe(-2);
  });
});

describe("thẻ NV-06 .. NV-22", () => {
  it("dải và mục manifest trong repo khớp bản sinh; bộ đọc của trang duyệt nhận, đủ động tác", () => {
    const tam = fs.mkdtempSync(path.join(os.tmpdir(), "nv06-"));
    try {
      writeDongTac(tam);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const that = repo("docs/art/tu-lam");
      const [m, sinh] = [doc(that), doc(tam)];
      const trang = parseManifest(sinh) as { ma: Map<string, any>; loi: string[] };
      expect(trang.loi).toEqual([]);
      for (const { ma } of Object.values(THE as Record<string, { ma: string }>)) {
        expect(m.ma[ma]).toEqual(sinh.ma[ma]);
        const the = trang.ma.get(ma);
        for (const p of [the.hien_tai, ...the.phuong_an]) {
          expect(p.dong_tac).toHaveLength(6);
          const byte = fs.readFileSync(path.join(that, p.anh));
          expect(byte.equals(fs.readFileSync(path.join(tam, p.anh)))).toBe(true);
          expect(decodePNG(byte).w).toBe(p.so_khung * p.co_goc[0]);
        }
      }
    } finally {
      fs.rmSync(tam, { recursive: true, force: true });
    }
  });
});
