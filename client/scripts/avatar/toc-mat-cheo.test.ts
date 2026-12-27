// Tóc và mặt góc chéo của MỌI mã (mục 108, #2985): kiểu nào cũng có hình riêng, không mất đồ cài, không che mắt, không hở da đầu; nét chỉ có một bên nằm ở bên gần.
// Ba hướng thẳng và tóc 1 / mặt 1 có ca canh từng byte ở `avatar.test.ts`, `goi-v2.test.ts`, `tam-huong.test.ts`.
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { headHalf, headTileSize, RAMP } from "./layers.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { matTile } from "./mat.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES } from "./rig.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { tocLay, tocTruoc, traToc } from "./toc.mjs";

const TEP = import.meta.glob(["./*.mjs", "!./gen-avatar.mjs"], { eager: true }) as Record<
  string,
  Record<string, unknown>
>;
/** Gom mã từ mọi bảng: lô mới thêm sau này tự vào ca kiểm. */
const gom = (re: RegExp) =>
  Object.keys(
    Object.assign({}, ...Object.values(TEP).flatMap((m) => Object.entries(m).filter(([k]) => re.test(k)).map(([, v]) => v))), // prettier-ignore
  ).map(Number);
const TOC = gom(/^TOC(_MOI(_2)?|_LO_\d+)?$/);
const MAT = gom(/^MAT(_MOI(_2)?|_LO_\d+)?$/);
type Lop = { w: number; h: number; ramp: Int8Array; tone: Uint8Array };
const CO = Object.entries(SIZES as Record<string, { headR: number }>);
const S = (SIZES as Record<string, { headR: number }>).S!;
const T = headTileSize(S) as { w: number; h: number; ox: number; oy: number };
const R = S.headR;
const diem = (L: Lop, f: (r: number, u: number, v: number) => boolean = () => true) => {
  const P: [number, number][] = [];
  L.ramp.forEach((r, i) => {
    const [u, v] = [(i % L.w) + 0.5 - T.ox, Math.floor(i / L.w) + 0.5 - T.oy];
    if (r >= 0 && f(r, u, v)) P.push([u, v]);
  });
  return P;
};
const tb = (P: [number, number][], k: 0 | 1) => P.reduce((s, p) => s + p[k], 0) / P.length;
const sau = (d: string, ma: number, nac = 0): Lop => tocLay(S, d, nac, ma);
const truoc = (d: string, ma: number): Lop => tocTruoc(S, d, ma);
const DO_CAI = [RAMP.SUB, RAMP.GOLD, RAMP.LIP, RAMP.WHITE, RAMP.GRIP, RAMP.MAIN] as number[];
const chu = (L: Lop) => `${L.ramp.join()}|${L.tone.join()}`;

describe("tóc góc chéo", () => {
  it("đủ kho 43 kiểu có bảng, và mỗi kiểu một hình khác nhau ở cả hai góc", () => {
    expect(TOC.length).toBeGreaterThanOrEqual(43);
    for (const d of ["down_right", "up_right"])
      expect(new Set([1, ...TOC].map((m) => chu(sau(d, m)) + chu(truoc(d, m)))).size).toBe(TOC.length + 1); // prettier-ignore
  });

  it.each(TOC)(
    "tóc %i: vẽ được ở mọi cỡ thân, giữ đủ sắc của đồ cài như nhìn thẳng / sau lưng",
    (ma) => {
      for (const [ten, C] of CO)
        for (const d of ["down_right", "up_right"])
          for (const L of [tocLay(C, d, 0, ma), tocTruoc(C, d, ma)] as Lop[])
            expect(L.ramp.length, ten).toBe(headTileSize(C).w * headTileSize(C).h);
      for (const [cheo, thang] of [
        ["down_right", "down"],
        ["up_right", "up"],
      ] as const)
        for (const r of DO_CAI) {
          const n = (d: string) => diem(sau(d, ma), (q) => q === r).length + diem(truoc(d, ma), (q) => q === r).length; // prettier-ignore
          const can = n(thang);
          if (can >= 4) expect(n(cheo), `${cheo} dải ${r}`).toBeGreaterThanOrEqual(can * 0.3);
        }
    },
  );

  it.each(TOC)("tóc %i: không hở da đầu trên trán, không che hai mắt", (ma) => {
    if (traToc(ma).troc) return;
    const F = truoc("down_right", ma);
    for (let v = -R; v < -R * 0.7; v++)
      for (let u = -R; u < R; u++)
        if (Math.abs(u + 0.5) < headHalf(R, v + 0.5))
          expect(F.ramp[(v + T.oy) * T.w + u + T.ox], `${u},${v}`).toBeGreaterThanOrEqual(0);
    const B = sau("up_right", ma);
    for (let v = -R; v < -R * 0.6; v++)
      for (let u = -R; u < R; u++)
        if (Math.abs(u + 0.5) < headHalf(R, v + 0.5))
          expect(B.ramp[(v + T.oy) * T.w + u + T.ox], `gáy ${u},${v}`).toBeGreaterThanOrEqual(0);
    for (const x of [-Math.round(R * 0.3) + 1, Math.round(R * 0.5)])
      expect(F.ramp[(T.oy + 1) * T.w + T.ox + x], `mắt ${x}`).toBeLessThan(0);
  });

  it.each(TOC)("tóc %i: đuôi tóc bay ra sau lưng (sang trái) theo nấc lay", (ma) => {
    for (const d of ["down_right", "up_right"]) {
      const P = diem(sau(d, ma));
      if (!P.length || Math.max(...P.map((p) => p[1])) < R * 1.6) continue;
      const day = Math.max(...P.map((p) => p[1])) - 2;
      const x = (n: number) =>
        tb(
          diem(sau(d, ma, n), (_r, _u, v) => v >= day),
          0,
        );
      expect(x(5)).toBeLessThan(x(0) - 0.8);
      expect(x(2)).toBeGreaterThan(x(0) + 0.8);
    }
  });

  it("đồ chỉ có một bên nằm bên GẦN: hoa mẫu đơn, lông vũ, bím khoen vàng", () => {
    const x = (ma: number, r: number, d: string) => {
      const P = [...diem(truoc(d, ma), (q) => q === r), ...diem(sau(d, ma), (q) => q === r)];
      return tb(P, 0) / R;
    };
    expect(x(44, RAMP.SUB, "down_right")).toBeLessThan(-0.3);
    expect(x(44, RAMP.SUB, "up_right")).toBeGreaterThan(0.2);
    expect(x(34, RAMP.WHITE, "down_right")).toBeLessThan(-0.3);
    expect(x(21, RAMP.GOLD, "down_right")).toBeLessThan(-0.3);
  });

  it.each([15, 37, 42, 46])(
    "tóc %i: món rộng ngang ngắn lại ở nửa bên XA, nửa bên gần giữ nguyên",
    (ma) => {
      for (const [d, thang, gan] of [
        ["down_right", "down", -1],
        ["up_right", "up", 1],
      ] as const) {
        const X = (h: string) => {
          const P = [...diem(sau(h, ma), (r, _u, v) => r !== RAMP.HAIR && v < -R * (ma === 46 ? 1.2 : 0.6)), ...diem(truoc(h, ma), (r, _u, v) => r !== RAMP.HAIR && v < -R * (ma === 46 ? 1.2 : 0.6))]; // prettier-ignore
          return P.map((p) => p[0] * gan);
        };
        const [a, b] = [X(d), X(thang)];
        const rong = (x: number[]) => Math.max(...x) - Math.min(...x) + 1;
        expect(rong(a) / rong(b), d).toBeLessThan(0.89);
        expect(rong(a) / rong(b), d).toBeGreaterThan(0.6);
        // chéo trước: phần nhô ra bên gần không ngắn hơn phần nhô ra bên xa (chéo sau cả món dời về bên xa)
        if (d === "down_right") expect(Math.max(...a)).toBeGreaterThanOrEqual(-Math.min(...a));
      }
    },
  );

  it("băng và vòng quanh đầu ôm hết bề ngang đầu, không phình ra ngoài", () => {
    for (const [ma, v0, v1] of [
      [14, -0.6, -0.1],
      [34, -0.8, -0.4],
    ] as const)
      for (const d of ["down_right", "up_right"]) {
        const L = d === "down_right" ? truoc(d, ma) : sau(d, ma);
        const P = diem(L, (r, u, v) => r === RAMP.SUB && v > v0 * R && v < v1 * R && Math.abs(u) <= R + 2); // prettier-ignore
        const X = P.map((p) => p[0]);
        expect(Math.min(...X), `${ma} ${d}`).toBeLessThan(-R * 0.6);
        expect(Math.max(...X), `${ma} ${d}`).toBeGreaterThan(R * 0.6);
        // viên ngọc giữa trán quay theo mặt
        if (d === "down_right")
          expect(tb(diem(L, (r, _u, v) => r === RAMP.GOLD && v > v0 * R && v < v1 * R), 0), `ngọc ${ma}`).toBeGreaterThan(R * 0.35); // prettier-ignore
      }
  });
});

describe("mặt góc chéo", () => {
  const mat = (d: string, ma: number, nham = 0): Lop => matTile(S, d, nham, ma);

  it("đủ kho 42 mặt, mỗi mặt một hình khác nhau; chéo sau không có mặt", () => {
    expect(MAT.length).toBeGreaterThanOrEqual(42);
    expect(new Set(MAT.map((m) => chu(mat("down_right", m)))).size).toBe(MAT.length);
    for (const m of MAT) for (const n of [0, 1]) expect(diem(mat("up_right", m, n)).length).toBe(0);
  });

  it.each(MAT)("mặt %i: nằm gọn trong mặt, trục lệch về phía quay, giữ sắc của nét riêng", (ma) => {
    const L = mat("down_right", ma);
    for (const [u, v] of diem(L)) expect(Math.abs(u), `${u},${v}`).toBeLessThanOrEqual(headHalf(R, v) + 0.01); // prettier-ignore
    const D = mat("down", ma);
    for (const r of [...DO_CAI, RAMP.SKIN] as number[]) {
      const can = diem(D, (q) => q === r).length;
      if (can >= 4) expect(diem(L, (q) => q === r).length, `dải ${r}`).toBeGreaterThanOrEqual(can * 0.3); // prettier-ignore
    }
    const moi = diem(
      L,
      (r, _u, v) => r === RAMP.LIP && Math.abs(v - 0.5 - Math.round(R * 0.62)) < 0.1,
    );
    // 65: bông hồng ngậm ở khoé miệng bên GẦN nên tâm màu môi lệch ngược lại
    // 80, 81: ngậm dao và cười nhe răng: chuôi dao / khoé miệng nằm bên gần, nên xét lưỡi dao và hàm răng
    if (ma === 80 || ma === 81) {
      const rang = diem(
        L,
        (r, _u, v) => r === (ma === 80 ? RAMP.STEEL : RAMP.WHITE) && v > R * 0.5,
      );
      expect(tb(rang, 0)).toBeGreaterThan(0.4);
      return;
    }
    if (ma === 103) {
      // cá vàng ngậm ngang miệng: đuôi đỏ nằm bên gần, thân vàng chìa sang bên xa
      const [duoi, than] = [RAMP.LIP, RAMP.GOLD].map((q) => diem(L, (r) => r === q));
      expect(tb(than, 0)).toBeGreaterThan(tb(duoi, 0) + 2);
      expect(Math.max(...than.map((q) => q[0]))).toBeGreaterThan(R * 0.4);
      return;
    }
    if (ma === 123) {
      // khẩu trang mèo phủ kín hàng môi: xét mũi hồng vẽ trên khẩu trang
      const nua = diem(L, (r, _u, v) => r === RAMP.LIP && v < R * 0.62);
      expect(nua.length).toBeGreaterThan(0);
      expect(tb(nua, 0)).toBeGreaterThan(0.4);
      return;
    }
    if (ma === 143) {
      // mặt nạ kẹo phủ kín môi, hàng môi chỉ là sọc đỏ: sọc phải có ở cả bên gần lẫn bên xa
      const soc = diem(L, (r) => r === RAMP.LIP).map((q) => q[0]);
      expect(soc.filter((u) => u < R * 0.2).length).toBeGreaterThan(10);
      expect(soc.filter((u) => u > R * 0.2).length).toBeGreaterThan(5);
      return;
    }
    if (ma === 147) {
      // bia bắn: hàng môi có cả vòng ngoài ở má gần, nên xét đoạn vòng đỏ trên trán lệch về phía quay
      const vong = diem(L, (r, _u, v) => r === RAMP.LIP && v < 0);
      expect(vong.length).toBeGreaterThan(2);
      expect(tb(vong, 0)).toBeGreaterThan(0.4);
      return;
    }
    if (ma === 148) {
      // mặt nạ lửa: chân lửa phủ kín hàng môi, xét lưỡi lửa ở má gần cao hơn hẳn phía xa, chân lửa vẫn sang bên xa
      const lua = diem(L, (r) => r === RAMP.GOLD);
      const [gan, xa] = [lua.filter((q) => q[0] < 0), lua.filter((q) => q[0] > 0)];
      const dinh = (p: typeof lua) => Math.min(...p.map((q) => q[1]));
      expect(xa.length).toBeGreaterThan(2);
      expect(dinh(gan)).toBeLessThan(dinh(xa) - 1);
      return;
    }
    if (ma === 152 || ma === 153) {
      // gấu trúc đỏ, mặt trời: hàng môi là hoa văn mặt nạ (má gần rộng hơn), nên xét mõm trắng / đĩa vàng dưới mắt
      const [mau, v0, v1] = ma === 152 ? [RAMP.WHITE, 0.62, 2] : [RAMP.GOLD, 0.3, 0.62];
      const giua = diem(L, (r, _u, v) => r === mau && v > R * v0 && v < R * v1);
      expect(giua.length).toBeGreaterThan(3);
      expect(tb(giua, 0)).toBeGreaterThan(0.4);
      return;
    }
    if (ma === 162 || ma === 191 || ma === 196) {
      // chim đỏ, đô vật, khoá kéo: nền đỏ phủ kín hàng môi, nên xét mỏ / dải vàng / tay kéo dời về phía quay
      const mo = diem(L, (r) => r === RAMP.GOLD);
      expect(mo.length).toBeGreaterThan(3);
      expect(tb(mo, 0)).toBeGreaterThan(0.4);
      return;
    }
    if (ma === 167) {
      // chong chóng: cánh đỏ phủ hàng môi, nên xét trục vàng dời về phía quay
      const truc = diem(L, (r) => r === RAMP.GOLD);
      expect(truc.length).toBeGreaterThan(0);
      expect(tb(truc, 0)).toBeGreaterThan(0.4);
      return;
    }
    if (ma === 156) {
      // dưa hấu: ruột đỏ phủ kín hàng môi, nên xét hạt sẫm: phần lớn hạt phải dời hai cột theo cột giữa mặt
      const hat = (P: Lop) => diem(P, (r) => r === RAMP.GRIP).map((q) => q.join());
      const thang = new Set(diem(D, (r) => r === RAMP.GRIP).map(([u, v]) => `${u + 2},${v}`));
      const cheo = hat(L);
      expect(cheo.length).toBeGreaterThanOrEqual(8);
      expect(cheo.filter((q) => thang.has(q)).length).toBeGreaterThanOrEqual(cheo.length * 0.6);
      return;
    }
    if (ma === 187 || ma === 188 || ma === 199) {
      // rạp xiếc, chữ V, xoáy ốc: hoa văn phủ kín hàng môi, nên phần lớn hoa văn phải dời đúng hai cột theo cột giữa mặt
      const net = ma === 188 ? RAMP.GOLD : RAMP.LIP;
      const thang = new Set(diem(D, (r) => r === net).map(([u, v]) => `${u + 2},${v}`));
      const cheo = diem(L, (r) => r === net).map((q) => q.join());
      expect(cheo.length).toBeGreaterThanOrEqual(20);
      expect(cheo.filter((q) => thang.has(q)).length).toBeGreaterThanOrEqual(cheo.length * 0.6);
      return;
    }
    if (ma !== 65 && moi.length && moi.length < 5) expect(tb(moi, 0)).toBeGreaterThan(0.4);
  });

  it.each(MAT)(
    "mặt %i: hai mắt, mắt gần rộng hơn mắt xa; cột nhắm mắt không còn con ngươi",
    (ma) => {
      const N = (n: number) => diem(mat("down_right", ma, n), (r) => r === RAMP.EYE);
      if (ma === 46) {
        // dải lụa bịt kín hai mắt: không lộ con ngươi, lụa phủ cả bên gần lẫn bên xa
        const lua = diem(mat("down_right", ma), (r) => r === RAMP.WHITE).map((p) => p[0]);
        expect([N(0).length, N(1).length]).toEqual([0, 0]);
        expect(Math.min(...lua)).toBeLessThan(-R * 0.6);
        expect(Math.max(...lua)).toBeGreaterThan(R * 0.6);
        return;
      }
      if (ma === 71) {
        // kính đen: tròng che kín con ngươi ở cả mắt gần lẫn mắt xa, tròng gần rộng hơn
        const den0 = diem(mat("down_right", ma), (r) => r === RAMP.GRIP);
        const cau = Math.min(...den0.map((p) => p[1])); // hàng cầu kính vắt ngang cả hai bên
        const den = den0.filter((p) => p[1] > cau).map((p) => p[0]);
        const xaKinh = den.filter((u) => u > R * 0.2).length;
        expect([N(0).length, N(1).length]).toEqual([0, 0]);
        expect(xaKinh).toBeGreaterThan(0);
        expect(den.length - xaKinh).toBeGreaterThan(xaKinh);
        return;
      }
      if (ma === 117) {
        // kính sao: tròng sẫm che kín con ngươi hai bên ở cả hai cột, gọng gần đủ hơn gọng xa
        for (const n of [0, 1]) {
          const kinh = (q: number) => diem(mat("down_right", ma, n), (r) => r === q);
          const [den, gong] = [kinh(RAMP.GRIP), kinh(RAMP.GOLD)];
          const ben = (p: typeof den, xaKia: boolean) => p.filter((q) => q[0] > R * 0.2 === xaKia).length; // prettier-ignore
          expect(N(n).length).toBe(0);
          expect(ben(den, true)).toBeGreaterThan(2);
          expect(ben(den, false)).toBeGreaterThanOrEqual(ben(den, true));
          expect(ben(gong, true)).toBeGreaterThan(2);
          expect(ben(gong, false)).toBeGreaterThan(ben(gong, true)); // sống mũi che cạnh gọng bên xa
        }
        return;
      }
      const [gan, xa] = [N(0).filter((p) => p[0] < R * 0.2), N(0).filter((p) => p[0] > R * 0.2)];
      if (ma === 79) {
        // choáng váng: hai dấu X thay con ngươi, cả hai cột
        for (const n of [0, 1]) {
          const x = diem(mat("down_right", ma, n), (r) => r === RAMP.GRIP).map((p) => p[0]);
          expect(N(n).length).toBe(0);
          expect(x.filter((u) => u < R * 0.2).length).toBe(5);
          expect(x.filter((u) => u > R * 0.2).length).toBeGreaterThanOrEqual(2);
        }
        return;
      }
      if (ma === 125) {
        // bịt mắt ngủ: dải hồng che cả hai mắt, mỗi bên còn thấy mí nhắm trắng, bên gần đủ bốn điểm
        for (const n of [0, 1]) {
          const x = diem(mat("down_right", ma, n), (r, _u, v) => r === RAMP.WHITE && v < R * 0.4).map((p) => p[0]); // prettier-ignore
          const g = x.filter((u) => u < R * 0.2).length;
          expect(N(n).length).toBe(0);
          expect(g).toBeGreaterThanOrEqual(3);
          expect(x.length - g).toBeGreaterThanOrEqual(2);
        }
        return;
      }
      if (ma === 83 || ma === 85 || ma === 121) {
        // mắt tim / mắt đồng tiền / kính trái tim thay con ngươi, cả hai cột; bên gần đủ hình, bên xa bị sống mũi che bớt
        for (const n of [0, 1]) {
          const r0 = ma === 85 ? RAMP.GOLD : RAMP.LIP;
          const x = diem(mat("down_right", ma, n), (r, _u, v) => r === r0 && v < R * 0.4).map((p) => p[0]); // prettier-ignore
          const g = x.filter((u) => u < R * 0.2).length;
          expect(N(n).length).toBe(0);
          expect(g).toBeGreaterThanOrEqual(ma === 85 ? 8 : 6);
          expect(x.length - g).toBeGreaterThanOrEqual(3);
          expect(g).toBeGreaterThanOrEqual(x.length - g);
        }
        return;
      }
      if (ma === 91 || ma === 102) {
        // mắt nhắm tịt > <, mắt cười của mặt nạ sứ: nét sẫm thay con ngươi ở cả hai bên, cả hai cột
        for (const n of [0, 1]) {
          const x = diem(mat("down_right", ma, n), (r, _u, v) => r === RAMP.GRIP && v < R * 0.5).map((p) => p[0]); // prettier-ignore
          const g = x.filter((u) => u < R * 0.2).length;
          expect(N(n).length).toBe(0);
          expect(x.length - g).toBeGreaterThanOrEqual(2);
          expect(g).toBeGreaterThanOrEqual(x.length - g);
        }
        return;
      }
      if (ma === 95) {
        // kính hai màu: tròng đỏ ở mắt gần, tròng lam ở mắt xa, cả hai cột
        for (const n of [0, 1]) {
          const x = (r: number) => diem(mat("down_right", ma, n), (q, _u, v) => q === r && v < R * 0.5).map((p) => p[0]); // prettier-ignore
          expect(N(n).length).toBe(0);
          expect(x(RAMP.LIP).length).toBeGreaterThanOrEqual(2);
          expect(x(RAMP.STEEL).length).toBeGreaterThanOrEqual(1);
          expect(Math.max(...x(RAMP.LIP))).toBeLessThan(Math.min(...x(RAMP.STEEL)));
        }
        return;
      }
      if (ma === 98) {
        // khăn voan đỏ: phủ liền từ mắt gần sang mắt xa, cả hai cột
        for (const n of [0, 1]) {
          const x = diem(mat("down_right", ma, n), (r) => r === RAMP.LIP).map((p) => p[0]);
          expect(N(n).length).toBe(0);
          expect(Math.min(...x)).toBeLessThan(-R * 0.1);
          expect(Math.max(...x)).toBeGreaterThan(R * 0.4);
        }
        return;
      }
      if (ma === 93) {
        // kính lặn: một mặt kính phủ liền từ mắt gần sang mắt xa, cả hai cột
        for (const n of [0, 1]) {
          const x = diem(mat("down_right", ma, n), (r) => r === RAMP.STEEL).map((p) => p[0]);
          expect(N(n).length).toBe(0);
          expect(Math.min(...x)).toBeLessThan(-R * 0.1);
          expect(Math.max(...x)).toBeGreaterThan(R * 0.4);
        }
        return;
      }
      if (ma === 88 || ma === 89 || ma === 90) {
        // kính loá / mắt lửa / mắt khuy thay con ngươi, cả hai cột; bên gần rõ hơn bên xa nhưng bên xa vẫn còn hình
        for (const n of [0, 1]) {
          const x = diem(mat("down_right", ma, n), (r) => r === RAMP.GRIP || r === RAMP.WHITE).map((p) => p[0]); // prettier-ignore
          const g = x.filter((u) => u < R * 0.2).length;
          expect(N(n).length).toBe(0);
          expect(x.length - g).toBeGreaterThanOrEqual(3);
          expect(g).toBeGreaterThanOrEqual(x.length - g);
        }
        return;
      }
      if (ma === 131) {
        // mặt nạ thép: hai đèn vàng thay con ngươi, cả hai cột; đèn bên gần không hẹp hơn đèn bên xa
        for (const n of [0, 1]) {
          const x = diem(mat("down_right", ma, n), (r) => r === RAMP.GOLD).map((p) => p[0]);
          const g = x.filter((u) => u < R * 0.2).length;
          expect(N(n).length).toBe(0);
          expect(x.length - g).toBeGreaterThanOrEqual(1);
          expect(g).toBeGreaterThanOrEqual(x.length - g);
        }
        return;
      }
      if (ma === 82) {
        // hoa che trọn mắt GẦN, mắt xa vẫn mở
        const nhuy = diem(mat("down_right", ma), (r) => r === RAMP.GOLD).map((p) => p[0]);
        expect([gan.length, N(1).length]).toEqual([0, 0]);
        expect(xa.length).toBeGreaterThan(0);
        expect(Math.max(...nhuy)).toBeLessThan(R * 0.2);
        return;
      }
      if (ma === 57) {
        // nháy mắt GẦN: bên gần chỉ còn vòng mi, mắt xa vẫn mở
        const mi = diem(
          mat("down_right", ma),
          (r, u, v) => r === RAMP.HAIR && u < R * 0.2 && v > 0,
        );
        expect([gan.length, N(1).length]).toEqual([0, 0]);
        expect(xa.length).toBeGreaterThan(0);
        expect(mi.length).toBeGreaterThanOrEqual(3);
        return;
      }
      expect(gan.length + xa.length).toBeGreaterThan(0);
      if (ma !== 16 && ma !== 21) expect(gan.length).toBeGreaterThan(0); // 16: bịt mắt gần, 21: mắt gần vàng
      expect(xa.length).toBeGreaterThan(0);
      if (ma !== 16 && ma !== 21) expect(gan.length).toBeGreaterThanOrEqual(xa.length);
      expect(N(1).length).toBe(0);
      // mắt xa chỉ thấy một cột (19: mày trắng rủ ngang hàng mắt; 101, 132, 133, 135, 136, 140, 143, 145, 147, 148, 151, 152, 155, 160, 167, 172, 173, 175, 176, 177, 181, 183, 187, 191, 193, 198, 199, 202: mặt nền hay quầng mắt trắng nên chỉ đếm con ngươi)
      const hang = diem(mat("down_right", ma), (r, u, v) => v === 1.5 && u > R * 0.35 && (r === RAMP.EYE || (![101, 132, 133, 135, 136, 140, 143, 145, 147, 148, 151, 152, 155, 160, 167, 172, 173, 175, 176, 177, 181, 183, 187, 191, 193, 198, 199, 202].includes(ma) && r === RAMP.WHITE))); // prettier-ignore
      if (ma !== 19) expect(hang.length).toBeLessThanOrEqual(1);
    },
  );

  it("nét chỉ có một bên nằm ở mắt GẦN: bịt mắt, mắt vàng, sẹo má", () => {
    const x = (ma: number, r: number) =>
      tb(
        diem(mat("down_right", ma), (q) => q === r),
        0,
      );
    expect(x(16, RAMP.GRIP)).toBeLessThan(0);
    expect(x(21, RAMP.GOLD)).toBeLessThan(0);
    expect(
      tb(
        diem(mat("down_right", 6), (q) => q === RAMP.SKIN),
        0,
      ),
    ).toBeLessThan(0);
  });
});
