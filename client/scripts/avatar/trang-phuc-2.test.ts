// Trang phục đợt hai (QUYET_DINH_M3 mục 100.3, #2831): y phục 13-18, mũ 5-8, áo choàng 5-6, hài 10-11.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_HAI_KD, MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc2 } from "./gen-avatar.mjs";
import { HAI } from "./hai.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc2, writeTrangPhuc2TuLam } from "./the-trang-phuc-2.mjs";
import * as TP from "./trang-phuc-2.mjs";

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
  ["outfit", TP.OUTFITS_TP2, TP.OUTFITS_TP2_MAU, [13, 14, 15, 16, 17, 18], [...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP2, TP.MU_TP2_MAU, [5, 6, 7, 8], MA_MU],
  ["cloak", TP.CHOANG_TP2, TP.CHOANG_TP2_MAU, [5, 6], [...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
  ["boots", TP.HAI_TP2, TP.HAI_TP2_MAU, [10, 11], [...Object.keys(HAI), ...MA_SHOP.boots!, ...MA_HAI_KD]],
] as const; // prettier-ignore

describe("mã", () => {
  it("nối tiếp các lô trước; áo choàng / mũ / y phục / hài đã nối `COSMETICS` thì id + tên khớp bảng hình, mỗi món một cặp màu và một id riêng", () => {
    const id: string[] = [];
    for (const [o, bang, mau, ma, cu] of O) {
      expect(Object.keys(bang).map(Number), o).toEqual(ma);
      expect(Object.keys(mau), o).toEqual(Object.keys(bang));
      for (const m of ma) {
        expect(cu, o).not.toContain(String(m));
        const hit = COSMETICS.find((c) => c.slot === o && c.code === m);
        if (o === "cloak" || o === "hat" || o === "outfit" || o === "boots") {
          // Áo choàng + mũ + y phục + hài lô 2-6 đã nối `COSMETICS` (#3314): đã có thì id + tên phải khớp `id` + `ten` của bảng hình (canh lỗi đặt tên, mục 1).
          if (hit) {
            const art = (bang as Record<string, { id: string; ten: string }>)[String(m)];
            expect(hit.id, `${o} ${m} id`).toBe(art.id);
            expect(hit.name, `${o} ${m} tên`).toBe(art.ten);
          }
        } else {
          expect(hit, `${o} ${m} chưa nối COSMETICS`).toBeUndefined();
        }
      }
      id.push(...Object.values(bang).map((d: any) => d.id));
    }
    // Các id art chưa nối `COSMETICS` phải rời `COSMETICS` và không trùng nhau; id đã nối (áo choàng / mũ / y phục / hài) đã khớp ở trên.
    const chuaNoi = id.filter((x) => !COSMETICS.some((c) => c.id === x));
    expect(new Set([...chuaNoi, ...COSMETICS.map((c) => c.id)]).size).toBe(
      chuaNoi.length + COSMETICS.length,
    );
  });
});

describe("y phục 13-18", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác áo cũ",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ma = [...OUTFIT_BAC, ...MA_OUTFIT_KD, ...TP.MA_OUTFIT_TP2];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-6).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP2[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [14, 15, 16, 17, 18]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
      // áo ngắn: hài thấy rõ
      expect(lo(13, g, "idle", 0)).toBeGreaterThan(12);
    }
  });

  it.each(CO)(
    "%s: nét riêng: giáp vai một bên / rồng / bướm + nơ / lông phượng + ba lông đuôi / trúc / ngân hà + trăng",
    (_i, S) => {
      for (const g of GIOI) {
        const J = (d: string) => skeleton(S, g, d, "idle", 0) as any;
        const ao = (m: number, d = "down") => lop(S, { outfit: m }, g, d);
        const gx = J("down").hipC.x;
        const { waistC, shC } = J("down");
        // 13: vàng ở vai chỉ một bên (bên cầm kiếm); ống quần dưới vạt
        const vai = cua(ao(13), "GOLD").filter((q) => q[1] < shC.y + 5 && Math.abs(q[0] - gx) > 3);
        expect(vai.length).toBeGreaterThan(3);
        expect(vai.every((q) => q[0] < gx)).toBe(true);
        expect(cua(ao(13), "WHITE").filter((q) => q[1] > J("down").legR.knee.y).length).toBeGreaterThan(4); // prettier-ignore
        // 14: rồng nối liền từ dưới đai tới gần gấu; sau lưng là vòng: vàng ở cả hai bên, lõi có ngọc
        const than = (p: Diem[]) => p.filter((q) => q[1] > waistC.y + 3);
        const hang = new Set(cua(than(ao(14)), "GOLD").map((q) => q[1]));
        for (let y = Math.ceil(waistC.y) + 6; y < day(ao(14)) - 5; y++) expect(hang.has(y), `rồng hàng ${y}`).toBe(true); // prettier-ignore
        const cuon = cua(than(ao(14, "up")), "GOLD").filter((q) => q[1] < day(ao(14, "up")) - 5);
        const ngang = cuon.map((q) => q[0]);
        expect(Math.max(...ngang) - Math.min(...ngang)).toBeGreaterThanOrEqual(8);
        expect(cuon.length).toBeGreaterThan(30);
        // 15: màu phụ dày dần xuống gấu; bướm trắng trên vạt trước; nơ có khoá vàng sau lưng
        const p15 = than(ao(15));
        const giua = (waistC.y + day(p15)) / 2;
        const tren = cua(p15, "SUB").filter((q) => q[1] < giua && Math.abs(q[0] - gx) < 6).length;
        const duoi = cua(p15, "SUB").filter((q) => q[1] >= giua && Math.abs(q[0] - gx) < 6).length;
        expect(duoi).toBeGreaterThan(tren * 2);
        expect(cua(p15, "WHITE").length).toBeGreaterThanOrEqual(12);
        expect(cua(ao(15, "up"), "GOLD").filter((q) => Math.abs(q[1] - waistC.y) < 4).length).toBeGreaterThan(1); // prettier-ignore
        // 16: ít nhất ba hàng chót lông vàng trên vạt; ba mắt lông sau lưng (mỗi mắt một điểm trắng)
        const chot = new Map<number, number>();
        for (const q of cua(than(ao(16)), "GOLD")) chot.set(q[1], (chot.get(q[1]) ?? 0) + 1);
        expect([...chot.values()].filter((n) => n >= 4).length).toBeGreaterThanOrEqual(3);
        expect(cua(than(ao(16, "up")), "WHITE")).toHaveLength(3);
        // 17: thân trúc mực dọc vạt ở cả ba hướng; áo vẫn chủ yếu là màu chính
        for (const d of DRAWN_DIRS) {
          const v = than(ao(17, d)).filter((q) => q[1] < day(ao(17, d)) - 6);
          const trong = v.filter((q) => Math.abs(q[0] + 0.5 - J(d).hipC.x) < 6);
          expect(cua(trong, "SUB").length, d).toBeGreaterThan(12);
          expect(cua(trong, "MAIN").length, d).toBeGreaterThan(cua(trong, "SUB").length);
        }
        // 18: dải ngân hà và sao có ở mọi hướng; trăng vàng chỉ ở lưng
        const vang = (d: string) => cua(than(ao(18, d)), "GOLD").filter((q) => q[1] < day(ao(18, d)) - 4).length; // prettier-ignore
        for (const d of DRAWN_DIRS) expect(cua(ao(18, d), "WHITE").length, d).toBeGreaterThan(3);
        expect(vang("up")).toBeGreaterThan(vang("down") + 8);
      }
    },
  );
});

describe("mũ 5-8", () => {
  const mu = (S: any, m: string, d: string) => diem(muTile(S, d, m).paint());
  it.each(CO)("%s: không cắt ở mép ô, chỉ màu quy ước, khác mọi mũ cũ, không che mắt", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "LIP"].flatMap(dai));
    for (const d of DRAWN_DIRS) {
      const het = [...MA_MU, ...TP.MA_MU_TP2].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(8);
      for (const m of TP.MA_MU_TP2) {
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

  it.each(CO)("%s: nét riêng: màn lụa / phượng vàng / dải trán có đuôi / trùm kín gáy", (_i, S) => {
    const T = headTileSize(S);
    const R = S.headR;
    // 5: màn phủ kín sau gáy tới dưới cằm; nhìn thẳng hở giữa
    const man = (d: string) => cua(mu(S, "5", d), "WHITE");
    expect(day(man("up"))).toBeGreaterThan(T.oy + R);
    expect(man("up").length).toBeGreaterThan(man("down").length * 2);
    expect(man("down").every((q) => Math.abs(q[0] + 0.5 - T.ox) > R * 0.7)).toBe(true);
    expect(man("down").length).toBeGreaterThan(8);
    // 6: phượng vàng cân hai bên trên trán
    const ph = cua(mu(S, "6", "down"), "GOLD").filter((q) => q[1] < T.oy - R * 0.8);
    expect(ph.length).toBeGreaterThan(20);
    const [t, p] = [ph.filter((q) => q[0] < T.ox).length, ph.filter((q) => q[0] >= T.ox).length];
    expect(Math.abs(t - p)).toBeLessThanOrEqual(3);
    // 7: dải chỉ là hai ba hàng ở trán (không phủ búi); sau gáy có hai đuôi dài
    const d7 = mu(S, "7", "down").map((q) => q[1]);
    expect(Math.max(...d7) - Math.min(...d7)).toBeLessThanOrEqual(3);
    expect(day(mu(S, "7", "up"))).toBeGreaterThan(T.oy + R * 0.8);
    // 8: phủ kín gáy từ đỉnh búi tới cổ; viền màu phụ quanh ô mặt
    const gay = new Set(mu(S, "8", "up").map((q) => q[1] * T.w + q[0]));
    for (let y = T.oy - R; y < T.oy + R; y++) expect(gay.has(y * T.w + T.ox)).toBe(true);
    expect(cua(mu(S, "8", "down"), "SUB").length).toBeGreaterThan(16);
  });
});

describe("áo choàng 5-6, hài 10-11", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, hai món khác nhau",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = ["4", ...TP.MA_CHOANG_TP2].map((m) =>
          lop(S, { choang: m }, g, d, a, f, "cloak"),
        );
        const ha = ["1", ...TP.MA_HAI_TP2].map((m) => lop(S, { hai: m }, g, d, a, f, "boots"));
        for (const ds of [ch, ha]) {
          // ngồi, ngã sấp nhìn từ trước: thân che hết bàn chân nên hài không vẽ (`hai-gon.test.ts`)
          if (ds === ha && d === "down" && !ha.at(-1)!.length) continue;
          expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(3);
          for (const p of ds.slice(1))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(1))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
        // hài phủ kín bàn chân: `hai-gon.test.ts`
      });
    },
    60000,
  );

  it.each(CO)(
    "%s: nét riêng: gấu hạc đen / lửa bốc từ gấu / hoa thêu / cánh ở cổ chân",
    (_i, S) => {
      for (const g of GIOI) {
        const c = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
        const cao = (m: number) => day(c(m));
        // hạc: sáu hàng cuối là màu phụ, phần lưng là màu chính
        const cuoi = c(5).filter((q) => q[1] > cao(5) - 5);
        expect(cua(cuoi, "MAIN")).toEqual([]);
        expect(cua(c(5).filter((q) => q[1] < cao(5) - 9), "SUB")).toEqual([]); // prettier-ignore
        // lửa: lõi vàng nằm thấp hơn ngọn đỏ, ngọn cao thấp khác nhau theo cột
        const lua = cua(c(6), "SUB").filter((q) => q[1] > cao(6) - S.thigh);
        const vang = cua(c(6), "GOLD");
        expect(vang.length).toBeGreaterThan(20);
        const ngon = new Map<number, number>();
        for (const [x, y] of lua) ngon.set(x, Math.min(y, ngon.get(x) ?? 99));
        expect(new Set(ngon.values()).size).toBeGreaterThanOrEqual(4);
        expect(Math.min(...vang.map((q) => q[1]))).toBeGreaterThan(Math.min(...ngon.values()));
        const h = (m: number, d: string) => lop(S, { hai: m }, g, d, "idle", 0, "boots");
        // hoa thêu màu phụ ở mu hài, trên tất trắng
        for (const r of ["SUB", "WHITE"])
          expect(cua(h(10, "right"), r).length, r).toBeGreaterThan(0);
        // cánh trắng chìa RA NGOÀI hai chân khi nhìn thẳng, ra SAU khi nhìn ngang
        const canh = cua(h(11, "down"), "WHITE");
        const gx = (skeleton(S, g, "down", "idle", 0) as any).hipC.x;
        expect(canh.filter((q) => q[0] < gx - 3).length).toBeGreaterThan(2);
        expect(canh.filter((q) => q[0] > gx + 3).length).toBeGreaterThan(2);
        const sau = Math.min(...h(11, "right").map((q) => q[0]));
        expect(sau).toBeLessThan(Math.min(...h(1, "right").map((q) => q[0])));
      }
    },
  );
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đủ tờ 40x52, không có cỡ 48x64", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-2-"));
    try {
      writeTrangPhuc2(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-2/${S.id}`)]; // prettier-ignore
        const ds = fs.readdirSync(a).sort();
        expect(ds).toHaveLength(4 + 2 * (6 + 2 + 2));
        expect(fs.readdirSync(b).sort()).toEqual(ds);
        for (const f of ds) {
          expect(
            fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
            `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
          ).toBe(true);
          expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(
            S.id === "40x52",
          );
        }
      }
      writeTrangPhuc2TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc2() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-13", "YP-14", "YP-15", "YP-16", "YP-17", "YP-18",
        "MU-05", "MU-06", "MU-07", "MU-08", "AC-05", "AC-06", "HAI-10", "HAI-11",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-2.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
