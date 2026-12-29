import { describe, expect, it } from "vitest";
import { leuDa, nhaSan, nhaTuyet, nhaVan, O, raoCoc, thuyenQuan } from "./nha-vung.mjs";
import { leuQuy, nhaAi, nhaKiem, tuongKiem } from "./nha-vung-2.mjs";
import { congAi, leuLinh, soaiPhu, vongLauAi } from "./nha-ai.mjs";
import { nhaBang, nhaCao, nhaGau, nhaHo, nhaRan, nhaVuon } from "./nha-vung-3.mjs";
import { congTroi, dinhBang, dinhBia, kiemDuong, kiemLu, nhaDo, vanCac } from "./nha-vung-4.mjs";
import { dienTrai, hoiChai, tramNui } from "./nha-vung-5.mjs";
import { dienGiao, nhaGiao } from "./giao-toc.mjs";
import { dienCao, hoLo, lauTrong, sanhGau, thapRan } from "./nha-vung-6.mjs";

interface Hinh {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
}
type Ve = (rong: number) => Hinh;
const NHA: [string, Ve, readonly number[]][] = [
  ["nhà sàn Âm Sương, cá khô", (rong) => nhaSan("am_suong", { rong, do: "ca" }), [4, 5, 6]],
  ["nhà sàn Triều Khư, lưới", (rong) => nhaSan("trieu_khu", { rong, do: "luoi" }), [4, 5, 6]],
  ["thuyền quán", (rong) => thuyenQuan({ rong }), [5, 6]],
  ["nhà tuyết", (rong) => nhaTuyet({ rong }), [4, 5, 6]],
  ["lều da", (rong) => leuDa({ rong }), [3, 4, 5]],
  ["nhà ván", (rong) => nhaVan({ rong }), [4, 5, 6]],
  ["doanh trại đá", (rong) => nhaAi({ rong }), [4, 5, 6]],
  ["vọng lâu đá", (rong) => nhaAi({ rong, tang: 2 }), [3, 4]],
  ["lều lính cửa vén", (rong) => leuLinh({ rong }), [3, 4]],
  ["lều lính cửa khép", (rong) => leuLinh({ rong, mo: false, mau: "xam", hat: 2 }), [3, 4]],
  ["vọng lâu lửa hiệu", (rong) => vongLauAi({ rong }), [3, 4]],
  ["vọng lâu trống trận", (rong) => vongLauAi({ rong, chuong: false }), [3, 4]],
  ["Kiếm đường", (rong) => kiemDuong({ rong }), [6, 7]],
  ["kiếm lư", (rong) => kiemLu({ rong }), [5, 6]],
  ["đình bia", (rong) => dinhBia({ rong }), [3, 4]],
  ["Vân các", (rong) => vanCac({ rong }), [6, 7]],
  ["nhà đò", (rong) => nhaDo({ rong }), [4, 5]],
  ["đình băng", (rong) => dinhBang({ rong }), [3, 4]],
  ["soái phủ", (rong) => soaiPhu({ rong }), [6, 7]],
  ["trạm núi Hàn Vân", (rong) => tramNui({ rong }), [6, 7]],
  ["nhà hội chài Âm Sương", (rong) => hoiChai({ rong }), [6, 7]],
  ["điện trại Hắc Phong", (rong) => dienTrai({ rong }), [6, 7]],
  ["điện Cửu Vĩ", (rong) => dienCao({ rong }), [6, 7]],
  ["Xà tháp", (rong) => thapRan({ rong }), [6, 7]],
  ["sảnh gò gấu", (rong) => sanhGau({ rong }), [6, 7]],
  ["lầu Trống Trận", (rong) => lauTrong({ rong }), [6, 7]],
  ["quán hồ lô vượn", (rong) => hoLo({ rong }), [6, 7]],
  ["lều quỷ thị", (rong) => leuQuy({ rong }), [3, 4, 5]],
  ["nhà cáo", (rong) => nhaCao({ rong }), [4, 5, 6]],
  ["nhà rắn", (rong) => nhaRan({ rong }), [3, 4, 5]],
  ["nhà gấu", (rong) => nhaGau({ rong }), [4, 5, 6]],
  ["nhà hổ", (rong) => nhaHo({ rong }), [4, 5, 6]],
  ["nhà vượn", (rong) => nhaVuon({ rong }), [4, 5, 6]],
  ["nhà băng", (rong) => nhaBang({ rong }), [4, 5, 6]],
  ["nhà giao", (rong) => nhaGiao({ rong }), [4, 5, 6]],
  ["điện Canh Mộ", (rong) => dienGiao({ rong }), [6, 7]],
  ["lư xá kiếm tu", (rong) => nhaKiem({ rong }), [4, 5, 6]],
];
const ca = NHA.flatMap(([ten, ve, co]) => co.map((rong) => ({ ten, ve, rong })));

/** Mép trái, phải của điểm đặc trong một hàng. */
function mep(t: Hinh, y: number): [number, number] {
  let a = 0;
  let b = t.w - 1;
  while (a < t.w && !t.dac(a, y)) a++;
  while (b >= 0 && !t.dac(b, y)) b--;
  return [a, b];
}

describe("nhà theo vùng (mục 114)", () => {
  it.each(ca)("$ten rộng $rong ô: không bị cắt ở mép khung, chân chạm đáy", ({ ve, rong }) => {
    const t = ve(rong);
    let cat = 0;
    for (let x = 0; x < t.w; x++) if (t.dac(x, 0)) cat++;
    for (let y = 0; y < t.h; y++) if (t.dac(0, y) || t.dac(t.w - 1, y)) cat++;
    expect(cat).toBe(0);
    const [a, b] = mep(t, t.h - 1);
    expect(b).toBeGreaterThan(a);
  });

  it.each(ca)(
    "$ten rộng $rong ô: thân khớp bề ngang phần chặn đường, cân giữa",
    ({ ten, ve, rong }) => {
      const t = ve(rong);
      // hàng ngang tầm ngực: thân nhà (đồ treo, dây ghì, đá chặn được ló ra chút ít)
      // gò rắn và gốc cây vượn thon dần lên trên: đo sát chân, nơi hình chạm phần chặn đường
      const thon = ten === "nhà rắn" || ten === "nhà vượn";
      const [a, b] = mep(t, t.h - (thon ? 4 : 14));
      const lech = ten === "lều da" ? 10 : 6;
      expect(Math.abs(b - a + 1 - rong * O)).toBeLessThanOrEqual(lech);
      expect(Math.abs((a + b + 1) / 2 - t.w / 2)).toBeLessThanOrEqual(3);
    },
  );

  it.each(ca.filter((c) => c.ten !== "thuyền quán"))(
    "$ten rộng $rong ô: phủ kín 3 ô chặn ở giữa nhà",
    ({ ve, rong }) => {
      const t = ve(rong);
      const ho: number[] = [];
      for (let i = 1; i <= 3 * O; i++) if (!t.dac(t.w >> 1, t.h - i)) ho.push(i);
      expect(ho).toEqual([]);
    },
  );

  it("vọng lâu lửa hiệu cao hơn hẳn mọi nhà khác trong ải (trừ cổng)", () => {
    const cao = (t: Hinh) => {
      let y = 0;
      while (mep(t, y)[0] >= t.w) y++;
      return t.h - y;
    };
    const lau = cao(vongLauAi() as Hinh);
    for (const t of [nhaAi({ rong: 6 }), nhaAi({ rong: 4, tang: 2 }), soaiPhu(), leuLinh()])
      expect(lau).toBeGreaterThan(cao(t as Hinh) + 12);
  });

  it.each([
    ["cổng ải lòng 3 ô", congAi, 3],
    ["cổng ải lòng 5 ô", congAi, 5],
    ["cổng trời lòng 5 ô", congTroi, 5],
  ] as [string, (o: { rong: number }) => unknown, number][])(
    "%s: chân đúng 1 ô mỗi bên, lòng trống cho người đi qua",
    (_ten, cong, rong) => {
      const t = cong({ rong }) as Hinh;
      const cx = t.w / 2;
      const lo = (rong * O) / 2;
      for (let i = 14; i <= 40; i++) {
        const y = t.h - i;
        const [a, b] = mep(t, y);
        expect(Math.abs(cx - a - (lo + O))).toBeLessThanOrEqual(3);
        expect(Math.abs(b + 1 - cx - (lo + O))).toBeLessThanOrEqual(3);
        const vuong: number[] = [];
        for (let x = Math.ceil(cx - lo) + 3; x < cx + lo - 3; x++) if (t.dac(x, y)) vuong.push(x);
        expect(vuong).toEqual([]);
      }
      let cat = 0;
      for (let y = 0; y < t.h; y++) if (t.dac(0, y) || t.dac(t.w - 1, y)) cat++;
      for (let x = 0; x < t.w; x++) if (t.dac(x, 0)) cat++;
      expect(cat).toBe(0);
    },
  );

  it("cùng cỡ, mỗi vùng một dáng nhà khác nhau (không chỉ đổi màu)", () => {
    const dang = (t: Hinh) =>
      Array.from({ length: 40 }, (_, i) => mep(t, t.h - 1 - i).join()).join(";");
    const ds = [
      nhaSan("am_suong", {}),
      nhaTuyet({}),
      leuDa({}),
      nhaVan({ rong: 4 }),
      nhaAi({ rong: 4 }),
      leuLinh({ rong: 4 }),
      kiemLu({ rong: 4 }),
      dinhBia({ rong: 4 }),
      nhaDo({ rong: 4 }),
      dinhBang({ rong: 4 }),
      leuQuy({}),
      nhaKiem({ rong: 4 }),
      nhaCao({ rong: 4 }),
      nhaRan({}),
      nhaGau({ rong: 4 }),
      nhaHo({ rong: 4 }),
      nhaVuon({ rong: 4 }),
      nhaBang({ rong: 4 }),
    ].map((t) => dang(t as Hinh));
    expect(new Set(ds).size).toBe(ds.length);
  });

  it.each([
    ["Hàn Vân", tramNui, nhaTuyet],
    ["Âm Sương", hoiChai, (o) => nhaSan("am_suong", o)],
    ["Hắc Phong", dienTrai, nhaVan],
    ["cáo", dienCao, nhaCao],
    ["rắn", thapRan, nhaRan],
    ["gấu", sanhGau, nhaGau],
    ["hổ", lauTrong, nhaHo],
    ["vượn", hoLo, nhaVuon],
  ] as [string, (o: { rong: number }) => unknown, (o: { rong: number }) => unknown][])(
    "%s: nhà chính khác hẳn nhà thường cùng bề ngang (bóng trùng nhau dưới 4 phần 5)",
    (_ten, chinh, thuong) => {
      const [a, b] = [chinh({ rong: 6 }) as Hinh, thuong({ rong: 6 }) as Hinh];
      let [chung, gop] = [0, 0];
      // khớp chân và trục giữa rồi so hai bóng
      for (let y = 1; y <= Math.max(a.h, b.h); y++)
        for (let x = -80; x < 80; x++) {
          const trong = (t: Hinh) => {
            const [p, q] = [t.w / 2 + x, t.h - y];
            return p >= 0 && p < t.w && q >= 0 && t.dac(p, q);
          };
          const [i, j] = [trong(a), trong(b)];
          if (i && j) chung++;
          if (i || j) gop++;
        }
      expect(chung / gop).toBeLessThan(0.8);
    },
  );

  it.each([
    ["rào cọc", raoCoc(3), O, 12],
    ["tường kiếm", tuongKiem(6), 2 * O, 33],
  ] as [string, Hinh, number, number][])(
    "%s ghép liền theo ô: vân lặp đều, chân không hở mép",
    (_ten, t, chuKy, chan) => {
      expect(t.w % chuKy === 0 || t.w === 3 * O).toBe(true);
      const lech: string[] = [];
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.w - chuKy; x++)
          if (
            t.dac(x, y) !== t.dac(x + chuKy, y) ||
            (t.dac(x, y) && t.mau(x, y) !== t.mau(x + chuKy, y))
          )
            lech.push(`${x},${y}`);
      expect(lech).toEqual([]);
      for (let y = chan; y < t.h; y++) expect(mep(t, y)).toEqual([0, t.w - 1]);
    },
  );
});
