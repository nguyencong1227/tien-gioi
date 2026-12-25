// Trang phục đợt chín (QUYET_DINH_M3 mục 100.4, #2831): y phục 51-54, mũ 31-33, áo choàng 19-20.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc9 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc9, writeTrangPhuc9TuLam } from "./the-trang-phuc-9.mjs";
import { MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5, MA_MU_TP5, MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import { MA_CHOANG_TP6, MA_MU_TP6, MA_OUTFIT_TP6 } from "./trang-phuc-6.mjs";
import { MA_CHOANG_TP7, MA_MU_TP7, MA_OUTFIT_TP7 } from "./trang-phuc-7.mjs";
import { MA_CHOANG_TP8, MA_MU_TP8, MA_OUTFIT_TP8 } from "./trang-phuc-8.mjs";
import * as TP from "./trang-phuc-9.mjs";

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
  ["outfit", TP.OUTFITS_TP9, TP.OUTFITS_TP9_MAU, [51, 52, 53, 54], [...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP9, TP.MU_TP9_MAU, [31, 32, 33], [...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP9, TP.CHOANG_TP9_MAU, [19, 20], [...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 51-54", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP9];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP9[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [51, 52, 53, 54]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: tiền đồng / hoa đăng / hạc / tơ nhện", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 3 && Math.abs(q[0] - K.hipC.x) < 12); // prettier-ignore
        // 51: vàng chiếm phần lớn vạt; lỗ vuông / chỉ đỏ lặp ở từ ba hàng trở lên
        const tien = vay(51);
        expect(cua(tien, "GOLD").length, nhan).toBeGreaterThan(tien.length * 0.4);
        const lo = cua(tien, "SUB").map((q) => q[1]);
        expect(new Set(lo.map((y) => Math.floor(y / 6))).size, nhan).toBeGreaterThanOrEqual(3);
        // 52: từ hai ngọn đèn trở lên tách nhau, trong đèn đỏ có lõi sáng vàng hoặc trắng
        const den = vay(52);
        expect(cua(den, "SUB").length, nhan).toBeGreaterThanOrEqual(12);
        expect(cua(den, "GOLD").length, nhan).toBeGreaterThanOrEqual(d === "right" ? 6 : 10);
        expect(cua(den, "WHITE").length, nhan).toBeGreaterThanOrEqual(d === "right" ? 1 : 2);
        expect(cua(den, "MAIN").length, nhan).toBeGreaterThan(cua(den, "SUB").length);
        // 53: cánh hạc trắng có chót đen, nằm ở nửa trên vạt
        const hac = vay(53);
        expect(cua(hac, "WHITE").length, nhan).toBeGreaterThanOrEqual(16);
        expect(cua(hac, "GRIP").length, nhan).toBeGreaterThanOrEqual(5);
        // 54: tơ trắng thưa hơn nền, một con nhện màu phụ ở giữa vạt
        const to = vay(54);
        expect(cua(to, "WHITE").length, nhan).toBeGreaterThanOrEqual(18);
        expect(cua(to, "MAIN").length, nhan).toBeGreaterThan(cua(to, "WHITE").length);
        const nhen = cua(to, "SUB").filter(
          (q) => q[1] < day(to) - 4 && q[1] > K.hipC.y + 1 && Math.abs(q[0] + 0.5 - K.hipC.x) < 4,
        );
        expect(nhen.length, nhan).toBeGreaterThanOrEqual(5);
      }
  });
});

describe("mũ 31-33", () => {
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
        ...TP.MA_MU_TP9,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(33);
      for (const m of TP.MA_MU_TP9) {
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

  it.each(CO)("%s: nét riêng: nón quai thao / thuyền giấy / tổ chim", (_i, S) => {
    const T = headTileSize(S);
    const R = S.headR;
    const X = (q: Diem) => q[0] + 0.5 - T.ox;
    const rong = (p: Diem[]) => Math.max(...p.map(X)) - Math.min(...p.map(X));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP9) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      // 31: vành rộng gấp rưỡi đầu mà mỏng; tua vàng rủ xuống dưới tầm mắt
      const non = mu(S, "31", d);
      const vanh = cua(non, "MAIN");
      expect(rong(vanh), d).toBeGreaterThanOrEqual(R * 3);
      expect(day(vanh) - Math.min(...vanh.map((q) => q[1])), d).toBeLessThan(R * 1.3);
      expect(Math.max(...cua(non, "GOLD").map((q) => q[1])), d).toBeGreaterThan(T.oy + 1);
      // 32: mũi buồm nhọn ở giữa, thân bè ra dưới
      const thuyen = mu(S, "32", d);
      const y0 = Math.min(...thuyen.map((q) => q[1]));
      const hang = (y: number) => rong(thuyen.filter((q) => q[1] === y));
      expect(hang(y0 + 1), d).toBeLessThan(R * 0.8);
      expect(Math.max(...[...new Set(thuyen.map((q) => q[1]))].map(hang)), d).toBeGreaterThan(R * 2); // prettier-ignore
      // hai mút không nhô lên quá mép thân (vểnh nhọn trông như vương miện)
      const mep = Math.min(...thuyen.map((q) => q[1]).filter((y) => hang(y) > R * 2));
      const buom = thuyen.filter((q) => q[1] < mep - 1);
      expect(rong(buom), d).toBeLessThan(R * 1.6);
      // 33: chim màu phụ đứng trên tổ màu chính, hẹp hơn tổ
      const to = mu(S, "33", d);
      const [chim, rom] = [cua(to, "SUB"), cua(to, "MAIN")];
      expect(chim.length, d).toBeGreaterThanOrEqual(6);
      expect(Math.min(...chim.map((q) => q[1])), d).toBeLessThan(Math.min(...rom.map((q) => q[1])));
      expect(rong(chim), d).toBeLessThan(rong(rom) - 3);
    }
    // mắt / mỏ chim chỉ thấy từ phía trước
    for (const d of ["down", "right", "down_right"]) expect(cua(mu(S, "33", d), "LIP", "GRIP").length, d).toBeGreaterThanOrEqual(2); // prettier-ignore
    for (const d of ["up", "up_right"])
      expect(cua(mu(S, "33", d), "LIP", "GRIP").length, d).toBe(0);
  });
});

describe("áo choàng 19-20", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới tám",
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
          ...TP.MA_CHOANG_TP9,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(15);
          for (const p of ds.slice(13))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(13))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: nét riêng: trăng máu và sói / cực quang", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
      // 19: trăng tròn màu phụ giữa lưng, bóng sói đen lọt trong trăng, gấu là rừng đen
      const trang = cua(ch(19), "SUB").filter((q) => q[1] > J.shC.y + 3);
      expect(trang.length, g).toBeGreaterThanOrEqual(50);
      const y = trang.map((q) => q[1]);
      const den = cua(ch(19), "GRIP");
      const soi = den.filter((q) => q[1] >= Math.min(...y) && q[1] <= Math.max(...y) && Math.abs(q[0] + 0.5 - J.shC.x) < 5); // prettier-ignore
      expect(soi.length, g).toBeGreaterThanOrEqual(20);
      // đầu sói ngẩng ở bên trái, ngoài phần lưng bị tóc dài che
      const dinh = Math.min(...soi.map((q) => q[1]));
      expect(soi.filter((q) => q[1] <= dinh + 1).some((q) => q[0] + 0.5 < J.shC.x - 3), g).toBe(true); // prettier-ignore
      expect(den.filter((q) => q[1] > day(ch(19)) - 3).length, g).toBeGreaterThanOrEqual(16);
      // 20: mép sáng trắng có ở ba tầng cao thấp khác nhau, màn sáng màu phụ, có sao vàng
      const cq = ch(20);
      const [y0, y1] = [J.shC.y + 3, day(cq)];
      const tang = [0, 1, 2].map((i) => cua(cq, "WHITE").filter((q) => Math.floor(((q[1] - y0) / (y1 - y0 + 1)) * 3) === i).length); // prettier-ignore
      expect(Math.min(...tang), g).toBeGreaterThanOrEqual(3);
      expect(cua(cq, "SUB").length, g).toBeGreaterThanOrEqual(60);
      expect(cua(cq, "GOLD").length, g).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-9-"));
    try {
      writeTrangPhuc9(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-9/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc9TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc9() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-51", "YP-52", "YP-53", "YP-54", "MU-31", "MU-32", "MU-33", "AC-19", "AC-20",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-9.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
