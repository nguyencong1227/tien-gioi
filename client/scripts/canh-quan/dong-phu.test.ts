import { describe, expect, it } from "vitest";
import {
  BAY,
  BONG,
  canhPhong,
  CAU,
  CHAN_NUOC,
  HINH,
  KHUNG_BE_QUAN,
  laNen,
  LOAI,
  nenPhong,
  PHONG,
  TRANG_THAI,
  // @ts-expect-error mô-đun .mjs không có khai báo kiểu
} from "./vung/dong-phu.mjs";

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
  chan: [number, number];
}
const LOAI_HINH = Object.entries(HINH as Record<string, Loai>);
const diem = (s: Mat) =>
  Array.from({ length: s.w * s.h }, (_, i) => {
    const [x, y] = [i % s.w, Math.floor(i / s.w)];
    return s.alpha(x, y) ? s.rgb(x, y) : -1;
  });
const khac = (a: number[], b: number[]) => a.filter((c, i) => c !== b[i]).length;

describe("hình Động phủ (#3496)", () => {
  it.each(LOAI_HINH)("%s: điểm đặc hẳn, khung bội 16, chân sát đáy, vẽ lại y hệt", (_t, { dang, mau, ve }) => {
    for (let m = 0; m < mau; m++)
      for (let d = 0; d < dang; d++) {
        const { s } = ve(m, d);
        expect([s.w % 16, s.h % 16]).toEqual([0, 0]);
        const p = diem(s);
        for (let i = 0; i < p.length; i++) expect([0, 255]).toContain(s.alpha(i % s.w, Math.floor(i / s.w))); // prettier-ignore
        expect(p.slice(-3 * s.w).some((c) => c >= 0 && c !== BONG)).toBe(true);
        expect(diem(ve(m, d).s)).toEqual(p);
      }
  }); // prettier-ignore

  it("luống: ba trạng thái khác hẳn nhau; bốn loài khác nhau khi mọc và khi chín; luống trống dùng chung một hình", () => {
    const { ve } = HINH.luong as Loai;
    const anh = LOAI.map((_: string, m: number) => TRANG_THAI.map((_t: string, d: number) => diem(ve(m, d).s))) as number[][][]; // prettier-ignore
    for (const [trong, moc, chin] of anh) {
      expect(khac(trong!, moc!)).toBeGreaterThan(90);
      expect(khac(moc!, chin!)).toBeGreaterThan(200);
      expect(trong).toEqual(anh[0]![0]);
    }
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < a; b++) {
        expect(khac(anh[a]![1]!, anh[b]![1]!), `mọc ${a}/${b}`).toBeGreaterThan(90);
        expect(khac(anh[a]![2]!, anh[b]![2]!), `chín ${a}/${b}`).toBeGreaterThan(200);
      }
  });

  it("đài bế quan: tám khung khác nhau, khung cuối nối khung đầu êm như giữa vòng; khác hẳn lúc để không", () => {
    const { ve, dang } = HINH.dai_be_quan as Loai;
    expect(dang).toBe(1 + KHUNG_BE_QUAN);
    const ds = Array.from({ length: KHUNG_BE_QUAN }, (_, k) => diem(ve(0, k + 1).s));
    const buoc = ds.map((p, k) => khac(p, ds[(k + 1) % KHUNG_BE_QUAN]!));
    expect(Math.min(...buoc)).toBeGreaterThan(20);
    expect(buoc.at(-1)!).toBeLessThanOrEqual(Math.max(...buoc.slice(0, -1)) * 1.15);
    expect(khac(diem(ve(0, 0).s), ds[0]!)).toBeGreaterThan(400);
  });

  it("phòng: ảnh kín, mọi chỗ chặn nằm trên nền, từ cửa đi tới được cạnh từng món", () => {
    const { s } = nenPhong() as { s: Mat };
    expect([s.w, s.h]).toEqual([PHONG.rong * 16, PHONG.cao * 16]);
    expect(diem(s).every((c) => c >= 0)).toBe(true);
    const nen = (x: number, y: number) => laNen(x * 16 + 8, y * 16 + 8);
    const chan = new Set((CHAN_NUOC as [number, number][]).map(String));
    const mon = (BAY as [string, number, number, number?][]).map(([slug, x, y]) => {
      const { ve, chan: [cw, ch] } = HINH[slug] as Loai; // prettier-ignore
      const { w, h } = ve(0, 0).s;
      const [x0, y1] = [x + (w / 16 - cw) / 2, y + h / 16 - 1];
      expect([x0 % 1, y1 % 1], slug).toEqual([0, 0]);
      const o: string[] = [];
      for (let i = 0; i < cw; i++) for (let j = 0; j < ch; j++) {
        expect(nen(x0 + i, y1 - j), `${slug} ${x0 + i},${y1 - j}`).toBe(true);
        expect(chan.has(`${x0 + i},${y1 - j}`), `${slug} đè món khác`).toBe(false);
        o.push(`${x0 + i},${y1 - j}`);
      } // prettier-ignore
      // đài đi lên được: đích là giữa đài
      const dich = cw ? o : [`${x + w / 32},${y + 1}`];
      o.forEach((k) => chan.add(k));
      return { slug, dich, di: !cw };
    });
    const toi = new Set<string>([`${PHONG.VAO[0]},12`]);
    for (const k of toi) {
      const [x, y] = k.split(",").map(Number) as [number, number];
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (nen(x + a, y + b) && !chan.has(`${x + a},${y + b}`)) toi.add(`${x + a},${y + b}`); // prettier-ignore
    }
    const ke = (k: string) => {
      const [x, y] = k.split(",").map(Number) as [number, number];
      return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => toi.has(`${x + a!},${y + b!}`)); // prettier-ignore
    };
    for (const { slug, dich, di } of mon) expect(di ? toi.has(dich[0]!) : dich.some(ke), slug).toBe(true); // prettier-ignore
  });

  it("rãnh nước: ô nào còn thấy nước thì bị chặn; hai phiến đá che kín rãnh và nối hai bên vườn", () => {
    const { s } = nenPhong() as { s: Mat };
    const NUOC = [0x1c4a56, 0x2a6672, 0x3f8894, 0x7cc4c8];
    const chan = new Set((CHAN_NUOC as [number, number][]).map(String));
    for (let oy = 0; oy < PHONG.cao; oy++)
      for (let ox = 0; ox < PHONG.rong; ox++) {
        if (!laNen(ox * 16 + 8, oy * 16 + 8) || chan.has(`${ox},${oy}`)) continue;
        let n = 0;
        for (let i = 0; i < 256; i++)
          if (NUOC.includes(s.rgb(ox * 16 + (i % 16), oy * 16 + (i >> 4)))) n++;
        // bể tròn liếm nhẹ sang ô bên và khe hở dưới phiến đá thì được
        expect(n, `${ox},${oy}`).toBeLessThan(24);
      }
    for (const y of CAU as number[]) {
      expect(chan.has(`5,${y}`)).toBe(false);
      for (const x of [4, 6]) expect(laNen(x * 16 + 8, y * 16 + 8) && !chan.has(`${x},${y}`)).toBe(true); // prettier-ignore
    }
    expect(chan.has("5,8")).toBe(true);
  });

  it("cảnh phòng đổi theo trạng thái luống, rương và lúc bế quan", () => {
    const goc = diem(canhPhong({ tt: [0, 0, 0, 0] }));
    for (const doi of [{ tt: [0, 0, 0, 2] }, { tt: [0, 0, 0, 0], beQuan: 1 }, { tt: [0, 0, 0, 0], mo: 1 }]) expect(khac(goc, diem(canhPhong(doi)))).toBeGreaterThan(150); // prettier-ignore
  });
});
