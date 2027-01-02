// Dáng NGỒI trên vật bay (mục 147, 148): ngồi sát mặt vật, không cắt mép, không cầm kiếm, cùng nhịp và nối liền với ngự kiếm.
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { frameLayers, LOOKS, OUTFITS } from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DONG_TAC } from "./dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DANG_NGOI, NGOI_VAT, tuTheNgoi, YEN } from "./ngoi-vat.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { CAO_BAY, NGU_KIEM } from "./ngu-kiem.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES, skeleton } from "./rig.mjs";

const S = SIZES.S;
const HUONG = ["down", "right", "up", "down_right", "up_right"];
const DANG = Object.keys(DANG_NGOI);
const DOAN = Object.keys(NGOI_VAT);
const khung = (a: string) => Array.from({ length: NGOI_VAT[a].khung }, (_, f) => f);
/** Khung mà người đã ngồi hẳn trên vật. */
const ngoi = (a: string, f: number, dang = "") =>
  a === "cat_canh" ? f >= (dang === "cuoi" ? 9 : 8) : a === "dap" ? f < 2 : true;

describe("dáng ngồi trên vật bay", () => {
  it.each(DANG)("%s: không chạm mép khung, không có kiếm; lúc ngồi thì chạm mặt vật và thấp hơn hẳn dáng đứng", (dang) => {
    const loi = new Set<string>();
    for (const g of ["nam", "nu"])
      for (const a of DOAN)
        for (const d of HUONG)
          for (const f of khung(a)) {
            const P = tuTheNgoi(dang, a, f, d);
            const { parts } = frameLayers(S, { ...LOOKS[g], kiem: null }, d, "idle", f, P);
            const ten = `${g} ${a} ${d} ${f}`;
            if (!P.tayKhong) loi.add(`${ten} kiếm`);
            let [tren, duoi] = [S.H, 0];
            for (const n of ["body", "boots", "outfit"]) {
              const L = parts[n]?.layer;
              if (!L) continue;
              for (let y = 0; y < S.H; y++)
                for (let x = 0; x < S.W; x++) {
                  if (L.ramp[y * S.W + x] < 0) continue;
                  [tren, duoi] = [Math.min(tren, y), Math.max(duoi, y)];
                  const vien = L.tone[y * S.W + x] === 3; // viền được phép sát mép
                  if (!vien && (x === 0 || x === S.W - 1 || y === 0)) loi.add(`${ten} ${n} mép`);
                }
            }
            if (!ngoi(a, f, dang)) continue;
            if (Math.abs(duoi - (S.ground - 1)) > 2) loi.add(`${ten} hở mặt vật ${duoi}`);
            if (duoi - tren > (dang === "cuoi" ? 38 : 34)) loi.add(`${ten} chưa ngồi ${duoi - tren}`);
          }
    expect([...loi]).toEqual([]);
  }); // prettier-ignore

  it("trang phục khác, có áo choàng: áo không bị khung cắt, lúc ngồi vẫn phủ tới mặt vật", () => {
    const loi = new Set<string>();
    for (const outfit of Object.keys(OUTFITS))
      for (const dang of DANG)
        for (const d of HUONG)
          for (const f of [0, 3, 6]) {
            const P = tuTheNgoi(dang, "bay", f, d);
            const mac = { ...LOOKS.nu, outfit, choang: 2, kiem: null };
            const L = frameLayers(S, mac, d, "idle", f, P).parts.outfit.layer;
            let duoi = 0;
            for (let i = 0; i < L.ramp.length; i++) {
              if (L.ramp[i] < 0) continue;
              const [x, y] = [i % S.W, Math.floor(i / S.W)];
              duoi = Math.max(duoi, y);
              if (L.tone[i] !== 3 && (x === 0 || x === S.W - 1)) loi.add(`${outfit} ${dang} ${d} mép`);
            }
            if (dang !== "cuoi" && S.ground - duoi > 5) loi.add(`${outfit} ${dang} ${d} hở ${duoi}`);
          }
    expect([...loi]).toEqual([]);
  }); // prettier-ignore

  it("cất cánh và đáp giữ nhịp, mốc của ngự kiếm; độ cao lên dần, xuống dần, nối liền với vòng bay", () => {
    for (const a of ["cat_canh", "dap"]) expect(NGOI_VAT[a]).toEqual(NGU_KIEM[a]);
    for (const dang of DANG) {
      // đo mặt vật; cưỡi thì lưng thú cao hơn chân người `YEN`
      const yen = dang === "cuoi" ? YEN : 0;
      const cao = (a: string) =>
        khung(a).map((f) => (tuTheNgoi(dang, a, f, "right").vatBay?.cao ?? 0) - yen);
      const [len, xuong] = [cao("cat_canh"), cao("dap")];
      for (let f = NGU_KIEM.cat_canh.dung + 1; f < len.length; f++)
        expect(len[f]).toBeGreaterThan(len[f - 1]);
      for (let f = 1; f < NGU_KIEM.dap.roi; f++) expect(xuong[f]).toBeLessThan(xuong[f - 1]);
      for (const a of ["bay", "lo_lung"]) {
        const c = cao(a);
        c.forEach((v, f) => expect(Math.abs(v - c[(f + 1) % c.length])).toBeLessThan(3));
        for (const v of c) expect(Math.abs(v - CAO_BAY)).toBeLessThan(3);
        expect(Math.abs(len.at(-1)! - c[0])).toBeLessThan(3);
        expect(Math.abs(xuong[0] - c[0])).toBeLessThan(4);
      }
    }
  });

  it("vật: ở trong tay, bay ra, nằm đúng dưới người khi ngồi, cất ở khung cuối", () => {
    for (const dang of DANG) {
      for (const a of DOAN)
        for (const f of khung(a)) {
          const P = tuTheNgoi(dang, a, f, "down");
          if (ngoi(a, f, dang))
            expect(P.vatBay, `${a} ${f}`).toEqual({
              toi: 0,
              ben: 0,
              cao: P.doi.cao + (dang === "cuoi" ? YEN : 0),
              to: 1,
            });
        }
      expect(tuTheNgoi(dang, "cat_canh", 0, "down").vatBay.tay).toBe(true);
      expect(tuTheNgoi(dang, "dap", NGOI_VAT.dap.khung - 2, "down").vatBay.tay).toBe(true);
      expect(tuTheNgoi(dang, "dap", NGOI_VAT.dap.khung - 1, "down").vatBay).toBeNull();
    }
  });

  it("cưỡi: hông ngồi đúng lưng thú ở mọi khung đã ngồi; lúc còn đứng thì chân không lún vào lưng thú", () => {
    for (const d of HUONG)
      for (const a of DOAN)
        for (const f of khung(a)) {
          const P = tuTheNgoi("cuoi", a, f, d);
          if (ngoi(a, f, "cuoi")) {
            const hong = S.ground - 1 - skeleton(S, "nam", d, "idle", f, P).hipC.y + P.doi.cao;
            expect(Math.abs(hong - P.vatBay.cao), `${a} ${d} ${f}`).toBeLessThan(2.6);
          } else if (a === "cat_canh" ? f === 5 || f === 6 : f === 3 || f === 4)
            expect(P.doi.cao, `${a} ${d} ${f}`).toBeGreaterThanOrEqual(P.vatBay.cao);
        }
  });

  it("hướng trái dùng hình phải; ba dáng khác nhau; chưa nằm trong gói game", () => {
    for (const a of DOAN) {
      for (const f of khung(a))
        expect(tuTheNgoi("tua", a, f, "left")).toEqual(tuTheNgoi("tua", a, f, "right"));
      expect(new Set(DANG.map((d) => JSON.stringify(tuTheNgoi(d, a, 0, "down")))).size).toBe(
        NGOI_VAT[a].lap || a === "dap" ? DANG.length : 1,
      );
    }
    expect(Object.keys(DONG_TAC)).not.toContain("cat_canh");
  });
});
