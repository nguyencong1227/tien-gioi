import * as shared from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { BAN_KINH, banDo, KHUNG, LOAI, lopDat, PHA, vatDung } from "./tran-phap.mjs";

interface Mat {
  w: number;
  h: number;
  alpha(x: number, y: number): number;
  rgb(x: number, y: number): number;
}
interface Vat {
  s: Mat;
  x: number;
  y: number;
}
const LOAIS = LOAI as string[];
const SO = PHA as Record<string, number>;
const diem = (s: Mat) =>
  Array.from({ length: s.w * s.h }, (_, i) => {
    const [x, y] = [i % s.w, Math.floor(i / s.w)];
    return s.alpha(x, y) ? s.rgb(x, y) * 256 + s.alpha(x, y) : -1;
  });
const dem = (a: number[]) => a.filter((v) => v >= 0).length;
const khac = (a: number[], b: number[]) => a.filter((v, i) => v !== b[i]).length;
/** Đỏ cam nóng của vùng báo đòn: đỏ trội hẳn, lục và lam đều thấp. */
const doNong = (c: number) => c >> 16 > 170 && ((c >> 8) & 255) < 110 && (c & 255) < 110;

describe("ba trận pháp đợt đầu (#3508)", () => {
  it.each(LOAIS)("%s: nét khắc không tô kín, nền lộ ra nhiều hơn nét", (loai) => {
    const s: Mat = lopDat(loai, "song", 0);
    expect([s.w, s.h]).toEqual([KHUNG.w, KHUNG.h]);
    const phu = dem(diem(s)) / (Math.PI * BAN_KINH ** 2);
    expect(phu).toBeGreaterThan(0.08);
    expect(phu).toBeLessThan(0.45);
  });

  // máy chủ tính vùng tròn (`TRAN_RADIUS_PX`, #3606): vẽ dẹt hoặc lệch cỡ thì người chơi đứng trong hình mà không được lợi
  it.each(LOAIS)("%s: nét mép liền đúng rìa vùng tròn, không nét nào ra ngoài vùng", (loai) => {
    expect(BAN_KINH).toBe((shared as Record<string, unknown>).TRAN_RADIUS_PX ?? 88);
    for (let k = 0; k < SO.song!; k++) {
      const s: Mat = lopDat(loai, "song", k);
      const ho: number[] = [];
      for (let g = 0; g < 360; g++) {
        const [a, b] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)];
        const co = [-1, 0, 1].some((d) => s.alpha(Math.floor(KHUNG.cx + a * (BAN_KINH + d)), Math.floor(KHUNG.cy + b * (BAN_KINH + d))) > 150); // prettier-ignore
        if (!co) ho.push(g);
      }
      expect(ho, `khung ${k}`).toEqual([]);
      let xa = 0;
      for (let y = 0; y < s.h; y++)
        for (let x = 0; x < s.w; x++)
          if (s.alpha(x, y)) xa = Math.max(xa, Math.hypot(x - KHUNG.cx, y - KHUNG.cy));
      expect(xa).toBeLessThan(BAN_KINH + 5);
    }
  });

  it.each(LOAIS)("%s: không chạm mép khung, không có màu đỏ của vùng báo đòn", (loai) => {
    const loi: string[] = [];
    for (const pha of Object.keys(SO))
      for (let k = 0; k < SO[pha]!; k++) {
        const s: Mat = lopDat(loai, pha, k);
        for (let y = 0; y < s.h; y++)
          for (let x = 0; x < s.w; x++) {
            if (!s.alpha(x, y)) continue;
            if (x < 1 || y < 1 || x > s.w - 2 || y > s.h - 2) loi.push(`mép ${pha} ${k}: ${x},${y}`);
            if (doNong(s.rgb(x, y))) loi.push(`đỏ ${pha} ${k}: ${x},${y}`);
          }
      }
    expect(loi).toEqual([]);
  }); // prettier-ignore

  it.each(LOAIS)("%s: lúc đặt hiện dần, sống lặp không giật, sắp hết thì tối đi", (loai) => {
    const dat = Array.from({ length: SO.dat! }, (_, k) => dem(diem(lopDat(loai, "dat", k))));
    for (let k = 1; k < dat.length; k++) expect(dat[k]!, dat.join()).toBeGreaterThan(dat[k - 1]!);
    const song = Array.from({ length: SO.song! }, (_, k) => diem(lopDat(loai, "song", k)));
    const buoc = song.map((a, k) => khac(a, song[(k + 1) % song.length]!));
    expect(Math.min(...buoc)).toBeGreaterThan(0);
    expect(buoc.at(-1)!, buoc.join()).toBeLessThanOrEqual(Math.max(...buoc.slice(0, -1)) * 1.2 + 4);
    const sang = (a: number[]) => a.filter((v) => v >= 0 && ((v >> 16) & 255) > 170).length;
    for (let k = 0; k < SO.tan!; k++)
      expect(sang(diem(lopDat(loai, "tan", k))), `tan ${k}`).toBeLessThan(sang(song[0]!) * 0.8);
  });

  it("vật dựng thấp hơn người (48 px) và nằm trong khung; đủ số trận nhãn", () => {
    const so = Object.fromEntries(LOAIS.map((l) => [l, vatDung(l, "song", 0).length]));
    expect(so).toEqual({ tu_linh: 6, ho_tran: 5, khon_tran: 7 });
    for (const l of LOAIS)
      for (const v of vatDung(l, "song", 0) as Vat[]) {
        expect(v.s.h).toBeLessThan(34);
        expect(Math.abs(v.x)).toBeLessThanOrEqual(KHUNG.w / 2);
        expect(Math.hypot(v.x, v.y - 2)).toBeLessThan(BAN_KINH + 1);
      }
  });

  it("ba icon trận bàn 24x24 khác dáng nhau, không chỉ khác màu", () => {
    const dang = LOAIS.map((l) => diem(banDo(l)).map((v) => (v >= 0 ? 1 : 0)));
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]] as const) expect(khac(dang[a]!, dang[b]!)).toBeGreaterThan(12);
    for (const l of LOAIS) expect([banDo(l).w, banDo(l).h]).toEqual([24, 24]);
  }); // prettier-ignore
});
