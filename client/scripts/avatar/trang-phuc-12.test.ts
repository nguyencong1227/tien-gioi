// Trang phục đợt mười hai (QUYET_DINH_M3 mục 100.4, #2831): y phục 63-66, mũ 40-42, áo choàng 25-26.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc12 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc12, writeTrangPhuc12TuLam } from "./the-trang-phuc-12.mjs";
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
import * as TP from "./trang-phuc-12.mjs";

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
  ["outfit", TP.OUTFITS_TP12, TP.OUTFITS_TP12_MAU, [63, 64, 65, 66], [...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP12, TP.MU_TP12_MAU, [40, 41, 42], [...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP12, TP.CHOANG_TP12_MAU, [25, 26], [...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 63-66", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP12];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP12[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [63, 64, 65, 66]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: thuyền buồm / đào tiên / ô giấy / mèo đen", (_i, S) => {
    const tb = (p: Diem[], i: 0 | 1 = 1) => p.reduce((a, q) => a + q[i], 0) / p.length;
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 3 && Math.abs(q[0] - K.hipC.x) < 12); // prettier-ignore
        const hep = d === "right";
        // 63: buồm màu phụ nằm trên thân gỗ, thân gỗ nằm trên đỉnh sóng bạc
        const tau = vay(63);
        const [buom, go] = [cua(tau, "SUB"), cua(tau, "GRIP")];
        const than = go.filter((q) => q[1] > day(buom));
        expect(buom.length, nhan).toBeGreaterThanOrEqual(hep ? 12 : 22);
        expect(than.length, nhan).toBeGreaterThanOrEqual(hep ? 6 : 12);
        // cột buồm chỉ góp một, hai điểm mỗi hàng nên không tính là thân
        const hangThan = [...new Set(than.map((q) => q[1]))].filter(
          (y) => than.filter((q) => q[1] === y).length >= 3,
        );
        expect(hangThan.length, `${nhan}: thân thuyền dày ba hàng`).toBeGreaterThanOrEqual(3);
        const song = cua(tau, "WHITE").filter((q) => q[1] >= day(than));
        expect(song.length, nhan).toBeGreaterThanOrEqual(3);
        // 64: hai quả đào màu phụ lệch cao thấp, bóng sáng trắng; cuống lá quả thấp nằm trên bóng của nó (quả cao có thể bị tay áo che cuống)
        const dao = vay(64);
        const qua = cua(dao, "SUB");
        expect(qua.length, nhan).toBeGreaterThanOrEqual(hep ? 20 : 35);
        expect(cua(dao, "WHITE").length, nhan).toBeGreaterThanOrEqual(2);
        // nhìn ngang thì tay áo che gần hết cuống nên chỉ đo bốn hướng còn lại
        if (!hep) expect(cua(dao, "GRIP").length, nhan).toBeGreaterThanOrEqual(3);
        if (!hep) expect(day(cua(dao, "GRIP")), nhan).toBeLessThan(day(cua(dao, "WHITE")));
        // tay áo KHÔNG có màu của quả, để quả không chìm vào tay
        const tay = lop(S, { outfit: 64 }, g, d).filter((q) => q[1] <= K.waistC.y + 3 && Math.abs(q[0] - K.shC.x) > 7); // prettier-ignore
        expect(cua(tay, "SUB"), nhan).toEqual([]);
        // 65: tán ô màu phụ nằm trên cán; sợi mưa trắng thưa
        const mua = vay(65);
        const giua = mua.filter((q) => q[1] < day(mua) - 5);
        expect(cua(giua, "SUB").length, nhan).toBeGreaterThanOrEqual(hep ? 12 : 24);
        expect(tb(cua(giua, "SUB")), nhan).toBeLessThan(tb(cua(mua, "GRIP")));
        expect(cua(mua, "WHITE").length, nhan).toBeGreaterThanOrEqual(3);
        expect(cua(mua, "WHITE").length, nhan).toBeLessThan(mua.length * 0.2);
        // 66: mèo sẫm nằm trong / dưới trăng vàng, trên mái ngói; đúng hai mắt sáng
        const meo = vay(66);
        const bong = cua(meo, "GRIP");
        const trang = cua(meo, "GOLD");
        expect(bong.length, nhan).toBeGreaterThanOrEqual(hep ? 20 : 30);
        expect(trang.length, nhan).toBeGreaterThanOrEqual(hep ? 15 : 30);
        expect(tb(trang), nhan).toBeLessThan(tb(bong));
        const mai = cua(
          meo.filter((q) => q[1] > day(meo) - 3),
          "SUB",
        );
        expect(day(bong), nhan).toBeLessThan(day(mai));
        const o = new Set(bong.map((q) => `${q[0]},${q[1]}`));
        const mat = cua(meo, "WHITE").filter(([x, y]) => o.has(`${x},${y - 1}`) && o.has(`${x},${y + 1}`)); // prettier-ignore
        expect(mat, nhan).toHaveLength(2);
      }
  });
});

describe("mũ 40-42", () => {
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
        ...TP.MA_MU_TP12,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(42);
      for (const m of TP.MA_MU_TP12) {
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

  it.each(CO)("%s: nét riêng: bánh bao / bạch tuộc / người tuyết", (_i, S) => {
    const T = headTileSize(S);
    const R = S.headR;
    const X = (q: Diem) => q[0] + 0.5 - T.ox;
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP12) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up";
      // 40: bánh trắng ở trên xửng màu phụ, chấm son nằm trên cùng
      const bao = mu(S, "40", d);
      expect(day(cua(bao, "MAIN")), d).toBeLessThan(day(cua(bao, "SUB")));
      const hang = (r: string) => new Set(cua(bao, r).map((q) => q[1])).size;
      expect(hang("MAIN"), d).toBeGreaterThanOrEqual(hang("SUB") + 1);
      expect(cao(cua(bao, "LIP")), d).toBeLessThanOrEqual(cao(bao) + 2);
      // 41: xúc tu chìa quá vành mũ và rỗng ở giữa vòng cuộn; mắt chỉ thấy từ phía trước
      const tuoc = mu(S, "41", d);
      expect(Math.min(...tuoc.map(X)), d).toBeLessThan(-R * 1.4);
      if (d !== "right") expect(Math.max(...tuoc.map(X)), d).toBeGreaterThan(R * 1.4);
      expect(cua(tuoc, "GRIP").length > 0, d).toBe(!sau);
      expect(cua(tuoc, "WHITE").length, d).toBeGreaterThanOrEqual(3);
      // 42: đầu trắng cao ít nhất bốn hàng, mũ đen con trên đỉnh, khăn màu phụ dưới cùng, mũi vàng chỉ ở phía trước
      const tuyet = mu(S, "42", d);
      const trang = cua(tuyet, "MAIN");
      expect(new Set(trang.map((q) => q[1])).size, d).toBeGreaterThanOrEqual(4);
      expect(cao(cua(tuyet, "GRIP")), d).toBeLessThan(cao(trang));
      expect(day(cua(tuyet, "SUB")), d).toBeGreaterThanOrEqual(day(trang));
      expect(cua(tuyet, "GOLD").length > 0, d).toBe(!sau);
    }
  });
});

describe("áo choàng 25-26", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới mười một",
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
          ...TP.MA_CHOANG_TP12,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          if (a !== "die") expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(21);
          for (const p of ds.slice(19))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(19))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: nét riêng: đại bàng / cầu vồng", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const gx = J.shC.x;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak");
      const giua = (m: number) => (J.shC.y + day(ch(m))) / 2;
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 25: cánh vàng cân hai bên, ở nửa dưới (tóc dài che nửa trên), đầu trắng nhô giữa hai cánh, núi ở gấu
      const chim = cua(ch(25), "GOLD");
      const hai = [chim.filter((q) => q[0] + 0.5 < gx - 4).length, chim.filter((q) => q[0] + 0.5 > gx + 4).length]; // prettier-ignore
      expect(Math.min(...hai), g).toBeGreaterThanOrEqual(12);
      expect(cao(chim), g).toBeGreaterThan(giua(25) - 3);
      const dau = cua(ch(25), "WHITE");
      expect(dau.length, g).toBeGreaterThanOrEqual(8);
      expect(Math.max(...dau.map((q) => Math.abs(q[0] + 0.5 - gx))), g).toBeLessThan(5);
      const vaiCanh = chim.filter((q) => Math.abs(q[0] + 0.5 - gx) < 3);
      expect(cao(dau), g).toBeLessThan(cao(vaiCanh) + 1);
      expect(cua(ch(25), "SUB").length, g).toBeGreaterThanOrEqual(20);
      // 26: ở cột giữa, từ trên xuống là màu phụ, vàng, trắng; đỉnh cầu cao hơn hai chân; mây trắng hai bên
      const cau = ch(26).filter((q) => q[1] > J.shC.y + 6); // bỏ cổ áo choàng
      const cot = cau.filter((q) => Math.abs(q[0] + 0.5 - gx) < 1);
      const [a, b, c] = ["SUB", "GOLD", "WHITE"].map((r) => cao(cua(cot, r)));
      expect(a, g).toBeLessThan(b!);
      expect(b, g).toBeLessThan(c!);
      expect(cao(cua(cau, "SUB").filter((q) => Math.abs(q[0] + 0.5 - gx) > 7)), g).toBeGreaterThan(a! + 1); // prettier-ignore
      const may = cua(cau, "WHITE").filter((q) => q[1] > day(cau) - 6);
      // nhìn từ trước: mảnh vạt lộ ở MỖI bên đều có dải đỏ và dải vàng, đỏ nằm ngoài
      const truoc = lop(S, { choang: 26 }, g, "down", "idle", 0, "cloak").filter((q) => q[1] > J.hipC.y); // prettier-ignore
      for (const s of [-1, 1]) {
        const xa = (r: string) => {
          const p = cua(truoc, r).map((q) => (q[0] + 0.5 - gx) * s).filter((v) => v > 0); // prettier-ignore
          return p.length < 5 ? 0 : p.reduce((u, v) => u + v, 0) / p.length;
        };
        expect(xa("GOLD"), `${g} ${s}`).toBeGreaterThan(0);
        expect(xa("SUB"), `${g} ${s}`).toBeGreaterThan(xa("GOLD"));
      }
      expect(may.filter((q) => q[0] + 0.5 < gx - 3).length, g).toBeGreaterThanOrEqual(8);
      expect(may.filter((q) => q[0] + 0.5 > gx + 3).length, g).toBeGreaterThanOrEqual(8);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-12-"));
    try {
      writeTrangPhuc12(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-12/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc12TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc12() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-63", "YP-64", "YP-65", "YP-66", "MU-40", "MU-41", "MU-42", "AC-25", "AC-26",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-12.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
