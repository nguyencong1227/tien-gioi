// Trang phục đợt tám (QUYET_DINH_M3 mục 100.4, #2831): y phục 47-50, mũ 28-30, áo choàng 17-18.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc8 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc8, writeTrangPhuc8TuLam } from "./the-trang-phuc-8.mjs";
import { MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5, MA_MU_TP5, MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import { MA_CHOANG_TP6, MA_MU_TP6, MA_OUTFIT_TP6 } from "./trang-phuc-6.mjs";
import { MA_CHOANG_TP7, MA_MU_TP7, MA_OUTFIT_TP7 } from "./trang-phuc-7.mjs";
import * as TP from "./trang-phuc-8.mjs";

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
  ["outfit", TP.OUTFITS_TP8, TP.OUTFITS_TP8_MAU, [47, 48, 49, 50], [...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP8, TP.MU_TP8_MAU, [28, 29, 30], [...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP8, TP.CHOANG_TP8_MAU, [17, 18], [...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 47-50", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác áo cũ",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP8];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP8[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [47, 48, 50]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
      // áo ngắn: hài thấy rõ
      for (const m of [49]) expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeGreaterThan(12);
    }
  });

  it.each(CO)("%s: nét riêng: mặt trời / biển mây / vằn hổ / lá bùa", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const ao = (m: number) => lop(S, { outfit: m }, g, d);
        const vay = (m: number) => ao(m).filter((q) => q[1] > K.waistC.y + 3);
        // 47: mặt trời vàng tròn trên vạt; tia hai màu đều có nhiều ở thân áo
        const nhat = cua(vay(47), "GOLD");
        expect(nhat.length, nhan).toBeGreaterThanOrEqual(12);
        const nx = nhat.map((q) => q[0]);
        const ny = nhat.map((q) => q[1]);
        expect(Math.max(...nx) - Math.min(...nx), nhan).toBeLessThan(9);
        expect(Math.max(...ny) - Math.min(...ny), nhan).toBeLessThan(9);
        for (const r of ["MAIN", "SUB"]) expect(cua(ao(47), r).length, `${nhan} ${r}`).toBeGreaterThan(40); // prettier-ignore
        // 48: trên chỉ có màu chính, vạt dưới có màu phụ, mây trắng thành hai dải (giữa vạt và gấu)
        const tien = ao(48);
        const phu = cua(tien, "SUB").filter((q) => q[1] > K.hipC.y + 2);
        expect(phu.length, nhan).toBeGreaterThanOrEqual(15);
        const may = cua(vay(48), "WHITE").map((q) => q[1]);
        const d48 = day(vay(48));
        expect(may.filter((y) => y > d48 - 5).length, nhan).toBeGreaterThanOrEqual(8);
        expect(may.filter((y) => y < d48 - 8).length, nhan).toBeGreaterThanOrEqual(8);
        // 49: nền trắng nhiều hơn vằn, vằn có cả ở thân lẫn vạt
        const ho = ao(49);
        const van = cua(ho, "SUB");
        expect(cua(ho, "MAIN").length, nhan).toBeGreaterThan(van.length);
        for (const p of [van.filter((q) => q[1] > K.hipC.y + 1), van.filter((q) => q[1] < K.waistC.y - 1)]) expect(p.length, nhan).toBeGreaterThanOrEqual(6); // prettier-ignore
        // 50: bùa vàng trên vạt có vạch đỏ xen; nền tối vẫn còn
        const bua = vay(50);
        expect(cua(bua, "GOLD").length, nhan).toBeGreaterThanOrEqual(25);
        expect(cua(bua, "SUB").length, nhan).toBeGreaterThanOrEqual(8);
        expect(cua(bua, "MAIN").length, nhan).toBeGreaterThanOrEqual(30);
      }
  });
});

describe("mũ 28-30", () => {
  const mu = (S: any, m: string, d: string) => diem(muTile(S, d, m).paint());
  it.each(CO)("%s: không cắt ở mép ô, chỉ màu quy ước, khác mọi mũ cũ, không che mắt", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
    for (const d of DRAWN_DIRS) {
      const het = [
        ...MA_MU,
        ...MA_MU_TP2,
        ...MA_MU_TP3,
        ...MA_MU_TP4,
        ...MA_MU_TP5,
        ...MA_MU_TP6,
        ...MA_MU_TP7,
        ...TP.MA_MU_TP8,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(30);
      for (const m of TP.MA_MU_TP8) {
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

  it.each(CO)("%s: nét riêng: mũ bí / mũ ếch / quan lửa", (_i, S) => {
    const T = headTileSize(S);
    const R = S.headR;
    const X = (q: Diem) => q[0] + 0.5 - T.ox;
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP8) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      // 28: quả bí rộng hơn đầu, từ ba khe sẫm chia múi, cuống lá màu phụ nhô trên đỉnh
      const bi = mu(S, "28", d);
      expect(Math.max(...bi.map(X)) - Math.min(...bi.map(X)), d).toBeGreaterThan(R * 2.4);
      const giua = Math.round(T.oy - R * 1.1);
      const khe = bi.filter((q) => q[1] === giua && q[2] === dai("MAIN")[3]).map((q) => q[0]);
      expect(khe.filter((x) => !khe.includes(x - 1)).length, d).toBeGreaterThanOrEqual(3);
      const cuong = cua(bi, "SUB");
      expect(cuong.length, d).toBeGreaterThanOrEqual(8);
      expect(Math.min(...cuong.map((q) => q[1])), d).toBeLessThan(Math.min(...cua(bi, "MAIN").map((q) => q[1]))); // prettier-ignore
      // 30: mép trên lởm chởm, lõi sáng vàng / màu phụ trong lửa
      const lua = mu(S, "30", d);
      const cot = new Map<number, number>();
      for (const [x, y] of lua) cot.set(x, Math.min(cot.get(x) ?? 99, y));
      const tren = [...cot].sort((a, b) => a[0] - b[0]).map((q) => q[1]);
      const doi = tren.slice(1).map((y, i) => Math.sign(y - tren[i]!)).filter(Boolean); // prettier-ignore
      expect(doi.filter((v, i) => i > 0 && v !== doi[i - 1]).length, d).toBeGreaterThanOrEqual(4);
      expect(cua(lua, "SUB", "GOLD").length, d).toBeGreaterThanOrEqual(12);
    }
    // 29: hai mắt lồi tách nhau trên vòm; tròng mắt và miệng chỉ thấy từ phía trước, ở cả góc chéo
    for (const d of ["down", "up"])
      for (const s of [-1, 1]) expect(mu(S, "29", d).filter((q) => q[1] < T.oy - R * 1.75 && X(q) * s > R * 0.3).length, d).toBeGreaterThanOrEqual(6); // prettier-ignore
    const trong = (d: string) => cua(mu(S, "29", d), "WHITE", "GRIP").length;
    for (const d of ["down", "right", "down_right"]) expect(trong(d), d).toBeGreaterThanOrEqual(4);
    for (const d of ["up", "up_right"]) expect(cua(mu(S, "29", d), "WHITE").length, d).toBe(0);
  });
});

describe("áo choàng 17-18", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới bảy",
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
          ...TP.MA_CHOANG_TP8,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(13);
          for (const p of ds.slice(11))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(11))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: nét riêng: cành anh đào / băng thổ cẩm", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
      // 17: cành nâu vắt chéo từ dưới trái lên trên phải, hoa hồng nhuỵ vàng ở cả hai bên
      const canh = cua(ch(17), "GRIP").filter((q) => q[1] > J.shC.y + 4 && q[1] < day(ch(17)) - 3);
      const tb = (p: Diem[]) => p.reduce((n, q) => n + q[1], 0) / p.length;
      const [trai, phai] = [-1, 1].map((s) => canh.filter((q) => (q[0] + 0.5 - J.shC.x) * s > 2));
      expect(Math.min(trai!.length, phai!.length), g).toBeGreaterThanOrEqual(3);
      expect(tb(trai!), g).toBeGreaterThan(tb(phai!));
      expect(cua(ch(17), "GOLD").length, g).toBeGreaterThanOrEqual(5);
      expect(cua(ch(17), "SUB").length, g).toBeGreaterThanOrEqual(25);
      // 18: từ hai vạch vàng chạy ngang gần hết bề lưng, hình thoi lõi trắng, gấu tua xen kẽ
      const tc = ch(18);
      const vach = [...new Set(tc.map((q) => q[1]))].filter((y) => {
        const h = tc.filter((q) => q[1] === y && y < day(tc) - 5);
        return h.length > 10 && cua(h, "GOLD").length > h.length * 0.7;
      });
      expect(vach.length, g).toBeGreaterThanOrEqual(2);
      expect(cua(tc, "WHITE").length, g).toBeGreaterThanOrEqual(6);
      expect(cua(tc, "SUB").length, g).toBeGreaterThanOrEqual(25);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-8-"));
    try {
      writeTrangPhuc8(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-8/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc8TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc8() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-47", "YP-48", "YP-49", "YP-50", "MU-28", "MU-29", "MU-30", "AC-17", "AC-18",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-8.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
