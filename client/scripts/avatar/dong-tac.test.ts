// Bộ động tác mới của nhân vật lớp (#2832): chân trụ bám đất, vòng lặp khép kín, kiếm không chớp, mọi lớp đang có đều mặc được, thẻ NV-06 .. NV-08 khớp bản sinh.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_AO_TB } from "./ao-trang-bi.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { OUTFITS_TB2 } from "./ao-trang-bi-2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_CHOANG } from "./ao-choang.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { composeFrame, frameLayers, LOOKS, OUTFIT_BAC, OUTFITS_NT } from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { banChan, CHAY, chanToi, DI, DONG_TAC, nacToc, tuThe } from "./dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MARKER } from "./layers.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_PHU_KIEN } from "./phu-kien.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES, skeleton } from "./rig.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { decodePNG } from "./surface.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { THE, writeDongTac } from "./the-dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { MA_TOC, TOC_LECH, tocLay } from "./toc.mjs";
import { parseManifest } from "../../../tools/duyet-do-hoa/tu-lam.mjs";

const S = SIZES.S;
const DIRS = ["down", "right", "up"] as const;
const ANIMS = ["idle", "walk", "run"] as const;
const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const moiKhung = (fn: (a: string, d: string, f: number) => void) => {
  for (const a of ANIMS)
    for (const d of DIRS) for (let f = 0; f < DONG_TAC[a].khung; f++) fn(a, d, f);
};
const khop = (a: string, d: string, f: number, g = "nam") =>
  skeleton(S, g, d, a, f, tuThe(a, f, d));

describe("chuyển động", () => {
  it("động học ngược: hai góc trả về đưa cổ chân tới ĐÚNG chỗ yêu cầu, gối gập ra trước", () => {
    for (const [z, y] of [
      [0.7, 1.8],
      [-0.7, 1.8],
      [0, 1.4],
      [0.9, 1.2],
    ]) {
      const { a, k } = chanToi(z, y);
      const r = Math.PI / 180;
      expect(Math.sin(a * r) + Math.sin((a - k) * r)).toBeCloseTo(z!, 5);
      expect(Math.cos(a * r) + Math.cos((a - k) * r)).toBeCloseTo(y!, 5);
      expect(k).toBeGreaterThan(0);
    }
  });

  it("bàn chân trụ lướt THẲNG ĐỀU ra sau và nằm trên đất; chân nhấc thì rời đất; vòng lặp khép kín", () => {
    for (const B of [DI, CHAY]) {
      const buoc = [0, 0.25, 0.5, 0.75].map((u) => banChan(u * B.tru * 0.999, B));
      for (const b of buoc) expect(b.y).toBe(0);
      const d = buoc.slice(1).map((b, i) => b.z - buoc[i]!.z);
      for (const x of d) expect(x).toBeCloseTo(d[0]!, 6);
      expect(d[0]).toBeLessThan(0);
      expect(banChan((1 + B.tru) / 2, B).y).toBeGreaterThan(0.3);
      expect(banChan(0.99999, B).z).toBeCloseTo(banChan(0, B).z, 2);
    }
  });

  it("đi: luôn có ít nhất một bàn chân chạm đất, hai chân thay nhau; chạy: có nhịp bay cả hai chân rời đất", () => {
    const dat = S.ground - S.footH;
    const thap = (a: string, f: number) => {
      const J = khop(a, "right", f);
      return [J.legR.ankle.y, J.legL.ankle.y].map((y: number) => dat - y);
    };
    for (let f = 0; f < DONG_TAC.walk.khung; f++)
      expect(Math.min(...thap("walk", f))).toBeCloseTo(0, 5);
    for (const a of ["walk", "run"])
      for (const chan of [0, 1])
        expect(Math.max(...Array.from({ length: 8 }, (_, f) => thap(a, f)[chan]!))).toBeGreaterThan(
          2,
        );
    const bay = Array.from({ length: 8 }, (_, f) => Math.min(...thap("run", f)));
    expect(Math.max(...bay)).toBeGreaterThan(1);
    expect(Math.min(...bay)).toBeLessThan(0.6);
  });

  it("không khung nào giật: đầu dời tối đa 2 px mỗi khung, kể cả từ khung cuối về khung đầu", () => {
    for (const a of ANIMS)
      for (const d of DIRS)
        for (let f = 0; f < DONG_TAC[a].khung; f++) {
          const p = khop(a, d, f).headAnchor;
          const q = khop(a, d, (f + 1) % DONG_TAC[a].khung).headAnchor;
          expect(Math.abs(p.x - q.x), `${a} ${d} ${f}`).toBeLessThanOrEqual(2);
          expect(Math.abs(p.y - q.y), `${a} ${d} ${f}`).toBeLessThanOrEqual(2);
        }
  });

  it("kiếm giữ MỘT góc và MỘT phía suốt vòng lặp (bộ cũ nhảy 45 độ và chớp trước / sau thân)", () => {
    for (const a of ANIMS)
      for (const d of DIRS) {
        const o = new Set(
          Array.from({ length: DONG_TAC[a].khung }, (_, f) => {
            const w = khop(a, d, f).weapon;
            return `${w.ang} ${w.z}`;
          }),
        );
        expect(o.size, `${a} ${d}`).toBe(1);
      }
  });

  it("hai giới chung bảng neo (đầu, tay, kiếm)", () => {
    moiKhung((a, d, f) => {
      const [n, u] = [khop(a, d, f), khop(a, d, f, "nu")];
      expect(u.headAnchor).toEqual(n.headAnchor);
      expect(u.weapon).toEqual(n.weapon);
      expect(u.armL.hand).toEqual(n.armL.hand);
    });
  });

  it("đủ mượt: mỗi vòng lặp có ít nhất sáu hình khác nhau; đứng thở chớp mắt đúng một khung", () => {
    for (const a of ANIMS)
      for (const d of DIRS) {
        const n = DONG_TAC[a].khung;
        const hinh = new Set(
          Array.from({ length: n }, (_, f) =>
            composeFrame(S, LOOKS.nam, d, a, f, tuThe(a, f, d))
              .toPNG()
              .toString("base64"),
          ),
        );
        expect(hinh.size, `${a} ${d}`).toBeGreaterThanOrEqual(6);
      }
    const nham = Array.from({ length: 8 }, (_, f) => tuThe("idle", f, "down").mat);
    expect(nham.filter((m) => m === 1)).toHaveLength(1);
  });
});

describe("mọi lớp đang có đều mặc được", () => {
  const CO_DINH = new Set<number>(Object.values(MARKER as Record<string, number[]>).flat());
  const kiem = (look: object, lop: string) => {
    for (const g of ["nam", "nu"])
      moiKhung((a, d, f) => {
        const { parts } = frameLayers(S, { ...LOOKS[g], ...look }, d, a, f, tuThe(a, f, d));
        const p = parts[lop];
        expect(p, lop).toBeDefined();
        const im = p.layer.paint();
        let dem = 0;
        for (let i = 0; i < im.data.length; i += 4) {
          if (!im.data[i + 3]) continue;
          dem++;
          const c = (im.data[i] << 16) | (im.data[i + 1] << 8) | im.data[i + 2];
          if (im.data[i + 3] !== 255 || !CO_DINH.has(c))
            throw new Error(`${lop} ${JSON.stringify(look)} ${g} ${a} ${d} ${f}: màu lẻ`);
        }
        if (dem < 6) throw new Error(`${lop} ${JSON.stringify(look)} ${g} ${a} ${d} ${f}: rỗng`);
      });
  };
  it("y phục: theo bậc, ngoại trang, theo trang bị", () => {
    for (const id of [
      ...OUTFIT_BAC,
      ...Object.keys(OUTFITS_NT),
      ...MA_AO_TB,
      ...Object.keys(OUTFITS_TB2),
    ])
      kiem({ outfit: id }, "outfit");
  }, 60_000);
  it("thân, hài, áo choàng, phụ kiện", () => {
    kiem({}, "body");
    kiem({}, "boots");
    for (const m of MA_CHOANG) kiem({ choang: m }, "cloak");
  }, 60_000);
  it("phụ kiện: dựng được ở mọi khung", () => {
    for (const m of MA_PHU_KIEN)
      moiKhung((a, d, f) => {
        const look = { ...LOOKS.nam, phuKien: m };
        expect(() => frameLayers(S, look, d, a, f, tuThe(a, f, d))).not.toThrow();
      });
  }, 60_000);
  it("thân và đạo bào không chạm mép trái / phải / trên của khung (không bị cắt)", () => {
    for (const g of ["nam", "nu"])
      moiKhung((a, d, f) => {
        const { parts } = frameLayers(S, LOOKS[g], d, a, f, tuThe(a, f, d));
        for (const lop of ["body", "outfit", "boots"]) {
          const L = parts[lop].layer;
          for (let y = 0; y < S.H; y++) {
            expect(L.at(0, y), `${lop} ${a} ${d} ${f}`).toBeLessThan(0);
            expect(L.at(S.W - 1, y), `${lop} ${a} ${d} ${f}`).toBeLessThan(0);
          }
          for (let x = 0; x < S.W; x++) expect(L.at(x, 0)).toBeLessThan(0);
          // đế giày không thấp hơn đường chân
          for (let x = 0; x < S.W; x++) expect(L.at(x, S.ground)).toBeLessThan(0);
        }
      });
  });
});

describe("tóc lay nhiều nấc", () => {
  const dem = (L: { ramp: Int8Array }) => L.ramp.reduce((n, r) => n + (r >= 0 ? 1 : 0), 0);
  it("mọi kiểu tóc: đưa ngang không mất điểm nào ở mép ô, gốc tóc đứng yên, đuôi lệch đúng phía", () => {
    for (const ma of MA_TOC.map(Number))
      for (const d of DIRS) {
        const goc = tocLay(S, d, 0, ma);
        for (let nac = 2; nac < TOC_LECH.length; nac++) {
          const L = tocLay(S, d, nac, ma);
          expect(dem(L), `tóc ${ma} ${d} nấc ${nac}`).toBe(dem(goc));
          for (let i = 0; i < L.w * 8; i++) expect(L.ramp[i]).toBe(goc.ramp[i]);
        }
      }
  });
  it("`nacToc` chọn nấc gần nhất, không vượt bảng", () => {
    expect(nacToc(0.3)).toBe(0);
    expect(TOC_LECH[nacToc(-1.2)]).toBe(-1);
    expect(TOC_LECH[nacToc(9)]).toBe(4);
    expect(TOC_LECH[nacToc(-9)]).toBe(-2);
  });
});

describe("thẻ NV-06 .. NV-08", () => {
  it("dải và mục manifest trong repo khớp bản sinh; bộ đọc của trang duyệt nhận, đủ động tác", () => {
    const tam = fs.mkdtempSync(path.join(os.tmpdir(), "nv06-"));
    try {
      writeDongTac(tam);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const that = repo("docs/art/tu-lam");
      const [m, sinh] = [doc(that), doc(tam)];
      const trang = parseManifest(sinh) as { ma: Map<string, any>; loi: string[] };
      expect(trang.loi).toEqual([]);
      for (const { ma } of Object.values(THE as Record<string, { ma: string }>)) {
        expect(m.ma[ma]).toEqual(sinh.ma[ma]);
        const the = trang.ma.get(ma);
        for (const p of [the.hien_tai, ...the.phuong_an]) {
          expect(p.dong_tac).toHaveLength(6);
          const byte = fs.readFileSync(path.join(that, p.anh));
          expect(byte.equals(fs.readFileSync(path.join(tam, p.anh)))).toBe(true);
          expect(decodePNG(byte).w).toBe(p.so_khung * S.W);
        }
      }
    } finally {
      fs.rmSync(tam, { recursive: true, force: true });
    }
  });
});
