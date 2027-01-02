import { describe, expect, it } from "vitest";
import { MUC } from "../ky-canh/do-tran.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as D from "./do-am-suong.mjs";
import { chu, mang, type Hinh } from "./kiem-hinh";

const nhieu = (ten: string, ve: (h: number) => Hinh, n: number): [string, () => Hinh][] =>
  Array.from({ length: n }, (_, i) => [`${ten} ${i + 1}`, () => ve(i + 1)]);
const DS: [string, () => Hinh][] = [
  ["thác", D.thac],
  ...nhieu("đá ghềnh", D.daGhenh, 3),
  ...nhieu("đèn sương", D.denSuong, 2),
  ["đước tổ", D.duocTo],
  ...nhieu("rễ thở", D.reTho, 4),
  ...[4, 5, 6].map((d): [string, () => Hinh] => [`cầu khỉ dài ${d}`, () => D.cauKhi(d)]),
  ...nhieu("lờ cá", D.loCa, 2),
  ["sọ rồng", D.soRong],
  ...nhieu("sườn rồng", D.suonRong, 2),
  ...nhieu("sống lưng rồng", D.songRong, 3),
  ["bia rồng", D.biaRong],
  ["xác thuyền", D.xacThuyen],
  ...nhieu("vỏ ốc", D.voOc, 4),
  ["mỏ neo", D.moNeo],
  ...nhieu("gỗ trôi", D.goTroi, 2),
  ...nhieu("chòi hoang", D.choiHoang, 2),
  ...nhieu("giàn lưới", D.gianLuoi, 2),
  ...nhieu("thuyền úp", D.thuyenUp, 2),
  ...nhieu("chum giỏ", D.chumGio, 2),
  ["cầu gãy", D.cauGay],
];
/** Vòm xương là hai bên rời nhau (dáng 2 gãy đỉnh). */
const MANG: Record<string, number> = { "sườn rồng 2": 2 };

describe("đồ cảnh Âm Sương Trạch mở rộng (KC-59)", () => {
  it.each(DS)(
    "%s: liền mảng, không bị khung cắt, chân sát đáy, vẽ lại ra đúng hình cũ",
    (ten, ve) => {
      const t = ve();
      expect(mang(t)).toBe(MANG[ten] ?? 1);
      // chạm mép khung thì chỉ được là nét viền: thấy màu ruột nghĩa là hình bị cắt
      const cat: string[] = [];
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.w; x++)
          if (x === 0 || y === 0 || x === t.w - 1 || y === t.h - 1)
            if (t.dac(x, y) && t.mau(x, y) !== MUC) cat.push(`${x},${y}`);
      expect(cat).toEqual([]);
      // đồ đứng dưới nước chừa vài điểm cho bọt quanh chân
      const day = Array.from({ length: t.w * 7 }, (_, i) => t.dac(i % t.w, t.h - 1 - Math.floor(i / t.w))); // prettier-ignore
      expect(day).toContain(true);
      expect(chu(ve())).toBe(chu(t));
    },
  );

  it("các dáng của cùng một loài khác nhau", () => {
    expect(new Set(DS.map(([, ve]) => chu(ve()))).size).toBe(DS.length);
  });

  it("vòm sườn rồng: lòng 3 ô trống từ mặt đất tới quá đầu người", () => {
    for (const h of [1, 2]) {
      const t: Hinh = D.suonRong(h);
      const vuong: string[] = [];
      for (let y = t.h - 30; y < t.h; y++)
        for (let x = t.w / 2 - 24; x < t.w / 2 + 24; x++) if (t.dac(x, y)) vuong.push(`${x},${y}`);
      expect(vuong).toEqual([]);
    }
  });

  it("thác: lòng nước 2 ô liền từ đỉnh xuống chân, vách không rộng quá 7 ô (lấn mỗi bên tối đa 4 điểm)", () => {
    const t: Hinh = D.thac();
    expect(t.w - 7 * 16).toBeLessThanOrEqual(8);
    const xanh = (c: number) => (c & 255) > ((c >> 16) & 255) + 12 || c >= 0xd2eaec;
    for (let y = 80; y < t.h - 8; y++)
      for (let x = t.w / 2 - 10; x <= t.w / 2 + 10; x++) expect(xanh(t.mau(x, y)), `${x},${y}`).toBe(true); // prettier-ignore
  });
});
