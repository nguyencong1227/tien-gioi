// Trang phục đợt mười một (QUYET_DINH_M3 mục 100.4, #2831): y phục 59-62, mũ 37-39, áo choàng 23-24.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc11 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc11, writeTrangPhuc11TuLam } from "./the-trang-phuc-11.mjs";
import { MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5, MA_MU_TP5, MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import { MA_CHOANG_TP6, MA_MU_TP6, MA_OUTFIT_TP6 } from "./trang-phuc-6.mjs";
import { MA_CHOANG_TP7, MA_MU_TP7, MA_OUTFIT_TP7 } from "./trang-phuc-7.mjs";
import { MA_CHOANG_TP8, MA_MU_TP8, MA_OUTFIT_TP8 } from "./trang-phuc-8.mjs";
import { MA_CHOANG_TP9, MA_MU_TP9, MA_OUTFIT_TP9 } from "./trang-phuc-9.mjs";
import { MA_CHOANG_TP10, MA_MU_TP10, MA_OUTFIT_TP10 } from "./trang-phuc-10.mjs";
import * as TP from "./trang-phuc-11.mjs";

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
  ["outfit", TP.OUTFITS_TP11, TP.OUTFITS_TP11_MAU, [59, 60, 61, 62], [...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP11, TP.MU_TP11_MAU, [37, 38, 39], [...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP11, TP.CHOANG_TP11_MAU, [23, 24], [...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 59-62", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP11];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP11[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [59, 60, 61, 62]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: san hô / mặt trống đồng / tùng tuyết / nấm đỏ", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 3 && Math.abs(q[0] - K.hipC.x) < 12); // prettier-ignore
        const tb = (p: Diem[]) => p.reduce((a, q) => a + q[1], 0) / p.length;
        // 59: san hô màu phụ mọc từ gấu lên, bọt trắng nằm trên san hô
        const bien = vay(59);
        const cay = cua(bien, "SUB").filter((q) => q[1] > (K.waistC.y + day(bien)) / 2);
        expect(cay.length, nhan).toBeGreaterThanOrEqual(d === "right" ? 8 : 14);
        expect(tb(cua(bien, "WHITE")), nhan).toBeLessThan(tb(cay));
        // 60: mặt trống tròn vàng, vành sẫm tách sao ở giữa
        const trong = vay(60);
        expect(cua(trong, "GOLD").length, nhan).toBeGreaterThan(trong.length * 0.25);
        expect(cua(trong, "GRIP").length, nhan).toBeGreaterThanOrEqual(12);
        // 61: gấu phủ tuyết trắng, trên là tán tùng màu phụ, giữa hai lớp là nền trời đêm
        const tung = vay(61);
        const duoi = tung.filter((q) => q[1] > day(tung) - 3);
        expect(cua(duoi, "WHITE").length, nhan).toBeGreaterThan(duoi.length * 0.5);
        expect(tb(cua(tung, "SUB")), nhan).toBeLessThan(tb(cua(duoi, "WHITE")) - 5);
        expect(cua(tung, "MAIN").length, nhan).toBeGreaterThanOrEqual(10);
        // 62: mũ nấm đỏ ở trên thân trắng
        const nam = vay(62).filter((q) => q[1] > K.waistC.y + 7);
        expect(cua(nam, "SUB").length, nhan).toBeGreaterThanOrEqual(12);
        expect(cua(nam, "WHITE").length, nhan).toBeGreaterThanOrEqual(8);
        expect(tb(cua(nam, "SUB")), nhan).toBeLessThan(tb(cua(nam, "WHITE")));
      }
  });
});

describe("mũ 37-39", () => {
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
        ...TP.MA_MU_TP11,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(39);
      for (const m of TP.MA_MU_TP11) {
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

  it.each(CO)("%s: nét riêng: gà trống / ấm trà / cá mập", (_i, S) => {
    const T = headTileSize(S);
    const R = S.headR;
    const X = (q: Diem) => q[0] + 0.5 - T.ox;
    const cot = (p: Diem[]) => new Set(p.map((q) => q[0])).size;
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP11) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up" || d === "up_right";
      // 37: mào đỏ là phần cao nhất; mỏ vàng và mắt chỉ thấy từ phía trước
      const ga = mu(S, "37", d);
      expect(cao(cua(ga, "SUB")), d).toBeLessThan(cao(cua(ga, "MAIN")));
      expect(cua(ga, "GOLD").length > 0, d).toBe(!sau);
      expect(cua(ga, "GRIP").length > 0, d).toBe(!sau);
      // 38: quai và vòi chìa ra hai bên thân ấm, núm vàng trên cùng
      const am = mu(S, "38", d);
      expect(Math.min(...am.map(X)), d).toBeLessThan(-R * 1.1);
      expect(Math.max(...am.map(X)), d).toBeGreaterThan(R * 1.1);
      expect(cao(cua(am, "GOLD")), d).toBeLessThan(cao(cua(am, "MAIN")) + 1);
      // vòi tách khỏi thân: hàng miệng vòi có khe trống ba điểm giữa vòi và nắp (góc chéo một điểm)
      const voi = d === "up" || d === "up_right" ? -1 : 1;
      const mep = Math.max(...am.map((q) => X(q) * voi));
      const mieng = am.filter((q) => X(q) * voi > mep - 1);
      const hang = am.filter((q) => q[1] === cao(mieng)).map((q) => X(q) * voi).sort((a, b) => a - b); // prettier-ignore
      expect(
        hang.some((v, i) => i > 0 && v > hang[i - 1]! + (d.includes("_") ? 1 : 3)),
        d,
      ).toBe(true);
      // 39: vây lưng nhô hẹp trên đỉnh; hàm răng trắng ở mép dưới, chỉ thấy từ phía trước
      const ca = mu(S, "39", d);
      expect(cot(ca.filter((q) => q[1] < cao(ca) + 2)), d).toBeLessThan(R * 0.7);
      const rang = cua(ca, "WHITE").filter((q) => q[1] > day(ca) - 3);
      if (sau) expect(rang, d).toHaveLength(0);
      else expect(cot(rang), d).toBeGreaterThanOrEqual(3);
    }
    // nhìn ngang mào gà là một dải liền, không tách răng như vương miện
    const mao = [...new Set(cua(mu(S, "37", "right"), "SUB").filter((q) => q[1] < T.oy - R).map((q) => q[0]))].sort((a, b) => a - b); // prettier-ignore
    expect(mao.length).toBeGreaterThanOrEqual(6);
    expect(mao[mao.length - 1]! - mao[0]!).toBe(mao.length - 1);
  });
});

describe("áo choàng 23-24", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới mười",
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
          ...TP.MA_CHOANG_TP11,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(19);
          for (const p of ds.slice(17))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(17))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: nét riêng: rồng vàng / đầm sen", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
      const giua = (m: number) => (J.shC.y + day(ch(m))) / 2;
      // 23: rồng vàng dài hơn cao, nằm trọn nửa dưới (tóc dài che nửa trên), mây lửa màu phụ ở gấu
      const rong = cua(ch(23), "GOLD");
      const [xs, ys] = [rong.map((q) => q[0]), rong.map((q) => q[1])];
      expect(Math.min(...ys), g).toBeGreaterThan(giua(23) - 2);
      const [dx, dy] = [xs, ys].map((v) => Math.max(...v) - Math.min(...v)) as [number, number];
      expect(dx, g).toBeGreaterThan(dy * 1.5);
      expect(rong.length, g).toBeGreaterThan(35);
      // đầu rồng quay sang trái: sừng trắng nhô trên đầu, miệng há có răng xen khoảng sẫm
      const xg = (Math.min(...xs) + Math.max(...xs)) / 2;
      const sung = cua(ch(23), "WHITE").filter((q) => q[0] < xg);
      expect(Math.min(...sung.map((q) => q[1])), g).toBeLessThan(Math.min(...ys));
      expect(cua(ch(23), "GRIP").filter((q) => q[0] < xg).length, g).toBeGreaterThanOrEqual(5);
      const gau = ch(23).filter((q) => q[1] > day(ch(23)) - 3);
      expect(cua(gau, "SUB").length, g).toBeGreaterThan(gau.length * 0.25);
      // 24: hoa sen màu phụ ở nửa dưới, nằm trên lá xanh cùng màu áo (không phải lá vàng)
      const sen = cua(ch(24), "SUB");
      expect(sen.length, g).toBeGreaterThan(15);
      expect(sen.filter((q) => q[1] < giua(24) - 1).length, g).toBeLessThan(sen.length * 0.2);
      expect(cua(ch(24), "GOLD").length, g).toBeLessThan(sen.length);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-11-"));
    try {
      writeTrangPhuc11(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-11/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc11TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc11() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-59", "YP-60", "YP-61", "YP-62", "MU-37", "MU-38", "MU-39", "AC-23", "AC-24",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-11.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
