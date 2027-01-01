import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { HINH as HINH_ME_HAT } from "./vung/me-hat-hoang.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { BONG as BONG_DAO, HINH as HINH_DAO } from "./vung/dao-ngoc.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { BONG as BONG_THU, HINH as HINH_THU } from "./vung/dai-thu.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { BONG as BONG_SAO, HINH as HINH_SAO } from "./vung/tinh-ha.mjs";

interface Mat {
  w: number;
  h: number;
  alpha(x: number, y: number): number;
  rgb(x: number, y: number): number;
}
interface Loai {
  dang: number;
  mau: number;
  ve(m: number, d: number): { s: Mat };
  khu: string;
  chan: [number, number];
  noi?: boolean;
  phang?: boolean;
}
const diem = (s: Mat) =>
  Array.from({ length: s.w * s.h }, (_, i) => {
    const [x, y] = [i % s.w, Math.floor(i / s.w)];
    return s.alpha(x, y) ? s.rgb(x, y) : -1;
  });
const sang = (c: number) => ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255);

/** [tên, bảng hình, màu bóng tiếp đất (được loang tới mép khung), các nhóm phải có]. */
const GIOI: [string, Record<string, Loai>, number, string[]][] = [
  ["Đảo Ngọc (KC-56)", HINH_DAO, BONG_DAO, ["cay", "da", "ngoc"]],
  ["Tinh Hà (KC-57)", HINH_SAO, BONG_SAO, ["cay", "da", "tich"]],
  ["Đại Thụ (KC-60)", HINH_THU, BONG_THU, ["nha", "cay", "thu"]],
];
it("các giới không trùng tên loài", () => {
  const ten = GIOI.flatMap(([, h]) => Object.keys(h));
  expect(new Set(ten).size).toBe(ten.length);
});

describe.each(GIOI)("đồ cảnh giới %s (#3669)", (_ten, HINH, MAU_BONG, KHU) => {
  const LOAI = Object.entries(HINH);
  const BONG = new Set([MAU_BONG]);

  it("đủ ba nhóm, không trùng tên với Mê Hạt Hoang; vật lơ lửng không chặn đường và có khe hở trên bóng", () => {
    expect(new Set(LOAI.map(([, v]) => v.khu))).toEqual(new Set(KHU));
    expect(LOAI.map(([t]) => t).filter((t) => t in HINH_ME_HAT)).toEqual([]);
    for (const [t, v] of LOAI) {
      const { s } = v.ve(0, 0);
      // mọi vật đều có bóng, trừ vật nằm phẳng trên đất
      expect(diem(s).some((c) => BONG.has(c)), t).toBe(!v.phang); // prettier-ignore
    }
    for (const [t, v] of LOAI.filter(([, x]) => x.noi))
      for (let d = 0; d < v.dang; d++) {
        expect(v.chan, t).toEqual([0, 0]);
        const { s } = v.ve(0, d);
        // hàng thấp nhất của thân nằm trên hàng giữa của bóng
        const [than, bongY]: number[][] = [[], []];
        for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) (BONG.has(s.rgb(x, y)) ? bongY! : than!).push(y); // prettier-ignore
        const giua = (Math.min(...bongY!) + Math.max(...bongY!)) / 2;
        expect(Math.max(...than!), `${t} ${d}`).toBeLessThan(giua);
      }
  });

  it.each(LOAI)("%s: điểm đặc hẳn, khung bội 16, chân sát đáy, các khung khác nhau, vẽ lại y hệt", (_t, { dang, mau, ve }) => {
    const khung = new Set<string>();
    for (let m = 0; m < mau; m++)
      for (let d = 0; d < dang; d++) {
        const { s } = ve(m, d);
        expect([s.w % 16, s.h % 16]).toEqual([0, 0]);
        const p = diem(s);
        for (let i = 0; i < p.length; i++) expect([0, 255]).toContain(s.alpha(i % s.w, Math.floor(i / s.w))); // prettier-ignore
        expect(p.filter((c) => c >= 0).length).toBeGreaterThan(18);
        // chân trong bốn hàng cuối: hình không lơ lửng trên khung
        expect(p.slice(-4 * s.w).some((c) => c >= 0)).toBe(true);
        khung.add(p.join());
        expect(diem(ve(m, d).s)).toEqual(p);
      }
    expect(khung.size).toBe(mau * dang);
  }); // prettier-ignore

  it.each(LOAI)("%s: khung không cắt hình (chạm mép thì chỉ là viền sẫm hoặc bóng)", (_t, { dang, mau, ve }) => {
    for (let m = 0; m < mau; m++)
      for (let d = 0; d < dang; d++) {
        const { s } = ve(m, d);
        const mep: number[] = [];
        for (let y = 0; y < s.h - 2; y++) for (const x of [0, s.w - 1]) if (s.alpha(x, y)) mep.push(s.rgb(x, y)); // prettier-ignore
        for (let x = 0; x < s.w; x++) if (s.alpha(x, 0)) mep.push(s.rgb(x, 0));
        expect(mep.filter((c) => sang(c) > 330 && !BONG.has(c))).toEqual([]);
      }
  }); // prettier-ignore

  it.each(LOAI)("%s: ô chặn khớp bề rộng và tâm chân ở mọi dáng", (_t, { dang, mau, ve, chan }) => {
    expect(chan[0] === 0).toBe(chan[1] === 0);
    if (!chan[0]) return;
    for (let m = 0; m < mau; m++)
      for (let d = 0; d < dang; d++) {
        const { s } = ve(m, d);
        const xs: number[] = [];
        for (let y = s.h - 16 * chan[1] + 7; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.alpha(x, y) && !BONG.has(s.rgb(x, y))) xs.push(x); // prettier-ignore
        const [dau, cuoi] = [Math.min(...xs), Math.max(...xs) + 1];
        // điểm chân lòi ra ngoài ô chặn (dương) hoặc chặn thừa ra ngoài chân (âm), tính mỗi bên
        const du = (cuoi - dau - chan[0] * 16) / 2;
        expect(du, `rộng ${m}/${d}`).toBeLessThanOrEqual(4);
        expect(du, `rộng ${m}/${d}`).toBeGreaterThanOrEqual(-8);
        expect(Math.abs((dau + cuoi) / 2 - s.w / 2), `tâm ${m}/${d}`).toBeLessThanOrEqual(6); // prettier-ignore
        expect(chan[1] * 16).toBeLessThanOrEqual(s.h);
      }
  }); // prettier-ignore
});
