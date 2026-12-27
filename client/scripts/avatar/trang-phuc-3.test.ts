// Trang phục đợt ba (QUYET_DINH_M3 mục 100.3, #2831): y phục 19-24, mũ 9-12, áo choàng 7-8, hài 12-13.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_HAI_KD, MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc3 } from "./gen-avatar.mjs";
import { HAI } from "./hai.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc3, writeTrangPhuc3TuLam } from "./the-trang-phuc-3.mjs";
import { MA_HAI_TP2, MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import * as TP from "./trang-phuc-3.mjs";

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
  ["outfit", TP.OUTFITS_TP3, TP.OUTFITS_TP3_MAU, [19, 20, 21, 22, 23, 24], [...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP3, TP.MU_TP3_MAU, [9, 10, 11, 12], [...MA_MU, ...MA_MU_TP2]],
  ["cloak", TP.CHOANG_TP3, TP.CHOANG_TP3_MAU, [7, 8], [...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
  ["boots", TP.HAI_TP3, TP.HAI_TP3_MAU, [12, 13], [...MA_HAI_TP2, ...Object.keys(HAI), ...MA_SHOP.boots!, ...MA_HAI_KD]],
] as const; // prettier-ignore

describe("mã", () => {
  it("nối tiếp các lô trước; áo choàng / mũ / y phục đã nối `COSMETICS` thì id + tên khớp bảng hình, ô khác chưa nối; mỗi món một cặp màu và một id riêng", () => {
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

describe("y phục 19-24", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác áo cũ",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ma = [...OUTFIT_BAC, ...MA_OUTFIT_KD, ...MA_OUTFIT_TP2, ...TP.MA_OUTFIT_TP3];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-6).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP3[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [19, 21, 23, 24]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
      // áo ngắn: hài thấy rõ
      for (const m of [20, 22]) expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeGreaterThan(12);
    }
  });

  it.each(CO)(
    "%s: nét riêng: cà sa một vai / lông thú + quần / cánh sen + bông sen / đồng vàng / sóng + mặt trời / cành mai",
    (_i, S) => {
      for (const g of GIOI) {
        const J = (d: string) => skeleton(S, g, d, "idle", 0) as any;
        const ao = (m: number, d = "down") => lop(S, { outfit: m }, g, d);
        const { waistC, shC, hipC } = J("down");
        const gx = hipC.x;
        const than = (p: Diem[]) => p.filter((q) => q[1] > waistC.y + 3);
        const gan = (p: Diem[]) => p.filter((q) => Math.abs(q[0] + 0.5 - gx) < 6);
        // (chỉ tính thân, bỏ ống tay) 19: màu cà sa ở nửa vai trái người mặc nhiều hơn hẳn nửa kia; nhìn sau thì đổi bên
        const vai = (d: string, s: number) =>
          cua(gan(ao(19, d)), "SUB").filter((q) => q[1] < shC.y + 6 && (q[0] + 0.5 - gx) * s > 0)
            .length;
        expect(vai("down", 1)).toBeGreaterThan(vai("down", -1) * 2 + 4);
        expect(vai("up", -1)).toBeGreaterThan(vai("up", 1) * 2 + 4);
        // lưng bên vai khoác, sát sống lưng: kín cà sa, không hở áo trong
        const lung = ao(19, "up").filter((q) => q[1] < shC.y + 6 && q[0] < gx && q[0] >= gx - 4);
        expect(lung.length).toBeGreaterThan(15);
        expect(cua(lung, "MAIN")).toEqual([]);
        // kẻ ô: ít nhất hai cột vàng dọc dài trên vạt
        const cot = new Map<number, number>();
        for (const q of cua(than(ao(19)), "GOLD")) cot.set(q[0], (cot.get(q[0]) ?? 0) + 1);
        expect([...cot.values()].filter((n) => n >= 6).length).toBeGreaterThanOrEqual(2);
        // 20: lông trắng ở vai, ở eo, và ống quần dưới vạt, cả ba hướng
        for (const d of DRAWN_DIRS) {
          const tr = cua(ao(20, d), "WHITE").map((q) => q[1]);
          for (const [a, b] of [[shC.y - 2, shC.y + 4], [waistC.y, waistC.y + 6], [J(d).legR.knee.y + 2, S.H]] as const)
            expect(tr.filter((y) => y >= a && y <= b).length, `${d} ${a}`).toBeGreaterThan(3); // prettier-ignore
        }
        // 21: cánh sen chỉ ở nửa dưới vạt; nhuỵ vàng của bông sen chỉ ở lưng
        const p21 = gan(than(ao(21)));
        const giua = waistC.y + (day(p21) - waistC.y) * 0.3;
        expect(
          cua(
            p21.filter((q) => q[1] > giua + 4),
            "SUB",
          ).length,
        ).toBeGreaterThan(20);
        expect(cua(ao(21, "up"), "GOLD").length).toBeGreaterThan(cua(ao(21), "GOLD").length + 3);
        // 22: hai hàng đồng vàng cách nhau, ở mọi hướng (nhìn ngang tay áo che hàng trên: chỉ đòi hàng gấu)
        for (const d of DRAWN_DIRS) {
          const h = new Map<number, number>();
          for (const q of cua(ao(22, d), "GOLD").filter((q) => q[1] > J(d).waistC.y + 1))
            h.set(q[1], (h.get(q[1]) ?? 0) + 1);
          const hang = [...h].filter(([, n]) => n >= 3).map(([y]) => y);
          expect(Math.max(...hang), d).toBeGreaterThan(J(d).waistC.y + 6);
          if (d !== "right")
            expect(Math.max(...hang) - Math.min(...hang), d).toBeGreaterThanOrEqual(4);
        }
        // 23: sóng xanh lẫn bọt trắng ở gấu, thân trên vạt không có; mặt trời ở lưng
        const p23 = gan(than(ao(23)));
        const duoi = p23.filter((q) => q[1] > day(p23) - 8);
        expect(cua(duoi, "SUB").length).toBeGreaterThan(20);
        expect(cua(duoi, "WHITE").length).toBeGreaterThan(8);
        expect(cua(duoi, "MAIN")).toEqual([]);
        expect(cua(ao(23, "up"), "GOLD").length).toBeGreaterThan(cua(ao(23), "GOLD").length + 10);
        // 24: cành liền từ gần gấu lên gần đai, có nhuỵ hoa vàng ở cả ba hướng
        for (const d of DRAWN_DIRS) {
          const p = than(ao(24, d));
          // thân cành là sắc mực của màu phụ; chỗ hoa đè lên thì được trống
          const muc = new Set(p.filter((q) => q[2] === dai("SUB")[3]).map((q) => q[1]));
          const [a, b] = [Math.ceil(waistC.y) + 5, day(p) - 3];
          let du = 0;
          for (let y = a; y <= b; y++) if (muc.has(y)) du++;
          expect(du / (b - a + 1), d).toBeGreaterThan(0.8);
          expect(cua(ao(24, d), "GOLD").length, d).toBeGreaterThanOrEqual(3);
        }
      }
    },
  );
});

describe("mũ 9-12", () => {
  const mu = (S: any, m: string, d: string) => diem(muTile(S, d, m).paint());
  it.each(CO)("%s: không cắt ở mép ô, chỉ màu quy ước, khác mọi mũ cũ, không che mắt", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "LIP"].flatMap(dai));
    for (const d of DRAWN_DIRS) {
      const het = [...MA_MU, ...MA_MU_TP2, ...TP.MA_MU_TP3].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(12);
      for (const m of TP.MA_MU_TP3) {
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

  it.each(CO)("%s: nét riêng: chuỗi ngọc / tai cáo giữ tóc / hoa + dải lụa / che gáy", (_i, S) => {
    const T = headTileSize(S);
    const R = S.headR;
    const la = (m: string, d: string) =>
      (frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any).hairBack
        .tu;
    // 9: ít nhất năm chuỗi rời nhau trước trán; ván rộng hơn đầu
    const d9 = mu(S, "9", "down");
    const h = cua(d9, "GOLD", "SUB")
      .filter((q) => q[1] === T.oy - Math.round(R * 0.85))
      .map((q) => q[0]);
    expect(new Set(h).size).toBeGreaterThanOrEqual(5); // prettier-ignore
    const xs = d9.map((q) => q[0]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(R * 2.2);
    // 10: hai tai tách nhau, giữa đỉnh đầu trống nên kiểu tóc giữ nguyên; ruột hồng không thấy từ sau
    const tren = mu(S, "10", "down").filter((q) => q[1] < T.oy - R * 1.2);
    expect(tren.some((q) => q[0] < T.ox - 2) && tren.some((q) => q[0] > T.ox + 2)).toBe(true);
    expect(tren.some((q) => Math.abs(q[0] + 0.5 - T.ox) < 1)).toBe(false);
    expect(la("10", "down")).toBeUndefined();
    expect(cua(mu(S, "10", "down"), "SUB").length).toBeGreaterThan(5);
    expect(cua(mu(S, "10", "up"), "SUB")).toEqual([]);
    // 11: ba bông trở lên (mỗi bông một nhuỵ vàng); dải lụa dài sau gáy
    expect(cua(mu(S, "11", "down"), "GOLD").length).toBeGreaterThanOrEqual(3);
    expect(day(mu(S, "11", "up"))).toBeGreaterThan(T.oy + R * 0.6);
    expect(day(mu(S, "11", "down"))).toBeLessThan(T.oy);
    // 12: phủ đỉnh đầu nên giấu búi tóc; sau gáy kín
    for (const m of ["9", "12"]) expect(la(m, "down"), m).toBeGreaterThan(0);
    const gay = new Set(mu(S, "12", "up").map((q) => q[1] * T.w + q[0]));
    for (let y = T.oy - R; y < T.oy + R * 0.7; y++) expect(gay.has(y * T.w + T.ox)).toBe(true);
  });
});

describe("áo choàng 7-8, hài 12-13", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, hai món khác nhau",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = ["4", ...TP.MA_CHOANG_TP3].map((m) =>
          lop(S, { choang: m }, g, d, a, f, "cloak"),
        );
        const ha = ["1", ...TP.MA_HAI_TP3].map((m) => lop(S, { hai: m }, g, d, a, f, "boots"));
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
    "%s: nét riêng: vảy viền vàng + gai lưng / núi, sương, mặt trời / quai guốc / ống sắt",
    (_i, S) => {
      for (const g of GIOI) {
        const c = (m: number, d = "up") => lop(S, { choang: m }, g, d, "idle", 0, "cloak");
        // vảy: vàng rải nhiều hàng khác nhau trên lưng
        expect(new Set(cua(c(7), "GOLD").map((q) => q[1])).size).toBeGreaterThanOrEqual(8);
        // núi: gấu toàn màu núi, trên nó có sương trắng, vai không có núi; mặt trời chỉ ở lưng
        const p = c(8);
        const [tren, duoi] = [Math.min(...p.map((q) => q[1])), day(p)];
        expect(cua(p.filter((q) => q[1] > duoi - 3), "MAIN")).toEqual([]); // prettier-ignore
        const suong = cua(p, "WHITE").filter((q) => q[1] > (tren + duoi) / 2);
        expect(suong.length).toBeGreaterThan(8);
        expect(cua(p, "GOLD").length).toBeGreaterThan(4);
        expect(cua(c(8, "right"), "GOLD")).toEqual([]);
        const h = (m: number, d: string) => lop(S, { hai: m }, g, d, "idle", 0, "boots");
        for (const d of DRAWN_DIRS) {
          expect(cua(h(12, d), "WHITE").length, d).toBeGreaterThan(1);
          // quai đỏ ở mu bàn chân, sau lưng không thấy
          if (d !== "up") expect(cua(h(12, d), "SUB").length, d).toBeGreaterThan(1);
        }
        // hài sắt bọc đồng (màu phụ), không có tất trắng
        expect(cua(h(13, "right"), "SUB").length).toBeGreaterThan(1);
        expect(cua(h(13, "right"), "WHITE")).toEqual([]);
      }
    },
  );
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đủ tờ 40x52, không có cỡ 48x64", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-3-"));
    try {
      writeTrangPhuc3(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-3/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc3TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc3() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-19", "YP-20", "YP-21", "YP-22", "YP-23", "YP-24",
        "MU-09", "MU-10", "MU-11", "MU-12", "AC-07", "AC-08", "HAI-12", "HAI-13",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-3.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
