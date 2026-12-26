// Phụ kiện mọc sau lưng ở bộ động tác mới (#2830, N soát): người dạt sát mép ô 40 px thì món khép lại hoặc dịch vào, KHÔNG bị xén thành mép thẳng.
import { expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { frameLayers, LOOKS } from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DONG_TAC } from "./dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { HUONG_VE, khungCua, NHOM } from "./goi-v2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES } from "./rig.mjs";

const S = (SIZES as any).S;
const MAU = new Proxy({}, { get: () => [1, 1, 1, 1] });
/** Mã món -> đoạn điểm liền nhau dài nhất được phép ở cột sát mép (mũi trăng, bụng hồ lô, mai rùa, cánh bướm và chùm lông đuôi rồng vốn dựng đứng nên nới hơn). */
const MON: [string, number][] = [["13", 10], ["21", 7], ["23", 7], ["27", 5], ["30", 7], ["37", 5], ["40", 5], ["48", 5], ["50", 7], ["56", 7], ["58", 7], ["59", 7], ["60", 7], ["62", 7], ["63", 7], ["64", 7], ["67", 7], ["68", 7], ["69", 7], ["71", 9], ["72", 7], ["73", 8], ["74", 7], ["75", 8], ["76", 7], ["77", 8], ["78", 7]]; // prettier-ignore

it.each(MON)(
  "phụ kiện %s: không bị xén phẳng ở mép ô, không biến mất",
  (ma, toiDa) => {
    const loi: string[] = [];
    for (const g of ["nam", "nu"])
      for (const anim of Object.values(NHOM as Record<string, string[]>).flat())
        for (const d of HUONG_VE as string[])
          for (let f = 0; f < (DONG_TAC as any)[anim].khung; f++) {
            const { P, ve } = khungCua(anim, f, d);
            const p = frameLayers(S, { ...(LOOKS as any)[g], phuKien: ma }, ve, anim, f, P).parts as any; // prettier-ignore
            const s = p.accessory.layer.paint(MAU);
            const nhan = `${g} ${anim}#${f} ${ve}`;
            let diem = 0;
            for (let x = 0; x < S.W; x++) {
              let lien = 0;
              for (let y = 0; y < S.H; y++) {
                lien = s.alpha(x, y) ? lien + 1 : 0;
                diem += lien ? 1 : 0;
                if ((x <= 2 || x >= S.W - 3) && lien === toiDa + 1) loi.push(`${nhan}: cột ${x}`);
              }
            }
            if (diem < 20) loi.push(`${nhan}: chỉ còn ${diem} điểm`);
          }
    expect(loi.slice(0, 8)).toEqual([]);
  },
  60000,
);
