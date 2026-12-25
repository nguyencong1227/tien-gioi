// Trang phục đợt bảy (QUYET_DINH_M3 mục 100.4, #2831): y phục 43-46, mũ 25-27, áo choàng 15-16.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc7 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc7, writeTrangPhuc7TuLam } from "./the-trang-phuc-7.mjs";
import { MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5, MA_MU_TP5, MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import { MA_CHOANG_TP6, MA_MU_TP6, MA_OUTFIT_TP6 } from "./trang-phuc-6.mjs";
import * as TP from "./trang-phuc-7.mjs";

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
  ["outfit", TP.OUTFITS_TP7, TP.OUTFITS_TP7_MAU, [43, 44, 45, 46], [...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP7, TP.MU_TP7_MAU, [25, 26, 27], [...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP7, TP.CHOANG_TP7_MAU, [15, 16], [...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 43-46", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác áo cũ",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ma = [
          ...OUTFIT_BAC,
          ...MA_OUTFIT_KD,
          ...MA_OUTFIT_TP2,
          ...MA_OUTFIT_TP3,
          ...MA_OUTFIT_TP4,
          ...MA_OUTFIT_TP5,
          ...MA_OUTFIT_TP6,
          ...TP.MA_OUTFIT_TP7,
        ];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP7[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [44, 45, 46]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
      // áo ngắn: hài thấy rõ
      for (const m of [43]) expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeGreaterThan(12);
    }
  });

  it.each(CO)("%s: nét riêng: khe dung nham / chùm tử đằng / lông quạ / phiến ngọc", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const ao = (m: number) => lop(S, { outfit: m }, g, d);
        const vay = (m: number) => ao(m).filter((q) => q[1] > K.waistC.y + 3);
        const sac = (p: Diem[], r: string, t: number) => p.filter((q) => q[2] === dai(r)[t]);
        // 43: đá tối chiếm phần lớn, khe cam có cả ở thân lẫn vạt, lõi vàng
        const da = ao(43);
        expect(cua(da, "MAIN").length, nhan).toBeGreaterThan(cua(da, "SUB").length);
        for (const p of [vay(43), da.filter((q) => q[1] < K.waistC.y - 1)]) expect(cua(p, "SUB").length, nhan).toBeGreaterThanOrEqual(8); // prettier-ignore
        expect(cua(da, "GOLD").length, nhan).toBeGreaterThanOrEqual(3);
        // 44: chùm hoa tím rủ trên nền sáng, có cánh trắng; nền vẫn còn nhiều
        const hoa = vay(44).filter((q) => q[1] < day(vay(44)) - 3);
        expect(cua(hoa, "SUB").length, nhan).toBeGreaterThanOrEqual(25);
        expect(sac(hoa, "WHITE", 0).length, nhan).toBeGreaterThanOrEqual(2);
        expect(cua(hoa, "MAIN").length, nhan).toBeGreaterThanOrEqual(25);
        // 45: mép lông màu phụ rải đều trên và dưới vạt; gấu có chót bạc
        const cao = day(vay(45)) - K.waistC.y;
        const mep = cua(ao(45), "SUB");
        for (const [a, b] of [[0.2, 0.5], [0.5, 0.85]] as const) expect(mep.filter((q) => q[1] >= K.waistC.y + a * cao && q[1] < K.waistC.y + b * cao).length, nhan).toBeGreaterThanOrEqual(6); // prettier-ignore
        const bac = cua(vay(45), "WHITE");
        expect(bac.length, nhan).toBeGreaterThanOrEqual(4);
        expect(Math.min(...bac.map((q) => q[1])), nhan).toBeGreaterThan(day(vay(45)) - 9);
        // 46: chỉ vàng thành nhiều cột, bóng sáng góc phiến, gấu vàng (tay áo che bớt vạt nên có hướng chỉ còn hai cột)
        const ngoc = vay(46);
        expect(new Set(cua(ngoc, "GOLD").filter((q) => q[1] < day(ngoc) - 3).map((q) => q[0])).size, nhan).toBeGreaterThanOrEqual(2); // prettier-ignore
        expect(cua(ngoc, "WHITE").length, nhan).toBeGreaterThanOrEqual(4);
      }
  });
});

describe("mũ 25-27", () => {
  const mu = (S: any, m: string, d: string) => diem(muTile(S, d, m).paint());
  it.each(CO)("%s: không cắt ở mép ô, chỉ màu quy ước, khác mọi mũ cũ, không che mắt", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "LIP"].flatMap(dai));
    for (const d of DRAWN_DIRS) {
      const het = [
        ...MA_MU,
        ...MA_MU_TP2,
        ...MA_MU_TP3,
        ...MA_MU_TP4,
        ...MA_MU_TP5,
        ...MA_MU_TP6,
        ...TP.MA_MU_TP7,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(27);
      for (const m of TP.MA_MU_TP7) {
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

  it.each(CO)("%s: nét riêng: gai băng / tai gấu trúc / hai tầng mái tháp", (_i, S) => {
    const T = headTileSize(S);
    const R = S.headR;
    const X = (q: Diem) => q[0] + 0.5 - T.ox;
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP7) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      // 25: mép trên lởm chởm, có mặt sáng trắng lẫn cạnh tối
      const bang = mu(S, "25", d);
      const cot = new Map<number, number>();
      for (const [x, y] of bang) cot.set(x, Math.min(cot.get(x) ?? 99, y));
      const tren = [...cot].sort((a, b) => a[0] - b[0]).map((q) => q[1]);
      const doi = tren.slice(1).map((y, i) => Math.sign(y - tren[i]!)).filter(Boolean); // prettier-ignore
      expect(doi.filter((v, i) => i > 0 && v !== doi[i - 1]).length, d).toBeGreaterThanOrEqual(4);
      expect(cua(bang, "WHITE").length, d).toBeGreaterThanOrEqual(8);
      // 27: mái đỏ trên thân nâu, chóp và đầu mái vàng; mái rộng hơn thân
      const thap = mu(S, "27", d);
      const rong = (p: Diem[]) => Math.max(...p.map(X)) - Math.min(...p.map(X));
      expect(rong(thap), d).toBeGreaterThan(R * 2.5);
      expect(cua(thap, "GOLD").filter((q) => Math.abs(X(q)) > R * 1.2).length, d).toBeGreaterThanOrEqual(4); // prettier-ignore
    }
    // 26: hai tai đen tách nhau trên vòm trắng; mặt gấu chỉ ở phía trước
    const tai = (d: string) => cua(mu(S, "26", d), "SUB").filter((q) => q[1] < T.oy - R * 1.5);
    for (const d of ["down", "up"])
      for (const s of [-1, 1]) expect(tai(d).filter((q) => X(q) * s > R * 0.5).length, d).toBeGreaterThanOrEqual(6); // prettier-ignore
    const mat = (d: string) => cua(mu(S, "26", d), "SUB").filter((q) => q[1] >= T.oy - R * 1.4 && Math.abs(X(q)) < R * 0.8 && q[2] !== dai("SUB")[3]).length; // prettier-ignore
    expect(mat("down")).toBeGreaterThanOrEqual(8);
    expect(mat("up")).toBe(0);
  });
});

describe("áo choàng 15-16", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới sáu",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = [
          "4",
          ...MA_CHOANG_TP3,
          ...MA_CHOANG_TP4,
          ...MA_CHOANG_TP5,
          ...MA_CHOANG_TP6,
          ...TP.MA_CHOANG_TP7,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(11);
          for (const p of ds.slice(9))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(9))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: nét riêng: trăng khuyết + sao / cá chép + bọt sóng", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
      // 15: nền chàm sẫm chiếm phần lớn lưng; sao trắng ở cả hai bên; trăng vàng ở một bên phía trên
      const cao = day(ch(15)) - J.shC.y;
      const lung = ch(15).filter((q) => q[1] > J.shC.y + 3);
      expect(cua(lung, "MAIN").length, g).toBeGreaterThan(lung.length * 0.55);
      const sao = cua(lung, "WHITE");
      for (const s of [-1, 1]) expect(sao.filter((q) => (q[0] + 0.5 - J.shC.x) * s > 0).length, `${g} ${s}`).toBeGreaterThanOrEqual(8); // prettier-ignore
      const trang = cua(ch(15), "GOLD").filter((q) => q[1] < J.shC.y + cao * 0.42);
      expect(trang.length, g).toBeGreaterThanOrEqual(8);
      expect(
        trang.every((q) => q[0] < J.shC.x),
        g,
      ).toBe(true);
      // 16: cá cam liền một khối dài quá nửa lưng, có khoang trắng; gấu là bọt trắng
      const ca = cua(ch(16), "SUB");
      const hang = new Set(ca.map((q) => q[1]));
      expect(hang.size, g).toBeGreaterThan(cao * 0.5);
      const khoang = cua(ch(16), "WHITE").filter((q) => q[2] === dai("WHITE")[0] && q[1] < day(ch(16)) - 6); // prettier-ignore
      expect(khoang.length, g).toBeGreaterThanOrEqual(8);
      expect(cua(ch(16).filter((q) => q[1] > day(ch(16)) - 6), "WHITE").length, g).toBeGreaterThanOrEqual(10); // prettier-ignore
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-7-"));
    try {
      writeTrangPhuc7(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-7/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc7TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc7() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-43", "YP-44", "YP-45", "YP-46", "MU-25", "MU-26", "MU-27", "AC-15", "AC-16",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-7.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
