// Trang phục đợt mười (QUYET_DINH_M3 mục 100.4, #2831): y phục 55-58, mũ 34-36, áo choàng 21-22.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc10 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc10, writeTrangPhuc10TuLam } from "./the-trang-phuc-10.mjs";
import { MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5, MA_MU_TP5, MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import { MA_CHOANG_TP6, MA_MU_TP6, MA_OUTFIT_TP6 } from "./trang-phuc-6.mjs";
import { MA_CHOANG_TP7, MA_MU_TP7, MA_OUTFIT_TP7 } from "./trang-phuc-7.mjs";
import { MA_CHOANG_TP8, MA_MU_TP8, MA_OUTFIT_TP8 } from "./trang-phuc-8.mjs";
import { MA_CHOANG_TP9, MA_MU_TP9, MA_OUTFIT_TP9 } from "./trang-phuc-9.mjs";
import * as TP from "./trang-phuc-10.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const CO = SZ.map((s) => [s.id, s] as const);
const GIOI = ["nam", "nu"];
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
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
  ["outfit", TP.OUTFITS_TP10, TP.OUTFITS_TP10_MAU, [55, 56, 57, 58], [...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP10, TP.MU_TP10_MAU, [34, 35, 36], [...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP10, TP.CHOANG_TP10_MAU, [21, 22], [...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 55-58", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP10];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP10[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [55, 56, 57, 58]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: tổ ong / hướng dương / mặt thú / đom đóm", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 3 && Math.abs(q[0] - K.hipC.x) < 12); // prettier-ignore
        const tb = (p: Diem[]) => p.reduce((a, q) => a + q[1], 0) / p.length;
        // 55: ô vàng nhiều hơn viền sáp; mật màu phụ ở nửa trên, trừ gấu
        const ong = vay(55);
        const mat = cua(ong, "SUB").filter((q) => q[1] < day(ong) - 3);
        expect(cua(ong, "GOLD").length, nhan).toBeGreaterThan(cua(ong, "MAIN").length);
        expect(mat.length, nhan).toBeGreaterThanOrEqual(12);
        expect(tb(mat), nhan).toBeLessThan(tb(cua(ong, "GOLD")));
        // 56: nhuỵ sẫm nằm lọt giữa cánh vàng, cuống lá màu phụ
        const hoa = vay(56);
        expect(cua(hoa, "GRIP").length, nhan).toBeGreaterThanOrEqual(d === "right" ? 5 : 12);
        expect(cua(hoa, "GOLD").length, nhan).toBeGreaterThan(cua(hoa, "GRIP").length);
        expect(cua(hoa, "SUB").length, nhan).toBeGreaterThanOrEqual(10);
        // 57: hàng nanh trắng nằm dưới mắt vàng, cùng ở giữa vạt
        const thu = vay(57);
        const nanh = cua(thu, "WHITE");
        expect(new Set(nanh.map((q) => q[0])).size, nhan).toBeGreaterThanOrEqual(2);
        expect(new Set(nanh.map((q) => q[1])).size, nhan).toBe(1);
        const vang = cua(thu, "GOLD").filter((q) => Math.abs(q[0] + 0.5 - K.hipC.x) < 6 && q[1] < nanh[0]![1]); // prettier-ignore
        expect(vang.length, nhan).toBeGreaterThanOrEqual(6);
        // 58: đốm sáng thưa trên nền tối; lau màu phụ chỉ ở nửa dưới
        const dom = vay(58);
        const sao = cua(dom, "WHITE", "GOLD");
        expect(sao.length, nhan).toBeGreaterThanOrEqual(8); // mỗi con đom đóm bốn điểm
        expect(sao.length, nhan).toBeLessThan(dom.length * 0.2);
        const duoi = dom.filter((q) => q[1] > day(dom) - 3);
        expect(cua(duoi, "SUB").length, nhan).toBeGreaterThan(duoi.length * 0.3);
      }
  });
});

describe("mũ 34-36", () => {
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
        ...TP.MA_MU_TP10,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(36);
      for (const m of TP.MA_MU_TP10) {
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

  it.each(CO)("%s: nét riêng: đầu lân / ốc biển / lồng đèn", (_i, S) => {
    const T = headTileSize(S);
    const R = S.headR;
    const X = (q: Diem) => q[0] + 0.5 - T.ox;
    const rong = (p: Diem[]) => Math.max(...p.map(X)) - Math.min(...p.map(X));
    const tb = (p: Diem[]) => p.reduce((a, q) => a + X(q), 0) / p.length;
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP10) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      // 34: viền lông trắng ngang trán gần kín bề rộng mũ, sừng vàng cao nhất
      const lan = mu(S, "34", d);
      const long_ = cua(lan, "WHITE").filter((q) => q[1] >= T.oy - R);
      expect(new Set(long_.map((q) => q[0])).size, d).toBeGreaterThanOrEqual(R * 1.6);
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      expect(cao(cua(lan, "GOLD")), d).toBeLessThan(cao(cua(lan, "MAIN")) + 1);
      // 35: chóp hẹp lệch một bên (nhìn sau thì đổi bên), miệng rộng, ngọc trai ở mép dưới
      const oc = mu(S, "35", d);
      const y0 = cao(oc);
      const chop = oc.filter((q) => q[1] < y0 + 3);
      expect(rong(chop), d).toBeLessThan(R * 1.1);
      expect(rong(oc), d).toBeGreaterThan(R * 1.8);
      expect(tb(chop) * (d === "up" || d === "up_right" ? -1 : 1), d).toBeGreaterThan(0.5);
      expect(Math.min(...cua(oc, "WHITE").map((q) => q[1])), d).toBeGreaterThan(day(oc) - 4);
      // 36: thân đèn phình giữa, nan màu phụ, vành vàng ở cả trên lẫn dưới
      const den = mu(S, "36", d).filter((q) => q[1] < T.oy - R * 0.5);
      const than = [...cua(den, "MAIN"), ...cua(den, "SUB")];
      expect(new Set(cua(den, "SUB").map((q) => q[0])).size, d).toBeGreaterThanOrEqual(4);
      const vang = cua(den, "GOLD").map((q) => q[1]);
      const giua = than.reduce((a, q) => a + q[1], 0) / than.length;
      expect(vang.filter((y) => y < giua - 1).length, d).toBeGreaterThanOrEqual(3);
      expect(vang.filter((y) => y > giua + 1).length, d).toBeGreaterThanOrEqual(3);
    }
    // mặt lân nhìn thẳng: hai con ngươi cân hai bên, miệng sẫm rộng nằm dưới mắt
    const net = cua(mu(S, "34", "down"), "GRIP");
    const ngang = (y: number) => net.filter((q) => q[1] === y).map(X);
    const [mat, mieng] = [ngang(Math.min(...net.map((q) => q[1]))), ngang(day(net))];
    expect(mat).toHaveLength(2);
    expect(mat[0]! + mat[1]!).toBeCloseTo(0, 5);
    expect(mieng.length).toBeGreaterThanOrEqual(6);
    // mắt lân chỉ thấy từ phía trước
    for (const d of ["down", "right", "down_right"]) expect(cua(mu(S, "34", d), "GRIP").length, d).toBeGreaterThanOrEqual(1); // prettier-ignore
    for (const d of ["up", "up_right"]) expect(cua(mu(S, "34", d), "GRIP").length, d).toBe(0);
  });
});

describe("áo choàng 21-22", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới chín",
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
          ...TP.MA_CHOANG_TP10,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(17);
          for (const p of ds.slice(15))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(15))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: nét riêng: ba phi kiếm / kính lưu ly", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
      // 21: ngang tầm lưỡi có ba vệt trắng tách nhau: trái, giữa, phải; mũi chúc xuống nên chắn vàng ở TRÊN lưỡi
      const kiem = cua(ch(21), "WHITE");
      const ba = [...new Set(kiem.map((q) => q[1]))].some((y) => {
        const x = kiem.filter((q) => q[1] === y).map((q) => q[0]).sort((a, b) => a - b); // prettier-ignore
        return x.filter((v, i) => !i || v > x[i - 1]! + 1).length === 3;
      });
      expect(ba, g).toBe(true);
      expect(day(cua(ch(21), "GOLD")), g).toBeLessThan(day(kiem) - 4);
      // tóc dài che nửa lưng trên: cả ba lưỡi phải nằm ở nửa dưới áo choàng
      const giua = (J.shC.y + day(ch(21))) / 2;
      expect(kiem.filter((q) => q[1] < giua).length, g).toBeLessThan(kiem.length * 0.2);
      // 22: bốn màu kính đều có mặt, nẹp chì sẫm chạy khắp nhưng không lấn quá nửa
      const kinh = ch(22).filter((q) => q[1] > J.shC.y + 3);
      for (const r of ["MAIN", "SUB", "GOLD", "WHITE"])
        expect(cua(kinh, r).length, `${g} ${r}`).toBeGreaterThan(kinh.length * 0.05);
      const nep = cua(kinh, "GRIP").length;
      expect(nep, g).toBeGreaterThan(kinh.length * 0.15);
      expect(nep, g).toBeLessThan(kinh.length * 0.5);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-10-"));
    try {
      writeTrangPhuc10(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-10/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc10TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc10() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-55", "YP-56", "YP-57", "YP-58", "MU-34", "MU-35", "MU-36", "AC-21", "AC-22",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-10.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
