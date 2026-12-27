// Trang phục đợt bốn (QUYET_DINH_M3 mục 100.4, #2831): y phục 25-30, mũ 13-16, áo choàng 9-10, hài 14-15.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS } from "./compose.mjs";
import { MA_HAI_KD, MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc4 } from "./gen-avatar.mjs";
import { HAI } from "./hai.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc4, writeTrangPhuc4TuLam } from "./the-trang-phuc-4.mjs";
import { MA_HAI_TP2, MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_HAI_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import * as TP from "./trang-phuc-4.mjs";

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
  ["outfit", TP.OUTFITS_TP4, TP.OUTFITS_TP4_MAU, [25, 26, 27, 28, 29, 30], [...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP4, TP.MU_TP4_MAU, [13, 14, 15, 16], [...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP4, TP.CHOANG_TP4_MAU, [9, 10], [...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
  ["boots", TP.HAI_TP4, TP.HAI_TP4_MAU, [14, 15], [...MA_HAI_TP3, ...MA_HAI_TP2, ...Object.keys(HAI), ...MA_SHOP.boots!, ...MA_HAI_KD]],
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

describe("y phục 25-30", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau (với áo cũ: khac-nhau-y-phuc)",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ma = TP.MA_OUTFIT_TP4;
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-6).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP4[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [26, 27, 28, 29, 30]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
      // áo ngắn: hài thấy rõ
      for (const m of [25]) expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeGreaterThan(12);
    }
  });

  it.each(CO)(
    "%s: nét riêng: vảy + phiến giáp / tạp dề + hồ lô / ly váy + mẫu đơn / tia sét + mây / ba tầng / bàn cờ",
    (_i, S) => {
      for (const g of GIOI) {
        const J = (d: string) => skeleton(S, g, d, "idle", 0) as any;
        const ao = (m: number, d = "down") => lop(S, { outfit: m }, g, d);
        const { waistC, shC, hipC } = J("down");
        const gx = hipC.x;
        const than = (p: Diem[]) => p.filter((q) => q[1] > waistC.y + 3);
        const gan = (p: Diem[]) => p.filter((q) => Math.abs(q[0] + 0.5 - gx) < 6);
        const sac = (p: Diem[], r: string, t: number) => p.filter((q) => q[2] === dai(r)[t]);
        const hangCua = (p: Diem[]) => new Set(p.map((q) => q[1])).size;
        for (const d of DRAWN_DIRS) {
          const K = J(d);
          const vay = (m: number) => ao(m, d).filter((q) => q[1] > K.waistC.y + 3);
          // 25: khe vảy sẫm ở ngực, hai gờ vàng ngang vạt cách nhau, ống quần trắng dưới vạt
          // (nhìn ngang ống tay che ngực; chỉ xét giữa ngực để không đếm nhầm nét viền)
          const nguc = ao(25, d).filter((q) => q[1] > K.shC.y + 2 && q[1] < K.waistC.y && Math.abs(q[0] + 0.5 - K.shC.x) < 4); // prettier-ignore
          if (d !== "right") expect(sac(nguc, "MAIN", 3).length, d).toBeGreaterThan(0);
          const go = new Map<number, number>();
          for (const q of cua(vay(25), "GOLD")) go.set(q[1], (go.get(q[1]) ?? 0) + 1);
          const gy = [...go].filter(([, n]) => n >= 5).map(([y]) => y);
          expect(Math.max(...gy) - Math.min(...gy), d).toBeGreaterThanOrEqual(4);
          expect(cua(ao(25, d), "WHITE").filter((q) => q[1] > K.legR.knee.y + 2).length, d).toBeGreaterThan(3); // prettier-ignore
          // 26: hồ lô vàng thấy ở mọi hướng
          expect(cua(ao(26, d), "GOLD").length, d).toBeGreaterThanOrEqual(6);
          // 27: ly váy xen hai màu; hoa đỏ to ở nửa dưới vạt
          expect(Math.min(cua(vay(27), "SUB").length, cua(vay(27), "WHITE").length), d).toBeGreaterThan(15); // prettier-ignore
          expect(cua(vay(27).filter((q) => q[1] > day(vay(27)) - 11), "MAIN").length, d).toBeGreaterThan(25); // prettier-ignore
          // 28: sét vàng chạy dài trên vạt, gấu toàn mây
          expect(hangCua(cua(vay(28), "GOLD")), d).toBeGreaterThan(5);
          expect(cua(gan(vay(28)).filter((q) => q[1] > day(vay(28)) - 3), "MAIN"), d).toEqual([]); // prettier-ignore
          // 30: bàn cờ có đủ quân đen và quân trắng
          expect(sac(vay(30), "SUB", 3).length, d).toBeGreaterThanOrEqual(5);
          expect(cua(vay(30), "WHITE").length, d).toBeGreaterThanOrEqual(3);
        }
        // 26: tạp dề trắng chỉ ở phía trước, không chạm gấu
        const de = cua(gan(than(ao(26))), "WHITE");
        expect(de.length).toBeGreaterThan(25);
        expect(day(de)).toBeLessThan(day(ao(26)) - 3);
        expect(cua(than(ao(26, "up")), "WHITE").length).toBeLessThan(de.length * 0.7);
        // 28: ấn sét ở lưng
        const lungY = (p: Diem[]) => p.filter((q) => q[1] > shC.y + 3 && q[1] < waistC.y);
        expect(cua(gan(lungY(ao(28, "up"))), "GOLD").length).toBeGreaterThan(cua(gan(lungY(ao(28))), "GOLD").length + 5); // prettier-ignore
        // 29: từ đai xuống gấu đúng thứ tự ba tầng
        const p29 = gan(than(ao(29)));
        const tb = (r: string) => cua(p29, r).reduce((t, q) => t + q[1], 0) / cua(p29, r).length;
        expect(tb("MAIN") + 2).toBeLessThan(tb("WHITE"));
        expect(tb("WHITE") + 2).toBeLessThan(tb("SUB"));
        // 30: bàn cờ nằm một nửa vạt, nhìn sau thì đổi bên
        const ban = (d: string, k: number) =>
          cua(than(ao(30, d)), "GOLD").filter((q) => (q[0] + 0.5 - gx) * k > 0).length;
        expect(ban("down", 1)).toBeGreaterThan(ban("down", -1) * 2 + 5);
        expect(ban("up", -1)).toBeGreaterThan(ban("up", 1) * 2 + 5);
      }
    },
  );
});

describe("mũ 13-16", () => {
  const mu = (S: any, m: string, d: string) => diem(muTile(S, d, m).paint());
  it.each(CO)("%s: không cắt ở mép ô, chỉ màu quy ước, khác mọi mũ cũ, không che mắt", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "LIP"].flatMap(dai));
    for (const d of DRAWN_DIRS) {
      const het = [...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3, ...TP.MA_MU_TP4].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(16);
      for (const m of TP.MA_MU_TP4) {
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

  it.each(CO)(
    "%s: nét riêng: dải khăn / vành lông + đuôi chồn / sừng bạc / mặt nạ một bên giữ tóc",
    (_i, S) => {
      const T = headTileSize(S);
      const R = S.headR;
      const la = (m: string, d: string) =>
        (frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any)
          .hairBack.tu;
      // 13, 14: phủ đỉnh đầu nên giấu búi tóc; dải khăn / đuôi chồn buông sau gáy, nhìn trước không thấy
      for (const m of ["13", "14"]) {
        expect(la(m, "down"), m).toBeGreaterThan(0);
        expect(day(mu(S, m, "up")), m).toBeGreaterThan(T.oy + R * 0.7);
      }
      expect(day(mu(S, "13", "down"))).toBeLessThan(T.oy);
      // 14: vành lông trắng phủ cả bề ngang đầu, hai vạt tai hai bên
      const long = cua(mu(S, "14", "down"), "WHITE").map((q) => q[0]);
      expect(Math.max(...long) - Math.min(...long)).toBeGreaterThan(R * 2);
      const tai = mu(S, "14", "down").filter((q) => q[1] > T.oy);
      expect(tai.some((q) => q[0] < T.ox - R * 0.7) && tai.some((q) => q[0] > T.ox + R * 0.7)).toBe(true); // prettier-ignore
      expect(tai.some((q) => Math.abs(q[0] + 0.5 - T.ox) < R * 0.6)).toBe(false);
      // 15: hai chót sừng ở hai bên, giữa hai sừng trống
      const cao = Math.min(...mu(S, "15", "down").map((q) => q[1]));
      const sung = mu(S, "15", "down").filter((q) => q[1] < cao + 3);
      expect(sung.some((q) => q[0] < T.ox - 3) && sung.some((q) => q[0] > T.ox + 3)).toBe(true);
      expect(sung.some((q) => Math.abs(q[0] + 0.5 - T.ox) < 3)).toBe(false);
      // 16: mặt nạ nằm một bên, nhìn sau thì sang bên kia; không giấu búi tóc
      const na = (d: string) => cua(mu(S, "16", d), "WHITE").map((q) => q[0] + 0.5 - T.ox);
      expect(Math.min(...na("down"))).toBeGreaterThan(0);
      expect(Math.max(...na("up"))).toBeLessThan(0);
      expect(na("down").length).toBeGreaterThan(20);
      for (const d of DRAWN_DIRS) expect(la("16", d), d).toBeUndefined();
    },
  );
});

describe("áo choàng 9-10, hài 14-15", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = ["4", ...MA_CHOANG_TP3, ...TP.MA_CHOANG_TP4].map((m) =>
          lop(S, { choang: m }, g, d, a, f, "cloak"),
        );
        const ha = ["1", ...MA_HAI_TP3, ...TP.MA_HAI_TP4].map((m) =>
          lop(S, { hai: m }, g, d, a, f, "boots"),
        );
        for (const ds of [ch, ha]) {
          // ngồi, ngã sấp nhìn từ trước: thân che hết bàn chân nên hài không vẽ (`hai-gon.test.ts`)
          if (ds === ha && d === "down" && !ha.at(-1)!.length) continue;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(5);
          for (const p of ds.slice(3))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(3))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
        // hài phủ kín bàn chân: `hai-gon.test.ts`
      });
    },
    60000,
  );

  it.each(CO)(
    "%s: nét riêng: mắt lông công / thái cực + vạch quẻ / bông tua / lửa từ đế",
    (_i, S) => {
      for (const g of GIOI) {
        const c = (m: number, d = "up") => lop(S, { choang: m }, g, d, "idle", 0, "cloak");
        // 9: mắt lông: mỗi mắt có vành vàng quanh ruột sẫm, nhiều hàng
        const m9 = c(9);
        const vang = new Set(cua(m9, "GOLD").map((q) => q[1] * S.W + q[0]));
        const mat = m9.filter((q) => q[2] === dai("SUB")[2] && vang.has(q[1] * S.W + q[0] - 1) && !vang.has(q[1] * S.W + q[0])); // prettier-ignore
        expect(new Set(mat.map((q) => q[1])).size).toBeGreaterThanOrEqual(3);
        // 10: thái cực chỉ ở lưng: nửa trái trắng, nửa phải đen, mỗi nửa có mắt màu kia
        const p = c(10).filter((q) => q[1] < (day(c(10)) * 2) / 3);
        const cx = (skeleton(S, g, "up", "idle", 0) as any).shC.x; // chỉ tính trong hình tròn, bỏ nét viền áo
        const ben = (r: string, t: number, k: number) => p.filter((q) => q[2] === dai(r)[t] && (q[0] + 0.5 - cx) * k > 0 && Math.abs(q[0] + 0.5 - cx) < 5.5).length; // prettier-ignore
        expect(ben("WHITE", 0, -1)).toBeGreaterThan(ben("WHITE", 0, 1) * 1.5);
        expect(ben("SUB", 3, 1)).toBeGreaterThan(ben("SUB", 3, -1) * 1.5);
        expect(cua(c(10, "down"), "WHITE").length).toBeLessThan(ben("WHITE", 0, -1));
        const h = (m: number, d: string) => lop(S, { hai: m }, g, d, "idle", 0, "boots");
        for (const d of ["down", "right"])
          expect(cua(h(14, d), "WHITE").length, d).toBeGreaterThanOrEqual(3);
        // 15: lửa bắt đầu từ đế, cổ ủng còn màu chính
        for (const d of DRAWN_DIRS) {
          const u = h(15, d);
          const vg = cua(u, "GOLD");
          expect(vg.length, d).toBeGreaterThan(1);
          expect(Math.min(...vg.map((q) => q[1])), d).toBeGreaterThan(day(u) - 4);
          expect(cua(u, "MAIN").length, d).toBeGreaterThan(4);
        }
      }
    },
  );
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đủ tờ 40x52, không có cỡ 48x64", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-4-"));
    try {
      writeTrangPhuc4(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-4/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc4TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc4() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-25", "YP-26", "YP-27", "YP-28", "YP-29", "YP-30",
        "MU-13", "MU-14", "MU-15", "MU-16", "AC-09", "AC-10", "HAI-14", "HAI-15",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-4.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
