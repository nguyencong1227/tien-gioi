import { describe, expect, it } from "vitest";
import { MUC } from "../ky-canh/do-tran.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as D from "./do-giao.mjs";
import { chu, mang, type Hinh } from "./kiem-hinh";

/** Tên, hàm vẽ, số mảng rời đúng của hình. */
const DS: [string, () => Hinh, number][] = [
  ["sen nở", () => D.senLanh(1), 1],
  ["sen nụ", () => D.senLanh(2), 1],
  ["đàn canh", D.danCanh, 1],
  ["mỏ neo nghiêng phải", () => D.mocNeo(1), 1],
  ["mỏ neo nghiêng trái", () => D.mocNeo(2), 1],
  ["thuyền vỡ", D.thuyenVo, 1],
  ["bia luật", D.biaLuat, 1],
  ["bia vảy", D.biaVay, 1],
  ["cờ lệnh 1", () => D.coLenh(1), 1],
  ["cờ lệnh 3", () => D.coLenh(3), 1],
  ["sườn rồng", () => D.suonRong(4), 2],
  ["sườn rồng gãy", () => D.suonRong(4, true), 2],
];

describe("đồ Hàn Giao Lĩnh (#3426)", () => {
  it.each(DS)("%s: đủ số mảng, không bị khung cắt, vẽ lại ra đúng hình cũ", (_ten, ve, so) => {
    const t = ve();
    expect(mang(t)).toBe(so);
    // chạm mép khung thì chỉ được là nét viền: thấy màu ruột nghĩa là hình bị cắt
    const cat: string[] = [];
    for (let y = 0; y < t.h; y++)
      for (let x = 0; x < t.w; x++)
        if (
          (x === 0 || y === 0 || x === t.w - 1 || y === t.h - 1) &&
          t.dac(x, y) &&
          t.mau(x, y) !== MUC
        )
          cat.push(`${x},${y}`);
    expect(cat).toEqual([]);
    // chân hình nằm sát đáy khung
    const day = Array.from({ length: t.w * 4 }, (_, i) =>
      t.dac(i % t.w, t.h - 1 - Math.floor(i / t.w)),
    );
    expect(day).toContain(true);
    expect(chu(ve())).toBe(chu(t));
  });

  it("sườn rồng: lòng đường trống từ mặt đất tới quá đầu người, chân gọn trong một ô", () => {
    const vuong: string[] = [];
    for (const rong of [3, 4, 5])
      for (const vo of [false, true]) {
        const t: Hinh = D.suonRong(rong, vo);
        const [x0, x1] = [t.w / 2 - rong * 8, t.w / 2 + rong * 8];
        for (let y = t.h - 30; y < t.h; y++)
          for (let x = 0; x < t.w; x++)
            if ((x >= x0 && x < x1) || (y > t.h - 10 && (x < x0 - 16 || x >= x1 + 16)))
              if (t.dac(x, y)) vuong.push(`${rong} ${vo} ${x},${y}`);
      }
    expect(vuong).toEqual([]);
  });

  it("cầu xương sống phủ đúng 3 x n ô, ghép hai đoạn liền nhịp, mặt cầu không thủng", () => {
    const [dai, ngan]: Hinh[] = [D.cauXuong(6), D.cauXuong(2)];
    expect([dai!.w, dai!.h]).toEqual([48, 96]);
    const [lech, thung]: string[][] = [[], []];
    for (let y = 0; y < dai!.h; y++)
      for (let x = 0; x < dai!.w; x++) {
        if (dai!.dac(x, y) !== ngan!.dac(x, y % ngan!.h)) lech.push(`${x},${y}`);
        if (x >= 11 && x < 37 && !dai!.dac(x, y)) thung.push(`${x},${y}`);
      }
    expect({ lech, thung }).toEqual({ lech: [], thung: [] });
  });
});
