import { describe, expect, it } from "vitest";
import { MUC } from "../ky-canh/do-tran.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as D from "./do-ho-lam-hai.mjs";
import { chu, mang, type Hinh } from "./kiem-hinh";

const nhieu = (ten: string, ve: (h: number) => Hinh, n: number): [string, () => Hinh][] =>
  Array.from({ length: n }, (_, i) => [`${ten} ${i + 1}`, () => ve(i + 1)]);
const DS: [string, () => Hinh][] = [
  ["phong mẹ", D.phongMe],
  ...nhieu("đống lá", D.dongLa, 3),
  ["cổng trăng", D.congTrang],
  ...nhieu("cáo đầu cầu", D.caoCau, 2),
  ...nhieu("cọc cầu", D.cocCau, 2),
  ...nhieu("lan can", D.lanCan, 2),
  ...nhieu("súng trắng", D.sungTrang, 3),
  ...nhieu("cửa động", D.cuaDong, 3),
  ["đài chín đuôi", D.daiCuuVi],
  ...nhieu("ổ xương", D.oXuong, 2),
  ["cổng phủ", D.congPhu],
  ...nhieu("tường phủ", D.tuongPhu, 4),
  ...nhieu("tường dọc", D.tuongDoc, 2),
  ...nhieu("nhà đổ", D.nhaDo, 2),
  ["kiệu cưới", D.kieuCuoi],
  ...nhieu("nấm mồ", D.moPhu, 2),
  ...nhieu("sạp đêm", D.sapDem, 3),
  ...[4, 5, 6].map((d): [string, () => Hinh] => [`dây đèn dài ${d}`, () => D.dayDen(d)]),
  ...nhieu("đồ chợ", D.doCho, 3),
];
/** Lá súng nổi rời nhau, đồ chợ 1, 2 là vài món đặt cạnh nhau: không đòi liền một mảng. */
const ROI = /^(súng trắng|đồ chợ)/;
/** Chiếc đèn trắng rơi nằm riêng dưới cổng. */
const MANG: Record<string, number> = { "cổng phủ": 2 };

describe("đồ cảnh Hồ Lâm Hải mở rộng (KC-63)", () => {
  it.each(DS)(
    "%s: liền mảng, không bị khung cắt, chân sát đáy, vẽ lại ra đúng hình cũ",
    (ten, ve) => {
      const t = ve();
      if (!ROI.test(ten)) expect(mang(t)).toBe(MANG[ten] ?? 1);
      // chạm mép khung thì chỉ được là nét viền: thấy màu ruột nghĩa là hình bị cắt
      const cat: string[] = [];
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.w; x++)
          if (x === 0 || y === 0 || x === t.w - 1 || y === t.h - 1)
            if (t.dac(x, y) && t.mau(x, y) !== MUC) cat.push(`${x},${y}`);
      expect(cat).toEqual([]);
      const day = Array.from({ length: t.w * 7 }, (_, i) => t.dac(i % t.w, t.h - 1 - Math.floor(i / t.w))); // prettier-ignore
      expect(day).toContain(true);
      expect(chu(ve())).toBe(chu(t));
    },
  );

  it("các dáng khác nhau", () => {
    expect(new Set(DS.map(([, ve]) => chu(ve()))).size).toBe(DS.length);
  });

  it("cổng trăng, cổng phủ, dây đèn: lòng trống từ mặt đất tới quá đầu người để đi qua", () => {
    for (const [t, o] of [
      [D.congTrang(), D.LONG_TRANG],
      [D.congPhu(), 2],
      [D.dayDen(4), 3],
      [D.dayDen(5), 4],
    ] as [Hinh, number][]) {
      // prettier-ignore
      const vuong: string[] = [];
      for (let y = t.h - 30; y < t.h; y++)
        for (let x = Math.ceil(t.w / 2 - o * 8); x < t.w / 2 + o * 8; x++) if (t.dac(x, y)) vuong.push(`${x},${y}`); // prettier-ignore
      expect(vuong).toEqual([]);
    }
  });

  it("tường phủ nguyên: mép trái và mép phải cùng cao, đặt liền thì mái và chân khớp nhau", () => {
    const t: Hinh = D.tuongPhu(1);
    const dinh = (x: number) => Array.from({ length: t.h }, (_, y) => y).find((y) => t.dac(x, y) && t.mau(x, y) !== MUC); // prettier-ignore
    expect(dinh(1)).toBe(dinh(t.w - 2));
  });

  it("tường vỡ vẫn chắn lối: không cột nào thấp hơn 12 điểm (ngang hông người)", () => {
    const thap = (t: Hinh, x0: number, x1: number) => Math.min(...Array.from({ length: x1 - x0 }, (_, i) => Array.from({ length: t.h }, (_, y) => y).filter((y) => t.dac(x0 + i, y)).length)); // prettier-ignore
    for (const h of [2, 3, 4]) expect(thap(D.tuongPhu(h), 1, 49), `dáng ${h}`).toBeGreaterThanOrEqual(12); // prettier-ignore
  });

  it("tường dọc: cao bằng tường ngang, hai khúc đặt liền phủ kín không hở hàng nào", () => {
    const t: Hinh = D.tuongDoc(1);
    const cot = Array.from({ length: t.h }, (_, y) => y).filter((y) => t.dac(8, y));
    expect(cot.length).toBe(cot.at(-1)! - cot[0]! + 1);
    // dài 3 ô (48) cộng chiều cao tường ngang
    const n: Hinh = D.tuongPhu(1);
    const cao = Array.from({ length: n.h }, (_, y) => y).filter((y) => n.dac(25, y)).length;
    expect(Math.abs(cot.length - 47 - cao)).toBeLessThanOrEqual(1);
  });

  it("cửa động: miệng hang tối ở giữa, sát đất, rộng ít nhất một ô rưỡi; cả hình không quá 5 ô (lấn mỗi bên tối đa 6 điểm)", () => {
    for (const h of [1, 2, 3]) {
      const t: Hinh = D.cuaDong(h);
      expect(t.w - 5 * 16).toBeLessThanOrEqual(12);
      const toi = (c: number) => ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255) < 200;
      const y = t.h - 30; // trên ngọn lửa hồ và đốm mắt
      for (let x = t.w / 2 - 12; x < t.w / 2 + 12; x++) expect(toi(t.mau(x, y)), `${h}: ${x}`).toBe(true); // prettier-ignore
    }
  });
});
