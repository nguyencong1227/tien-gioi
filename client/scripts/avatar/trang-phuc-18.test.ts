// Trang phục đợt mười tám (QUYET_DINH_M3 mục 100.4, #2831): y phục 87-90, mũ 58-60, áo choàng 37-38.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc18 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc18, writeTrangPhuc18TuLam } from "./the-trang-phuc-18.mjs";
import { MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5, MA_MU_TP5, MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import { MA_CHOANG_TP6, MA_MU_TP6, MA_OUTFIT_TP6 } from "./trang-phuc-6.mjs";
import { MA_CHOANG_TP7, MA_MU_TP7, MA_OUTFIT_TP7 } from "./trang-phuc-7.mjs";
import { MA_CHOANG_TP8, MA_MU_TP8, MA_OUTFIT_TP8 } from "./trang-phuc-8.mjs";
import { MA_CHOANG_TP9, MA_MU_TP9, MA_OUTFIT_TP9 } from "./trang-phuc-9.mjs";
import { MA_CHOANG_TP10, MA_MU_TP10, MA_OUTFIT_TP10 } from "./trang-phuc-10.mjs";
import { MA_CHOANG_TP11, MA_MU_TP11, MA_OUTFIT_TP11 } from "./trang-phuc-11.mjs";
import { MA_CHOANG_TP12, MA_MU_TP12, MA_OUTFIT_TP12 } from "./trang-phuc-12.mjs";
import { MA_CHOANG_TP13, MA_MU_TP13, MA_OUTFIT_TP13 } from "./trang-phuc-13.mjs";
import { MA_CHOANG_TP14, MA_MU_TP14, MA_OUTFIT_TP14 } from "./trang-phuc-14.mjs";
import { MA_CHOANG_TP15, MA_MU_TP15, MA_OUTFIT_TP15 } from "./trang-phuc-15.mjs";
import { MA_CHOANG_TP16, MA_MU_TP16, MA_OUTFIT_TP16 } from "./trang-phuc-16.mjs";
import { MA_CHOANG_TP17, MA_MU_TP17, MA_OUTFIT_TP17 } from "./trang-phuc-17.mjs";
import * as TP from "./trang-phuc-18.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const CO = SZ.map((s) => [s.id, s] as const);
const GIOI = ["nam", "nu"];
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
const tb = (p: Diem[], i: 0 | 1 = 1) => p.reduce((a, q) => a + q[i], 0) / p.length;
function diem(s: any): Diem[] {
  const o: Diem[] = [];
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) o.push([x, y, s.rgb(x, y)]);
  return o;
}
const lop = (S: any, look: object, g: string, d: string, a = "idle", f = 0, ten = "outfit") =>
  diem(
    (frameLayers(S, { ...(LOOKS as any)[g], ...look }, d, a, f).parts as any)[ten].layer.paint(),
  );
const cua = (p: Diem[], ...r: string[]) => p.filter((q) => r.some((k) => dai(k).includes(q[2])));
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["outfit", TP.OUTFITS_TP18, TP.OUTFITS_TP18_MAU, [87, 88, 89, 90], [...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP18, TP.MU_TP18_MAU, [58, 59, 60], [...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP18, TP.CHOANG_TP18_MAU, [37, 38], [...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
] as const; // prettier-ignore

describe("mã", () => {
  it("nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi món một cặp màu và một id riêng", () => {
    const id: string[] = [];
    for (const [o, bang, mau, ma, cu] of O) {
      expect(Object.keys(bang).map(Number), o).toEqual(ma);
      expect(Object.keys(mau), o).toEqual(Object.keys(bang));
      for (const m of ma) {
        expect(cu, o).not.toContain(String(m));
        expect(COSMETICS.some((c) => c.slot === o && c.code === m)).toBe(false);
      }
      id.push(...Object.values(bang).map((d: any) => d.id));
    }
    expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
  });
});

describe("y phục 87-90", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác áo cũ",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        // so với áo cũ ở khung đầu mỗi động tác, còn mọi khung chỉ xét bốn áo mới cho nhẹ máy
        const cu = [
          ...OUTFIT_BAC,
          ...MA_OUTFIT_KD,
          ...MA_OUTFIT_TP2,
          ...MA_OUTFIT_TP3,
          ...MA_OUTFIT_TP4,
          ...MA_OUTFIT_TP5,
          ...MA_OUTFIT_TP6,
          ...MA_OUTFIT_TP7,
          ...MA_OUTFIT_TP8,
          ...MA_OUTFIT_TP9,
          ...MA_OUTFIT_TP10,
          ...MA_OUTFIT_TP11,
          ...MA_OUTFIT_TP12,
          ...MA_OUTFIT_TP13,
          ...MA_OUTFIT_TP14,
          ...MA_OUTFIT_TP15,
          ...MA_OUTFIT_TP16,
          ...MA_OUTFIT_TP17,
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP18];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP18[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
        });
      });
    },
    60000,
  );

  it.each(CO)("%s: áo dài đứng yên che hài (lộ tối đa 3 điểm), bước đi thì ló mũi hài", (_i, S) => {
    const lo = (m: number, g: string, a: string, f: number) => {
      const o = new Set(lop(S, { outfit: m }, g, "down", a, f).map((q) => q[1] * S.W + q[0]));
      return lop(S, {}, g, "down", a, f, "boots").filter((q) => !o.has(q[1] * S.W + q[0])).length;
    };
    for (const g of GIOI) {
      for (const m of [87, 88, 89, 90]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: bọ rùa / anh đào / hải đăng / hồng hạc", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 5 && Math.abs(q[0] - K.hipC.x) < 9); // prettier-ignore
        const hep = d === "right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const x0 = Math.round(K.hipC.x);
        const duoi = K.waistC.y + 8;
        const cum = (p: Diem[], y: number) => {
          const o = new Set(p.filter((q) => q[1] === y).map((q) => q[0]));
          return [...o].filter((x) => !o.has(x - 1)).length;
        };
        // 87: mai đỏ có sống đen chạy dọc giữa, đốm đen hai bên, đầu đen phía trên mai
        const bo = vay(87).filter((q) => q[1] > duoi);
        const den = cua(bo, "GRIP");
        const mai = cua(bo, "SUB").filter((q) => q[1] >= cao(den));
        expect(mai.length, `${nhan}: mai`).toBeGreaterThanOrEqual(hep ? 57 : 79);
        for (const h of [-1, 1]) expect(den.filter((q) => (q[0] - tb(den, 0)) * h > 1.5 && q[1] > cao(den) + 5).length, `${nhan}: đốm ${h}`).toBeGreaterThanOrEqual(6); // prettier-ignore
        const song = new Map<number, number>();
        for (const q of den) song.set(q[0], (song.get(q[0]) ?? 0) + 1);
        expect(Math.max(...song.values()), `${nhan}: sống`).toBeGreaterThanOrEqual(12);
        // 88: hai quả đỏ rời nhau, mỗi quả một đốm loá, cuống lá sáng phía trên
        const dao = vay(88).filter((q) => q[1] > duoi && q[1] < S.ground - 3 && Math.abs(q[0] - x0) <= 6); // prettier-ignore
        const loa = cua(dao, "WHITE");
        const qua = cua(dao, "SUB");
        expect(loa.length, `${nhan}: loá`).toBeGreaterThanOrEqual(4);
        for (const j of [0, 1, 2]) expect(cum([...qua, ...loa], cao(loa) + j), `${nhan}: hai quả, hàng ${j}`).toBe(2); // prettier-ignore
        expect(qua.length, `${nhan}: quả`).toBeGreaterThanOrEqual(hep ? 32 : 38);
        const la = dao.filter((q) => q[2] === dai("MAIN")[0] && q[1] < cao(loa));
        expect(la.length, `${nhan}: lá`).toBeGreaterThanOrEqual(hep ? 3 : 7);
        // cuống sẫm nối hai quả, không chìm vào màu váy
        expect(cua(dao, "GRIP").filter((q) => q[1] < cao(loa)).length, `${nhan}: cuống`).toBeGreaterThanOrEqual(11); // prettier-ignore
        // 89: phòng đèn vàng dưới mái đỏ, thân sọc trắng đỏ trắng đỏ, sóng trắng dưới cùng, luồng sáng hai bên
        const hai = vay(89);
        const [vang, trang] = [cua(hai, "GOLD"), cua(hai, "WHITE")];
        const cot = hai.filter((q) => Math.abs(q[0] - x0) <= 1 && q[1] > tb(vang)).sort((a, b) => a[1] - b[1]); // prettier-ignore
        const mau = cot.map((q) => (cua([q], "WHITE").length ? "w" : cua([q], "SUB").length ? "s" : "")).join("").replace(/(.)\1+/g, "$1"); // prettier-ignore
        expect(mau, nhan).toContain("wsws");
        expect(vang.length, `${nhan}: đèn`).toBeGreaterThanOrEqual(9);
        if (!hep) for (const h of [-1, 1]) expect(vang.filter((q) => (q[0] - x0) * h > 2).length, `${nhan}: luồng ${h}`).toBeGreaterThanOrEqual(6); // prettier-ignore
        expect(trang.filter((q) => q[1] >= day(trang) - 1).length, `${nhan}: sóng`).toBeGreaterThanOrEqual(5); // prettier-ignore
        // 90: thân hồng tròn, cổ mảnh vươn lên bên trái, dưới thân là chân mảnh
        const hac = cua(vay(90), "SUB").filter((q) => q[1] > duoi && q[1] < S.ground - 2 && Math.abs(q[0] - x0) <= 5); // prettier-ignore
        const be = (y: number) => hac.filter((q) => q[1] === y).length;
        const hang = [...new Set(hac.map((q) => q[1]))].sort((a, b) => a - b);
        const bung = hang.reduce((a, b) => (be(b) > be(a) ? b : a));
        expect(be(bung), `${nhan}: thân`).toBeGreaterThanOrEqual(8);
        const chan = hang.filter((y) => y > bung && be(y) <= 3);
        expect(chan.length, `${nhan}: chân`).toBeGreaterThanOrEqual(1);
        const co = hac.filter((q) => q[1] < bung - 1);
        expect(co.length, `${nhan}: cổ`).toBeGreaterThanOrEqual(9);
        expect(tb(co, 0), nhan).toBeLessThan(tb(hac.filter((q) => q[1] >= bung), 0)); // prettier-ignore
      }
  });
});

describe("mũ 58-60", () => {
  const mu = (S: any, m: string, d: string) => diem(muTile(S, d, m).paint());
  it.each(CO)("%s: không cắt ở mép ô, chỉ màu quy ước, khác mọi mũ cũ, không che mắt", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP", "LIP"].flatMap(dai));
    for (const d of DRAWN_DIRS) {
      const het = [
        ...MA_MU,
        ...MA_MU_TP2,
        ...MA_MU_TP3,
        ...MA_MU_TP4,
        ...MA_MU_TP5,
        ...MA_MU_TP6,
        ...MA_MU_TP7,
        ...MA_MU_TP8,
        ...MA_MU_TP9,
        ...MA_MU_TP10,
        ...MA_MU_TP11,
        ...MA_MU_TP12,
        ...MA_MU_TP13,
        ...MA_MU_TP14,
        ...MA_MU_TP15,
        ...MA_MU_TP16,
        ...MA_MU_TP17,
        ...TP.MA_MU_TP18,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(60);
      for (const m of TP.MA_MU_TP18) {
        const p = mu(S, m, d);
        for (const [x, y, c] of p)
          if (!ok.has(c) || x < 1 || y < 1 || x > T.w - 2 || y > T.h - 2)
            expect.fail(`mũ ${m} ${d} (${x},${y})`);
        const o = new Set(p.map((q) => q[1] * T.w + q[0]));
        if (d !== "up")
          for (const f of MA_MAT)
            for (const [x, y] of cua(diem(matTile(S, d, 0, f).paint()), "EYE"))
              if (o.has(y * T.w + x)) expect.fail(`mũ ${m} che mắt ${f} ${d}`);
      }
    }
  });

  it.each(CO)("%s: nét riêng: gấu túi / bánh vòng / gấu mèo", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP18) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up";
      const T = headTileSize(S);
      const ben = (p: Diem[], s: number) => p.filter((q) => (q[0] + 0.5 - T.ox) * s > 2);
      const phia = d === "right" ? [-1] : [-1, 1];
      // 58: tai to chìa ra ngoài, lòng tai trắng và mũi đen lớn chỉ ở phía trước
      const tui = mu(S, "58", d);
      const rongNhat = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
      if (sau) expect([...cua(tui, "WHITE"), ...cua(tui, "GRIP")], d).toEqual([]);
      else {
        for (const h of phia) expect(ben(cua(tui, "WHITE"), h).length, `${d}: lòng tai ${h}`).toBeGreaterThanOrEqual(2); // prettier-ignore
        expect(cua(tui, "GRIP").length, `${d}: mũi`).toBeGreaterThanOrEqual(6);
      }
      if (d !== "right") expect(rongNhat(tui) - rongNhat(tui.filter((q) => q[1] === day(tui))), `${d}: tai`).toBeGreaterThanOrEqual(6); // prettier-ignore
      // 59: kem màu ở trên, cốt bánh ở dưới, có hạt đường hai màu; lỗ sẫm to, kem bao cả phía trên lỗ
      const vong = mu(S, "59", d);
      const [kem, cot] = [cua(vong, "MAIN"), cua(vong, "SUB")];
      expect(tb(kem), d).toBeLessThan(tb(cot) - 1);
      expect(kem.length, d).toBeGreaterThanOrEqual(26);
      expect(cot.length, d).toBeGreaterThanOrEqual(12);
      for (const c of ["WHITE", "GOLD"]) expect(cua(vong, c).length, `${d}: hạt ${c}`).toBeGreaterThanOrEqual(4); // prettier-ignore
      const lo = kem.filter((q) => q[2] === dai("MAIN")[3] && Math.abs(q[0] + 0.5 - T.ox) < 7 && q[1] <= cao(vong) + 3); // prettier-ignore
      expect(lo.length, `${d}: lỗ`).toBeGreaterThanOrEqual(12);
      expect(cao(lo), `${d}: kem trên lỗ`).toBeGreaterThan(cao(kem));
      // 60: hai tai nhọn vượt đỉnh đầu; mặt nạ sẫm và mõm trắng ở phía trước, sọc ngang sau gáy
      const meo = mu(S, "60", d);
      const nho = meo
        .filter((q) => q[1] <= cao(meo) + 1)
        .map((q) => q[0])
        .sort((a, b) => a - b);
      expect(nho.filter((x, i) => i && x - nho[i - 1]! > 2).length, `${d}: tai`).toBe(d === "right" ? 0 : 1); // prettier-ignore
      const nen = cua(meo, "SUB");
      expect(nen.length, `${d}: mặt nạ`).toBeGreaterThanOrEqual(sau ? 16 : d === "right" ? 6 : 10); // prettier-ignore
      if (sau) expect(new Set(nen.map((q) => q[1])).size, `${d}: sọc`).toBe(3);
      else expect(cua(meo, "WHITE").length, `${d}: mõm`).toBeGreaterThanOrEqual(14);
    }
  });
});

describe("áo choàng 37-38", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới mười bảy",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = [
          "4",
          ...MA_CHOANG_TP3,
          ...MA_CHOANG_TP4,
          ...MA_CHOANG_TP5,
          ...MA_CHOANG_TP6,
          ...MA_CHOANG_TP7,
          ...MA_CHOANG_TP8,
          ...MA_CHOANG_TP9,
          ...MA_CHOANG_TP10,
          ...MA_CHOANG_TP11,
          ...MA_CHOANG_TP12,
          ...MA_CHOANG_TP13,
          ...MA_CHOANG_TP14,
          ...MA_CHOANG_TP15,
          ...MA_CHOANG_TP16,
          ...MA_CHOANG_TP17,
          ...TP.MA_CHOANG_TP18,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(33);
          for (const p of ds.slice(31))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(31))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP18) {
        const p = diem(muTile(S, d, m).paint());
        const o = new Set(p.map((q) => `${q[0]},${q[1]}`));
        for (const [x, y] of p) {
          let ke = -1;
          for (const i of [-1, 0, 1])
            for (const j of [-1, 0, 1]) if (o.has(`${x + i},${y + j}`)) ke++;
          expect(ke, `mũ ${m} ${d} (${x},${y})`).toBeGreaterThan(0);
        }
      }
  });

  it.each(CO)("%s: góc chéo trước: mũi gấu túi và mắt gấu mèo dời về phía quay", (_i, S) => {
    const giua = (m: string, d: string) => tb(cua(diem(muTile(S, d, m).paint()), "GRIP"), 0);
    for (const m of ["58", "60"])
      expect(giua(m, "down_right"), m).toBeGreaterThan(giua(m, "down") + 0.9);
  });

  it.each(CO)("%s: nét riêng: pháo hoa / hổ mang", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      // 37: ba chùm ba màu ở ba chỗ, mỗi chùm toả thưa quanh tâm (không đặc)
      const yen = ch(37).filter((q) => q[2] !== dai("WHITE")[2]);
      const chum = ["GOLD", "SUB", "WHITE"].map((k) => cua(yen, k));
      for (const [i, p] of chum.entries()) expect(p.length, `${g} chùm ${i}`).toBeGreaterThanOrEqual(22); // prettier-ignore
      const [v, hong, tr] = chum as [Diem[], Diem[], Diem[]];
      expect(tb(v, 0), g).toBeLessThan(tb(hong, 0) - 3);
      expect(tb(tr), g).toBeGreaterThan(Math.max(tb(v), tb(hong)) + 3);
      for (const p of chum) {
        const [x, y] = [p.map((q) => q[0]), p.map((q) => q[1])];
        const o = (Math.max(...x) - Math.min(...x) + 1) * (Math.max(...y) - Math.min(...y) + 1);
        expect(o / p.length, g).toBeGreaterThan(1.7);
      }
      // 38: nhìn nghiêng: lưỡi vàng chìa bên trái đầu, một con mắt, bụng trắng ở phía lưỡi, cổ bành rộng hơn đầu nối, thân cuộn rộng nhất ở dưới
      const xa = ch(38);
      const [vay, bung, luoi] = [cua(xa, "SUB"), cua(xa, "WHITE"), cua(xa, "GOLD")];
      expect(vay.length, `${g} thân`).toBeGreaterThanOrEqual(64);
      expect(bung.length, `${g} bụng`).toBeGreaterThanOrEqual(9);
      expect(luoi, `${g} lưỡi`).toHaveLength(4);
      for (const q of luoi) expect(q[0], g).toBeLessThan(Math.min(...bung.map((v) => v[0])));
      expect(new Set(luoi.filter((q) => q[0] === Math.min(...luoi.map((v) => v[0]))).map((q) => q[1])).size, g).toBe(2); // prettier-ignore
      const co = vay.filter((q) => q[1] >= Math.min(...bung.map((v) => v[1])) && q[1] <= day(bung));
      expect(tb(bung, 0), g).toBeLessThan(tb(co, 0));
      const be = (y: number) => vay.filter((q) => q[1] === y).length;
      const hang = [...new Set(vay.map((q) => q[1]))];
      expect(be(day(vay) - 2), g).toBeGreaterThanOrEqual(Math.max(...hang.filter((y) => y < day(bung)).map(be)) + 4); // prettier-ignore
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-18-"));
    try {
      writeTrangPhuc18(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-18/${S.id}`)]; // prettier-ignore
        const ds = fs.readdirSync(a).sort();
        expect(ds).toHaveLength(3 + 2 * (4 + 2));
        expect(fs.readdirSync(b).sort()).toEqual(ds);
        for (const f of ds) {
          expect(
            fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
            `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
          ).toBe(true);
          expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(false);
        }
      }
      writeTrangPhuc18TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc18() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-87", "YP-88", "YP-89", "YP-90", "MU-58", "MU-59", "MU-60", "AC-37", "AC-38",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-18.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
