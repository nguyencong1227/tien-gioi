// Nền kinh quyển (#3876): mỗi quyển hiện đúng ô của chiêu nó dạy trong tờ biểu tượng. Tính lại chỗ vẽ từ chuỗi CSS theo công thức của `background-position` phần trăm.
import { ITEMS, LEARNABLE_SKILLS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import TO from "./bieu-tuong-chieu.json";
import { nenKinhQuyen } from "./skill-icon";

const SACH = 'url("/assets/items/x.png")';

describe("nenKinhQuyen", () => {
  it("ô hiện ra là đúng ô của chiêu, mọi chiêu học được", () => {
    for (const s of LEARNABLE_SKILLS) {
      const nen = nenKinhQuyen(s.id, SACH)!;
      const m = /chieu\.png\?v=(\w+)"\) ([\d.]+)% ([\d.]+)%\/(\d+)% (\d+)%$/.exec(nen);
      expect(m, s.id).not.toBeNull();
      const [x, y, rong, cao] = m!.slice(2).map(Number) as [number, number, number, number];
      // khung cạnh 1: mép tờ = (1 - cỡ tờ) x phần trăm; ô ở góc trên trái khung = -mép
      const cot = ((rong / 100 - 1) * x) / 100;
      const hang = ((cao / 100 - 1) * y) / 100;
      expect(cot, s.id).toBeCloseTo(Math.round(cot), 6);
      expect(Math.round(hang) * TO.cot + Math.round(cot), s.id).toBe(TO.id.indexOf(s.id));
      expect(m![1]).toBe(TO.v);
      expect(nen.startsWith(SACH)).toBe(true); // lớp đầu nằm trên: hình sách ở góc
    }
  });
  it("mọi kinh quyển dạy một chiêu có hình; món khác và id lạ thì null", () => {
    const sach = ITEMS.filter((d) => d.type === "book");
    expect(sach.length).toBeGreaterThan(100);
    for (const d of sach) expect(nenKinhQuyen(d.teaches, SACH), d.id).not.toBeNull();
    for (const id of [undefined, null, "", "constructor", "__proto__"])
      expect(nenKinhQuyen(id, SACH)).toBeNull();
  });
});
