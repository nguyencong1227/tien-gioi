import { describe, expect, it } from "vitest";
import { KIEU } from "./kieu.mjs";
import { nha, O } from "./nha.mjs";

type Hinh = {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
};
const CO = [
  { ngang: 4, sau: 3 },
  { ngang: 5, sau: 3, hieu: "duoc", cuaSo: "tron" },
  { ngang: 7, sau: 4, hieu: "tra" },
  { ngang: 5, sau: 3, tang: 2, hieu: "vai" },
  { ngang: 6, sau: 3, hieu: "ren" },
  { ngang: 6, sau: 4, tang: 2, hieu: "phu" },
];
const dung = Object.entries(KIEU).flatMap(([id, K]) =>
  CO.map((d) => ({ ten: `${id} ${JSON.stringify(d)}`, K, d })),
);

describe("nhà mái ngói ghép theo tham số (mục 114)", () => {
  it.each(dung)("$ten: đủ lề, chân nhà khớp ô chặn", ({ K, d }) => {
    const n = nha(K, d);
    const t = n.hinh as Hinh;
    expect(n.chan).toEqual([d.ngang, d.sau]);
    // không chạm mép khung: hình không bị cắt
    for (let x = 0; x < t.w; x++) expect(t.dac(x, 0) || t.dac(x, t.h - 1)).toBe(false);
    for (let y = 0; y < t.h; y++) expect(t.dac(0, y) || t.dac(t.w - 1, y)).toBe(false);
    // hàng bệ đá: rộng bằng chân nhà, lệch không quá 3 điểm mỗi bên, và cân qua neo
    const y = n.neo[1]! - 2;
    let a = 0;
    let b = t.w - 1;
    while (!t.dac(a, y)) a++;
    while (!t.dac(b, y)) b--;
    expect(Math.abs(b - a + 1 - d.ngang * O)).toBeLessThanOrEqual(6);
    expect(Math.abs((a + b + 1) / 2 - n.neo[0]!)).toBeLessThanOrEqual(1);
  });

  it.each(dung)("$ten: hình phủ kín phần chân nhà lùi về sau", ({ K, d }) => {
    const n = nha(K, d);
    const t = n.hinh as Hinh;
    // cột giữa đặc từ chân lên tới hết chiều sâu: không thấy đất xuyên qua chỗ không đi được
    for (let i = 1; i <= d.sau * O; i++) expect(t.dac(n.neo[0]!, n.neo[1]! - i)).toBe(true);
  });

  it("mỗi vùng một bộ màu: hai vùng không cho cùng một hình", () => {
    const ds = Object.values(KIEU).map((K) => {
      const t = nha(K, CO[0]).hinh as Hinh;
      let s = "";
      for (let x = 0; x < t.w; x++) s += `${t.mau(x, t.h >> 1)},`;
      return s;
    });
    expect(new Set(ds).size).toBe(ds.length);
  });

  it("vẽ tất định", () => {
    const f = () => Buffer.from((nha(KIEU.lac_ha, CO[2]).hinh as never as { s: { data: Uint8Array } }).s.data); // prettier-ignore
    expect(f().equals(f())).toBe(true);
  });
});
