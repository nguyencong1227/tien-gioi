import { BLOCKING, getMap, T } from "@tien-gioi/shared";
import { beforeAll, describe, expect, it } from "vitest";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { BO_CUC } from "./bo-cuc";
import { LOAI, luoiGame, MUON, xepDo } from "./dat-do-rong";
import type { Do } from "./do-lac-ha-rong";
import { kiemBoCuc } from "./kiem";
import { AM_SUONG_RONG } from "./phac-am-suong-rong";
import { HAC_PHONG_RONG } from "./phac-hac-phong-rong";
import { bau } from "./phac-han-giao";
import { CAU, CHO, HO_LAM_HAI_RONG, PHU } from "./phac-ho-lam-hai-rong";
import { CUON } from "./do-ma-xa-hoang.mjs";
import { DUONG, LANG, MA_XA_HOANG_RONG, RUONG } from "./phac-ma-xa-hoang-rong";
import { buocTuTram, luoi, toiDuong } from "./phac-rong";
import { vatKhu } from "./vat-khu";

describe.each([HAC_PHONG_RONG, AM_SUONG_RONG, HO_LAM_HAI_RONG, MA_XA_HOANG_RONG])(
  "đồ cảnh đặt trên bản phác $id (KC-58, KC-59, KC-67, KC-68)",
  (p) => {
    const [W] = p.moi;
    const g = luoi(p);
    const { do: ds, chan, hong } = xepDo(p, g);

    it("món nào cũng có chỗ, cách chỗ muốn đặt không quá 6 ô, chạy lại ra y hệt", () => {
      expect(hong).toEqual([]);
      const cuoi = ds.slice(-MUON[p.id]!.length);
      for (const [i, [ten, , [x, y]]] of MUON[p.id]!.entries()) {
        expect(cuoi[i]![0]).toBe(ten);
        expect(Math.hypot(cuoi[i]![2][0] - x, cuoi[i]![2][1] - y), `${ten} ${x},${y}`).toBeLessThanOrEqual(6); // prettier-ignore
      }
      expect(xepDo(p, g).do).toEqual(ds);
    });

    it("không đè lên đường; đồ dưới nước nằm gọn trong nước; chân không đè nhau", () => {
      let o = 0;
      for (const [ten, , [x, y]] of ds)
        for (const [l, r, s] of LOAI[ten].chan)
          for (let b = 1; b <= s; b++)
            for (let a = 0; a < r; a++, o++) {
              const t = g[(y - b) * W + Math.round(x + l) + a];
              // sạp và hàng bày trên đất nện của sân chợ, không lấn lối lát; món khác không đè đường
              if (LOAI[ten].nen === "san") {
                expect(t, `${ten} ${x},${y}`).toBe(T.Dirt);
                expect(bau(x + l + a + 0.5, y - b + 0.5, ...CHO), `${ten} ${x},${y}`).toBeLessThan(
                  1,
                );
              } else if (LOAI[ten].nen === "kho") {
                // bày được trên sân đất, nhưng không trên lối đi, không dưới nước hay trong đá
                const [u, v] = [Math.round(x + l) + a + 0.5, y - b + 0.5];
                expect(toiDuong(u, v, DUONG), `${ten} ${x},${y}`).toBeGreaterThanOrEqual(1.35);
                expect([T.Water, T.Rock], `${ten} ${x},${y}`).not.toContain(t);
              } else expect(t, `${ten} ${x},${y}`).not.toBe(T.Dirt);
              if (LOAI[ten].nen === "nuoc") expect(t, `${ten} ${x},${y}`).toBe(T.Water);
            }
      expect(chan.reduce((n, c) => n + c, 0)).toBe(o);
    });

    it("tính cả chân đồ cảnh: vẫn đi bộ từ trạm tới mọi khu, mọi điểm dịch chuyển; không ngăn ra vùng kín", () => {
      const c = g.slice();
      for (const [i, v] of chan.entries()) if (v) c[i] = T.Rock;
      const buoc = buocTuTram(p, c);
      for (const [ten, [x, y]] of [...p.khu, ...p.dichChuyen])
        expect(buoc[Math.floor(y) * W + Math.floor(x)], ten).toBeGreaterThanOrEqual(0);
      const thoang = [...c.keys()].filter((i) => !BLOCKING.has(c[i]!));
      expect(thoang.filter((i) => buoc[i]! >= 0).length / thoang.length).toBeGreaterThan(0.975);
    });
  },
);

it("Khe Gió Hú: mỗi sườn là một dải liền không hở, hai bên đường đều có; quanh sườn không còn đá cuội", () => {
  const khe = xepDo(HAC_PHONG_RONG).do.filter(([t]) => t.startsWith("khe_"));
  const suon = Map.groupBy(khe, ([, , [x]]) => x);
  expect([...suon.keys()].sort()).toEqual([150, 171, 184]); // đường chạy ở cột 155 tới 163
  const g = luoiGame(HAC_PHONG_RONG);
  for (const [x, ds] of suon) {
    expect([ds[0]![0], ds.at(-1)![0]]).toEqual(["khe_3", "khe_1"]);
    for (const [k, [ten, , [, y]]] of ds.entries()) {
      if (k) expect(ds[k - 1]![2][1] - y).toBe(LOAI[ten].chan[0]![2]);
      for (let b = -9; b < 2; b++)
        for (let a = -6; a < 6; a++)
          expect(g[(y + b) * 192 + x + a], `${x + a},${y + b}`).not.toBe(T.Rock);
    }
  }
});

it("chừa cây: quanh chân mọi món một ô, phía trước hai ô", () => {
  const { do: ds, don } = xepDo(HAC_PHONG_RONG);
  for (const [ten, , [x, y]] of ds)
    for (const [l, r] of LOAI[ten].chan.length ? LOAI[ten].chan : [[0, 1]])
      for (let a = -1; a <= r!; a++)
        for (const b of [-2, 0, 1]) {
          const i = (y + b) * 192 + Math.floor(LOAI[ten].chan.length ? Math.round(x + l!) : x) + a;
          expect(don[i], `${ten} ${x},${y} ô ${a},${b}`).toBe(1);
        }
});

it("Ghềnh Sương: dưới chân thác là nước, sau lưng thác là vách đá", () => {
  const g = luoi(AM_SUONG_RONG);
  const [, , [x, y]] = xepDo(AM_SUONG_RONG, g).do.find(([t]) => t === "thac")!;
  const o = (a: number, b: number) => g[(y + b) * 192 + Math.floor(x) + a];
  for (const a of [-1, 0, 1]) {
    expect(o(a, 1)).toBe(T.Water);
    expect(o(a, -5)).toBe(T.Rock);
  }
});

it("Rừng Đước Ngập: cả hàng rễ của mọi đước tổ nằm trong nước", () => {
  const g = luoi(AM_SUONG_RONG);
  const duoc = xepDo(AM_SUONG_RONG, g).do.filter(([t]) => t === "duoc_to");
  expect(duoc.length).toBe(4);
  for (const [, , [x, y]] of duoc)
    for (let a = -4; a < 4; a++) expect(g[(y - 1) * 192 + x + a], `${x},${y}`).toBe(T.Water);
});

describe("Hồ Lâm Hải: cầu, phủ, động (KC-67)", () => {
  const p = HO_LAM_HAI_RONG;
  const g = luoi(p);
  const { do: ds, chan } = xepDo(p, g);
  const c = g.slice();
  for (const [i, v] of chan.entries()) if (v) c[i] = T.Rock;
  const buoc = buocTuTram(p, c);
  const o = (x: number, y: number) => y * 192 + x;

  it("cầu rộng đúng 2 ô: mặt cầu đi được suốt nhịp, sát hai mép là nước, bờ hoặc lan can", () => {
    for (const [x, y, dai] of CAU)
      for (let a = x; a < x + dai; a++) {
        for (const b of [y, y + 1]) expect(buoc[o(a, b)], `${a},${b}`).toBeGreaterThan(0);
        if (a > x + 2 && a < x + dai - 3)
          for (const b of [y - 1, y + 2]) expect(BLOCKING.has(c[o(a, b)]!), `${a},${b}`).toBe(true);
      }
  });

  it("Phủ Vô Chủ: tường kín, chỉ vào được qua lòng cổng bắc 4 ô và quãng đổ 2 ô phía nam", () => {
    const { x, y, w, h } = PHU;
    const ho: string[] = [];
    for (let a = x; a < x + w; a++)
      for (const b of [y, y + h - 1]) if (!chan[o(a, b)]) ho.push(`${a},${b}`);
    for (let b = y; b < y + h; b++)
      for (const a of [x, x + w - 1]) if (!chan[o(a, b)]) ho.push(`${a},${b}`);
    expect(ho.sort()).toEqual(["94,138", "95,138", "95,158", "96,138", "96,158", "97,138"]);
  });

  it("đường dẫn tới tận phong mẹ và đài chín đuôi; trước cửa động nào cũng đứng được", () => {
    for (const ten of ["phong_me", "dai_cuu_vi"]) {
      const [, , [x, y]] = ds.find(([t]) => t === ten)!;
      let gan = Infinity;
      for (const [i, t] of g.entries()) if (t === T.Dirt && buoc[i]! > 0) gan = Math.min(gan, Math.hypot((i % 192) - x, Math.floor(i / 192) - y)); // prettier-ignore
      expect(gan, ten).toBeLessThan(5);
    }
    // đường dừng trước mặt đài, không phải sau lưng
    const [, , [dx, dy]] = ds.find(([t]) => t === "dai_cuu_vi")!;
    expect([2, 3].map((b) => g[o(dx, dy + b)])).toEqual([T.Dirt, T.Dirt]);
    const cua = ds.filter(([t]) => t === "cua_dong");
    expect(cua).toHaveLength(5);
    for (const [, , [x, y]] of cua)
      expect(buoc[o(Math.floor(x), y)], `${x},${y}`).toBeGreaterThan(0);
  });
});

describe("Ma Xà Hoang: rắn cuộn, làng, cầu cụt (KC-68)", () => {
  const p = MA_XA_HOANG_RONG;
  const g = luoi(p);
  const { do: ds, chan } = xepDo(p, g);
  const c = g.slice();
  for (const [i, v] of chan.entries()) if (v) c[i] = T.Rock;
  const buoc = buocTuTram(p, c);
  const o = (x: number, y: number) => Math.floor(y) * 192 + Math.floor(x);

  it("vào lòng Cổ Miếu chỉ qua miệng rắn: bịt lòng miệng thì cả trong vòng không tới được", () => {
    const [, , [mx, my]] = ds.find(([t]) => t === "dau_ran")!;
    const [tx, ty] = CUON.tam;
    expect(buoc[o(tx!, ty! + 2)]).toBeGreaterThan(0);
    const bit = c.slice();
    for (let a = -2; a < 2; a++) bit[o(mx + a, my - 1)] = T.Rock;
    expect(buocTuTram(p, bit)[o(tx!, ty! + 2)]).toBe(-1);
  });

  it("thân rắn liền: khúc nào cũng nằm trên vòng đá, không ô đá nào của vòng hở ra ngoài hình", () => {
    const phu = new Set<number>();
    for (const [ten, i, [x, y]] of ds) {
      if (ten !== "khuc_cuon") continue;
      const h = LOAI[ten].ve(i);
      let da = 0;
      for (let b = 0; b < h.h; b++)
        for (let a = 0; a < h.w; a++) {
          if (!h.dac(a, b)) continue;
          const k = o(x + (a - h.w / 2) / 16, y + (b - h.h) / 16);
          phu.add(k);
          if (g[k] === T.Rock) da++;
        }
      expect(da / (h.w * h.h), `khúc ${i}`).toBeGreaterThan(0.2);
    }
    const [tx, ty] = CUON.tam;
    const ho = [...g.keys()].filter((i) => g[i] === T.Rock && Math.hypot((i % 192) - tx!, Math.floor(i / 192) - ty!) < 21 && !phu.has(i)); // prettier-ignore
    expect(ho.map((i) => `${i % 192},${Math.floor(i / 192)}`)).toEqual([]);
  });

  it("ruộng làng và một ô quanh ruộng không có cây", () => {
    const cay: string[] = [];
    for (let y = RUONG.y - 1; y <= RUONG.y + RUONG.h; y++)
      for (let x = RUONG.x - 1; x <= RUONG.x + RUONG.w; x++)
        if (g[o(x, y)] === T.Tree) cay.push(`${x},${y}`);
    expect(cay).toEqual([]);
  });

  it("thân rắn liền vào cổ: mút ngoài nằm gọn dưới bệ chân trái của đầu rắn, không hở hàng nào", () => {
    const [dx, dy] = CUON.dau_ran;
    const giap = ds.filter(([t, i, [x, y]]) => t === "khuc_cuon" && x < dx! && Math.abs(y - LOAI[t].ve(i).h / 16 - dy!) < 0.5); // prettier-ignore
    expect(giap).toHaveLength(1);
    const [, i, [x]] = giap[0]!;
    const h = LOAI.khuc_cuon.ve(i);
    const cot = Array.from({ length: h.w }, (_, a) => a).filter((a) => h.dac(a, 0));
    const giua = x + ((cot[0]! + cot.at(-1)! + 1) / 2 - h.w / 2) / 16;
    expect(Math.abs(giua - (dx! - 46 / 16))).toBeLessThan(0.25);
    expect(cot.length / 16).toBeGreaterThan(2);
    expect(cot.length / 16).toBeLessThan(3.1);
  });

  it("lòng miệng rắn trống: không mẩu thân nào ló ra giữa hai chân đầu rắn", () => {
    const [dx, dy] = CUON.dau_ran;
    const dau = LOAI.dau_ran.ve(1);
    const lo: string[] = [];
    for (const [t, i, [x, y]] of ds) {
      if (t !== "khuc_cuon") continue;
      const h = LOAI[t].ve(i);
      for (let b = 0; b < h.h; b++)
        for (let a = 0; a < h.w; a++) {
          if (!h.dac(a, b)) continue;
          const [u, v] = [Math.round((x - dx!) * 16 - h.w / 2) + a, Math.round((y - dy!) * 16 - h.h) + b]; // prettier-ignore
          if (Math.abs(u) < 46 && v >= -75 && v < -5 && !dau.dac(u + dau.w / 2, v + dau.h)) lo.push(`${u},${v}`); // prettier-ignore
        }
    }
    expect(lo).toEqual([]);
  });

  it("đi qua được lòng cổng làng; đủ bốn nhà và miếu trong làng; cầu cụt một đầu bờ, một đầu nước", () => {
    const [, , [x, y]] = ds.find(([t]) => t === "cong_lang")!;
    for (let a = -2; a < 2; a++) expect(buoc[o(x + a, y - 1)], `${a}`).toBeGreaterThan(0);
    const nha = ds.filter(([t]) => t === "nha_ran" || t === "mieu_lang");
    expect(nha).toHaveLength(5);
    for (const [, , [u, v]] of nha) expect(bau(u, v, ...LANG), `${u},${v}`).toBeLessThan(1.2);
    const cau = ds.filter(([t]) => t.startsWith("cau_van"));
    expect(cau).toHaveLength(5);
    for (const [t, , [u, v]] of cau) {
      const r = t === "cau_van" ? 2.5 : 2;
      const nuoc = [u - r, u + r].filter((a) => g[o(a, v - 0.5)] === T.Water);
      expect(nuoc, `${t} ${u},${v}`).toHaveLength(1);
    }
  });
});

describe.each([HAC_PHONG_RONG, AM_SUONG_RONG].map((p) => [p.id, p] as const))(
  "%s mở rộng trong game (mục 144)",
  (id, p) => {
    beforeAll(() => void adoptTiledMapFiles());
    const bc = BO_CUC.find((b) => b.map === id)!;

    it("tệp của game đúng bằng bản phác đã dọn cây; ô chặn của đồ cảnh có đủ trong `walls`", () => {
      const m = getMap(id)!;
      expect([m.def.w, m.def.h]).toEqual(p.moi);
      const g = luoiGame(p);
      const [cw, ch] = p.cu;
      const lech = [...g.keys()].filter((i) => (i % m.def.w >= cw || i >= ch * m.def.w) && g[i] !== m.tiles[i]); // prettier-ignore
      expect(lech).toEqual([]);
      const { do: ds, chan } = xepDo(p);
      expect(bc.ngoai).toHaveLength(ds.length);
      for (const [i, v] of chan.entries())
      if (v) expect(m.circleBlocked(((i % m.def.w) + 0.5) * 32, (Math.floor(i / m.def.w) + 0.5) * 32, 4), `ô ${i}`).toBe(true); // prettier-ignore
    });

    it("không cây nào che trụ dịch chuyển; qua bộ kiểm bố cục", () => {
      const m = getMap(id)!;
      for (const [ten, [x, y]] of p.dichChuyen.slice(1))
        for (let b = -1; b <= 2; b++)
          for (let a = -2; a <= 2; a++)
            expect(
              m.tiles[(Math.floor(y) + b) * m.def.w + Math.floor(x) + a],
              `${ten} ${a},${b}`,
            ).not.toBe(T.Tree);
      expect(kiemBoCuc(bc)).toEqual([]);
    });
  },
);

describe("Hắc Phong: đồ cảnh đặt đúng chỗ (mục 144)", () => {
  beforeAll(() => void adoptTiledMapFiles());
  const bc = BO_CUC.find((b) => b.map === "hac_phong")!;

  it("bộ kiểm bắt được lau sậy lên cạn và sườn khe xuống nước", () => {
    const lau = bc.ngoai!.find(([t]) => t === "kc_lau_say")!;
    const vach = bc.ngoai!.find(([t]) => t === "kc_khe_3")!;
    const sai = { ...bc, ngoai: [["kc_lau_say", vach[1], vach[2]], ["kc_khe_3", lau[1], lau[2]]] as Do[] }; // prettier-ignore
    const loi = kiemBoCuc(sai).filter((l) => l.includes("nước"));
    expect(loi).toEqual([
      expect.stringContaining("không ở dưới nước"),
      expect.stringContaining("rơi xuống nước"),
    ]);
    expect(kiemBoCuc(bc)).toEqual([]);
  });

  it("cửa đá: mỗi chân một bóng, lòng cửa không có bóng", () => {
    const cua = vatKhu(bc).find((v) => v.v === "kc_cua_da")!;
    expect(cua.bong![0] + cua.bong![2]).toBeLessThan(cua.x - 32);
    expect(cua.bong2![0] - cua.bong2![2]).toBeGreaterThan(cua.x + 32);
  });
});
