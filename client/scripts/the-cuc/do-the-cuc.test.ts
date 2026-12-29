import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as T from "./do-the-cuc.mjs";

interface Mat {
  w: number;
  h: number;
  alpha(x: number, y: number): number;
  rgb(x: number, y: number): number;
}
const HINH = Object.entries(T.HINH as Record<string, (k: number) => { s: Mat }>);
const SANG_MO = new Set<string>(T.SANG_MO);
const TINH = new Set<string>(T.TINH);
const LOAI = ["thu_trieu", "huyet_nguyet", "bao_vat", "le_hoi"];
/** Hình vẽ sát đất hoặc bay: không cần chân chạm đáy khung. */
const KHONG_CHAN = new Set(["dau_chan", "nen_nut", "trang_nuoc", "sat_khi", "hoa_dang", "hoa_dang_vang", "hoa_dang_lam", "thien_dang", "cot_sang", "hop_bau", "bui_thu", "bui_thu_len", "bui_thu_ngang"]); // prettier-ignore
/** Trống nảy đúng nhịp gõ ở khung 0: cố ý giật. */
const GIAT = new Set(["trong_hoi"]);
const diem = (s: Mat) =>
  Array.from({ length: s.w * s.h }, (_, i) => {
    const [x, y] = [i % s.w, Math.floor(i / s.w)];
    return s.alpha(x, y) ? s.rgb(x, y) * 256 + s.alpha(x, y) : -1;
  });
/** Màu viền ngoài: được nằm ở hàng điểm ngoài cùng. */
const VIEN = new Set([0x231820, 0x4a2018]);
const sang = (c: number) => ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255);

describe("hình bốn thế cục (#3495)", () => {
  it.each(HINH)("%s: tám khung cùng cỡ, vẽ lại y hệt, có động nếu không phải hình tĩnh", (ten, ve) => {
    const khung = Array.from({ length: 8 }, (_, k) => ve(k).s);
    expect(new Set(khung.map((s) => `${s.w}x${s.h}`)).size).toBe(1);
    expect(diem(ve(3).s)).toEqual(diem(khung[3]!));
    const khac = new Set(khung.map((s) => diem(s).join())).size;
    if (TINH.has(ten)) expect(khac).toBe(1);
    else expect(khac).toBeGreaterThan(1);
  }); // prettier-ignore

  it.each(HINH.filter(([t]) => !TINH.has(t) && !GIAT.has(t)))("%s: vòng lại khung đầu không giật (bước 7 -> 0 không đổi nhiều điểm hơn hẳn các bước khác)", (_ten, ve) => {
    const khung = Array.from({ length: 8 }, (_, k) => diem(ve(k).s));
    const buoc = khung.map((a, k) => {
      const b = khung[(k + 1) % 8]!;
      return a.reduce((n, v, i) => n + (v === b[i] ? 0 : 1), 0);
    });
    expect(buoc[7]!, buoc.join()).toBeLessThanOrEqual(Math.max(...buoc.slice(0, 7)) * 1.15 + 4);
  }); // prettier-ignore

  it.each(HINH)("%s: vật đứng đặc hẳn, chân sát đáy; không hình nào bị khung cắt ở đỉnh hay hai bên", (ten, ve) => {
    for (let k = 0; k < 8; k++) {
      const { s } = ve(k);
      let day = -1;
      for (let y = 0; y < s.h; y++)
        for (let x = 0; x < s.w; x++) {
          const a = s.alpha(x, y);
          if (!a) continue;
          day = y;
          if (!SANG_MO.has(ten)) expect(a, `${k}: ${x},${y}`).toBe(255);
          // ruột hình (không phải viền sẫm) chạm mép trái / phải / trên nghĩa là hình tràn khung
          if (a === 255 && !VIEN.has(s.rgb(x, y))) expect(x > 0 && x < s.w - 1 && y > 0, `${k}: chạm mép ${x},${y}`).toBe(true);
        }
      expect(day).toBeGreaterThan(0);
      if (!KHONG_CHAN.has(ten)) expect(day, `${k}`).toBeGreaterThanOrEqual(s.h - 3);
    }
  }); // prettier-ignore

  it("sát khí không giống dấu báo đòn: không điểm đỏ sáng, mép không khép thành vòng đậm", () => {
    for (let k = 0; k < 8; k++) {
      const s = T.satKhi(k).s as Mat;
      let mepDam = 0;
      for (let x = 0; x < s.w; x++) {
        for (let y = 0; y < s.h; y++)
          if (s.alpha(x, y)) expect(s.rgb(x, y) >> 16, `${k}: ${x},${y}`).toBeLessThan(0xa0);
        // điểm thấp nhất của mỗi cột là mép dưới quầng: phải loang mờ
        let y = s.h - 1;
        while (y >= 0 && !s.alpha(x, y)) y--;
        if (y >= 0 && s.alpha(x, y) > 130) mepDam++;
      }
      expect(mepDam, `${k}`).toBeLessThan(s.w * 0.25);
    }
  });

  it("bầy thú: chạy lên thì không thấy mắt, chạy xuống và chạy ngang thì thấy", () => {
    const mat = (h: string) => diem(T.buiThu(0, h).s).filter((v) => v >= 0 && Math.floor(v / 256) === 0xff3c28).length; // prettier-ignore
    expect(mat("len")).toBe(0);
    expect(mat("xuong")).toBeGreaterThan(8);
    expect(mat("ngang")).toBe(3);
  });

  it("mỗi loại thế cục một huy hiệu, bốn cái khác nhau", () => {
    const h = LOAI.map((l) => T.bieu(l).s as Mat);
    for (const s of h) expect([s.w, s.h]).toEqual([32, 32]);
    expect(new Set(h.map((s) => diem(s).join())).size).toBe(4);
  });

  it("phủ màu: huyết nguyệt ngả đỏ, lễ hội ngả lam; đèn soi thì sáng lại; mép tối hơn giữa", () => {
    const xam = 0x909090;
    const { huyet_nguyet: H, le_hoi: L } = T.PHU;
    const h = T.phuMau(xam, H, 0) as number;
    const l = T.phuMau(xam, L, 0) as number;
    expect(h >> 16).toBeGreaterThan((h & 255) + 30);
    expect(l & 255).toBeGreaterThan((l >> 16) + 20);
    for (const p of [H, L]) {
      expect(sang(T.phuMau(xam, p, 1))).toBeLessThan(sang(T.phuMau(xam, p, 0)) - 30);
      expect(sang(T.phuMau(xam, p, 0, 1))).toBeGreaterThan(sang(T.phuMau(xam, p, 0)) + 60);
      // chỗ tối nhất vẫn nhìn ra vật
      expect(sang(T.phuMau(xam, p, 1))).toBeGreaterThan(110);
    }
  });
});
